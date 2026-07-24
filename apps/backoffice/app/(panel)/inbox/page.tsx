import { apiFetch } from '@/lib/api';
import { fmtDate, fmtRelative } from '@/lib/labels';
import { IconCheck } from '@/components/icons';
import { Card, EmptyState, StatusBadge } from '@/components/ui';
import { ResolveButton } from './resolve-button';

interface ContactMessage {
  id: string;
  email: string;
  message: string;
  status: string;
  createdAt: string;
}

interface Suggestion {
  id: string;
  name: string;
  category: string | null;
  contact: string | null;
  message: string | null;
  status: string;
  createdAt: string;
}

const CATEGORY_LABELS: Record<string, string> = {
  ALBERGUE: 'Albergue',
  CLINICA: 'Clínica veterinaria',
  REFUGIO_ADOPCION: 'Refugio / adopción',
  OTRO: 'Otro',
};

function StateBadge({ status }: { status: string }) {
  return status === 'PENDIENTE' ? (
    <StatusBadge tone="warning">
      <span className="size-1.5 rounded-full bg-current opacity-80" />
      Pendiente
    </StatusBadge>
  ) : (
    <StatusBadge tone="success">
      <IconCheck className="size-3" />
      Resuelta
    </StatusBadge>
  );
}

export default async function InboxPage() {
  const [messages, suggestions] = await Promise.all([
    apiFetch<ContactMessage[]>('/admin/inbox/contact-messages'),
    apiFetch<Suggestion[]>('/admin/inbox/institution-suggestions'),
  ]);

  const pendingM = messages.filter((m) => m.status === 'PENDIENTE').length;
  const pendingS = suggestions.filter((s) => s.status === 'PENDIENTE').length;

  return (
    <div className="space-y-6">
      <Card
        title="Consultas ciudadanas (FAQ)"
        meta={`${pendingM} pendiente${pendingM === 1 ? '' : 's'}`}
      >
        {messages.length === 0 ? (
          <EmptyState
            title="Sin consultas"
            description="Las preguntas enviadas desde la página de FAQ del portal aparecerán aquí."
          />
        ) : (
          <ul className="space-y-3">
            {messages.map((m) => (
              <li
                key={m.id}
                className={`rounded-md border p-3 ${
                  m.status === 'PENDIENTE'
                    ? 'border-warning-border bg-warning-soft/60'
                    : 'border-border bg-surface'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <a
                      href={`mailto:${m.email}?subject=${encodeURIComponent('Re: tu consulta en Portal ALFA')}`}
                      className="text-sm font-medium text-link hover:underline"
                    >
                      {m.email}
                    </a>
                    <StateBadge status={m.status} />
                  </span>
                  <span
                    className="text-xs text-ink-muted tabular-nums"
                    title={fmtDate(m.createdAt)}
                  >
                    {fmtRelative(m.createdAt)}
                  </span>
                </div>
                <p className="my-2 text-sm leading-6 text-ink">{m.message}</p>
                {m.status === 'PENDIENTE' && (
                  <ResolveButton
                    path={`admin/inbox/contact-messages/${m.id}/resolve`}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card
        title="Recomendaciones de instituciones"
        meta={`${pendingS} pendiente${pendingS === 1 ? '' : 's'}`}
      >
        {suggestions.length === 0 ? (
          <EmptyState
            title="Sin recomendaciones"
            description='Las instituciones recomendadas desde "Directorios" del portal aparecerán aquí.'
          />
        ) : (
          <ul className="space-y-3">
            {suggestions.map((s) => (
              <li
                key={s.id}
                className={`rounded-md border p-3 ${
                  s.status === 'PENDIENTE'
                    ? 'border-warning-border bg-warning-soft/60'
                    : 'border-border bg-surface'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-medium text-ink">
                      {s.name}
                    </span>
                    {s.category && (
                      <StatusBadge tone="neutral">
                        {CATEGORY_LABELS[s.category] ?? s.category}
                      </StatusBadge>
                    )}
                    <StateBadge status={s.status} />
                  </span>
                  <span
                    className="text-xs text-ink-muted tabular-nums"
                    title={fmtDate(s.createdAt)}
                  >
                    {fmtRelative(s.createdAt)}
                  </span>
                </div>
                {s.contact && (
                  <p className="mt-1 text-xs text-ink-muted">
                    Contacto: {s.contact}
                  </p>
                )}
                {s.message && (
                  <p className="my-2 text-sm leading-6 text-ink">{s.message}</p>
                )}
                {s.status === 'PENDIENTE' && (
                  <ResolveButton
                    path={`admin/inbox/institution-suggestions/${s.id}/resolve`}
                  />
                )}
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
