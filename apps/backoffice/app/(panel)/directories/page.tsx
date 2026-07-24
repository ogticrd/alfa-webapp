import { apiFetch } from '@/lib/api';
import { CATEGORY_LABELS, fmtDate } from '@/lib/labels';
import { Card } from '@/components/ui';
import { DirectoryManager } from './directory-manager';
import { ResolveCorrection } from './resolve-correction';

export interface DirEntry {
  id: string;
  category: string;
  name: string;
  description: string | null;
  phone: string | null;
  whatsapp: string | null;
  email: string | null;
  website: string | null;
  address: string | null;
  zone: string | null;
  lat: number | null;
  lng: number | null;
  hours: string | null;
  schedule: Record<string, { open: string; close: string } | null> | null;
  tags: string[];
  notes: string | null;
  active: boolean;
  updatedAt: string;
  photos: { id: string; filename: string }[];
  _count: { corrections: number };
}

interface Correction {
  id: string;
  message: string;
  contactEmail: string | null;
  createdAt: string;
  entry: { name: string; category: string };
}

export default async function DirectoriesPage() {
  const [entries, corrections] = await Promise.all([
    apiFetch<DirEntry[]>('/admin/directories'),
    apiFetch<Correction[]>('/admin/directories/corrections/pending'),
  ]);

  return (
    <div className="space-y-6">
      {corrections.length > 0 && (
        <Card
          title="Correcciones reportadas por la ciudadanía"
          meta={`${corrections.length} pendiente${corrections.length === 1 ? '' : 's'}`}
        >
          <ul className="space-y-3">
            {corrections.map((c) => (
              <li
                key={c.id}
                className="rounded-md border border-warning-border bg-warning-soft/60 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium text-ink">
                    {c.entry.name}{' '}
                    <span className="font-normal text-ink-muted">
                      ({CATEGORY_LABELS[c.entry.category]})
                    </span>
                  </p>
                  <span className="text-xs text-ink-muted tabular-nums">
                    {fmtDate(c.createdAt)}
                  </span>
                </div>
                <p className="my-2 text-sm text-ink-soft">{c.message}</p>
                {c.contactEmail && (
                  <p className="mb-2 text-xs text-ink-muted">
                    Reportado por:{' '}
                    <a
                      href={`mailto:${c.contactEmail}`}
                      className="font-medium text-link hover:underline"
                    >
                      {c.contactEmail}
                    </a>
                  </p>
                )}
                <ResolveCorrection id={c.id} />
              </li>
            ))}
          </ul>
        </Card>
      )}

      <DirectoryManager entries={entries} />
    </div>
  );
}
