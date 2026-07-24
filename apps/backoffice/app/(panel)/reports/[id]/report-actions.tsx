'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { useAnnounce } from '@/components/announcer';
import { useConfirm } from '@/components/confirm-dialog';
import { IconAlert, IconCheck } from '@/components/icons';
import { btn } from '@/components/ui';

export function ReportActions({
  reportId,
  approval,
  caseState,
  warnings = [],
}: {
  reportId: string;
  approval: string;
  caseState: string | null;
  warnings?: string[];
}) {
  const router = useRouter();
  const confirm = useConfirm();
  const announce = useAnnounce();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [done, setDone] = useState('');
  const [rejectReason, setRejectReason] = useState('');
  const [showReject, setShowReject] = useState(false);

  // El botón que dispara la acción se desmonta al cambiar de estado (cada rama
  // vive tras un `approval === …`), así que la restauración de foco que da
  // <dialog> gratis no aplica: hay que reubicarlo a mano en la acción siguiente.
  const nextActionRef = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  useEffect(() => {
    if (!moveFocus.current) return;
    moveFocus.current = false;
    nextActionRef.current?.focus();
  }, [approval, caseState]);

  async function call(
    path: string,
    label: string,
    body?: object,
    // SR-04: solo rechazar y cambiar el estado del caso notifican al ciudadano.
    // approve() en la API nunca llama a notifyCitizen.
    notifies = false,
  ) {
    setBusy(label);
    setError('');
    setDone('');
    try {
      const res = await fetch(`/api/bo/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: body ? JSON.stringify(body) : undefined,
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        const msg = Array.isArray(data.message)
          ? data.message.join('. ')
          : (data.message ?? 'La acción no pudo completarse. Intenta de nuevo.');
        setError(msg);
        announce(msg, 'alert');
        return;
      }
      const msg = notifies
        ? `${label}. Notificación al ciudadano en camino si corresponde.`
        : `${label}.`;
      setDone(msg);
      announce(msg);
      setTimeout(() => setDone(''), 2500);
      moveFocus.current = true;
      router.refresh();
    } catch {
      const msg = 'Sin conexión con el servidor. Intenta de nuevo.';
      setError(msg);
      announce(msg, 'alert');
    } finally {
      setBusy(null);
    }
  }

  // Confirmación con consecuencia explícita (UX-AUDIT P0-4).
  // El texto enuncia la consecuencia real verificada contra la API: aprobar NO
  // publica el reporte (publicList ya incluye los PENDIENTES y derivePublicState
  // los muestra como "recibido"); lo que hace es habilitar la gestión, sumarlo a
  // las estadísticas públicas y cerrar para siempre la vía del rechazo.
  async function approve() {
    const ok = await confirm({
      title: '¿Aprobar este reporte?',
      description: (
        <>
          Validas el caso y habilitas su gestión (En proceso → Concluido).
          <span className="mt-2 block font-medium text-danger-ink">
            No se puede deshacer: una vez aprobado ya no podrás rechazarlo, y el
            rechazo es la única forma de retirar un reporte del portal.
          </span>
          <span className="mt-2 block text-[13px] text-ink-muted">
            El reporte ya figura en el portal como «Recibido» desde que se creó;
            al aprobarlo empezará además a contar en las estadísticas públicas.
            El portal solo muestra tipo, estado y zona general — nunca datos
            personales ni la ubicación exacta.
          </span>
        </>
      ),
      warnings,
      confirmLabel: 'Aprobar reporte',
      tone: 'success',
    });
    if (!ok) return;
    await call(`admin/reports/${reportId}/approve`, 'Reporte aprobado');
  }

  return (
    <section className="rounded-lg border border-border bg-surface shadow-[--shadow-card]">
      <div className="border-b border-border px-5 py-4">
        <h2 className="font-sans text-sm font-semibold text-ink">Acciones</h2>
      </div>
      <div className="space-y-2 p-5">
        {warnings.length > 0 && approval === 'PENDIENTE' && (
          <div className="mb-3 rounded-md border border-warning-border bg-warning-soft px-3 py-2">
            {warnings.map((w) => (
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

        {approval === 'PENDIENTE' && (
          <>
            <button
              disabled={busy != null}
              onClick={() => void approve()}
              className={`${btn.success} w-full font-semibold`}
            >
              {busy === 'Reporte aprobado' ? 'Aprobando…' : 'Aprobar reporte'}
            </button>
            {!showReject ? (
              <button
                disabled={busy != null}
                onClick={() => setShowReject(true)}
                className={`${btn.dangerSoft} w-full`}
              >
                Rechazar…
              </button>
            ) : (
              <div className="rounded-md border border-danger-border p-3">
                <label
                  htmlFor="motivo"
                  className="mb-1.5 block text-sm font-medium text-ink-soft"
                >
                  Motivo (interno, opcional)
                </label>
                <textarea
                  id="motivo"
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  className="mb-2 min-h-16 w-full rounded-md border border-border-strong bg-surface p-2 text-sm text-ink focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring"
                />
                <div className="flex gap-2">
                  <button
                    disabled={busy != null}
                    onClick={() =>
                      call(
                        `admin/reports/${reportId}/reject`,
                        'Reporte rechazado',
                        { reason: rejectReason || undefined },
                        true,
                      )
                    }
                    className={`${btn.danger} flex-1`}
                  >
                    {busy === 'Reporte rechazado'
                      ? 'Rechazando…'
                      : 'Confirmar rechazo'}
                  </button>
                  <button
                    onClick={() => setShowReject(false)}
                    className={btn.ghost}
                  >
                    Cancelar
                  </button>
                </div>
                <p className="mt-2 text-xs text-ink-muted">
                  El reporte se ocultará del portal público.
                </p>
              </div>
            )}
          </>
        )}

        {approval === 'APROBADO' && caseState === null && (
          <button
            ref={nextActionRef}
            disabled={busy != null}
            onClick={() =>
              call(
                `admin/reports/${reportId}/case-state`,
                'Caso en proceso',
                { caseState: 'EN_PROCESO' },
                true,
              )
            }
            className={`${btn.primary} w-full`}
          >
            {busy === 'Caso en proceso'
              ? 'Guardando…'
              : 'Iniciar gestión (En proceso)'}
          </button>
        )}

        {approval === 'APROBADO' && caseState === 'EN_PROCESO' && (
          <>
            <button
              ref={nextActionRef}
              disabled={busy != null}
              onClick={() =>
                call(
                  `admin/reports/${reportId}/case-state`,
                  'Caso concluido',
                  { caseState: 'CONCLUIDO' },
                  true,
                )
              }
              className={`${btn.success} w-full font-semibold`}
            >
              {busy === 'Caso concluido' ? 'Guardando…' : 'Marcar concluido'}
            </button>
            <button
              disabled={busy != null}
              onClick={() =>
                call(
                  `admin/reports/${reportId}/case-state`,
                  'Caso no concluido',
                  { caseState: 'NO_CONCLUIDO' },
                  true,
                )
              }
              className={`${btn.outline} w-full`}
            >
              {busy === 'Caso no concluido'
                ? 'Guardando…'
                : 'Marcar no concluido'}
            </button>
          </>
        )}

        {approval === 'RECHAZADO' && (
          <p className="text-sm text-ink-muted">
            Reporte rechazado — oculto del portal público.
          </p>
        )}
        {approval === 'APROBADO' &&
          (caseState === 'CONCLUIDO' || caseState === 'NO_CONCLUIDO') && (
            <p className="text-sm text-ink-muted">
              Caso cerrado (
              {caseState === 'CONCLUIDO' ? 'concluido' : 'no concluido'}). El
              estado ya es visible en el portal público.
            </p>
          )}

        {done && (
          <p className="flex items-center gap-1.5 text-sm font-medium text-success-ink">
            <IconCheck className="size-4" />
            {done}
          </p>
        )}
        {error && (
          <p className="flex items-start gap-1.5 text-sm font-medium text-danger-ink">
            <IconAlert className="mt-0.5 size-4 shrink-0" />
            {error}
          </p>
        )}
      </div>
    </section>
  );
}
