'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function ResolveCorrection({ id }: { id: string }) {
  const router = useRouter();
  const [state, setState] = useState<'idle' | 'busy' | 'error'>('idle');
  return (
    <span className="inline-flex items-center gap-2">
      <button
        disabled={state === 'busy'}
        onClick={async () => {
          setState('busy');
          try {
            const res = await fetch(
              `/api/bo/admin/directories/corrections/${id}/resolve`,
              { method: 'POST' },
            );
            if (!res.ok) throw new Error();
            router.refresh();
          } catch {
            setState('error');
          }
        }}
        className="rounded-md border border-border-strong bg-surface px-2.5 py-1 text-xs font-medium text-ink-soft hover:bg-surface-soft disabled:opacity-50"
      >
        {state === 'busy' ? 'Guardando…' : 'Marcar resuelta'}
      </button>
      {state === 'error' && (
        <span className="text-xs font-medium text-danger-ink">
          No se pudo guardar
        </span>
      )}
    </span>
  );
}
