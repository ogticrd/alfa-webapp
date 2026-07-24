import Link from 'next/link';
import { apiFetch } from '@/lib/api';
import {
  PRIORITY_TYPES,
  TYPE_LABELS,
  fmtDate,
  fmtRelative,
} from '@/lib/labels';
import { IconAlert, IconPaperclip, IconSearch } from '@/components/icons';
import { ApprovalBadge, CaseBadge, EmptyState } from '@/components/ui';

interface ReportRow {
  id: string;
  publicId: string;
  type: string;
  approval: string;
  caseState: string | null;
  zone: string;
  createdAt: string;
  contact: { wantsNotifications: boolean; email: string | null } | null;
  _count: { evidence: number; notifications: number };
}

interface ListResponse {
  total: number;
  page: number;
  pageSize: number;
  items: ReportRow[];
}

const TABS = [
  { key: 'PENDIENTE', label: 'Pendientes' },
  { key: 'APROBADO', label: 'Aprobados' },
  { key: 'RECHAZADO', label: 'Rechazados' },
  { key: '', label: 'Todos' },
];

export default async function InboxPage({
  searchParams,
}: {
  searchParams: Promise<{ approval?: string; page?: string; search?: string }>;
}) {
  const sp = await searchParams;
  // Cola de triaje: la vista por defecto es Pendientes (UX-AUDIT P0-5)
  const approval = sp.approval ?? 'PENDIENTE';
  const page = Number(sp.page ?? '1');
  const qs = new URLSearchParams();
  if (approval) qs.set('approval', approval);
  if (sp.search) qs.set('search', sp.search);
  qs.set('page', String(page));
  qs.set('pageSize', '20');

  // Lista + contadores por tab en paralelo
  const [data, ...tabCounts] = await Promise.all([
    apiFetch<ListResponse>(`/admin/reports?${qs}`),
    ...TABS.map((t) =>
      apiFetch<ListResponse>(
        `/admin/reports?pageSize=1${t.key ? `&approval=${t.key}` : ''}`,
      ),
    ),
  ]);
  const counts = Object.fromEntries(
    TABS.map((t, i) => [t.key, tabCounts[i].total]),
  );
  const pages = Math.max(1, Math.ceil(data.total / data.pageSize));

  const tabHref = (key: string) => {
    const p = new URLSearchParams();
    p.set('approval', key);
    if (sp.search) p.set('search', sp.search);
    return `/?${p.toString()}`;
  };

  return (
    <div>
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {TABS.map((t) => {
          const active = approval === t.key;
          return (
            <Link
              key={t.label}
              href={tabHref(t.key)}
              aria-current={active ? 'page' : undefined}
              className={
                active
                  ? 'h-8 rounded-full bg-primary px-3.5 text-[13px] font-medium leading-8 text-primary-foreground'
                  : 'h-8 rounded-full border border-border-strong bg-surface px-3.5 text-[13px] font-medium leading-8 text-ink-soft hover:bg-surface-soft'
              }
            >
              {t.label} ({counts[t.key]})
            </Link>
          );
        })}

        <form className="ml-auto flex items-center gap-2" action="/">
          <input type="hidden" name="approval" value={approval} />
          <div className="relative">
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-muted" />
            <input
              name="search"
              aria-label="Buscar reportes"
              defaultValue={sp.search ?? ''}
              placeholder="ID, descripción, zona…"
              className="h-9 w-64 rounded-md border border-border-strong bg-surface pl-9 pr-3 text-sm text-ink placeholder:text-ink-muted focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring"
            />
          </div>
          <button
            type="submit"
            className="h-9 rounded-md bg-primary px-3.5 font-sans text-[13px] font-medium text-primary-foreground hover:bg-primary-hover"
          >
            Buscar
          </button>
        </form>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-[--shadow-card]">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-ink">
            <thead className="bg-app">
              <tr>
                {['ID', 'Tipo', 'Zona', 'Aprobación', 'Caso', 'Evid.', 'Recibido'].map(
                  (h) => (
                    <th
                      key={h}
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
                  <td colSpan={7}>
                    <EmptyState
                      title="Sin reportes en esta vista"
                      description={
                        sp.search
                          ? 'Prueba con otros términos o limpia la búsqueda.'
                          : approval === 'PENDIENTE'
                            ? 'No hay reportes pendientes de revisión. ¡Bandeja al día!'
                            : 'Aún no hay reportes con este estado.'
                      }
                    />
                  </td>
                </tr>
              )}
              {data.items.map((r) => {
                const priority = PRIORITY_TYPES.has(r.type);
                return (
                  <tr
                    key={r.id}
                    className={`relative border-b border-border transition-colors last:border-0 hover:bg-surface-soft ${
                      priority ? 'border-l-[3px] border-l-danger' : ''
                    }`}
                  >
                    <td className="px-4 py-3 align-middle">
                      {/* Link estirado: toda la fila navega (UX-AUDIT P0-5) */}
                      <Link
                        href={`/reports/${r.id}`}
                        className="font-mono text-[13px] font-medium text-link after:absolute after:inset-0 hover:underline"
                      >
                        {r.publicId}
                      </Link>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 align-middle">
                      <span className="inline-flex items-center gap-1.5">
                        {priority && (
                          <IconAlert className="size-4 text-danger" />
                        )}
                        <span className={priority ? 'font-medium' : ''}>
                          {TYPE_LABELS[r.type] ?? r.type}
                        </span>
                      </span>
                    </td>
                    <td className="px-4 py-3 align-middle text-ink-soft">
                      {r.zone}
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <ApprovalBadge value={r.approval} />
                    </td>
                    <td className="px-4 py-3 align-middle">
                      <CaseBadge value={r.caseState} />
                    </td>
                    <td className="px-4 py-3 align-middle">
                      {r._count.evidence > 0 ? (
                        <span className="inline-flex items-center gap-1 font-medium text-ink">
                          <IconPaperclip className="size-3.5 text-ink-muted" />
                          {r._count.evidence}
                        </span>
                      ) : (
                        <span className="text-ink-disabled">—</span>
                      )}
                    </td>
                    <td
                      className="whitespace-nowrap px-4 py-3 align-middle text-ink-muted tabular-nums"
                      title={fmtDate(r.createdAt)}
                    >
                      {fmtRelative(r.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex items-center justify-between border-t border-border px-4 py-3 text-[13px] text-ink-muted">
          <span>
            {data.total} reporte{data.total === 1 ? '' : 's'}
          </span>
          {pages > 1 && (
            <span className="flex items-center gap-2">
              {page > 1 && (
                <Link
                  href={`/?${new URLSearchParams({ approval, ...(sp.search ? { search: sp.search } : {}), page: String(page - 1) })}`}
                  className="rounded-md border border-border-strong px-3 py-1.5 font-medium text-ink-soft hover:bg-surface-soft"
                >
                  Anterior
                </Link>
              )}
              <span>
                Página {page} de {pages}
              </span>
              {page < pages && (
                <Link
                  href={`/?${new URLSearchParams({ approval, ...(sp.search ? { search: sp.search } : {}), page: String(page + 1) })}`}
                  className="rounded-md border border-border-strong px-3 py-1.5 font-medium text-ink-soft hover:bg-surface-soft"
                >
                  Siguiente
                </Link>
              )}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
