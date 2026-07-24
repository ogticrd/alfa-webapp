'use client';

// Anuncio de resultados a lectores de pantalla (WCAG 4.1.3 Status Messages).
// El confirm() nativo se anunciaba solo; al sustituirlo por un modal propio hay
// que devolver ese anuncio a mano o la migración es una regresión para AT.
// Los mensajes visibles en pantalla siguen siendo la fuente visual: esto solo
// cubre lo que un lector de pantalla no percibiría de un <p> que aparece.

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';

type Tone = 'status' | 'alert';
type AnnounceFn = (message: string, tone?: Tone) => void;

const AnnouncerContext = createContext<AnnounceFn | null>(null);

export function useAnnounce(): AnnounceFn {
  const announce = useContext(AnnouncerContext);
  if (!announce) {
    throw new Error('useAnnounce() requiere <Announcer> (montado en panel-shell.tsx).');
  }
  return announce;
}

export function Announcer({ children }: { children: React.ReactNode }) {
  const [polite, setPolite] = useState('');
  const [assertive, setAssertive] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const announce = useCallback<AnnounceFn>((message, tone = 'status') => {
    if (timer.current) clearTimeout(timer.current);
    // Vaciar y reasignar en el siguiente tick: si el texto es idéntico al
    // anterior, los lectores de pantalla no vuelven a anunciarlo.
    setPolite('');
    setAssertive('');
    timer.current = setTimeout(
      () => (tone === 'alert' ? setAssertive(message) : setPolite(message)),
      120,
    );
  }, []);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  return (
    <AnnouncerContext value={announce}>
      {children}
      {/* Montadas vacías desde el primer render: una live region que aparece
          junto con su contenido no se anuncia de forma fiable. */}
      <div className="sr-only" role="status" aria-live="polite" aria-atomic="true">
        {polite}
      </div>
      <div className="sr-only" role="alert" aria-live="assertive" aria-atomic="true">
        {assertive}
      </div>
    </AnnouncerContext>
  );
}
