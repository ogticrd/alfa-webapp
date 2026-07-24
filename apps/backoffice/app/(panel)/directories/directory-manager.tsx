'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { CATEGORY_LABELS } from '@/lib/labels';
import { useAnnounce } from '@/components/announcer';
import { useConfirm } from '@/components/confirm-dialog';
import { IconAlert, IconCheck, IconX } from '@/components/icons';
import { StatusBadge, btn, inputCls, labelCls } from '@/components/ui';
import type { DirEntry } from './page';

const DAYS = [
  ['lunes', 'Lun'],
  ['martes', 'Mar'],
  ['miercoles', 'Mié'],
  ['jueves', 'Jue'],
  ['viernes', 'Vie'],
  ['sabado', 'Sáb'],
  ['domingo', 'Dom'],
] as const;

type DaySchedule = { open: string; close: string } | null;

const EMPTY = {
  category: 'ALBERGUE',
  name: '',
  description: '',
  phone: '',
  whatsapp: '',
  email: '',
  website: '',
  address: '',
  zone: '',
  hours: '',
  tags: '',
  lat: '',
  lng: '',
};

type FormState = typeof EMPTY;

// Errores del API NestJS (inglés técnico) → mensajes de operador (UX-AUDIT P1-7)
function translateError(msg: unknown): string {
  const raw = Array.isArray(msg) ? msg.join('. ') : String(msg ?? '');
  const rules: [RegExp, string][] = [
    [/name must be longer/i, 'El nombre es obligatorio (mínimo 2 caracteres).'],
    [/email must be an email/i, 'El email no tiene un formato válido.'],
    [/lat must be a number|lng must be a number/i, 'Latitud y longitud deben ser números (ej: 18.4861).'],
    [/website must be shorter/i, 'El sitio web es demasiado largo.'],
  ];
  for (const [re, es] of rules) if (re.test(raw)) return es;
  return raw || 'No se pudo guardar. Revisa los campos e intenta de nuevo.';
}

function Field({
  id,
  label,
  hint,
  children,
}: {
  id: string;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className={labelCls}>
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-ink-muted">{hint}</p>}
    </div>
  );
}

export function DirectoryManager({ entries }: { entries: DirEntry[] }) {
  const router = useRouter();
  const confirm = useConfirm();
  const announce = useAnnounce();
  const [editing, setEditing] = useState<string | 'new' | null>(null);
  const [editingName, setEditingName] = useState('');
  const [form, setForm] = useState<FormState>(EMPTY);
  const [schedule, setSchedule] = useState<Record<string, DaySchedule>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');
  const photoInput = useRef<HTMLInputElement>(null);

  function flash(msg: string) {
    setFeedback(msg);
    announce(msg);
    setTimeout(() => setFeedback(''), 2500);
  }

  // Los <p> de error solo se montan cuando hay error, así que ningún lector de
  // pantalla los anuncia por sí solos (WCAG 4.1.3): van también a la live region.
  function fail(msg: string) {
    setError(msg);
    announce(msg, 'alert');
  }

  function startEdit(e?: DirEntry) {
    setError('');
    if (!e) {
      setForm(EMPTY);
      setSchedule({});
      setEditingName('');
      setEditing('new');
      return;
    }
    setForm({
      category: e.category,
      name: e.name,
      description: e.description ?? '',
      phone: e.phone ?? '',
      whatsapp: e.whatsapp ?? '',
      email: e.email ?? '',
      website: e.website ?? '',
      address: e.address ?? '',
      zone: e.zone ?? '',
      hours: e.hours ?? '',
      tags: (e.tags ?? []).join(', '),
      lat: e.lat != null ? String(e.lat) : '',
      lng: e.lng != null ? String(e.lng) : '',
    });
    setSchedule((e.schedule as Record<string, DaySchedule>) ?? {});
    setEditingName(e.name);
    setEditing(e.id);
  }

  async function save() {
    setBusy(true);
    setError('');
    const body: Record<string, unknown> = {
      category: form.category,
      name: form.name,
    };
    for (const k of [
      'description',
      'phone',
      'whatsapp',
      'email',
      'website',
      'address',
      'zone',
      'hours',
    ] as const) {
      if (form[k] !== '') body[k] = form[k];
    }
    if (form.tags.trim()) {
      body.tags = form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
    }
    if (form.lat !== '' && form.lng !== '') {
      body.lat = Number(form.lat);
      body.lng = Number(form.lng);
    }
    if (Object.keys(schedule).length > 0) body.schedule = schedule;

    try {
      const res = await fetch(
        editing === 'new'
          ? '/api/bo/admin/directories'
          : `/api/bo/admin/directories/${editing}`,
        {
          method: editing === 'new' ? 'POST' : 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body),
        },
      );
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        fail(translateError(data.message));
        return;
      }
      setEditing(null);
      flash(
        editing === 'new'
          ? `Entidad "${form.name}" creada`
          : `Cambios guardados en "${form.name}"`,
      );
      router.refresh();
    } catch {
      fail('Sin conexión con el servidor. Intenta de nuevo.');
    } finally {
      setBusy(false);
    }
  }

  async function uploadPhotos(entryId: string, files: FileList | null) {
    if (!files || files.length === 0) return;
    setBusy(true);
    const fd = new FormData();
    for (const f of Array.from(files)) fd.append('photos', f);
    try {
      const res = await fetch(`/api/bo/admin/directories/${entryId}/photos`, {
        method: 'POST',
        body: fd,
      });
      if (!res.ok) throw new Error();
      flash(`${files.length} foto(s) subida(s)`);
      router.refresh();
    } catch {
      fail('No se pudieron subir las fotos (solo JPG/PNG/WebP, máx. 10 MB).');
    } finally {
      setBusy(false);
    }
  }

  // El modal muestra la miniatura: el botón "×" de cada foto se dibuja sobre la
  // miniatura vecina, así que lo que hay que confirmar es *cuál* se borra.
  async function deletePhoto(
    entry: DirEntry,
    photo: { id: string; filename: string },
  ) {
    const ok = await confirm({
      title: '¿Eliminar esta foto?',
      description: (
        <>
          <span className="flex items-center gap-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={`/api/bo/public/directories/photos/${photo.id}`}
              alt=""
              className="size-16 shrink-0 rounded-md border border-border object-cover"
            />
            <span className="min-w-0 break-all font-mono text-[13px] text-ink">
              {photo.filename}
            </span>
          </span>
          <span className="mt-3 block">
            Se quitará de la ficha de <strong>{entry.name}</strong> y dejará de
            verse en el portal ciudadano.
          </span>
          <span className="mt-2 block font-medium text-danger-ink">
            No se puede recuperar: habría que volver a subir el archivo original.
          </span>
        </>
      ),
      confirmLabel: 'Eliminar foto',
      tone: 'danger',
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch(
        `/api/bo/admin/directories/${entry.id}/photos/${photo.id}`,
        { method: 'DELETE' },
      );
      if (!res.ok) throw new Error();
      flash('Foto eliminada');
      router.refresh();
    } catch {
      fail('No se pudo eliminar la foto.');
    } finally {
      setBusy(false);
    }
  }

  async function deactivate(entry: DirEntry) {
    const ok = await confirm({
      title: `¿Desactivar «${entry.name}»?`,
      // Ojo: NO prometer que puede reactivarse. Hoy save() no envía `active` en
      // el PATCH y no existe botón "Reactivar", así que desde el backoffice no
      // hay vuelta atrás aunque la API sí lo soporte.
      description:
        'Dejará de aparecer en el directorio del portal ciudadano. No se elimina: sus datos, fotos y horarios se conservan.',
      confirmLabel: 'Desactivar',
      tone: 'danger',
    });
    if (!ok) return;
    setBusy(true);
    try {
      const res = await fetch(`/api/bo/admin/directories/${entry.id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error();
      flash(`"${entry.name}" desactivada`);
      router.refresh();
    } catch {
      fail('No se pudo desactivar la entidad.');
    } finally {
      setBusy(false);
    }
  }

  function setDay(
    day: string,
    patch: 'closed' | { open?: string; close?: string },
  ) {
    setSchedule((s) => {
      const next = { ...s };
      if (patch === 'closed') {
        next[day] = null;
        return next;
      }
      const cur = next[day] ?? { open: '09:00', close: '17:00' };
      next[day] = { ...cur, ...patch };
      return next;
    });
  }

  return (
    <section className="rounded-lg border border-border bg-surface shadow-[--shadow-card]">
      <div className="flex items-center justify-between border-b border-border px-5 py-4">
        <h2 className="font-sans text-sm font-semibold text-ink">
          Entidades <span className="text-ink-muted">({entries.length})</span>
        </h2>
        <button onClick={() => startEdit()} className={`${btn.primary} ${btn.compact}`}>
          + Nueva entidad
        </button>
      </div>

      {feedback && (
        <p className="flex items-center gap-1.5 border-b border-border bg-success-soft px-5 py-2 text-sm font-medium text-success-ink">
          <IconCheck className="size-4" />
          {feedback}
        </p>
      )}
      {error && !editing && (
        <p className="flex items-center gap-1.5 border-b border-border bg-danger-soft px-5 py-2 text-sm font-medium text-danger-ink">
          <IconAlert className="size-4" />
          {error}
        </p>
      )}

      {editing && (
        <div className="border-b border-border bg-surface-soft p-5">
          <h3 className="mb-4 font-sans text-sm font-semibold text-ink">
            {editing === 'new' ? 'Nueva entidad' : `Editando: ${editingName}`}
          </h3>

          <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Identidad
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="f-cat" label="Categoría">
              <select
                id="f-cat"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputCls}
              >
                {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </select>
            </Field>
            <Field id="f-name" label="Nombre *">
              <input
                id="f-name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className={inputCls}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field
                id="f-desc"
                label="Descripción"
                hint="Visible en la ficha pública del portal."
              >
                <textarea
                  id="f-desc"
                  rows={2}
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  className={`${inputCls} h-auto min-h-16 py-2`}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field
                id="f-tags"
                label="Etiquetas / especialidades"
                hint="Separadas por coma. Ej: Urgencias 24h, Cirugía"
              >
                <input
                  id="f-tags"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  className={inputCls}
                />
              </Field>
            </div>
          </div>

          <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Contacto
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="f-phone" label="Teléfono">
              <input
                id="f-phone"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field id="f-wa" label="WhatsApp">
              <input
                id="f-wa"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field id="f-email" label="Email">
              <input
                id="f-email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field id="f-web" label="Sitio web">
              <input
                id="f-web"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>

          <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Ubicación
          </p>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="f-addr" label="Dirección">
              <input
                id="f-addr"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field id="f-zone" label="Zona">
              <input
                id="f-zone"
                value={form.zone}
                onChange={(e) => setForm({ ...form, zone: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field id="f-lat" label="Latitud" hint="Ej: 18.4861">
              <input
                id="f-lat"
                value={form.lat}
                onChange={(e) => setForm({ ...form, lat: e.target.value })}
                className={inputCls}
              />
            </Field>
            <Field id="f-lng" label="Longitud" hint="Ej: -69.9312">
              <input
                id="f-lng"
                value={form.lng}
                onChange={(e) => setForm({ ...form, lng: e.target.value })}
                className={inputCls}
              />
            </Field>
          </div>

          <p className="mb-2 mt-5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
            Horario semanal
          </p>
          <div className="grid gap-1.5">
            {DAYS.map(([key, label]) => {
              const day = schedule[key];
              return (
                <div key={key} className="flex items-center gap-3 text-sm">
                  <span className="w-9 font-medium text-ink-soft">{label}</span>
                  <label className="flex items-center gap-1.5 text-[13px] text-ink-soft">
                    <input
                      type="checkbox"
                      checked={day != null}
                      onChange={(e) =>
                        e.target.checked
                          ? setDay(key, {})
                          : setDay(key, 'closed')
                      }
                      className="size-4 rounded border-border-strong accent-[#4c2b0a]"
                    />
                    Abierto
                  </label>
                  {day != null && (
                    <>
                      <input
                        type="time"
                        aria-label={`Apertura ${label}`}
                        value={day.open}
                        onChange={(e) => setDay(key, { open: e.target.value })}
                        className="rounded-md border border-border-strong px-1.5 py-1 text-[13px] text-ink"
                      />
                      <span className="text-ink-muted">–</span>
                      <input
                        type="time"
                        aria-label={`Cierre ${label}`}
                        value={day.close}
                        onChange={(e) => setDay(key, { close: e.target.value })}
                        className="rounded-md border border-border-strong px-1.5 py-1 text-[13px] text-ink"
                      />
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {error && (
            <p className="mt-4 flex items-center gap-1.5 text-sm font-medium text-danger-ink">
              <IconAlert className="size-4" />
              {error}
            </p>
          )}
          <div className="mt-5 flex gap-2">
            <button
              disabled={busy || !form.name}
              onClick={save}
              className={btn.primary}
            >
              {busy
                ? 'Guardando…'
                : editing === 'new'
                  ? 'Crear entidad'
                  : `Guardar cambios`}
            </button>
            <button onClick={() => setEditing(null)} className={btn.ghost}>
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-sm text-ink">
          <thead className="bg-app">
            <tr>
              {['Categoría', 'Nombre', 'Contacto', 'Etiquetas', 'Fotos', 'Estado', 'Correcc.', ''].map(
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
            {entries.map((e) => (
              <tr
                key={e.id}
                className="border-b border-border align-middle last:border-0 hover:bg-surface-soft"
              >
                <td className="px-4 py-3">{CATEGORY_LABELS[e.category]}</td>
                <td className="px-4 py-3 font-medium">{e.name}</td>
                <td className="px-4 py-3 text-ink-soft">
                  {[e.phone, e.email].filter(Boolean).join(' · ') || (
                    <span className="text-ink-disabled">—</span>
                  )}
                </td>
                <td className="max-w-[180px] px-4 py-3 text-[13px] text-ink-soft">
                  {(e.tags ?? []).join(', ') || (
                    <span className="text-ink-disabled">—</span>
                  )}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(e.photos ?? []).map((p) => (
                      <span key={p.id} className="relative inline-block">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={`/api/bo/public/directories/photos/${p.id}`}
                          alt={p.filename}
                          title={p.filename}
                          className="h-9 w-9 rounded-md border border-border object-cover"
                        />
                        {/* Botón siempre visible, target 24px (UX-AUDIT P0-4) */}
                        <button
                          onClick={() => deletePhoto(e, p)}
                          disabled={busy}
                          aria-label={`Eliminar foto ${p.filename}`}
                          title="Eliminar foto"
                          className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full border border-danger-border bg-surface text-danger-ink shadow-sm hover:bg-danger-soft disabled:pointer-events-none disabled:opacity-50"
                        >
                          <IconX className="size-3" />
                        </button>
                      </span>
                    ))}
                    <button
                      onClick={() => {
                        photoInput.current?.setAttribute('data-entry', e.id);
                        photoInput.current?.click();
                      }}
                      className="rounded-md border border-dashed border-border-strong px-2 py-1 text-xs font-medium text-ink-soft hover:bg-surface-soft"
                    >
                      + foto
                    </button>
                  </div>
                </td>
                <td className="px-4 py-3">
                  {e.active ? (
                    <StatusBadge tone="success">
                      <IconCheck className="size-3" />
                      Activa
                    </StatusBadge>
                  ) : (
                    <StatusBadge tone="neutral">Inactiva</StatusBadge>
                  )}
                </td>
                <td className="px-4 py-3 text-center">
                  {e._count.corrections > 0 ? (
                    <StatusBadge tone="warning">
                      {e._count.corrections}
                    </StatusBadge>
                  ) : (
                    <span className="text-ink-disabled">—</span>
                  )}
                </td>
                <td className="whitespace-nowrap px-4 py-3 text-right text-[13px] font-medium">
                  <button
                    onClick={() => startEdit(e)}
                    className="mr-3 text-link hover:underline"
                  >
                    Editar
                  </button>
                  {e.active && (
                    <button
                      onClick={() => deactivate(e)}
                      disabled={busy}
                      className="text-danger-ink hover:underline disabled:pointer-events-none disabled:opacity-50"
                    >
                      Desactivar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <input
        ref={photoInput}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={(e) => {
          const entryId = photoInput.current?.getAttribute('data-entry');
          if (entryId) uploadPhotos(entryId, e.target.files);
          e.target.value = '';
        }}
      />
    </section>
  );
}
