import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { apiFetch } from '@/lib/api';
import { PanelShell } from './panel-shell';

function decodeAdmin(token: string): { name: string; email: string } {
  try {
    const payload = JSON.parse(
      Buffer.from(token.split('.')[1], 'base64url').toString('utf8'),
    );
    return {
      name: payload.name ?? 'Administración LASO',
      email: payload.email ?? '',
    };
  } catch {
    return { name: 'Administración LASO', email: '' };
  }
}

export default async function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const cookieStore = await cookies();
  const token = cookieStore.get('alfa_token')?.value;
  if (!token) redirect('/login');

  const admin = decodeAdmin(token);

  // Contadores de trabajo pendiente para el sidebar (UX-AUDIT P1-8)
  let counts = { reports: 0, messages: 0 };
  try {
    const [reports, messages, suggestions] = await Promise.all([
      apiFetch<{ total: number }>(
        '/admin/reports?approval=PENDIENTE&pageSize=1',
      ),
      apiFetch<{ status: string }[]>('/admin/inbox/contact-messages'),
      apiFetch<{ status: string }[]>('/admin/inbox/institution-suggestions'),
    ]);
    counts = {
      reports: reports.total,
      messages:
        messages.filter((m) => m.status === 'PENDIENTE').length +
        suggestions.filter((s) => s.status === 'PENDIENTE').length,
    };
  } catch {
    // API caída: el panel sigue navegable sin contadores
  }

  return (
    <PanelShell admin={admin} counts={counts}>
      {children}
    </PanelShell>
  );
}
