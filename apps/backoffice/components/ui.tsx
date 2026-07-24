// Componentes compartidos del sistema visual (VISUAL-SPEC 3.x).
import {
  APPROVAL_BADGE,
  APPROVAL_LABELS,
  BADGE_BASE,
  CASE_BADGE,
  CASE_LABELS,
} from '@/lib/labels';
import { IconCheck, IconPaw, IconX } from './icons';

// ─── Botones (clases, VISUAL-SPEC 3.4) ──────────────────────────────────

const BTN_BASE =
  'inline-flex items-center justify-center gap-2 h-9 px-4 rounded-md text-sm font-medium font-sans transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50';

export const btn = {
  primary: `${BTN_BASE} bg-primary text-primary-foreground hover:bg-primary-hover`,
  outline: `${BTN_BASE} bg-surface text-ink-soft border border-border-strong hover:bg-surface-soft hover:text-ink`,
  tonal: `${BTN_BASE} bg-secondary text-primary hover:bg-[#e9dcc5]`,
  danger: `${BTN_BASE} bg-danger text-white hover:bg-danger-ink`,
  dangerSoft: `${BTN_BASE} bg-danger-soft text-danger-ink border border-danger-border hover:bg-[#f6d9d2]`,
  success: `${BTN_BASE} bg-success text-white hover:bg-[#166534]`,
  ghost: `${BTN_BASE} text-ink-soft hover:bg-[#2b1a10]/5 hover:text-ink`,
  compact: 'h-8 px-3 text-[13px]',
};

// ─── Badges de estado (siempre texto + icono/punto, UX-AUDIT P1-6) ──────

export function ApprovalBadge({ value }: { value: string }) {
  return (
    <span className={`${BADGE_BASE} ${APPROVAL_BADGE[value] ?? ''}`}>
      {value === 'APROBADO' ? (
        <IconCheck className="size-3" />
      ) : value === 'RECHAZADO' ? (
        <IconX className="size-3" />
      ) : (
        <span className="size-1.5 rounded-full bg-current opacity-80" />
      )}
      {APPROVAL_LABELS[value] ?? value}
    </span>
  );
}

export function CaseBadge({ value }: { value: string | null }) {
  if (!value) return <span className="text-ink-disabled">—</span>;
  return (
    <span className={`${BADGE_BASE} ${CASE_BADGE[value] ?? ''}`}>
      {value === 'CONCLUIDO' ? (
        <IconCheck className="size-3" />
      ) : (
        <span className="size-1.5 rounded-full bg-current opacity-80" />
      )}
      {CASE_LABELS[value] ?? value}
    </span>
  );
}

export function StatusBadge({
  tone,
  children,
}: {
  tone: 'warning' | 'success' | 'danger' | 'info' | 'neutral';
  children: React.ReactNode;
}) {
  const tones: Record<string, string> = {
    warning: 'bg-warning-soft text-warning-ink border-warning-border',
    success: 'bg-success-soft text-success-ink border-success-border',
    danger: 'bg-danger-soft text-danger-ink border-danger-border',
    info: 'bg-info-soft text-info-ink border-info-border',
    neutral: 'bg-neutral-soft text-neutral-ink border-neutral-border',
  };
  return <span className={`${BADGE_BASE} ${tones[tone]}`}>{children}</span>;
}

// ─── Cards ──────────────────────────────────────────────────────────────

export function Card({
  title,
  meta,
  children,
  className = '',
}: {
  title?: React.ReactNode;
  meta?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`bg-surface border border-border rounded-lg shadow-[--shadow-card] ${className}`}
    >
      {title != null && (
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="text-sm font-semibold font-sans text-ink">{title}</h2>
          {meta != null && (
            <span className="text-[13px] text-ink-muted">{meta}</span>
          )}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

// ─── Estado vacío (VISUAL-SPEC 3.8) ─────────────────────────────────────

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center py-14 px-6">
      <div className="size-12 rounded-full bg-secondary grid place-items-center mb-4">
        <IconPaw className="size-6 text-ink-muted" />
      </div>
      <p className="text-sm font-semibold font-sans text-ink-soft">{title}</p>
      {description && (
        <p className="mt-1 text-[13px] text-ink-muted max-w-xs">{description}</p>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

// ─── Inputs (clases, VISUAL-SPEC 3.6) ───────────────────────────────────

export const inputCls =
  'w-full h-10 rounded-md border border-border-strong bg-surface px-3 text-sm text-ink placeholder:text-ink-muted focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1 focus:border-ring transition-shadow disabled:bg-app disabled:text-ink-disabled disabled:border-border';

export const labelCls = 'block text-sm font-medium text-ink-soft mb-1.5';
