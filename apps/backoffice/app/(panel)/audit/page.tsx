import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import { ACTION_LABELS, TRANSITION_VALUE_LABELS, fmtDate } from '@/lib/labels';
import { EmptyState } from '@/components/ui';

interface AuditRow {
  id: string;
  actorEmail: string;
  action: string;
  reportId: string | null;
  detail: Record<string, unknown> | null;
  createdAt: string;
}

interface AuditResponse {
  total: number;
  page: number;
  pageSize: number;
  items: AuditRow[];
}

// Detalle en lenguaje del operador (UX-AUDIT P2-13)
function humanDetail(a: AuditRow): React.ReactNode {
  const d = a.detail ?? {};
  const publicId = typeof d.publicId === 'string' ? d.publicId : null;
  const parts: React.ReactNode[] = [];

  if (publicId && a.reportId) {
    parts.push(
      <Link
        key="id"
        href={`/reports/${a.reportId}`}
        className="font-mono text-[13px] font-medium text-link hover:underline"
      >
        {publicId}
      </Link>,
    );
  }
  if (typeof d.from !== 'undefined' || typeof d.to !== 'undefined') {
    const from = d.from ? (TRANSITION_VALUE_LABELS[String(d.from)] ?? d.from) : null;
    const to = d.to ? (TRANSITION_VALUE_LABELS[String(d.to)] ?? d.to) : null;
    parts.push(
      <span key="fromto">
        {from ? `${from} → ` : ''}
        <span className="font-medium">{String(to ?? '')}</span>
      </span>,
    );
  }
  if (typeof d.reason === 'string' && d.reason) {
    parts.push(<span key="reason">Motivo: {d.reason}</span>);
  }
  if (typeof d.count === 'number') {
    parts.push(<span key="count">{d.count} archivo(s)</span>);
  }
  const result = d.result as { name?: string } | undefined;
  if (result?.name) {
    parts.push(<span key="name">“{result.name}”</span>);
  }

  if (parts.length === 0) return <span className="text-ink-disabled">—</span>;
  return (
    <span className="inline-flex flex-wrap items-baseline gap-x-2">
      {parts}
    </span>
  );
}

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = Math.max(1, Number(sp.page ?? '1') || 1);
  const data = await apiFetch<AuditResponse>(
    `/admin/audit?page=${page}&pageSize=50`,
  );
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));

  return (
    <div>
      <p className="mb-4 text-sm text-ink-muted">
        Registro permanente de acciones administrativas — {data.total} registro
        {data.total === 1 ? '' : 's'}.
      </p>
      <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-[--shadow-card]">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-ink">
            <thead className="bg-app">
              <tr>
                {['Fecha', 'Administrador', 'Acción', 'Detalle', ''].map(
                  (h, i) => (
                    <th
                      key={i}
                      scope="col"
                      className="whitespace-nowrap border-b border-border px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wider text-ink-muted"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {data.items.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    <EmptyState title="Sin registros de auditoría" />
                  </td>
                </tr>
              )}
              {data.items.map((a) => (
                <tr
                  key={a.id}
                  className="border-b border-border align-middle odd:bg-surface-zebra last:border-0 hover:bg-surface-soft"
                >
                  <td className="whitespace-nowrap px-4 py-2.5 text-ink-muted tabular-nums">
                    {fmtDate(a.createdAt)}
                  </td>
                  <td className="px-4 py-2.5 text-ink-soft">{a.actorEmail}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium">
                    {ACTION_LABELS[a.action] ?? a.action}
                  </td>
                  <td className="max-w-[420px] px-4 py-2.5 text-ink-soft">
                    {humanDetail(a)}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {a.detail && (
                      <details className="inline-block text-left">
                        <summary className="cursor-pointer select-none text-xs font-medium text-ink-muted hover:text-ink">
                          JSON
                        </summary>
                        <pre className="absolute right-8 z-10 mt-1 max-w-[480px] overflow-x-auto rounded-md border border-border bg-surface p-3 font-mono text-xs text-ink-soft shadow-[--shadow-card]">
                          {JSON.stringify(a.detail, null, 2)}
                        </pre>
                      </details>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-[13px] text-ink-muted">
          <span>
            Página {page} de {pages}
          </span>
          <span className="flex gap-2">
            {page > 1 && (
              <Link
                href={`/audit?page=${page - 1}`}
                className="rounded-md border border-border-strong px-3 py-1.5 font-medium text-ink-soft hover:bg-surface-soft"
              >
                Anterior
              </Link>
            )}
            {page < pages && (
              <Link
                href={`/audit?page=${page + 1}`}
                className="rounded-md border border-border-strong px-3 py-1.5 font-medium text-ink-soft hover:bg-surface-soft"
              >
                Siguiente
              </Link>
            )}
          </span>
        </div>
      </div>
    </div>
  );
}
