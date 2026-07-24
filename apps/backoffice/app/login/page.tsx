'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { IconAlert, IconPaw } from '@/components/icons';
import { btn, inputCls, labelCls } from '@/components/ui';

// Blobs orgánicos crema en esquinas, según la referencia de Figma (nodo 1:11)
function CornerBlob({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 261 204"
      fill="none"
      aria-hidden
      className={className}
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M0 0h261c-40 90-105 65-130 140-18 55-80 50-131 64V0z"
        fill="#efe5d3"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await fetch('/api/session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (res.ok) {
      router.push('/');
      router.refresh();
    } else {
      setError('Credenciales inválidas. Verifica tu correo y contraseña.');
    }
  }

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden bg-white p-4">
      <CornerBlob className="absolute -left-16 -top-16 w-[340px]" />
      <CornerBlob className="absolute -bottom-16 -right-16 w-[340px] rotate-180" />

      <form
        onSubmit={submit}
        className="relative w-full max-w-sm rounded-lg border border-border bg-surface p-8 shadow-[--shadow-card]"
      >
        <div className="mb-8 text-center">
          <IconPaw className="mx-auto size-10 text-primary" />
          <h1 className="mt-2 font-sans text-2xl font-bold tracking-[0.25em] text-ink">
            ALFA
          </h1>
          <p className="mt-1 text-sm text-ink-muted">
            Backoffice · Acceso exclusivo Administración LASO
          </p>
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="email" className={labelCls}>
              Correo
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label htmlFor="password" className={labelCls}>
              Contraseña
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        {error && (
          <div className="mt-4 flex items-start gap-2 rounded-md border border-danger-border bg-danger-soft px-3 py-2 text-sm text-danger-ink">
            <IconAlert className="mt-0.5 size-4 shrink-0" />
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className={`${btn.primary} mt-6 h-10 w-full`}
        >
          {loading ? 'Entrando…' : 'Entrar'}
        </button>
      </form>
    </main>
  );
}
