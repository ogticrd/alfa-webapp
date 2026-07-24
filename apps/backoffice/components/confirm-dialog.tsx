'use client';

// Confirmación modal (UX-AUDIT P0-4 / QW5) — sustituye a window.confirm().
//
// Por qué <dialog> + showModal() y no un div posicionado: el focus trap, la
// inertización real del fondo, Esc y el top layer los da el navegador. El top
// layer además esquiva la escalera de z-index del shell (sidebar z-30,
// off-canvas z-40, header sticky con backdrop-blur).
//
// Por qué una promesa y no props open/onConfirm: los llamadores viven dentro de
// un .map() (una foto, una entidad). Con la forma declarativa habría que montar
// un diálogo por fila o partir cada acción en dos mitades, rompiendo el
// try/finally que hoy gestiona `busy`.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { IconAlert } from './icons';
import { btn } from './ui';

export type ConfirmTone = 'danger' | 'success' | 'primary';

export interface ConfirmOptions {
  title: string;
  description?: React.ReactNode;
  /** Contexto de la decisión que el confirm() nativo no podía transportar. */
  warnings?: string[];
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: ConfirmTone;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const TONE: Record<ConfirmTone, string> = {
  danger: btn.danger,
  success: btn.success,
  primary: btn.primary,
};

const ConfirmContext = createContext<ConfirmFn | null>(null);

/** Reemplazo de window.confirm(): `if (!(await confirm({…}))) return;` */
export function useConfirm(): ConfirmFn {
  const confirm = useContext(ConfirmContext);
  if (!confirm) {
    throw new Error('useConfirm() requiere <ConfirmProvider> (montado en panel-shell.tsx).');
  }
  return confirm;
}

export function ConfirmProvider({ children }: { children: React.ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const resolveRef = useRef<((ok: boolean) => void) | null>(null);
  const [opts, setOpts] = useState<ConfirmOptions | null>(null);
  const titleId = useId();
  const descId = useId();

  const confirm = useCallback<ConfirmFn>((options) => {
    // showModal() sobre un <dialog> ya abierto lanza InvalidStateError, y el
    // caso es real: durante el await el disparador aún no está deshabilitado.
    if (resolveRef.current) return Promise.resolve(false);
    return new Promise<boolean>((resolve) => {
      resolveRef.current = resolve;
      setOpts(options);
    });
  }, []);

  // Abrir desde un efecto, no desde el handler: el contenido ya está en el DOM.
  useEffect(() => {
    const el = dialogRef.current;
    if (!el || !opts) return;
    // showModal() NO limpia returnValue (verificado en Chrome 149), y qué vía
    // de cierre sí lo limpia depende del motor: Chrome lo vacía con Esc, pero
    // MDN documenta lo contrario y close() sin argumento nunca lo toca.
    // Resetear aquí hace el resultado determinista: si no, un 'confirm'
    // anterior podría filtrarse a una confirmación descartada y ejecutar la
    // acción que el operador acaba de cancelar.
    el.returnValue = '';
    if (!el.open) el.showModal(); // guard: StrictMode ejecuta los efectos 2× en dev
    // React no escribe el atributo autofocus en cliente (react-dom 19 hace
    // `case "autoFocus": break`), así que el foco inicial se pone a mano.
    cancelRef.current?.focus();
  }, [opts]);

  // Nunca dejar una promesa colgada: el try/finally del llamador no correría
  // y su botón quedaría deshabilitado para siempre.
  useEffect(
    () => () => {
      resolveRef.current?.(false);
      resolveRef.current = null;
    },
    [],
  );

  // Único punto de resolución: 'close' cubre Confirmar, Cancelar y Esc.
  function handleClose(e: React.SyntheticEvent<HTMLDialogElement>) {
    const ok = e.currentTarget.returnValue === 'confirm';
    const resolve = resolveRef.current;
    resolveRef.current = null;
    setOpts(null);
    resolve?.(ok);
  }

  return (
    <ConfirmContext value={confirm}>
      {children}
      {/* m-auto: Preflight aplica `margin:0` a `*` y pisa el `margin:auto` del
          UA stylesheet, que es lo que centra el diálogo modal. Sin él aparece
          pegado a la esquina superior izquierda, y sin error en consola.
          p-0: el padding vive en el <form> para que el área del <dialog>
          coincida con el contenido. Nunca se pasa la prop `open`: el atributo
          produce un diálogo NO modal (sin top layer, sin trap, sin inert). */}
      <dialog
        ref={dialogRef}
        role="alertdialog"
        aria-labelledby={opts ? titleId : undefined}
        aria-describedby={opts?.description ? descId : undefined}
        onClose={handleClose}
        className="m-auto w-[min(32rem,calc(100vw-2rem))] rounded-lg border border-border bg-surface p-0 text-ink shadow-card backdrop:bg-[#2b1a10]/50"
      >
        {opts && (
          <form method="dialog" className="p-5">
            <h2 id={titleId} className="font-sans text-lg/[26px] font-semibold text-ink">
              {opts.title}
            </h2>
            {opts.description && (
              <div id={descId} className="mt-2 text-sm leading-relaxed text-ink-soft">
                {opts.description}
              </div>
            )}
            {opts.warnings && opts.warnings.length > 0 && (
              <div className="mt-3 rounded-md border border-warning-border bg-warning-soft px-3 py-2">
                {opts.warnings.map((w) => (
                  <p
                    key={w}
                    className="flex items-center gap-1.5 text-[13px] font-medium text-warning-ink"
                  >
                    <IconAlert className="size-3.5 shrink-0" />
                    {w}
                  </p>
                ))}
              </div>
            )}
            <div className="mt-6 flex justify-end gap-2">
              {/* Cancelar va primero en el DOM a propósito: es el destino del
                  foco inicial y el que dispara el submit implícito con Enter.
                  Nunca dejar armada la acción destructiva. */}
              <button ref={cancelRef} type="submit" value="cancel" className={btn.outline}>
                {opts.cancelLabel ?? 'Cancelar'}
              </button>
              <button
                type="submit"
                value="confirm"
                className={`${TONE[opts.tone ?? 'danger']} font-semibold`}
              >
                {opts.confirmLabel ?? 'Confirmar'}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </ConfirmContext>
  );
}
