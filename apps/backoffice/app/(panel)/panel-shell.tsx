'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useState } from 'react';
import { Announcer } from '@/components/announcer';
import { ConfirmProvider } from '@/components/confirm-dialog';
import {
  IconBuilding,
  IconInbox,
  IconLogout,
  IconMail,
  IconMenu,
  IconPaw,
  IconScroll,
  IconX,
} from '@/components/icons';

interface NavItem {
  href: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  count?: number;
}

interface Props {
  admin: { name: string; email: string };
  counts: { reports: number; messages: number };
  children: React.ReactNode;
}

const TITLES: [RegExp, string][] = [
  [/^\/reports\//, 'Detalle del reporte'],
  [/^\/directories/, 'Directorios'],
  [/^\/inbox/, 'Mensajes'],
  [/^\/audit/, 'Auditoría'],
  [/^\/$/, 'Reportes'],
];

function NavLink({
  item,
  active,
  onClick,
}: {
  item: NavItem;
  active: boolean;
  onClick?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      className={`relative flex items-center gap-3 h-10 px-3 rounded-md text-sm font-medium font-sans transition-colors ${
        active
          ? 'bg-sidebar-active text-sidebar-ink before:absolute before:-left-3 before:top-2 before:bottom-2 before:w-[3px] before:rounded-full before:bg-sidebar-accent'
          : 'text-sidebar-muted hover:text-sidebar-ink hover:bg-white/5'
      }`}
    >
      <Icon className="size-5 shrink-0" />
      {item.label}
      {item.count != null && item.count > 0 && (
        <span className="ml-auto text-xs font-semibold bg-sidebar-accent text-sidebar rounded-full px-2 py-0.5">
          {item.count}
        </span>
      )}
    </Link>
  );
}

export function PanelShell({ admin, counts, children }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: 'Operación',
      items: [
        { href: '/', label: 'Reportes', icon: IconInbox, count: counts.reports },
        { href: '/inbox', label: 'Mensajes', icon: IconMail, count: counts.messages },
      ],
    },
    {
      label: 'Gestión',
      items: [{ href: '/directories', label: 'Directorios', icon: IconBuilding }],
    },
    {
      label: 'Sistema',
      items: [{ href: '/audit', label: 'Auditoría', icon: IconScroll }],
    },
  ];

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  const title =
    TITLES.find(([re]) => re.test(pathname))?.[1] ?? 'Backoffice';

  const initials = admin.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();

  async function logout() {
    await fetch('/api/session', { method: 'DELETE' });
    router.push('/login');
  }

  const sidebar = (
    <div className="flex h-full w-60 flex-col bg-sidebar">
      <div className="flex h-16 items-center gap-2.5 border-b border-white/10 px-5">
        <IconPaw className="size-6 text-sidebar-accent" />
        <div className="leading-tight">
          <p className="font-sans text-lg font-bold tracking-[0.2em] text-sidebar-ink">
            ALFA
          </p>
          <p className="text-[11px] text-sidebar-muted">
            Backoffice · Fundación LASO
          </p>
        </div>
        <button
          className="ml-auto text-sidebar-muted hover:text-sidebar-ink lg:hidden"
          onClick={() => setOpen(false)}
          aria-label="Cerrar menú"
        >
          <IconX className="size-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {groups.map((g) => (
          <div key={g.label}>
            <p className="px-3 pt-4 pb-1 text-[11px] font-semibold uppercase tracking-wider text-sidebar-muted/80 first:pt-0">
              {g.label}
            </p>
            <div className="space-y-1">
              {g.items.map((item) => (
                <NavLink
                  key={item.href}
                  item={item}
                  active={isActive(item.href)}
                  onClick={() => setOpen(false)}
                />
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <div className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-white/5">
          <span className="grid size-8 shrink-0 place-items-center rounded-full bg-sidebar-accent text-xs font-semibold text-sidebar">
            {initials}
          </span>
          <span className="min-w-0 flex-1 leading-tight">
            <span className="block truncate text-sm text-sidebar-ink">
              {admin.name}
            </span>
            <span className="block truncate text-xs text-sidebar-muted">
              {admin.email}
            </span>
          </span>
          <button
            onClick={logout}
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            className="grid size-8 shrink-0 place-items-center rounded-md text-sidebar-muted hover:bg-white/10 hover:text-sidebar-ink"
          >
            <IconLogout className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <Announcer>
      <ConfirmProvider>
        <div className="min-h-screen bg-app">
          {/* Sidebar fijo (lg+) */}
          <aside className="fixed inset-y-0 left-0 z-30 hidden lg:block">
            {sidebar}
          </aside>

          {/* Off-canvas móvil */}
          {open && (
            <div className="fixed inset-0 z-40 lg:hidden">
              <div
                className="absolute inset-0 bg-black/40"
                onClick={() => setOpen(false)}
              />
              <aside className="absolute inset-y-0 left-0">{sidebar}</aside>
            </div>
          )}

          <div className="lg:pl-60">
            <header className="sticky top-0 z-10 flex h-14 items-center justify-between border-b border-border bg-app/95 px-6 backdrop-blur lg:px-8">
              <div className="flex items-center gap-3">
                <button
                  className="text-ink-soft lg:hidden"
                  onClick={() => setOpen(true)}
                  aria-label="Abrir menú"
                >
                  <IconMenu className="size-5" />
                </button>
                <h1 className="font-sans text-lg font-semibold text-ink">
                  {title}
                </h1>
              </div>
            </header>
            <main className="mx-auto max-w-[1400px] p-6 lg:p-8">{children}</main>
          </div>
        </div>
      </ConfirmProvider>
    </Announcer>
  );
}
