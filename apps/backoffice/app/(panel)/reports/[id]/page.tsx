import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import {
  FIELD_LABELS,
  NOTIFICATION_EVENT_LABELS,
  NOTIFICATION_STATUS_LABELS,
  TRANSITION_VALUE_LABELS,
  TYPE_LABELS,
  fmtDate,
} from '@/lib/labels';
import { IconChevronLeft, IconLock } from '@/components/icons';
import {
  ApprovalBadge,
  Card,
  CaseBadge,
  StatusBadge,
} from '@/components/ui';
import { ReportActions } from './report-actions';
import { RetryButton } from './retry-button';

interface Detail {
  id: string;
  publicId: string;
  type: string;
  description: string;
  species: string | null;
  breed: string | null;
  color: string | null;
  size: string | null;
  tagId: string | null;
  hasOffspring: string;
  incidentAt: string;
  lat: number;
  lng: number;
  address: string;
  city: string | null;
  province: string | null;
  postalCode: string | null;
  reference: string | null;
  zone: string;
  systemState: string;
  approval: string;
  caseState: string | null;
  rejectReason: string | null;
  publicState: string | null;
  createdAt: string;
  contact: {
    wantsNotifications: boolean;
    cedula: string | null;
    fullName: string | null;
    email: string | null;
    phone: string | null;
    consentAccepted: boolean;
    consentAt: string | null;
  } | null;
  evidence: { id: string; filename: string; mimeType: string; sizeBytes: number }[];
  notifications: {
    id: string;
    channel: string;
    event: string;
    recipient: string;
    status: string;
    attempts: number;
    lastError: string | null;
    createdAt: string;
  }[];
  transitions: {
    id: string;
    field: string;
    fromValue: string | null;
    toValue: string;
    actorId: string | null;
    createdAt: string;
  }[];
}

const OFFSPRING_LABELS: Record<string, string> = {
  SI: 'Sí',
  NO: 'No',
  NO_SE: 'No sé',
};

// Par etiqueta-valor pegado a la izquierda (UX-AUDIT P1-11)
function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex gap-4 py-2.5 text-sm">
      <span className="w-40 shrink-0 text-ink-muted">{label}</span>
      <span className="min-w-0 font-medium text-ink">
        {value ?? <span className="font-normal text-ink-disabled">—</span>}
      </span>
    </div>
  );
}

function PiiBadge({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-warning-border bg-warning-soft px-2 py-0.5 text-[11px] font-medium text-warning-ink">
      <IconLock className="size-3" />
      {children}
    </span>
  );
}

function transitionDot(field: string, toValue: string): string {
  if (toValue === 'APROBADO' || toValue === 'CONCLUIDO') return 'bg-success';
  if (toValue === 'RECHAZADO' || toValue === 'FALLIDO') return 'bg-danger';
  if (toValue === 'EN_PROCESO') return 'bg-info';
  return 'bg-neutral-border';
}

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const r = await apiFetch<Detail>(`/admin/reports/${id}`);

  const anonymous = !r.contact;
  const noEvidence = r.evidence.length === 0;

  return (
    <div className="mx-auto max-w-[1200px]">
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-sm font-medium text-link hover:underline"
        >
          <IconChevronLeft className="size-4" />
          Reportes
        </Link>
        <h1 className="font-mono text-xl font-semibold text-ink">
          {r.publicId}
        </h1>
        <ApprovalBadge value={r.approval} />
        {r.caseState && <CaseBadge value={r.caseState} />}
        <span className="text-sm text-ink-muted">
          {TYPE_LABELS[r.type] ?? r.type}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card title="Incidente">
            <div className="divide-y divide-border">
              <div className="pb-3">
                <p className="mb-1 text-sm text-ink-muted">Descripción</p>
                <p className="text-sm leading-6 text-ink">{r.description}</p>
              </div>
              <Row label="Tipo" value={TYPE_LABELS[r.type]} />
              <Row label="Especie" value={r.species} />
              <Row label="Raza" value={r.breed} />
              <Row label="Color" value={r.color} />
              <Row label="Tamaño" value={r.size} />
              <Row label="Placa / ID" value={r.tagId} />
              <Row label="¿Crías?" value={OFFSPRING_LABELS[r.hasOffspring]} />
              <Row label="Fecha del incidente" value={fmtDate(r.incidentAt)} />
              <Row label="Reportado" value={fmtDate(r.createdAt)} />
            </div>
          </Card>

          <Card
            title="Ubicación"
            meta={<PiiBadge>Exacta — uso interno, no publicable</PiiBadge>}
          >
            <div className="divide-y divide-border">
              <Row
                label="Coordenadas"
                value={
                  <a
                    className="font-mono text-[13px] text-link hover:underline"
                    href={`https://www.google.com/maps?q=${r.lat},${r.lng}`}
                    target="_blank"
                  >
                    {r.lat.toFixed(5)}, {r.lng.toFixed(5)}
                  </a>
                }
              />
              <Row label="Dirección" value={r.address} />
              <Row label="Ciudad" value={r.city} />
              <Row label="Provincia" value={r.province} />
              <Row label="Referencia" value={r.reference} />
              <Row
                label="Zona pública"
                value={
                  <>
                    {r.zone}{' '}
                    <span className="font-normal text-ink-muted">
                      (esto es lo único que ve la ciudadanía)
                    </span>
                  </>
                }
              />
            </div>
          </Card>

          <Card
            title="Evidencia"
            meta={<PiiBadge>Nunca se publica</PiiBadge>}
          >
            {noEvidence ? (
              <p className="text-sm text-ink-muted">
                Este reporte no incluye evidencia adjunta.
              </p>
            ) : (
              <div className="flex flex-wrap gap-3">
                {r.evidence.map((e) =>
                  e.mimeType.startsWith('image/') ? (
                    <a
                      key={e.id}
                      href={`/api/bo/admin/reports/${r.id}/evidence/${e.id}`}
                      target="_blank"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={`/api/bo/admin/reports/${r.id}/evidence/${e.id}`}
                        alt={e.filename}
                        className="h-28 w-28 rounded-md border border-border object-cover"
                      />
                    </a>
                  ) : (
                    <a
                      key={e.id}
                      href={`/api/bo/admin/reports/${r.id}/evidence/${e.id}`}
                      target="_blank"
                      className="flex h-28 w-28 items-center justify-center rounded-md border border-border p-2 text-center text-xs font-medium text-link hover:underline"
                    >
                      ▶ {e.filename}
                    </a>
                  ),
                )}
              </div>
            )}
          </Card>

          <Card title="Historial de estados">
            <div className="relative space-y-5 pl-6 before:absolute before:bottom-1 before:left-[7px] before:top-1 before:w-px before:bg-border">
              {r.transitions.map((t) => (
                <div key={t.id} className="relative">
                  <span
                    className={`absolute -left-6 top-1 grid size-[15px] place-items-center rounded-full border-2 border-surface ${transitionDot(t.field, t.toValue)}`}
                  />
                  <p className="flex flex-wrap items-baseline gap-x-2 text-sm">
                    <span className="text-ink-muted">
                      {FIELD_LABELS[t.field] ?? t.field}:
                    </span>
                    <span className="font-medium text-ink">
                      {t.fromValue
                        ? `${TRANSITION_VALUE_LABELS[t.fromValue] ?? t.fromValue} → `
                        : ''}
                      {TRANSITION_VALUE_LABELS[t.toValue] ?? t.toValue}
                    </span>
                    <span className="text-ink-muted">
                      {t.actorId ? 'por administración' : 'por el sistema'}
                    </span>
                  </p>
                  <p className="text-xs text-ink-muted tabular-nums">
                    {fmtDate(t.createdAt)}
                  </p>
                </div>
              ))}
            </div>
            {r.rejectReason && (
              <div className="mt-4 rounded-md border border-border bg-surface-soft px-3 py-2 text-[13px] text-ink-soft">
                <span className="font-medium">Motivo de rechazo:</span>{' '}
                {r.rejectReason}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <ReportActions
            reportId={r.id}
            approval={r.approval}
            caseState={r.caseState}
            warnings={[
              ...(noEvidence ? ['Sin evidencia adjunta'] : []),
              ...(anonymous ? ['Reporte anónimo (sin contacto)'] : []),
            ]}
          />

          <Card title="Contacto" meta={<PiiBadge>PII</PiiBadge>}>
            {!r.contact ? (
              <p className="text-sm text-ink-muted">
                Reporte anónimo: sin datos de contacto.
              </p>
            ) : (
              <div className="divide-y divide-border">
                <Row label="Nombre" value={r.contact.fullName} />
                <Row label="Cédula" value={r.contact.cedula} />
                <Row
                  label="Email"
                  value={
                    r.contact.email ? (
                      <a
                        href={`mailto:${r.contact.email}`}
                        className="text-link hover:underline"
                      >
                        {r.contact.email}
                      </a>
                    ) : null
                  }
                />
                <Row label="Teléfono" value={r.contact.phone} />
                <Row
                  label="Notificaciones"
                  value={r.contact.wantsNotifications ? 'Sí' : 'No'}
                />
                <Row
                  label="Consentimiento"
                  value={
                    r.contact.consentAccepted
                      ? `Sí${r.contact.consentAt ? ` (${fmtDate(r.contact.consentAt)})` : ''}`
                      : 'No'
                  }
                />
              </div>
            )}
          </Card>

          <Card
            title="Notificaciones"
            meta={r.notifications.length > 0 ? r.notifications.length : undefined}
          >
            {r.notifications.length === 0 ? (
              <p className="text-sm text-ink-muted">
                Sin notificaciones enviadas.
              </p>
            ) : (
              <ul className="space-y-3">
                {r.notifications.map((n) => (
                  <li
                    key={n.id}
                    className="rounded-md border border-border p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-ink">
                        {n.channel === 'EMAIL' ? 'Email' : 'WhatsApp'} ·{' '}
                        {NOTIFICATION_EVENT_LABELS[n.event] ?? n.event}
                      </span>
                      <StatusBadge
                        tone={
                          n.status === 'ENVIADA'
                            ? 'success'
                            : n.status === 'FALLIDA'
                              ? 'danger'
                              : 'warning'
                        }
                      >
                        {NOTIFICATION_STATUS_LABELS[n.status] ?? n.status}
                      </StatusBadge>
                    </div>
                    <p className="mt-1 text-xs text-ink-muted">
                      {n.recipient} · {n.attempts} intento
                      {n.attempts === 1 ? '' : 's'} · {fmtDate(n.createdAt)}
                    </p>
                    {n.lastError && (
                      <p className="mt-1 text-xs font-medium text-danger-ink">
                        {n.lastError}
                      </p>
                    )}
                    {n.status === 'FALLIDA' && (
                      <RetryButton notificationId={n.id} />
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
