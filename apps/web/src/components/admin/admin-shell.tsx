"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  startTransition,
  type ReactNode,
  useDeferredValue,
  useEffect,
  useMemo,
  useState,
} from "react";

export type AdminSection =
  | "dashboard"
  | "cases"
  | "communications"
  | "users"
  | "roles"
  | "areas"
  | "directories"
  | "content"
  | "analytics"
  | "settings";

type ApprovalState = "pending" | "approved" | "rejected";
type OperationalState = "in_progress" | "resolved" | "unresolved";
type PublicState = "received" | "in_progress" | "resolved" | "unresolved" | "hidden";
type WorkflowStage =
  | "new"
  | "review"
  | "validated"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "discarded";
type CasePriority = "low" | "medium" | "high" | "urgent";
type EvidenceReviewStatus = "pending" | "approved" | "flagged" | "rejected" | "hidden";
type Channel = "email" | "whatsapp";
type CommunicationStatus = "draft" | "sent" | "failed";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  title: string | null;
  is_active: boolean;
  created_at: string;
  roles: Array<{ id: string; name: string }>;
};

type AdminRole = {
  id: string;
  name: string;
  description: string | null;
  member_count: number;
};

type AdminArea = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  color: string | null;
  is_active: boolean;
  active_case_count: number;
};

type CommunicationTemplate = {
  id: string;
  name: string;
  channel: Channel;
  subject: string | null;
  body: string;
  is_active: boolean;
  created_by: { id: string; name: string } | null;
};

type AdminSetting = {
  key: string;
  label: string;
  value: Record<string, unknown>;
  updated_at: string;
};

type SiteContent = {
  key: string;
  title: string;
  description: string | null;
  payload: Record<string, unknown>;
  updated_at: string;
};

type DirectoryCategory = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string | null;
  payload: Record<string, unknown>;
  entry_count: number;
};

type DirectoryEntry = {
  id: string;
  category_id: string;
  category_name: string;
  name: string;
  description: string;
  status_label: string | null;
  region: string | null;
  address: string;
  phone: string | null;
  hours: string | null;
  services: unknown;
  animals: unknown;
  image: string | null;
  website: string | null;
  is_featured: boolean;
  is_active: boolean;
};

type AdminBootstrap = {
  current_actor_id: string | null;
  users: AdminUser[];
  roles: AdminRole[];
  areas: AdminArea[];
  templates: CommunicationTemplate[];
  settings: AdminSetting[];
  contents: SiteContent[];
  directory_categories: DirectoryCategory[];
  navigation: string[];
};

type CaseSummary = {
  id: string;
  type: string;
  description: string;
  location_text: string;
  tech_state: string;
  approval_state: ApprovalState;
  operational_state: OperationalState;
  public_state: PublicState;
  workflow_stage: WorkflowStage;
  priority: CasePriority;
  sla_due_at: string | null;
  last_activity_at: string;
  created_at: string;
  current_area: { id: string; name: string; slug: string; color: string | null } | null;
  current_owner: { id: string; name: string; title: string | null } | null;
  evidence_summary: Record<EvidenceReviewStatus | "total", number>;
  communications_summary: { total: number; failed: number };
  note_count: number;
  is_overdue: boolean;
};

type CaseDetail = CaseSummary & {
  location_lat: number;
  location_lng: number;
  contact_email: string | null;
  contact_whatsapp: string | null;
  contact_consent: boolean;
  internal_subreason: string | null;
  resolution_summary: string | null;
  discard_reason: string | null;
  evidence: Array<{
    id: string;
    type: string;
    mime_type: string;
    original_filename: string;
    created_at: string;
    url: string;
    review: {
      status: EvidenceReviewStatus;
      comment: string | null;
      sort_order: number;
      reviewed_at: string | null;
      reviewer: { id: string; name: string } | null;
    };
  }>;
  assignments: Array<{
    id: string;
    created_at: string;
    note: string | null;
    area: { id: string; name: string; slug: string } | null;
    owner: { id: string; name: string; title: string | null } | null;
    actor: { id: string; name: string };
  }>;
  notes: Array<{
    id: string;
    body: string;
    created_at: string;
    author: { id: string; name: string; title: string | null };
  }>;
  communications: Array<{
    id: string;
    channel: Channel;
    direction: string;
    status: CommunicationStatus;
    destination: string;
    subject: string | null;
    body: string;
    delivery_error: string | null;
    sent_at: string | null;
    created_at: string;
    actor: { id: string; name: string } | null;
    template: { id: string; name: string } | null;
  }>;
};

type Communication = {
  id: string;
  report_id: string;
  report_type: string;
  channel: Channel;
  status: CommunicationStatus;
  destination: string;
  subject: string | null;
  body: string;
  sent_at: string | null;
  created_at: string;
  delivery_error: string | null;
  actor: { id: string; name: string } | null;
  template: { id: string; name: string } | null;
};

type AnalyticsOverview = {
  totals: {
    reports: number;
    overdue: number;
    unassigned: number;
    communications: number;
    communication_failures: number;
    audit_events: number;
  };
  averages: {
    resolution_hours: number;
  };
  stage_breakdown: Record<WorkflowStage, number>;
  priority_breakdown: Record<CasePriority, number>;
  public_state_breakdown: Record<PublicState, number>;
  area_load: Array<{ label: string; value: number }>;
  owner_load: Array<{ label: string; value: number }>;
  evidence_moderation: Record<EvidenceReviewStatus | "total", number>;
};

type AuditEntry = {
  id: string;
  actor: string | null;
  report_id: string | null;
  action: string;
  payload: Record<string, unknown> | null;
  resource_type: string | null;
  resource_id: string | null;
  created_at: string;
};

type MetricsSnapshot = {
  totals: {
    requests: number;
    errors: number;
  };
  routes: Array<{
    route: string;
    requests: number;
    errors: number;
  }>;
};

type Notice = {
  tone: "success" | "error";
  text: string;
};

type CasesView = "table" | "board";
type AdminDrawer =
  | "user"
  | "role"
  | "area"
  | "directory-category"
  | "directory-entry"
  | "content"
  | "setting"
  | null;

type AdminShellProps = {
  section: AdminSection;
  caseId?: string;
};

const sectionMeta: Record<AdminSection, { label: string; eyebrow: string; description: string }> = {
  dashboard: {
    label: "Dashboard",
    eyebrow: "Centro de mando",
    description: "Monitorea carga, SLA, evidencia y salud operativa en tiempo real.",
  },
  cases: {
    label: "Casos",
    eyebrow: "Bandeja operativa",
    description: "Gestiona triage, validación, asignación, estados públicos y seguimiento.",
  },
  communications: {
    label: "Comunicaciones",
    eyebrow: "Centro saliente",
    description: "Envía seguimientos manuales, controla plantillas y revisa entregas.",
  },
  users: {
    label: "Usuarios",
    eyebrow: "Equipo operativo",
    description: "Define operadores, roles activos y responsables disponibles.",
  },
  roles: {
    label: "Roles",
    eyebrow: "Modelo organizacional",
    description: "Mantén la estructura funcional del back office y sus perfiles.",
  },
  areas: {
    label: "Áreas",
    eyebrow: "Routing interno",
    description: "Administra mesas, equipos y capacidad operativa por frente de trabajo.",
  },
  directories: {
    label: "Directorios",
    eyebrow: "Red pública",
    description: "Edita categorías y fichas públicas de instituciones aliadas.",
  },
  content: {
    label: "Contenido",
    eyebrow: "CMS operativo",
    description: "Controla home, FAQ, privacidad y otras páginas públicas del portal.",
  },
  analytics: {
    label: "Analytics",
    eyebrow: "Inteligencia operativa",
    description: "Analiza throughput, distribución por área y exporta reportes.",
  },
  settings: {
    label: "Settings",
    eyebrow: "Configuración",
    description: "Edita presets de SLA y parámetros del flujo interno sin tocar código.",
  },
};

const sectionOrder: AdminSection[] = [
  "dashboard",
  "cases",
  "communications",
  "users",
  "roles",
  "areas",
  "directories",
  "content",
  "analytics",
  "settings",
];

const approvalLabels: Record<ApprovalState, string> = {
  pending: "Pendiente",
  approved: "Aprobado",
  rejected: "Rechazado",
};

const operationalLabels: Record<OperationalState, string> = {
  in_progress: "En progreso",
  resolved: "Resuelto",
  unresolved: "Sin resolver",
};

const publicLabels: Record<PublicState, string> = {
  received: "Recibido",
  in_progress: "En progreso",
  resolved: "Resuelto",
  unresolved: "Sin resolver",
  hidden: "Oculto",
};

const workflowLabels: Record<WorkflowStage, string> = {
  new: "Nuevo",
  review: "En revisión",
  validated: "Validado",
  assigned: "Asignado",
  in_progress: "En ejecución",
  resolved: "Resuelto",
  discarded: "Descartado",
};

const priorityLabels: Record<CasePriority, string> = {
  low: "Baja",
  medium: "Media",
  high: "Alta",
  urgent: "Urgente",
};

const evidenceLabels: Record<EvidenceReviewStatus, string> = {
  pending: "Pendiente",
  approved: "Aprobada",
  flagged: "Observada",
  rejected: "Rechazada",
  hidden: "Oculta",
};

const priorityTone: Record<CasePriority, string> = {
  low: "bg-slate-200 text-slate-800 ring-slate-300",
  medium: "bg-sky-100 text-sky-800 ring-sky-200",
  high: "bg-amber-100 text-amber-900 ring-amber-200",
  urgent: "bg-rose-100 text-rose-900 ring-rose-200",
};

const stageTone: Record<WorkflowStage, string> = {
  new: "bg-slate-200 text-slate-800 ring-slate-300",
  review: "bg-violet-100 text-violet-800 ring-violet-200",
  validated: "bg-indigo-100 text-indigo-800 ring-indigo-200",
  assigned: "bg-cyan-100 text-cyan-800 ring-cyan-200",
  in_progress: "bg-amber-100 text-amber-900 ring-amber-200",
  resolved: "bg-emerald-100 text-emerald-900 ring-emerald-200",
  discarded: "bg-rose-100 text-rose-900 ring-rose-200",
};

const channelLabels: Record<Channel, string> = {
  email: "Email",
  whatsapp: "WhatsApp",
};

const caseTabs = [
  { id: "summary", label: "Resumen", description: "Datos base, workflow, estados y SLA." },
  { id: "evidence", label: "Evidencia", description: "Archivos enviados y su moderación." },
  { id: "activity", label: "Actividad", description: "Notas internas y auditoría del caso." },
  { id: "assignment", label: "Asignación", description: "Área, owner e historial de routing." },
  {
    id: "communications",
    label: "Comunicaciones",
    description: "Seguimientos salientes y plantillas.",
  },
  {
    id: "reporter",
    label: "Reportante",
    description: "PII, consentimiento y contexto del reporte.",
  },
] as const;

type CaseTab = (typeof caseTabs)[number]["id"];

function formatDate(value?: string | null) {
  if (!value) {
    return "Sin fecha";
  }

  return new Intl.DateTimeFormat("es-DO", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function formatCompact(value: number) {
  return new Intl.NumberFormat("es-DO", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}

function stringifyJson(value: unknown) {
  return JSON.stringify(value ?? {}, null, 2);
}

function buildQuery(params: Record<string, string | null | undefined>) {
  const search = new URLSearchParams();

  for (const [key, value] of Object.entries(params)) {
    if (value) {
      search.set(key, value);
    }
  }

  const query = search.toString();
  return query ? `?${query}` : "";
}

function readErrorMessage(error: unknown) {
  if (error instanceof Error) {
    return error.message;
  }

  return "No se pudo completar la solicitud.";
}

async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  actorId?: string | null,
): Promise<T> {
  const headers = new Headers(init.headers);

  if (actorId) {
    headers.set("x-admin-actor-id", actorId);
  }

  if (init.body && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(path, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message || "No se pudo completar la solicitud.");
  }

  const contentType = response.headers.get("content-type") || "";

  if (contentType.includes("application/json")) {
    return (await response.json()) as T;
  }

  return (await response.text()) as T;
}

function Panel({
  title,
  description,
  aside,
  children,
  className = "",
}: {
  title: string;
  description?: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-[24px] border border-slate-200/80 bg-white p-5 shadow-[0_12px_36px_rgba(15,23,42,0.06)] ${className}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-base font-semibold text-slate-950">{title}</h2>
          {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
        </div>
        {aside}
      </div>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function StatCard({
  label,
  value,
  hint,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  accent: string;
}) {
  return (
    <article className="rounded-[20px] border border-slate-200/80 bg-white p-4 shadow-[0_10px_28px_rgba(15,23,42,0.05)]">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            {label}
          </p>
          <p className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{value}</p>
        </div>
        <span
          className="h-10 w-10 rounded-2xl"
          style={{
            background: `linear-gradient(145deg, ${accent}, rgba(255,255,255,0.95))`,
          }}
        />
      </div>
      <p className="mt-3 text-sm text-slate-500">{hint}</p>
    </article>
  );
}

function Pill({ children, tone }: { children: ReactNode; tone: string }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ring-1 ${tone}`}>
      {children}
    </span>
  );
}

function DataList({
  items,
}: {
  items: Array<{ label: string; value: ReactNode }>;
}) {
  return (
    <dl className="grid gap-4 md:grid-cols-2">
      {items.map((item) => (
        <div key={item.label} className="rounded-2xl border border-slate-200/80 bg-slate-50/80 p-4">
          <dt className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">
            {item.label}
          </dt>
          <dd className="mt-2 text-sm text-slate-700">{item.value}</dd>
        </div>
      ))}
    </dl>
  );
}

function LabeledInput({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: string;
  disabled?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-slate-600">
      <span>{label}</span>
      <input
        className="h-10 rounded-2xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 focus:border-slate-400"
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        type={type}
        value={value}
      />
    </label>
  );
}

function LabeledTextArea({
  label,
  value,
  onChange,
  rows = 4,
  disabled = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  rows?: number;
  disabled?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-slate-600">
      <span>{label}</span>
      <textarea
        className="rounded-2xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 focus:border-slate-400"
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        rows={rows}
        value={value}
      />
    </label>
  );
}

function LabeledSelect({
  label,
  value,
  options,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  options: Array<{ value: string; label: string }>;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-slate-600">
      <span>{label}</span>
      <select
        className="h-10 rounded-2xl border border-slate-200 bg-white px-3.5 text-sm text-slate-900 outline-none transition disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 focus:border-slate-400"
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        value={value}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function ProgressRows({
  items,
}: {
  items: Array<{ label: string; value: number; tone: string }>;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <div className="space-y-4">
      {items.map((item) => (
        <div key={item.label} className="space-y-2">
          <div className="flex items-center justify-between gap-4 text-sm text-slate-600">
            <span>{item.label}</span>
            <span className="font-semibold text-slate-900">{item.value}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100">
            <div
              className={`h-2 rounded-full ${item.tone}`}
              style={{ width: `${(item.value / max) * 100}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-[20px] border border-dashed border-slate-300 bg-slate-50/70 px-5 py-8 text-center">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm text-slate-500">{description}</p>
    </div>
  );
}

export default function AdminShell({ section, caseId }: AdminShellProps) {
  const router = useRouter();
  const isCaseDetailRoute = section === "cases" && Boolean(caseId);
  const [actorId, setActorId] = useState("");
  const [bootstrap, setBootstrap] = useState<AdminBootstrap | null>(null);
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [selectedCaseId, setSelectedCaseId] = useState(caseId ?? "");
  const [selectedCase, setSelectedCase] = useState<CaseDetail | null>(null);
  const [auditEntries, setAuditEntries] = useState<AuditEntry[]>([]);
  const [communications, setCommunications] = useState<Communication[]>([]);
  const [directoryEntries, setDirectoryEntries] = useState<DirectoryEntry[]>([]);
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [metrics, setMetrics] = useState<MetricsSnapshot | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [casesView, setCasesView] = useState<CasesView>("table");
  const [caseWorkspaceMode, setCaseWorkspaceMode] = useState<"overview" | "edit">("overview");
  const [filtersDrawerOpen, setFiltersDrawerOpen] = useState(false);
  const [caseTab, setCaseTab] = useState<CaseTab>("summary");
  const [caseRefreshKey, setCaseRefreshKey] = useState(0);
  const [directoryEntrySearch, setDirectoryEntrySearch] = useState("");
  const [directoriesTab, setDirectoriesTab] = useState<"entries" | "categories">("entries");
  const [adminDrawer, setAdminDrawer] = useState<AdminDrawer>(null);
  const [commFilter, setCommFilter] = useState<{ channel: string; status: string }>({
    channel: "all",
    status: "all",
  });
  const [caseFilters, setCaseFilters] = useState({
    q: "",
    workflow_stage: "all",
    priority: "all",
    approval_state: "all",
    operational_state: "all",
    evidence_status: "all",
    area_id: "all",
    owner_id: "all",
    overdue: "false",
  });
  const deferredCaseSearch = useDeferredValue(caseFilters.q);

  const [workflowReason, setWorkflowReason] = useState("");
  const [workflowStageDraft, setWorkflowStageDraft] = useState<WorkflowStage>("review");
  const [priorityDraft, setPriorityDraft] = useState<CasePriority>("medium");
  const [slaDraft, setSlaDraft] = useState("");
  const [resolutionSummaryDraft, setResolutionSummaryDraft] = useState("");
  const [assignmentDraft, setAssignmentDraft] = useState({
    area_id: "",
    owner_id: "",
    note: "",
  });
  const [noteDraft, setNoteDraft] = useState("");
  const [communicationDraft, setCommunicationDraft] = useState({
    report_id: caseId ?? "",
    channel: "email" as Channel,
    template_id: "",
    destination: "",
    subject: "",
    body: "",
  });

  const [editingUserId, setEditingUserId] = useState("");
  const [userForm, setUserForm] = useState({
    name: "",
    email: "",
    title: "",
    is_active: true,
    role_ids: [] as string[],
  });
  const [editingRoleId, setEditingRoleId] = useState("");
  const [roleForm, setRoleForm] = useState({ name: "", description: "" });
  const [editingAreaId, setEditingAreaId] = useState("");
  const [areaForm, setAreaForm] = useState({
    name: "",
    slug: "",
    description: "",
    color: "#1d4ed8",
    is_active: true,
  });
  const [editingTemplateId, setEditingTemplateId] = useState("");
  const [templateForm, setTemplateForm] = useState({
    name: "",
    channel: "email" as Channel,
    subject: "",
    body: "",
    is_active: true,
  });
  const [editingCategoryId, setEditingCategoryId] = useState("");
  const [categoryForm, setCategoryForm] = useState({
    slug: "",
    name: "",
    description: "",
    image: "",
    payload: "{}",
  });
  const [editingEntryId, setEditingEntryId] = useState("");
  const [entryForm, setEntryForm] = useState({
    category_id: "",
    name: "",
    description: "",
    status_label: "",
    region: "",
    address: "",
    phone: "",
    hours: "",
    services: "[]",
    animals: "[]",
    image: "",
    website: "",
    is_featured: false,
    is_active: true,
  });
  const [editingContentKey, setEditingContentKey] = useState("");
  const [contentForm, setContentForm] = useState({
    title: "",
    description: "",
    payload: "{}",
  });
  const [editingSettingKey, setEditingSettingKey] = useState("");
  const [settingForm, setSettingForm] = useState({
    label: "",
    value: "{}",
  });

  const users = bootstrap?.users ?? [];
  const roles = bootstrap?.roles ?? [];
  const areas = bootstrap?.areas ?? [];
  const templates = bootstrap?.templates ?? [];
  const settings = bootstrap?.settings ?? [];
  const contents = bootstrap?.contents ?? [];
  const directoryCategories = bootstrap?.directory_categories ?? [];
  const currentActor = users.find((user) => user.id === actorId) ?? null;

  useEffect(() => {
    const storedActorId = window.localStorage.getItem("alfa-admin-actor-id");
    if (storedActorId) {
      setActorId(storedActorId);
    }
  }, []);

  useEffect(() => {
    if (actorId) {
      window.localStorage.setItem("alfa-admin-actor-id", actorId);
    }
  }, [actorId]);

  useEffect(() => {
    const storedCasesView = window.localStorage.getItem("alfa-admin-cases-view");
    if (storedCasesView === "table" || storedCasesView === "board") {
      setCasesView(storedCasesView);
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem("alfa-admin-cases-view", casesView);
  }, [casesView]);

  useEffect(() => {
    if (isCaseDetailRoute) {
      setCaseWorkspaceMode("overview");
      setCaseTab("summary");
      setSelectedCaseId(caseId ?? "");
      return;
    }

    setSelectedCaseId("");
  }, [caseId, isCaseDetailRoute]);

  useEffect(() => {
    let cancelled = false;

    async function loadBootstrap() {
      try {
        setIsLoading(true);
        const bootstrapResponse = await apiRequest<AdminBootstrap>(
          "/api/admin/bootstrap",
          {},
          actorId || null,
        );

        if (cancelled) {
          return;
        }

        startTransition(() => {
          setBootstrap(bootstrapResponse);
        });

        if (!actorId && bootstrapResponse.users[0]) {
          setActorId(bootstrapResponse.users[0].id);
        }
      } catch (error) {
        if (!cancelled) {
          setNotice({
            tone: "error",
            text: readErrorMessage(error),
          });
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    }

    void loadBootstrap();

    return () => {
      cancelled = true;
    };
  }, [actorId]);

  useEffect(() => {
    let cancelled = false;

    async function loadCases() {
      const query = buildQuery({
        q: deferredCaseSearch || undefined,
        workflow_stage:
          caseFilters.workflow_stage === "all" ? undefined : caseFilters.workflow_stage,
        priority: caseFilters.priority === "all" ? undefined : caseFilters.priority,
        approval_state:
          caseFilters.approval_state === "all" ? undefined : caseFilters.approval_state,
        operational_state:
          caseFilters.operational_state === "all"
            ? undefined
            : caseFilters.operational_state,
        evidence_status:
          caseFilters.evidence_status === "all" ? undefined : caseFilters.evidence_status,
        area_id: caseFilters.area_id === "all" ? undefined : caseFilters.area_id,
        owner_id: caseFilters.owner_id === "all" ? undefined : caseFilters.owner_id,
        overdue: caseFilters.overdue === "true" ? "true" : undefined,
      });

      try {
        const list = await apiRequest<CaseSummary[]>(`/api/admin/cases${query}`);

        if (cancelled) {
          return;
        }

        setCases(list);

        if (caseId) {
          setSelectedCaseId(caseId);
        }
      } catch (error) {
        if (!cancelled) {
          setNotice({
            tone: "error",
            text: readErrorMessage(error),
          });
        }
      }
    }

    void loadCases();

    return () => {
      cancelled = true;
    };
  }, [
    caseId,
    caseFilters.approval_state,
    caseFilters.area_id,
    caseFilters.evidence_status,
    caseFilters.operational_state,
    caseFilters.overdue,
    caseFilters.owner_id,
    caseFilters.priority,
    caseFilters.workflow_stage,
    deferredCaseSearch,
    selectedCaseId,
  ]);

  useEffect(() => {
    if (!selectedCaseId) {
      setSelectedCase(null);
      setAuditEntries([]);
      return;
    }

    let cancelled = false;

    async function loadCase() {
      try {
        const [detail, audit] = await Promise.all([
          apiRequest<CaseDetail>(`/api/admin/cases/${selectedCaseId}`),
          apiRequest<AuditEntry[]>(`/api/admin/audit?report_id=${selectedCaseId}`),
        ]);

        if (cancelled) {
          return;
        }

        setSelectedCase(detail);
        setAuditEntries(audit);
        setWorkflowStageDraft(detail.workflow_stage);
        setPriorityDraft(detail.priority);
        setSlaDraft(detail.sla_due_at ? detail.sla_due_at.slice(0, 16) : "");
        setResolutionSummaryDraft(detail.resolution_summary ?? "");
        setAssignmentDraft({
          area_id: detail.current_area?.id ?? "",
          owner_id: detail.current_owner?.id ?? "",
          note: "",
        });
        setCommunicationDraft((current) => ({
          ...current,
          report_id: detail.id,
          destination:
            current.channel === "email"
              ? (detail.contact_email ?? "")
              : (detail.contact_whatsapp ?? ""),
        }));
      } catch (error) {
        if (!cancelled) {
          setNotice({
            tone: "error",
            text: readErrorMessage(error),
          });
        }
      }
    }

    void loadCase();

    return () => {
      cancelled = true;
    };
  }, [selectedCaseId, caseRefreshKey]);

  useEffect(() => {
    let cancelled = false;

    async function loadCollections() {
      try {
        const [communicationsResponse, entriesResponse, analyticsResponse, metricsResponse] =
          await Promise.all([
            apiRequest<Communication[]>(
              `/api/admin/communications${buildQuery({
                channel: commFilter.channel === "all" ? undefined : commFilter.channel,
                status: commFilter.status === "all" ? undefined : commFilter.status,
              })}`,
            ),
            apiRequest<DirectoryEntry[]>(
              `/api/admin/directories/entries${buildQuery({
                search: directoryEntrySearch || undefined,
              })}`,
            ),
            apiRequest<AnalyticsOverview>("/api/admin/analytics/overview"),
            apiRequest<MetricsSnapshot>("/api/internal/metrics"),
          ]);

        if (cancelled) {
          return;
        }

        setCommunications(communicationsResponse);
        setDirectoryEntries(entriesResponse);
        setAnalytics(analyticsResponse);
        setMetrics(metricsResponse);
      } catch (error) {
        if (!cancelled) {
          setNotice({
            tone: "error",
            text: readErrorMessage(error),
          });
        }
      }
    }

    void loadCollections();

    return () => {
      cancelled = true;
    };
  }, [commFilter.channel, commFilter.status, directoryEntrySearch, caseRefreshKey]);

  function pushSuccess(text: string) {
    setNotice({ tone: "success", text });
  }

  async function mutate<T>(path: string, method: "POST" | "PATCH", body: object) {
    if (!actorId) {
      throw new Error("Selecciona un operador activo antes de ejecutar cambios.");
    }

    setIsMutating(true);

    try {
      const response = await apiRequest<T>(
        path,
        {
          method,
          body: JSON.stringify(body),
        },
        actorId,
      );

      setCaseRefreshKey((value) => value + 1);
      return response;
    } finally {
      setIsMutating(false);
    }
  }

  async function refreshBootstrap() {
    const bootstrapResponse = await apiRequest<AdminBootstrap>(
      "/api/admin/bootstrap",
      {},
      actorId || null,
    );
    setBootstrap(bootstrapResponse);
  }

  async function handleCaseRowSelect(nextCaseId: string) {
    setSelectedCaseId(nextCaseId);
    router.push(`/admin/cases/${nextCaseId}`);
  }

  async function handleWorkflowUpdate() {
    if (!selectedCase) {
      return;
    }

    try {
      await mutate(`/api/admin/cases/${selectedCase.id}/workflow`, "PATCH", {
        workflow_stage: workflowStageDraft,
        reason: workflowReason || undefined,
      });
      pushSuccess("Workflow actualizado.");
      setWorkflowReason("");
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleApprovalUpdate(approvalState: ApprovalState) {
    if (!selectedCase) {
      return;
    }

    try {
      await mutate(`/api/admin/cases/${selectedCase.id}/approval`, "PATCH", {
        approval_state: approvalState,
      });
      pushSuccess("Aprobación actualizada.");
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleOperationalUpdate(operationalState: OperationalState) {
    if (!selectedCase) {
      return;
    }

    try {
      await mutate(`/api/admin/cases/${selectedCase.id}/operational-state`, "PATCH", {
        operational_state: operationalState,
      });
      pushSuccess("Estado operativo actualizado.");
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handlePriorityUpdate() {
    if (!selectedCase) {
      return;
    }

    try {
      await mutate(`/api/admin/cases/${selectedCase.id}/priority`, "PATCH", {
        priority: priorityDraft,
        sla_due_at: slaDraft ? new Date(slaDraft).toISOString() : undefined,
      });
      pushSuccess("Prioridad actualizada.");
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleSlaUpdate() {
    if (!selectedCase) {
      return;
    }

    try {
      await mutate(`/api/admin/cases/${selectedCase.id}/sla`, "PATCH", {
        sla_due_at: slaDraft ? new Date(slaDraft).toISOString() : null,
        resolution_summary: resolutionSummaryDraft || undefined,
      });
      pushSuccess("SLA actualizado.");
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleAssignmentCreate() {
    if (!selectedCase) {
      return;
    }

    try {
      await mutate(`/api/admin/cases/${selectedCase.id}/assignments`, "POST", {
        area_id: assignmentDraft.area_id || undefined,
        owner_id: assignmentDraft.owner_id || undefined,
        note: assignmentDraft.note || undefined,
      });
      pushSuccess("Asignación registrada.");
      setAssignmentDraft((current) => ({ ...current, note: "" }));
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleNoteCreate() {
    if (!selectedCase || !noteDraft.trim()) {
      return;
    }

    try {
      await mutate(`/api/admin/cases/${selectedCase.id}/notes`, "POST", {
        body: noteDraft,
      });
      pushSuccess("Nota interna registrada.");
      setNoteDraft("");
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleEvidenceReview(
    evidenceId: string,
    status: EvidenceReviewStatus,
    comment: string,
    sortOrder: number,
  ) {
    try {
      await mutate(`/api/admin/evidence/${evidenceId}/review`, "PATCH", {
        status,
        comment: comment || undefined,
        sort_order: sortOrder,
      });
      pushSuccess("Moderación de evidencia actualizada.");
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleCommunicationSend() {
    if (!communicationDraft.report_id) {
      setNotice({ tone: "error", text: "Selecciona o escribe un caso para enviar la comunicación." });
      return;
    }

    try {
      await mutate("/api/admin/communications", "POST", {
        report_id: communicationDraft.report_id,
        channel: communicationDraft.channel,
        template_id: communicationDraft.template_id || undefined,
        destination: communicationDraft.destination || undefined,
        subject: communicationDraft.subject || undefined,
        body: communicationDraft.body || undefined,
      });
      pushSuccess("Comunicación enviada.");
      setCommunicationDraft((current) => ({
        ...current,
        subject: "",
        body: "",
      }));
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleUserSave() {
    try {
      const path = editingUserId ? `/api/admin/users/${editingUserId}` : "/api/admin/users";
      await mutate(path, editingUserId ? "PATCH" : "POST", userForm);
      await refreshBootstrap();
      pushSuccess(editingUserId ? "Usuario actualizado." : "Usuario creado.");
      setEditingUserId("");
      setUserForm({ name: "", email: "", title: "", is_active: true, role_ids: [] });
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleRoleSave() {
    try {
      const path = editingRoleId ? `/api/admin/roles/${editingRoleId}` : "/api/admin/roles";
      await mutate(path, editingRoleId ? "PATCH" : "POST", roleForm);
      await refreshBootstrap();
      pushSuccess(editingRoleId ? "Rol actualizado." : "Rol creado.");
      setEditingRoleId("");
      setRoleForm({ name: "", description: "" });
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleAreaSave() {
    try {
      const path = editingAreaId ? `/api/admin/areas/${editingAreaId}` : "/api/admin/areas";
      await mutate(path, editingAreaId ? "PATCH" : "POST", areaForm);
      await refreshBootstrap();
      pushSuccess(editingAreaId ? "Área actualizada." : "Área creada.");
      setEditingAreaId("");
      setAreaForm({
        name: "",
        slug: "",
        description: "",
        color: "#1d4ed8",
        is_active: true,
      });
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleTemplateSave() {
    try {
      const path = editingTemplateId
        ? `/api/admin/templates/${editingTemplateId}`
        : "/api/admin/templates";
      await mutate(path, editingTemplateId ? "PATCH" : "POST", {
        ...templateForm,
        subject: templateForm.subject || undefined,
      });
      await refreshBootstrap();
      pushSuccess(editingTemplateId ? "Plantilla actualizada." : "Plantilla creada.");
      setEditingTemplateId("");
      setTemplateForm({
        name: "",
        channel: "email",
        subject: "",
        body: "",
        is_active: true,
      });
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleCategorySave() {
    try {
      const payload = JSON.parse(categoryForm.payload) as Record<string, unknown>;
      const path = editingCategoryId
        ? `/api/admin/directories/categories/${editingCategoryId}`
        : "/api/admin/directories/categories";
      await mutate(path, editingCategoryId ? "PATCH" : "POST", {
        slug: categoryForm.slug,
        name: categoryForm.name,
        description: categoryForm.description,
        image: categoryForm.image || undefined,
        payload,
      });
      await refreshBootstrap();
      pushSuccess(editingCategoryId ? "Categoría actualizada." : "Categoría creada.");
      setEditingCategoryId("");
      setCategoryForm({
        slug: "",
        name: "",
        description: "",
        image: "",
        payload: "{}",
      });
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleEntrySave() {
    try {
      const services = JSON.parse(entryForm.services) as unknown[];
      const animals = JSON.parse(entryForm.animals) as unknown[];
      const path = editingEntryId
        ? `/api/admin/directories/entries/${editingEntryId}`
        : "/api/admin/directories/entries";
      await mutate(path, editingEntryId ? "PATCH" : "POST", {
        category_id: entryForm.category_id,
        name: entryForm.name,
        description: entryForm.description,
        status_label: entryForm.status_label || undefined,
        region: entryForm.region || undefined,
        address: entryForm.address,
        phone: entryForm.phone || undefined,
        hours: entryForm.hours || undefined,
        services,
        animals,
        image: entryForm.image || undefined,
        website: entryForm.website || undefined,
        is_featured: entryForm.is_featured,
        is_active: entryForm.is_active,
      });
      pushSuccess(editingEntryId ? "Ficha actualizada." : "Ficha creada.");
      setEditingEntryId("");
      setEntryForm({
        category_id: "",
        name: "",
        description: "",
        status_label: "",
        region: "",
        address: "",
        phone: "",
        hours: "",
        services: "[]",
        animals: "[]",
        image: "",
        website: "",
        is_featured: false,
        is_active: true,
      });
      setCaseRefreshKey((value) => value + 1);
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleContentSave() {
    if (!editingContentKey) {
      return;
    }

    try {
      const payload = JSON.parse(contentForm.payload) as Record<string, unknown>;
      await mutate(`/api/admin/content/${editingContentKey}`, "PATCH", {
        title: contentForm.title,
        description: contentForm.description || undefined,
        payload,
      });
      await refreshBootstrap();
      pushSuccess("Contenido público actualizado.");
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  async function handleSettingSave() {
    if (!editingSettingKey) {
      return;
    }

    try {
      const value = JSON.parse(settingForm.value) as Record<string, unknown>;
      await mutate(`/api/admin/settings/${editingSettingKey}`, "PATCH", {
        label: settingForm.label,
        value,
      });
      await refreshBootstrap();
      pushSuccess("Setting actualizado.");
    } catch (error) {
      setNotice({ tone: "error", text: readErrorMessage(error) });
    }
  }

  const queueCases = useMemo(
    () => ({
      newCases: cases.filter((item) => item.workflow_stage === "new").length,
      unassigned: cases.filter((item) => !item.current_owner).length,
      overdue: cases.filter((item) => item.is_overdue).length,
      evidencePending: cases.filter((item) => item.evidence_summary.pending > 0).length,
    }),
    [cases],
  );

  const priorityBreakdown = useMemo(
    () =>
      (analytics
        ? Object.entries(analytics.priority_breakdown).map(([label, value]) => ({
            label: priorityLabels[label as CasePriority],
            value,
            tone:
              label === "urgent"
                ? "bg-rose-500"
                : label === "high"
                  ? "bg-amber-500"
                  : label === "medium"
                    ? "bg-sky-500"
                    : "bg-slate-500",
          }))
        : []) satisfies Array<{ label: string; value: number; tone: string }>,
    [analytics],
  );

  const stageBreakdown = useMemo(
    () =>
      (analytics
        ? Object.entries(analytics.stage_breakdown).map(([label, value]) => ({
            label: workflowLabels[label as WorkflowStage],
            value,
            tone:
              label === "resolved"
                ? "bg-emerald-500"
                : label === "discarded"
                  ? "bg-rose-500"
                  : "bg-indigo-500",
          }))
        : []) satisfies Array<{ label: string; value: number; tone: string }>,
    [analytics],
  );

  const filteredCommunications = useMemo(() => {
    return communications.filter((item) => {
      if (selectedCaseId && section === "cases") {
        return item.report_id === selectedCaseId;
      }

      return true;
    });
  }, [communications, section, selectedCaseId]);

  const casesByStage = useMemo(() => {
    return (
      [
        "new",
        "review",
        "validated",
        "assigned",
        "in_progress",
        "resolved",
        "discarded",
      ] as WorkflowStage[]
    ).map((stage) => ({
      stage,
      items: cases.filter((item) => item.workflow_stage === stage),
    }));
  }, [cases]);

  const attentionCases = useMemo(() => {
    return [...cases]
      .sort((left, right) => {
        const leftScore =
          (left.is_overdue ? 4 : 0) +
          (left.priority === "urgent" ? 3 : left.priority === "high" ? 2 : 1) +
          (!left.current_owner ? 2 : 0) +
          (left.evidence_summary.pending > 0 ? 1 : 0);
        const rightScore =
          (right.is_overdue ? 4 : 0) +
          (right.priority === "urgent" ? 3 : right.priority === "high" ? 2 : 1) +
          (!right.current_owner ? 2 : 0) +
          (right.evidence_summary.pending > 0 ? 1 : 0);
        return rightScore - leftScore;
      })
      .slice(0, 6);
  }, [cases]);

  const meta = sectionMeta[section];
  const highlightedCases = attentionCases.slice(0, 5);
  const activeAdvancedFilterCount = [
    caseFilters.workflow_stage,
    caseFilters.priority,
    caseFilters.approval_state,
    caseFilters.operational_state,
    caseFilters.evidence_status,
    caseFilters.area_id,
    caseFilters.owner_id,
    caseFilters.overdue === "true" ? "true" : "all",
  ].filter((value) => value !== "all").length;

  function openUser(user: AdminUser) {
    setEditingUserId(user.id);
    setUserForm({
      name: user.name,
      email: user.email,
      title: user.title ?? "",
      is_active: user.is_active,
      role_ids: user.roles.map((role) => role.id),
    });
    setAdminDrawer("user");
  }

  function openRole(role: AdminRole) {
    setEditingRoleId(role.id);
    setRoleForm({
      name: role.name,
      description: role.description ?? "",
    });
    setAdminDrawer("role");
  }

  function openArea(area: AdminArea) {
    setEditingAreaId(area.id);
    setAreaForm({
      name: area.name,
      slug: area.slug,
      description: area.description ?? "",
      color: area.color ?? "#1d4ed8",
      is_active: area.is_active,
    });
    setAdminDrawer("area");
  }

  function openTemplate(template: CommunicationTemplate) {
    setEditingTemplateId(template.id);
    setTemplateForm({
      name: template.name,
      channel: template.channel,
      subject: template.subject ?? "",
      body: template.body,
      is_active: template.is_active,
    });
  }

  function openCategory(category: DirectoryCategory) {
    setEditingCategoryId(category.id);
    setCategoryForm({
      slug: category.slug,
      name: category.name,
      description: category.description,
      image: category.image ?? "",
      payload: stringifyJson(category.payload),
    });
    setAdminDrawer("directory-category");
  }

  function openEntry(entry: DirectoryEntry) {
    setEditingEntryId(entry.id);
    setEntryForm({
      category_id: entry.category_id,
      name: entry.name,
      description: entry.description,
      status_label: entry.status_label ?? "",
      region: entry.region ?? "",
      address: entry.address,
      phone: entry.phone ?? "",
      hours: entry.hours ?? "",
      services: stringifyJson(entry.services),
      animals: stringifyJson(entry.animals),
      image: entry.image ?? "",
      website: entry.website ?? "",
      is_featured: entry.is_featured,
      is_active: entry.is_active,
    });
    setAdminDrawer("directory-entry");
  }

  function openContent(content: SiteContent) {
    setEditingContentKey(content.key);
    setContentForm({
      title: content.title,
      description: content.description ?? "",
      payload: stringifyJson(content.payload),
    });
    setAdminDrawer("content");
  }

  function openSetting(setting: AdminSetting) {
    setEditingSettingKey(setting.key);
    setSettingForm({
      label: setting.label,
      value: stringifyJson(setting.value),
    });
    setAdminDrawer("setting");
  }

  function openNewUser() {
    setEditingUserId("");
    setUserForm({ name: "", email: "", title: "", is_active: true, role_ids: [] });
    setAdminDrawer("user");
  }

  function openNewRole() {
    setEditingRoleId("");
    setRoleForm({ name: "", description: "" });
    setAdminDrawer("role");
  }

  function openNewArea() {
    setEditingAreaId("");
    setAreaForm({
      name: "",
      slug: "",
      description: "",
      color: "#1d4ed8",
      is_active: true,
    });
    setAdminDrawer("area");
  }

  function openNewCategory() {
    setEditingCategoryId("");
    setCategoryForm({
      slug: "",
      name: "",
      description: "",
      image: "",
      payload: "{}",
    });
    setAdminDrawer("directory-category");
  }

  function openNewEntry() {
    setEditingEntryId("");
    setEntryForm({
      category_id: "",
      name: "",
      description: "",
      status_label: "",
      region: "",
      address: "",
      phone: "",
      hours: "",
      services: "[]",
      animals: "[]",
      image: "",
      website: "",
      is_featured: false,
      is_active: true,
    });
    setAdminDrawer("directory-entry");
  }

  function openNewContent() {
    const fallbackKey = contents[0]?.key ?? "";
    setEditingContentKey(fallbackKey);
    setContentForm({
      title: contents[0]?.title ?? "",
      description: contents[0]?.description ?? "",
      payload: stringifyJson(contents[0]?.payload ?? {}),
    });
    setAdminDrawer("content");
  }

  function openNewSetting() {
    const fallbackKey = settings[0]?.key ?? "";
    setEditingSettingKey(fallbackKey);
    setSettingForm({
      label: settings[0]?.label ?? "",
      value: stringifyJson(settings[0]?.value ?? {}),
    });
    setAdminDrawer("setting");
  }

  function closeAdminDrawer() {
    setAdminDrawer(null);
  }

  const shellContent =
    section === "dashboard" ? (
      <div className="space-y-5">
        <div className="grid gap-3 lg:grid-cols-2 2xl:grid-cols-4">
          <StatCard
            accent="#60a5fa"
            hint="Carga total visible en el sistema."
            label="Casos"
            value={formatCompact(analytics?.totals.reports ?? cases.length)}
          />
          <StatCard
            accent="#f59e0b"
            hint="Casos que requieren revisión inmediata."
            label="Vencidos"
            value={formatCompact(analytics?.totals.overdue ?? queueCases.overdue)}
          />
          <StatCard
            accent="#38bdf8"
            hint="Casos todavía sin responsible owner."
            label="Sin asignar"
            value={formatCompact(analytics?.totals.unassigned ?? queueCases.unassigned)}
          />
          <StatCard
            accent="#34d399"
            hint="Promedio de resolución histórico."
            label="Resolución"
            value={`${analytics?.averages.resolution_hours ?? 0}h`}
          />
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1.35fr)_380px]">
          <Panel title="Requieren atención" description="Cola priorizada para empezar a operar.">
            <div className="space-y-3">
              {highlightedCases.map((item) => (
                <button
                  key={item.id}
                  className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-4 text-left transition hover:border-slate-300 hover:bg-slate-50"
                  onClick={() => void handleCaseRowSelect(item.id)}
                  type="button"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950">
                        {item.description}
                      </p>
                      <p className="mt-1 truncate text-sm text-slate-500">{item.location_text}</p>
                    </div>
                    <div className="flex flex-wrap justify-end gap-2">
                      <Pill tone={stageTone[item.workflow_stage]}>
                        {workflowLabels[item.workflow_stage]}
                      </Pill>
                      <Pill tone={priorityTone[item.priority]}>
                        {priorityLabels[item.priority]}
                      </Pill>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                    <span>{item.current_area?.name ?? "Sin área"}</span>
                    <span>{item.current_owner?.name ?? "Sin responsable"}</span>
                    <span>{formatDate(item.sla_due_at)}</span>
                  </div>
                </button>
              ))}
              {highlightedCases.length === 0 ? (
                <EmptyState
                  description="Cuando entren casos nuevos aparecerán aquí."
                  title="Sin casos activos"
                />
              ) : null}
            </div>
          </Panel>

          <div className="space-y-5">
            <Panel title="Backlog" description="Resumen de colas críticas.">
              <div className="space-y-3">
                {[
                  ["Nuevos", queueCases.newCases],
                  ["Evidencia pendiente", queueCases.evidencePending],
                  ["Sin asignar", queueCases.unassigned],
                  ["Fallos de comunicación", analytics?.totals.communication_failures ?? 0],
                ].map(([label, value]) => (
                  <div
                    key={String(label)}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3"
                  >
                    <span className="text-sm text-slate-600">{label}</span>
                    <span className="text-base font-semibold text-slate-950">{value}</span>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel title="Observabilidad" description="Tráfico y errores del backend.">
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Requests
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950">
                    {formatCompact(metrics?.totals.requests ?? 0)}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Errores
                  </p>
                  <p className="mt-2 text-2xl font-semibold text-slate-950">
                    {formatCompact(metrics?.totals.errors ?? 0)}
                  </p>
                </div>
              </div>
            </Panel>
          </div>
        </div>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <Panel title="Distribución por workflow" description="Lectura compacta del pipeline.">
            <ProgressRows items={stageBreakdown} />
          </Panel>
          <Panel title="Carga por área" description="Balance actual del equipo.">
            <ProgressRows
              items={(analytics?.area_load ?? []).map((item) => ({
                ...item,
                tone: "bg-slate-900",
              }))}
            />
          </Panel>
        </div>
      </div>
    ) : section === "cases" ? (
      <>
        {isCaseDetailRoute ? (
          <div className="space-y-4">
            <Panel
              title={selectedCase?.description ?? `Caso ${caseId}`}
              description="Pantalla detalle para revisión, validación y administración completa del caso."
              aside={
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                    href="/admin/cases"
                  >
                    Volver a casos
                  </Link>
                  <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
                    {([
                      ["overview", "Vista"],
                      ["edit", "Edición"],
                    ] as const).map(([value, label]) => (
                      <button
                        key={value}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          caseWorkspaceMode === value
                            ? "bg-white text-slate-950 shadow-sm"
                            : "text-slate-500 hover:text-slate-950"
                        }`}
                        onClick={() => setCaseWorkspaceMode(value)}
                        type="button"
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              }
            >
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Workflow
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {selectedCase ? workflowLabels[selectedCase.workflow_stage] : "Cargando"}
                  </p>
                </div>
                <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Aprobación
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {selectedCase ? approvalLabels[selectedCase.approval_state] : "Cargando"}
                  </p>
                </div>
                <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Evidencia
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {selectedCase
                      ? `${selectedCase.evidence.length} archivos`
                      : "Cargando"}
                  </p>
                </div>
                <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Owner
                  </p>
                  <p className="mt-2 text-sm font-semibold text-slate-950">
                    {selectedCase?.current_owner?.name ?? "Sin owner"}
                  </p>
                </div>
              </div>
              <div className="mt-3 rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-700">
                {caseWorkspaceMode === "edit"
                  ? "Modo edición activo: puedes validar información, moderar evidencia y mover el caso."
                  : "Modo vista activo: revisa el expediente y cambia a edición para administrarlo."}
              </div>
            </Panel>

            <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
              <CaseDetailRail
                approvalDraftHandlers={{
                  approve: () => void handleApprovalUpdate("approved"),
                  reject: () => void handleApprovalUpdate("rejected"),
                  pending: () => void handleApprovalUpdate("pending"),
                }}
                areas={areas}
                assignmentDraft={assignmentDraft}
                auditEntries={auditEntries}
                caseTab={caseTab}
                communicationDraft={communicationDraft}
                isMutating={isMutating}
                mode={caseWorkspaceMode}
                noteDraft={noteDraft}
                onAssignmentDraftChange={setAssignmentDraft}
                onCaseTabChange={setCaseTab}
                onCommunicationDraftChange={setCommunicationDraft}
                onCreateAssignment={() => void handleAssignmentCreate()}
                onCreateNote={() => void handleNoteCreate()}
                onSendCommunication={() => void handleCommunicationSend()}
                onSlaDraftChange={setSlaDraft}
                onSlaSave={() => void handleSlaUpdate()}
                onUpdateEvidenceReview={(evidenceId, status, comment, sortOrder) =>
                  void handleEvidenceReview(evidenceId, status, comment, sortOrder)
                }
                onWorkflowReasonChange={setWorkflowReason}
                onWorkflowSave={() => void handleWorkflowUpdate()}
                onWorkflowStageChange={setWorkflowStageDraft}
                operationalDraftHandlers={{
                  progress: () => void handleOperationalUpdate("in_progress"),
                  resolved: () => void handleOperationalUpdate("resolved"),
                  unresolved: () => void handleOperationalUpdate("unresolved"),
                }}
                priorityDraft={priorityDraft}
                resolutionSummaryDraft={resolutionSummaryDraft}
                selectedCase={selectedCase}
                slaDraft={slaDraft}
                templates={templates}
                users={users}
                variant="page"
                workflowReason={workflowReason}
                workflowStageDraft={workflowStageDraft}
                onPriorityDraftChange={setPriorityDraft}
                onPrioritySave={() => void handlePriorityUpdate()}
                onResolutionSummaryDraftChange={setResolutionSummaryDraft}
                onNoteDraftChange={setNoteDraft}
              />

              <CaseValidationPanel
                caseTab={caseTab}
                mode={caseWorkspaceMode}
                onChangeMode={setCaseWorkspaceMode}
                onJumpToTab={setCaseTab}
                selectedCase={selectedCase}
              />
            </div>
          </div>
        ) : (
          <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="space-y-5">
              <Panel
                title="Bandeja maestra"
                description="Vista principal para triage y navegación a la pantalla detalle del caso."
                aside={
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      className="inline-flex items-center rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-slate-300 hover:bg-slate-50"
                      onClick={() => setFiltersDrawerOpen(true)}
                      type="button"
                    >
                      Filtros avanzados
                      {activeAdvancedFilterCount > 0 ? (
                        <span className="ml-2 rounded-full bg-slate-900 px-2 py-0.5 text-[10px] text-white">
                          {activeAdvancedFilterCount}
                        </span>
                      ) : null}
                    </button>
                    <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
                      {([
                        ["table", "Tabla"],
                        ["board", "Tablero"],
                      ] as const).map(([value, label]) => (
                        <button
                          key={value}
                          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                            casesView === value
                              ? "bg-white text-slate-950 shadow-sm"
                              : "text-slate-500 hover:text-slate-950"
                          }`}
                          onClick={() => setCasesView(value)}
                          type="button"
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                }
              >
                <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                  <div className="w-full max-w-xl">
                    <label className="sr-only" htmlFor="cases-search">
                      Buscar casos
                    </label>
                    <input
                      id="cases-search"
                      className="h-11 w-full rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-400"
                      onChange={(event) =>
                        setCaseFilters((current) => ({ ...current, q: event.target.value }))
                      }
                      placeholder="Buscar por ID, descripción, ubicación o contacto"
                      value={caseFilters.q}
                    />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      {
                        label: "Todo",
                        active:
                          caseFilters.workflow_stage === "all" &&
                          caseFilters.priority === "all" &&
                          caseFilters.evidence_status === "all" &&
                          caseFilters.overdue === "false",
                        onClick: () =>
                          setCaseFilters((current) => ({
                            ...current,
                            workflow_stage: "all",
                            priority: "all",
                            evidence_status: "all",
                            overdue: "false",
                          })),
                      },
                      {
                        label: "En revisión",
                        active: caseFilters.workflow_stage === "review",
                        onClick: () =>
                          setCaseFilters((current) => ({
                            ...current,
                            workflow_stage: "review",
                          })),
                      },
                      {
                        label: "Alta prioridad",
                        active: caseFilters.priority === "high",
                        onClick: () =>
                          setCaseFilters((current) => ({
                            ...current,
                            priority: "high",
                          })),
                      },
                      {
                        label: "Evidencia pendiente",
                        active: caseFilters.evidence_status === "pending",
                        onClick: () =>
                          setCaseFilters((current) => ({
                            ...current,
                            evidence_status: "pending",
                          })),
                      },
                      {
                        label: "Vencidos",
                        active: caseFilters.overdue === "true",
                        onClick: () =>
                          setCaseFilters((current) => ({
                            ...current,
                            overdue: current.overdue === "true" ? "false" : "true",
                          })),
                      },
                    ].map((filter) => (
                      <button
                        key={filter.label}
                        className={`rounded-full px-3 py-2 text-xs font-semibold transition ${
                          filter.active
                            ? "bg-slate-900 text-white"
                            : "border border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                        onClick={filter.onClick}
                        type="button"
                      >
                        {filter.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 overflow-hidden rounded-[28px] border border-slate-200 bg-white">
                  {casesView === "table" ? (
                    <CasesTableView
                      cases={cases}
                      onSelect={handleCaseRowSelect}
                      selectedCaseId={selectedCaseId}
                    />
                  ) : (
                    <CasesBoardView
                      columns={casesByStage}
                      onSelect={handleCaseRowSelect}
                      selectedCaseId={selectedCaseId}
                    />
                  )}
                </div>
              </Panel>
            </div>

            <Panel
              title="Cómo trabajar un caso"
              description="Abre el detalle para validar, moderar evidencia y administrar el flujo completo."
            >
              <div className="space-y-3">
                {[
                  "1. Toma un caso desde la tabla o el tablero.",
                  "2. Entra al detalle para revisar información, reportante y ubicación.",
                  "3. Cambia a modo edición para moderar evidencia y mover estados.",
                  "4. Usa el checklist lateral para verificar completitud antes de aprobar.",
                ].map((item) => (
                  <div
                    key={item}
                    className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-700"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </Panel>
          </div>
        )}

        <SlideOver
          description="Configura filtros secundarios sin quitar ancho a la lista."
          onClose={() => setFiltersDrawerOpen(false)}
          open={filtersDrawerOpen}
          title="Filtros avanzados"
          width="narrow"
        >
          <div className="grid gap-3">
            <LabeledSelect
              label="Workflow"
              onChange={(value) =>
                setCaseFilters((current) => ({ ...current, workflow_stage: value }))
              }
              options={[
                { value: "all", label: "Todas" },
                ...Object.entries(workflowLabels).map(([value, label]) => ({ value, label })),
              ]}
              value={caseFilters.workflow_stage}
            />
            <LabeledSelect
              label="Prioridad"
              onChange={(value) => setCaseFilters((current) => ({ ...current, priority: value }))}
              options={[
                { value: "all", label: "Todas" },
                ...Object.entries(priorityLabels).map(([value, label]) => ({ value, label })),
              ]}
              value={caseFilters.priority}
            />
            <LabeledSelect
              label="Aprobación"
              onChange={(value) =>
                setCaseFilters((current) => ({ ...current, approval_state: value }))
              }
              options={[
                { value: "all", label: "Todas" },
                ...Object.entries(approvalLabels).map(([value, label]) => ({ value, label })),
              ]}
              value={caseFilters.approval_state}
            />
            <LabeledSelect
              label="Estado operativo"
              onChange={(value) =>
                setCaseFilters((current) => ({ ...current, operational_state: value }))
              }
              options={[
                { value: "all", label: "Todos" },
                ...Object.entries(operationalLabels).map(([value, label]) => ({
                  value,
                  label,
                })),
              ]}
              value={caseFilters.operational_state}
            />
            <LabeledSelect
              label="Área"
              onChange={(value) => setCaseFilters((current) => ({ ...current, area_id: value }))}
              options={[
                { value: "all", label: "Todas" },
                ...areas.map((area) => ({ value: area.id, label: area.name })),
              ]}
              value={caseFilters.area_id}
            />
            <LabeledSelect
              label="Responsable"
              onChange={(value) => setCaseFilters((current) => ({ ...current, owner_id: value }))}
              options={[
                { value: "all", label: "Todos" },
                ...users.map((user) => ({ value: user.id, label: user.name })),
              ]}
              value={caseFilters.owner_id}
            />
            <LabeledSelect
              label="Evidencia"
              onChange={(value) =>
                setCaseFilters((current) => ({ ...current, evidence_status: value }))
              }
              options={[
                { value: "all", label: "Todas" },
                ...Object.entries(evidenceLabels).map(([value, label]) => ({ value, label })),
              ]}
              value={caseFilters.evidence_status}
            />
            <LabeledSelect
              label="SLA"
              onChange={(value) => setCaseFilters((current) => ({ ...current, overdue: value }))}
              options={[
                { value: "false", label: "Todas" },
                { value: "true", label: "Solo vencidas" },
              ]}
              value={caseFilters.overdue}
            />
          </div>
        </SlideOver>
      </>
    ) : section === "communications" ? (
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Panel
          title="Registro de envíos"
          description="Historial de comunicaciones manuales y sus entregas."
          aside={
            <div className="grid gap-2 sm:grid-cols-2">
              <LabeledSelect
                label="Canal"
                onChange={(value) => setCommFilter((current) => ({ ...current, channel: value }))}
                options={[
                  { value: "all", label: "Todos" },
                  { value: "email", label: "Email" },
                  { value: "whatsapp", label: "WhatsApp" },
                ]}
                value={commFilter.channel}
              />
              <LabeledSelect
                label="Estado"
                onChange={(value) => setCommFilter((current) => ({ ...current, status: value }))}
                options={[
                  { value: "all", label: "Todos" },
                  { value: "sent", label: "Enviados" },
                  { value: "failed", label: "Fallidos" },
                  { value: "draft", label: "Borradores" },
                ]}
                value={commFilter.status}
              />
            </div>
          }
        >
          <div className="space-y-3">
            {filteredCommunications.map((communication) => (
              <article
                key={communication.id}
                className="rounded-[24px] border border-slate-200 bg-slate-50/70 p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {communication.report_id} · {channelLabels[communication.channel]}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">{communication.destination}</p>
                  </div>
                  <Pill
                    tone={
                      communication.status === "sent"
                        ? "bg-emerald-100 text-emerald-900 ring-emerald-200"
                        : communication.status === "failed"
                          ? "bg-rose-100 text-rose-900 ring-rose-200"
                          : "bg-slate-200 text-slate-700 ring-slate-300"
                    }
                  >
                    {communication.status}
                  </Pill>
                </div>
                {communication.subject ? (
                  <p className="mt-4 text-sm font-semibold text-slate-800">{communication.subject}</p>
                ) : null}
                <p className="mt-2 text-sm text-slate-700">{communication.body}</p>
                <p className="mt-3 text-xs text-slate-500">
                  {communication.actor?.name ?? "Sistema"} · {formatDate(communication.created_at)}
                </p>
              </article>
            ))}
          </div>
        </Panel>

        <div className="space-y-6">
          <CommunicationComposer
            communicationDraft={communicationDraft}
            onChange={setCommunicationDraft}
            onSave={() => void handleCommunicationSend()}
            selectedCase={selectedCase}
            templates={templates}
          />
          <Panel title="Plantillas" description="Mantén mensajes operativos listos para usar.">
            <div className="space-y-3">
              {templates.map((template) => (
                <button
                  key={template.id}
                  className="w-full rounded-[22px] border border-slate-200 bg-slate-50/70 px-4 py-4 text-left transition hover:border-slate-300 hover:bg-white"
                  onClick={() => openTemplate(template)}
                  type="button"
                >
                  <p className="text-sm font-semibold text-slate-900">{template.name}</p>
                  <p className="mt-1 text-sm text-slate-500">{channelLabels[template.channel]}</p>
                </button>
              ))}
            </div>
            <div className="mt-6 grid gap-3">
              <LabeledInput
                label="Nombre"
                onChange={(value) => setTemplateForm((current) => ({ ...current, name: value }))}
                value={templateForm.name}
              />
              <LabeledSelect
                label="Canal"
                onChange={(value) =>
                  setTemplateForm((current) => ({ ...current, channel: value as Channel }))
                }
                options={[
                  { value: "email", label: "Email" },
                  { value: "whatsapp", label: "WhatsApp" },
                ]}
                value={templateForm.channel}
              />
              <LabeledInput
                label="Asunto"
                onChange={(value) =>
                  setTemplateForm((current) => ({ ...current, subject: value }))
                }
                value={templateForm.subject}
              />
              <LabeledTextArea
                label="Cuerpo"
                onChange={(value) => setTemplateForm((current) => ({ ...current, body: value }))}
                rows={6}
                value={templateForm.body}
              />
              <button
                className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
                onClick={() => void handleTemplateSave()}
                type="button"
              >
                {editingTemplateId ? "Actualizar plantilla" : "Crear plantilla"}
              </button>
            </div>
          </Panel>
        </div>
      </div>
    ) : section === "users" ? (
      <SplitCrudPanel
        createLabel="Nuevo usuario"
        description="Selecciona un operador existente o crea uno nuevo."
        editorDescription="Gestiona identidad, activación y roles del operador."
        editorOpen={adminDrawer === "user"}
        editorTitle={editingUserId ? "Editar usuario" : "Crear usuario"}
        form={
          <div className="grid gap-3">
            <LabeledInput
              label="Nombre"
              onChange={(value) => setUserForm((current) => ({ ...current, name: value }))}
              value={userForm.name}
            />
            <LabeledInput
              label="Email"
              onChange={(value) => setUserForm((current) => ({ ...current, email: value }))}
              value={userForm.email}
            />
            <LabeledInput
              label="Cargo"
              onChange={(value) => setUserForm((current) => ({ ...current, title: value }))}
              value={userForm.title}
            />
            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700">
              <input
                checked={userForm.is_active}
                onChange={(event) =>
                  setUserForm((current) => ({ ...current, is_active: event.target.checked }))
                }
                type="checkbox"
              />
              Usuario activo
            </label>
            <label className="flex flex-col gap-2 text-sm text-slate-600">
              <span>Roles</span>
              <div className="grid gap-2 rounded-2xl border border-slate-200 bg-white p-4">
                {roles.map((role) => (
                  <label key={role.id} className="flex items-center gap-3 text-sm text-slate-700">
                    <input
                      checked={userForm.role_ids.includes(role.id)}
                      onChange={(event) =>
                        setUserForm((current) => ({
                          ...current,
                          role_ids: event.target.checked
                            ? [...current.role_ids, role.id]
                            : current.role_ids.filter((item) => item !== role.id),
                        }))
                      }
                      type="checkbox"
                    />
                    {role.name}
                  </label>
                ))}
              </div>
            </label>
            <button
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
              onClick={() => void handleUserSave()}
              type="button"
            >
              {editingUserId ? "Actualizar usuario" : "Crear usuario"}
            </button>
          </div>
        }
        items={users.map((user) => ({
          id: user.id,
          title: user.name,
          subtitle: user.title ?? user.email,
          meta: user.roles.map((role) => role.name).join(", "),
          onSelect: () => openUser(user),
        }))}
        onClose={closeAdminDrawer}
        onCreate={openNewUser}
        title="Usuarios"
      />
    ) : section === "roles" ? (
      <SplitCrudPanel
        createLabel="Nuevo rol"
        description="Modela responsabilidades operativas y membresías."
        editorDescription="Define nombre y propósito del rol para el equipo."
        editorOpen={adminDrawer === "role"}
        editorTitle={editingRoleId ? "Editar rol" : "Crear rol"}
        form={
          <div className="grid gap-3">
            <LabeledInput
              label="Nombre"
              onChange={(value) => setRoleForm((current) => ({ ...current, name: value }))}
              value={roleForm.name}
            />
            <LabeledTextArea
              label="Descripción"
              onChange={(value) => setRoleForm((current) => ({ ...current, description: value }))}
              value={roleForm.description}
            />
            <button
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
              onClick={() => void handleRoleSave()}
              type="button"
            >
              {editingRoleId ? "Actualizar rol" : "Crear rol"}
            </button>
          </div>
        }
        items={roles.map((role) => ({
          id: role.id,
          title: role.name,
          subtitle: role.description ?? "Sin descripción",
          meta: `${role.member_count} miembros`,
          onSelect: () => openRole(role),
        }))}
        onClose={closeAdminDrawer}
        onCreate={openNewRole}
        title="Roles"
      />
    ) : section === "areas" ? (
      <SplitCrudPanel
        createLabel="Nueva área"
        description="Define áreas para enrutar carga y ownership."
        editorDescription="Configura routing, slug operativo y color de la mesa."
        editorOpen={adminDrawer === "area"}
        editorTitle={editingAreaId ? "Editar área" : "Crear área"}
        form={
          <div className="grid gap-3">
            <LabeledInput
              label="Nombre"
              onChange={(value) => setAreaForm((current) => ({ ...current, name: value }))}
              value={areaForm.name}
            />
            <LabeledInput
              label="Slug"
              onChange={(value) => setAreaForm((current) => ({ ...current, slug: value }))}
              value={areaForm.slug}
            />
            <LabeledTextArea
              label="Descripción"
              onChange={(value) => setAreaForm((current) => ({ ...current, description: value }))}
              value={areaForm.description}
            />
            <LabeledInput
              label="Color"
              onChange={(value) => setAreaForm((current) => ({ ...current, color: value }))}
              value={areaForm.color}
            />
            <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700">
              <input
                checked={areaForm.is_active}
                onChange={(event) =>
                  setAreaForm((current) => ({ ...current, is_active: event.target.checked }))
                }
                type="checkbox"
              />
              Área activa
            </label>
            <button
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
              onClick={() => void handleAreaSave()}
              type="button"
            >
              {editingAreaId ? "Actualizar área" : "Crear área"}
            </button>
          </div>
        }
        items={areas.map((area) => ({
          id: area.id,
          title: area.name,
          subtitle: area.description ?? area.slug,
          meta: `${area.active_case_count} casos activos`,
          onSelect: () => openArea(area),
        }))}
        onClose={closeAdminDrawer}
        onCreate={openNewArea}
        title="Áreas"
      />
    ) : section === "directories" ? (
      <>
        <Panel
          title="Directorios públicos"
          description="Gestiona categorías y fichas sin dividir la pantalla en dos editores."
          aside={
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex rounded-full border border-slate-200 bg-slate-100 p-1">
                {([
                  ["entries", "Fichas"],
                  ["categories", "Categorías"],
                ] as const).map(([value, label]) => (
                  <button
                    key={value}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      directoriesTab === value
                        ? "bg-white text-slate-950 shadow-sm"
                        : "text-slate-500 hover:text-slate-950"
                    }`}
                    onClick={() => setDirectoriesTab(value)}
                    type="button"
                  >
                    {label}
                  </button>
                ))}
              </div>
              <button
                className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
                onClick={() =>
                  directoriesTab === "entries" ? openNewEntry() : openNewCategory()
                }
                type="button"
              >
                {directoriesTab === "entries" ? "Nueva ficha" : "Nueva categoría"}
              </button>
            </div>
          }
        >
          {directoriesTab === "entries" ? (
            <div className="space-y-4">
              <div className="max-w-md">
                <LabeledInput
                  label="Buscar ficha"
                  onChange={setDirectoryEntrySearch}
                  placeholder="Nombre, dirección o descripción"
                  value={directoryEntrySearch}
                />
              </div>
              <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white">
                <div className="grid grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,1fr)_140px] gap-4 border-b border-slate-200 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                  <span>Institución</span>
                  <span>Categoría</span>
                  <span>Dirección</span>
                  <span>Estado</span>
                </div>
                <div className="divide-y divide-slate-200">
                  {directoryEntries.map((entry) => (
                    <button
                      key={entry.id}
                      className="grid w-full grid-cols-[minmax(0,1.4fr)_minmax(0,0.8fr)_minmax(0,1fr)_140px] gap-4 px-5 py-4 text-left transition hover:bg-slate-50"
                      onClick={() => openEntry(entry)}
                      type="button"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-slate-950">{entry.name}</p>
                        <p className="mt-1 truncate text-sm text-slate-500">{entry.description}</p>
                      </div>
                      <span className="truncate text-sm text-slate-600">{entry.category_name}</span>
                      <span className="truncate text-sm text-slate-600">{entry.address}</span>
                      <span className="text-sm text-slate-600">
                        {entry.is_active ? "Activa" : "Inactiva"}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white">
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_120px] gap-4 border-b border-slate-200 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                <span>Categoría</span>
                <span>Descripción</span>
                <span>Fichas</span>
              </div>
              <div className="divide-y divide-slate-200">
                {directoryCategories.map((category) => (
                  <button
                    key={category.id}
                    className="grid w-full grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)_120px] gap-4 px-5 py-4 text-left transition hover:bg-slate-50"
                    onClick={() => openCategory(category)}
                    type="button"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950">{category.name}</p>
                      <p className="mt-1 text-sm text-slate-500">{category.slug}</p>
                    </div>
                    <p className="truncate text-sm text-slate-600">{category.description}</p>
                    <span className="text-sm text-slate-600">{category.entry_count}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Panel>

        <SlideOver
          description="Edita taxonomía pública, contenido visual y metadata."
          onClose={closeAdminDrawer}
          open={adminDrawer === "directory-category"}
          title={editingCategoryId ? "Editar categoría" : "Nueva categoría"}
          width="wide"
        >
          <div className="grid gap-3">
            <LabeledInput
              label="Slug"
              onChange={(value) => setCategoryForm((current) => ({ ...current, slug: value }))}
              value={categoryForm.slug}
            />
            <LabeledInput
              label="Nombre"
              onChange={(value) => setCategoryForm((current) => ({ ...current, name: value }))}
              value={categoryForm.name}
            />
            <LabeledTextArea
              label="Descripción"
              onChange={(value) =>
                setCategoryForm((current) => ({ ...current, description: value }))
              }
              value={categoryForm.description}
            />
            <LabeledInput
              label="Imagen"
              onChange={(value) => setCategoryForm((current) => ({ ...current, image: value }))}
              value={categoryForm.image}
            />
            <LabeledTextArea
              label="Payload JSON"
              onChange={(value) => setCategoryForm((current) => ({ ...current, payload: value }))}
              rows={10}
              value={categoryForm.payload}
            />
            <button
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
              onClick={() => void handleCategorySave()}
              type="button"
            >
              {editingCategoryId ? "Actualizar categoría" : "Crear categoría"}
            </button>
          </div>
        </SlideOver>

        <SlideOver
          description="Gestiona la ficha pública con layout ancho y campos operativos."
          onClose={closeAdminDrawer}
          open={adminDrawer === "directory-entry"}
          title={editingEntryId ? "Editar ficha" : "Nueva ficha"}
          width="xl"
        >
          <div className="grid gap-3">
            <LabeledSelect
              label="Categoría"
              onChange={(value) => setEntryForm((current) => ({ ...current, category_id: value }))}
              options={[
                { value: "", label: "Selecciona una categoría" },
                ...directoryCategories.map((category) => ({
                  value: category.id,
                  label: category.name,
                })),
              ]}
              value={entryForm.category_id}
            />
            <LabeledInput
              label="Nombre"
              onChange={(value) => setEntryForm((current) => ({ ...current, name: value }))}
              value={entryForm.name}
            />
            <LabeledTextArea
              label="Descripción"
              onChange={(value) => setEntryForm((current) => ({ ...current, description: value }))}
              rows={3}
              value={entryForm.description}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <LabeledInput
                label="Estado"
                onChange={(value) =>
                  setEntryForm((current) => ({ ...current, status_label: value }))
                }
                value={entryForm.status_label}
              />
              <LabeledInput
                label="Región"
                onChange={(value) => setEntryForm((current) => ({ ...current, region: value }))}
                value={entryForm.region}
              />
            </div>
            <LabeledInput
              label="Dirección"
              onChange={(value) => setEntryForm((current) => ({ ...current, address: value }))}
              value={entryForm.address}
            />
            <div className="grid gap-3 md:grid-cols-2">
              <LabeledInput
                label="Teléfono"
                onChange={(value) => setEntryForm((current) => ({ ...current, phone: value }))}
                value={entryForm.phone}
              />
              <LabeledInput
                label="Horario"
                onChange={(value) => setEntryForm((current) => ({ ...current, hours: value }))}
                value={entryForm.hours}
              />
            </div>
            <LabeledTextArea
              label="Servicios JSON"
              onChange={(value) => setEntryForm((current) => ({ ...current, services: value }))}
              rows={3}
              value={entryForm.services}
            />
            <LabeledTextArea
              label="Animales JSON"
              onChange={(value) => setEntryForm((current) => ({ ...current, animals: value }))}
              rows={3}
              value={entryForm.animals}
            />
            <LabeledInput
              label="Imagen"
              onChange={(value) => setEntryForm((current) => ({ ...current, image: value }))}
              value={entryForm.image}
            />
            <LabeledInput
              label="Website"
              onChange={(value) => setEntryForm((current) => ({ ...current, website: value }))}
              value={entryForm.website}
            />
            <div className="grid gap-2 md:grid-cols-2">
              <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700">
                <input
                  checked={entryForm.is_featured}
                  onChange={(event) =>
                    setEntryForm((current) => ({
                      ...current,
                      is_featured: event.target.checked,
                    }))
                  }
                  type="checkbox"
                />
                Destacada
              </label>
              <label className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700">
                <input
                  checked={entryForm.is_active}
                  onChange={(event) =>
                    setEntryForm((current) => ({
                      ...current,
                      is_active: event.target.checked,
                    }))
                  }
                  type="checkbox"
                />
                Activa
              </label>
            </div>
            <button
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
              onClick={() => void handleEntrySave()}
              type="button"
            >
              {editingEntryId ? "Actualizar ficha" : "Crear ficha"}
            </button>
          </div>
        </SlideOver>
      </>
    ) : section === "content" ? (
      <SplitCrudPanel
        createLabel="Abrir editor"
        description="Edita contenido público completo sin tocar el código."
        editorDescription="Edita payloads amplios en un panel lateral ancho."
        editorOpen={adminDrawer === "content"}
        editorTitle={editingContentKey ? `Editar ${editingContentKey}` : "Editor de contenido"}
        editorWidth="xl"
        form={
          <div className="grid gap-3">
            <LabeledInput
              label="Título"
              onChange={(value) => setContentForm((current) => ({ ...current, title: value }))}
              value={contentForm.title}
            />
            <LabeledTextArea
              label="Descripción"
              onChange={(value) =>
                setContentForm((current) => ({ ...current, description: value }))
              }
              value={contentForm.description}
            />
            <LabeledTextArea
              label="Payload JSON"
              onChange={(value) => setContentForm((current) => ({ ...current, payload: value }))}
              rows={16}
              value={contentForm.payload}
            />
            <button
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
              onClick={() => void handleContentSave()}
              type="button"
            >
              Guardar contenido
            </button>
          </div>
        }
        items={contents.map((content) => ({
          id: content.key,
          title: content.title,
          subtitle: content.description ?? content.key,
          meta: `Actualizado: ${formatDate(content.updated_at)}`,
          onSelect: () => openContent(content),
        }))}
        onClose={closeAdminDrawer}
        onCreate={openNewContent}
        title="Contenido público"
      />
    ) : section === "analytics" ? (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <StatCard
            accent="#93c5fd"
            hint="Casos activos o históricos incluidos en la muestra."
            label="Casos"
            value={formatCompact(analytics?.totals.reports ?? 0)}
          />
          <StatCard
            accent="#fdba74"
            hint="Eventos de auditoría ligados a la operación."
            label="Auditoría"
            value={formatCompact(analytics?.totals.audit_events ?? 0)}
          />
          <StatCard
            accent="#fca5a5"
            hint="Comunicaciones con error de entrega."
            label="Fallas de envío"
            value={formatCompact(analytics?.totals.communication_failures ?? 0)}
          />
          <StatCard
            accent="#86efac"
            hint="Tiempo promedio histórico de resolución."
            label="Promedio"
            value={`${analytics?.averages.resolution_hours ?? 0}h`}
          />
        </div>
        <div className="grid gap-6 xl:grid-cols-3">
          <Panel title="Stages" description="Distribución por workflow.">
            <ProgressRows items={stageBreakdown} />
          </Panel>
          <Panel title="Prioridades" description="Carga por severidad.">
            <ProgressRows items={priorityBreakdown} />
          </Panel>
          <Panel title="Carga por responsable" description="Ownership actual.">
            <ProgressRows
              items={(analytics?.owner_load ?? []).map((item) => ({
                ...item,
                tone: "bg-slate-900",
              }))}
            />
          </Panel>
        </div>
        <Panel title="Exportaciones" description="Descarga datasets básicos para análisis externo.">
          <div className="flex flex-wrap gap-3">
            <a
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
              href="/api/admin/analytics/cases/export"
            >
              Exportar casos CSV
            </a>
            <a
              className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900"
              href="/api/admin/analytics/audit/export"
            >
              Exportar auditoría CSV
            </a>
          </div>
        </Panel>
      </div>
    ) : section === "settings" ? (
      <SplitCrudPanel
        createLabel="Abrir editor"
        description="Edita presets y parámetros operativos del admin."
        editorDescription="Ajusta catálogos y JSON de configuración en un slide-over amplio."
        editorOpen={adminDrawer === "setting"}
        editorTitle={editingSettingKey ? `Editar ${editingSettingKey}` : "Editor de settings"}
        editorWidth="xl"
        form={
          <div className="grid gap-3">
            <LabeledInput
              label="Label"
              onChange={(value) => setSettingForm((current) => ({ ...current, label: value }))}
              value={settingForm.label}
            />
            <LabeledTextArea
              label="JSON"
              onChange={(value) => setSettingForm((current) => ({ ...current, value: value }))}
              rows={16}
              value={settingForm.value}
            />
            <button
              className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
              onClick={() => void handleSettingSave()}
              type="button"
            >
              Guardar setting
            </button>
          </div>
        }
        items={settings.map((setting) => ({
          id: setting.key,
          title: setting.label,
          subtitle: setting.key,
          meta: `Actualizado: ${formatDate(setting.updated_at)}`,
          onSelect: () => openSetting(setting),
        }))}
        onClose={closeAdminDrawer}
        onCreate={openNewSetting}
        title="Settings"
      />
    ) : (
      <EmptyState
        description="Esta vista se habilita a partir de la data del bootstrap administrativo."
        title="Vista no disponible"
      />
    );

  return (
    <div className="admin-shell min-h-screen bg-[#f3f5f9] text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-[1720px] gap-4 px-3 py-3 lg:px-4">
        <aside className="hidden w-[272px] shrink-0 rounded-[24px] border border-slate-200 bg-slate-950 p-4 text-white shadow-[0_24px_60px_rgba(15,23,42,0.20)] lg:flex lg:flex-col">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-300">
              Admin ALFA
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight">Operaciones</h2>
            <p className="mt-2 text-sm text-slate-300">
              Casos, evidencia, asignaciones, comunicaciones y contenido en una sola consola.
            </p>
          </div>

          <nav className="mt-6 space-y-1.5">
            {sectionOrder.map((item) => (
              <Link
                key={item}
                className={`flex items-center justify-between rounded-[16px] px-3 py-2.5 text-sm font-semibold transition ${
                  item === section
                    ? "bg-white text-slate-950"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
                href={`/admin/${item}`}
              >
                <span>{sectionMeta[item].label}</span>
                <span className="text-[10px] uppercase tracking-[0.18em] opacity-60">
                  {item}
                </span>
              </Link>
            ))}
          </nav>

          <div className="mt-6 grid gap-2">
            {[
              ["Nuevos", queueCases.newCases],
              ["Pend. evidencia", queueCases.evidencePending],
              ["Sin owner", queueCases.unassigned],
            ].map(([label, value]) => (
              <div
                key={String(label)}
                className="flex items-center justify-between rounded-[16px] border border-white/10 bg-white/5 px-3 py-2.5"
              >
                <span className="text-sm text-slate-300">{label}</span>
                <span className="text-sm font-semibold text-white">{value}</span>
              </div>
            ))}
          </div>

          <div className="mt-auto rounded-[20px] border border-white/10 bg-white/5 p-4">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400">
              Operador activo
            </p>
            <p className="mt-3 text-base font-semibold text-white">
              {currentActor?.name ?? "Sin selección"}
            </p>
            <p className="mt-1 text-sm text-slate-300">
              {currentActor?.title ?? "Selecciona un perfil para dejar trazabilidad."}
            </p>
          </div>
        </aside>

        <main className="min-w-0 flex-1 space-y-4">
          <header className="rounded-[24px] border border-slate-200 bg-white px-5 py-4 shadow-[0_12px_36px_rgba(15,23,42,0.06)]">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
              <div className="max-w-3xl">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-sky-700">
                  {meta.eyebrow}
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-3">
                  <h1 className="text-3xl font-semibold tracking-tight text-slate-950">
                    {meta.label}
                  </h1>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600">
                    {cases.length} casos
                  </span>
                </div>
                <p className="mt-2 text-sm text-slate-500">{meta.description}</p>
              </div>

              <div className="grid gap-3 md:grid-cols-2 xl:min-w-[780px] xl:grid-cols-[220px_repeat(3,minmax(0,1fr))]">
                <LabeledSelect
                  label="Operador"
                  onChange={setActorId}
                  options={[
                    { value: "", label: "Selecciona..." },
                    ...users.map((user) => ({ value: user.id, label: user.name })),
                  ]}
                  value={actorId}
                />
                <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Nuevos
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-950">{queueCases.newCases}</p>
                </div>
                <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    SLA vencido
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-950">{queueCases.overdue}</p>
                </div>
                <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
                    Pend. evidencia
                  </p>
                  <p className="mt-2 text-xl font-semibold text-slate-950">
                    {queueCases.evidencePending}
                  </p>
                </div>
              </div>
            </div>
          </header>

          <nav className="flex gap-2 overflow-x-auto rounded-[20px] border border-slate-200 bg-white p-2 lg:hidden">
            {sectionOrder.map((item) => (
              <Link
                key={item}
                className={`shrink-0 rounded-full px-3 py-2 text-xs font-semibold ${
                  item === section
                    ? "bg-slate-950 text-white"
                    : "border border-slate-200 bg-slate-50 text-slate-600"
                }`}
                href={`/admin/${item}`}
              >
                {sectionMeta[item].label}
              </Link>
            ))}
          </nav>

          {notice ? (
            <div
              className={`rounded-[18px] px-4 py-3 text-sm font-medium ${
                notice.tone === "success"
                  ? "border border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {notice.text}
            </div>
          ) : null}

          {isLoading ? (
            <Panel title="Cargando admin" description="Preparando catálogos, colas y métricas.">
              <div className="grid gap-4 md:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-24 animate-pulse rounded-[20px] bg-slate-100" />
                ))}
              </div>
            </Panel>
          ) : (
            shellContent
          )}

          {isMutating ? (
            <div className="fixed bottom-4 right-4 rounded-full bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_18px_40px_rgba(15,23,42,0.22)]">
              Guardando cambios...
            </div>
          ) : null}
        </main>
      </div>
    </div>
  );
}

function SlideOver({
  open,
  onClose,
  title,
  description,
  children,
  width = "wide",
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  width?: "narrow" | "wide" | "xl";
}) {
  useEffect(() => {
    if (!open) {
      return;
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  const widthClass =
    width === "narrow" ? "max-w-md" : width === "xl" ? "max-w-4xl" : "max-w-2xl";

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-950/30 p-2 sm:p-4">
      <button
        aria-label="Cerrar panel"
        className="absolute inset-0"
        onClick={onClose}
        type="button"
      />
      <div className={`relative ml-auto flex h-full w-full ${widthClass}`}>
        <div
          aria-modal="true"
          className="relative flex h-full w-full flex-col rounded-[24px] border border-slate-200 bg-white shadow-[0_28px_80px_rgba(15,23,42,0.18)]"
          role="dialog"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
              {description ? <p className="mt-1 text-sm text-slate-500">{description}</p> : null}
            </div>
            <button
              className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600"
              onClick={onClose}
              type="button"
            >
              Cerrar
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{children}</div>
        </div>
      </div>
    </div>
  );
}

function SplitCrudPanel({
  title,
  description,
  createLabel,
  editorTitle,
  editorDescription,
  editorOpen,
  editorWidth = "wide",
  items,
  form,
  onCreate,
  onClose,
}: {
  title: string;
  description: string;
  createLabel: string;
  editorTitle: string;
  editorDescription: string;
  editorOpen: boolean;
  editorWidth?: "narrow" | "wide" | "xl";
  items: Array<{
    id: string;
    title: string;
    subtitle: string;
    meta: string;
    onSelect: () => void;
  }>;
  form: ReactNode;
  onCreate: () => void;
  onClose: () => void;
}) {
  return (
    <>
      <Panel
        title={title}
        description={description}
        aside={
          <button
            className="rounded-full bg-slate-950 px-4 py-2 text-xs font-semibold text-white"
            onClick={onCreate}
            type="button"
          >
            {createLabel}
          </button>
        }
      >
        {items.length === 0 ? (
          <EmptyState
            description="Cuando existan registros aparecerán aquí para edición rápida."
            title={`Sin ${title.toLowerCase()}`}
          />
        ) : (
          <div
            className="overflow-hidden rounded-[20px] border border-slate-200 bg-white"
            data-testid="crud-list-panel"
          >
            <div className="grid grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.9fr)] gap-4 border-b border-slate-200 bg-slate-50/80 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              <span>Nombre</span>
              <span>Detalle</span>
              <span>Meta</span>
            </div>
            <div className="divide-y divide-slate-200">
              {items.map((item) => (
                <button
                  key={item.id}
                  className="grid w-full grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)_minmax(0,0.9fr)] gap-4 px-4 py-3 text-left transition hover:bg-slate-50"
                  onClick={item.onSelect}
                  type="button"
                >
                  <p className="truncate text-sm font-semibold text-slate-950">{item.title}</p>
                  <p className="truncate text-sm text-slate-500">{item.subtitle}</p>
                  <p className="truncate text-sm text-slate-500">{item.meta}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </Panel>

      <SlideOver
        description={editorDescription}
        onClose={onClose}
        open={editorOpen}
        title={editorTitle}
        width={editorWidth}
      >
        {form}
      </SlideOver>
    </>
  );
}

function CasesTableView({
  cases,
  onSelect,
  selectedCaseId,
}: {
  cases: CaseSummary[];
  onSelect: (caseId: string) => void;
  selectedCaseId: string;
}) {
  if (cases.length === 0) {
    return (
      <div className="p-4" data-testid="cases-table-view">
        <EmptyState
          description="Ajusta filtros o espera nuevos reportes para ver filas aquí."
          title="Sin casos para mostrar"
        />
      </div>
    );
  }

  return (
    <div className="overflow-x-auto" data-testid="cases-table-view">
      <div className="min-w-[1080px]">
        <div className="grid grid-cols-[110px_minmax(0,1.8fr)_140px_120px_130px_130px_150px_100px_140px] gap-4 border-b border-slate-200 bg-slate-50/80 px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
          <span>ID</span>
          <span>Caso</span>
          <span>Stage</span>
          <span>Prioridad</span>
          <span>Área</span>
          <span>Owner</span>
          <span>SLA</span>
          <span>Evid.</span>
          <span>Actividad</span>
        </div>
        <div className="divide-y divide-slate-200">
          {cases.map((item) => (
            <button
              key={item.id}
              className={`grid w-full grid-cols-[110px_minmax(0,1.8fr)_140px_120px_130px_130px_150px_100px_140px] gap-4 px-4 py-3 text-left transition ${
                selectedCaseId === item.id ? "bg-sky-50" : "bg-white hover:bg-slate-50"
              }`}
              onClick={() => onSelect(item.id)}
              type="button"
            >
              <span className="truncate font-mono text-xs text-slate-500">
                {item.id.slice(0, 8)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-950">{item.description}</p>
                <p className="mt-1 truncate text-xs uppercase tracking-[0.16em] text-slate-500">
                  {item.type} · {item.location_text}
                </p>
              </div>
              <span>
                <Pill tone={stageTone[item.workflow_stage]}>
                  {workflowLabels[item.workflow_stage]}
                </Pill>
              </span>
              <span>
                <Pill tone={priorityTone[item.priority]}>
                  {priorityLabels[item.priority]}
                </Pill>
              </span>
              <span className="truncate text-sm text-slate-600">
                {item.current_area?.name ?? "Sin área"}
              </span>
              <span className="truncate text-sm text-slate-600">
                {item.current_owner?.name ?? "Sin owner"}
              </span>
              <span className="text-sm text-slate-600">
                {item.is_overdue ? "Vencido" : formatDate(item.sla_due_at)}
              </span>
              <span className="text-sm text-slate-600">
                {item.evidence_summary.pending}/{item.evidence_summary.total}
              </span>
              <span className="text-sm text-slate-600">{formatDate(item.last_activity_at)}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function CasesBoardView({
  columns,
  onSelect,
  selectedCaseId,
}: {
  columns: Array<{ stage: WorkflowStage; items: CaseSummary[] }>;
  onSelect: (caseId: string) => void;
  selectedCaseId: string;
}) {
  return (
    <div className="flex gap-3 overflow-x-auto p-3" data-testid="cases-board-view">
      {columns.map((column) => (
        <section
          key={column.stage}
          className="w-[280px] shrink-0 rounded-[18px] border border-slate-200 bg-slate-50/80 p-3"
        >
          <div className="flex items-center justify-between gap-3 border-b border-slate-200 pb-3">
            <div>
              <p className="text-sm font-semibold text-slate-950">
                {workflowLabels[column.stage]}
              </p>
              <p className="text-xs text-slate-500">{column.items.length} casos</p>
            </div>
            <Pill tone={stageTone[column.stage]}>{column.items.length}</Pill>
          </div>
          <div className="mt-3 space-y-3">
            {column.items.length === 0 ? (
              <div className="rounded-[16px] border border-dashed border-slate-300 bg-white px-3 py-5 text-center text-sm text-slate-500">
                Sin casos
              </div>
            ) : (
              column.items.map((item) => (
                <button
                  key={item.id}
                  className={`w-full rounded-[16px] border px-3 py-3 text-left transition ${
                    selectedCaseId === item.id
                      ? "border-sky-200 bg-sky-50"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
                  }`}
                  onClick={() => onSelect(item.id)}
                  type="button"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-slate-950">
                        {item.description}
                      </p>
                      <p className="mt-1 truncate text-xs uppercase tracking-[0.16em] text-slate-500">
                        {item.type}
                      </p>
                    </div>
                    <Pill tone={priorityTone[item.priority]}>
                      {priorityLabels[item.priority]}
                    </Pill>
                  </div>
                  <div className="mt-3 space-y-1 text-xs text-slate-500">
                    <p>Owner: {item.current_owner?.name ?? "Sin owner"}</p>
                    <p>Área: {item.current_area?.name ?? "Sin área"}</p>
                    <p>SLA: {item.is_overdue ? "Vencido" : formatDate(item.sla_due_at)}</p>
                    <p>
                      Evidencia: {item.evidence_summary.pending}/{item.evidence_summary.total}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </section>
      ))}
    </div>
  );
}

function CaseDetailRail({
  selectedCase,
  caseTab,
  onCaseTabChange,
  workflowStageDraft,
  onWorkflowStageChange,
  workflowReason,
  onWorkflowReasonChange,
  onWorkflowSave,
  approvalDraftHandlers,
  operationalDraftHandlers,
  priorityDraft,
  onPriorityDraftChange,
  onPrioritySave,
  slaDraft,
  onSlaDraftChange,
  onSlaSave,
  resolutionSummaryDraft,
  onResolutionSummaryDraftChange,
  areas,
  users,
  assignmentDraft,
  onAssignmentDraftChange,
  onCreateAssignment,
  noteDraft,
  onNoteDraftChange,
  onCreateNote,
  auditEntries,
  communicationDraft,
  onCommunicationDraftChange,
  onSendCommunication,
  templates,
  isMutating,
  onUpdateEvidenceReview,
  mode = "edit",
  variant = "rail",
}: {
  selectedCase: CaseDetail | null;
  caseTab: CaseTab;
  onCaseTabChange: (tab: CaseTab) => void;
  workflowStageDraft: WorkflowStage;
  onWorkflowStageChange: (value: WorkflowStage) => void;
  workflowReason: string;
  onWorkflowReasonChange: (value: string) => void;
  onWorkflowSave: () => void;
  approvalDraftHandlers: {
    approve: () => void;
    reject: () => void;
    pending: () => void;
  };
  operationalDraftHandlers: {
    progress: () => void;
    resolved: () => void;
    unresolved: () => void;
  };
  priorityDraft: CasePriority;
  onPriorityDraftChange: (value: CasePriority) => void;
  onPrioritySave: () => void;
  slaDraft: string;
  onSlaDraftChange: (value: string) => void;
  onSlaSave: () => void;
  resolutionSummaryDraft: string;
  onResolutionSummaryDraftChange: (value: string) => void;
  areas: AdminArea[];
  users: AdminUser[];
  assignmentDraft: {
    area_id: string;
    owner_id: string;
    note: string;
  };
  onAssignmentDraftChange: (
    value: { area_id: string; owner_id: string; note: string },
  ) => void;
  onCreateAssignment: () => void;
  noteDraft: string;
  onNoteDraftChange: (value: string) => void;
  onCreateNote: () => void;
  auditEntries: AuditEntry[];
  communicationDraft: {
    report_id: string;
    channel: Channel;
    template_id: string;
    destination: string;
    subject: string;
    body: string;
  };
  onCommunicationDraftChange: (
    value: {
      report_id: string;
      channel: Channel;
      template_id: string;
      destination: string;
      subject: string;
      body: string;
    },
  ) => void;
  onSendCommunication: () => void;
  templates: CommunicationTemplate[];
  isMutating: boolean;
  onUpdateEvidenceReview: (
    evidenceId: string,
    status: EvidenceReviewStatus,
    comment: string,
    sortOrder: number,
  ) => void;
  mode?: "overview" | "edit";
  variant?: "rail" | "page";
}) {
  const isEditMode = mode === "edit";
  const isPageVariant = variant === "page";

  if (!selectedCase) {
    return (
      <div className={isPageVariant ? "" : "xl:sticky xl:top-4 xl:self-start"}>
        <Panel
          className={isPageVariant ? "" : "xl:max-h-[calc(100vh-116px)]"}
          description="Selecciona un caso desde la tabla o el tablero para operar."
          title="Detalle del caso"
        >
          <EmptyState
            description="La edición, moderación y seguimiento aparecerán aquí."
            title="Sin caso seleccionado"
          />
        </Panel>
      </div>
    );
  }

  return (
    <div className={isPageVariant ? "" : "xl:sticky xl:top-4 xl:self-start"}>
      <Panel
        className={isPageVariant ? "" : "xl:max-h-[calc(100vh-116px)]"}
        description={selectedCase.location_text}
        title={selectedCase.id}
      >
        <div
          className={`space-y-4 ${isPageVariant ? "" : "xl:max-h-[calc(100vh-220px)] xl:overflow-y-auto xl:pr-1"}`}
        >
          <div className="space-y-3 rounded-[20px] border border-slate-200 bg-slate-50/80 p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-base font-semibold text-slate-950">{selectedCase.description}</p>
                <p className="mt-1 text-sm text-slate-500">{selectedCase.location_text}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Pill tone={stageTone[selectedCase.workflow_stage]}>
                  {workflowLabels[selectedCase.workflow_stage]}
                </Pill>
                <Pill tone={priorityTone[selectedCase.priority]}>
                  {priorityLabels[selectedCase.priority]}
                </Pill>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <Pill tone="bg-slate-100 text-slate-700 ring-slate-200">
                {approvalLabels[selectedCase.approval_state]}
              </Pill>
              <Pill tone="bg-slate-100 text-slate-700 ring-slate-200">
                {operationalLabels[selectedCase.operational_state]}
              </Pill>
              <Pill tone="bg-slate-100 text-slate-700 ring-slate-200">
                {publicLabels[selectedCase.public_state]}
              </Pill>
            </div>
            <DataList
              items={[
                { label: "Tipo", value: selectedCase.type },
                {
                  label: "Área",
                  value: selectedCase.current_area?.name ?? "Sin área",
                },
                {
                  label: "Owner",
                  value: selectedCase.current_owner?.name ?? "Sin owner",
                },
                {
                  label: "SLA",
                  value: selectedCase.is_overdue ? "Vencido" : formatDate(selectedCase.sla_due_at),
                },
              ]}
            />
          </div>

          <div className="space-y-3 border-b border-slate-200 pb-3">
            <div
              className={`grid gap-3 ${isPageVariant ? "md:grid-cols-2 xl:grid-cols-3" : "md:grid-cols-2"}`}
              role="tablist"
            >
              {caseTabs.map((tab) => (
                <button
                  aria-selected={caseTab === tab.id}
                  key={tab.id}
                  className={`rounded-[18px] border px-4 py-3 text-left transition ${
                    caseTab === tab.id
                      ? "border-slate-950 bg-slate-950 text-white"
                      : "border border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50"
                  }`}
                  onClick={() => onCaseTabChange(tab.id)}
                  type="button"
                >
                  <p className="text-sm font-semibold">{tab.label}</p>
                  <p
                    className={`mt-1 text-sm ${
                      caseTab === tab.id ? "text-slate-200" : "text-slate-500"
                    }`}
                  >
                    {tab.description}
                  </p>
                </button>
              ))}
            </div>
            <p className="text-sm text-slate-500">
              Usa las tabs para cambiar el panel de información del caso.
            </p>
          </div>

          <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-600">
            {isEditMode
              ? "Modo edición activo: puedes validar información, moderar evidencia y mover el caso."
              : "Modo vista: revisa el expediente y cambia a edición para administrar el caso."}
          </div>

          {caseTab === "summary" ? (
            <section className="space-y-4" id="case-section-summary">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-950">Resumen del caso</h3>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">Resumen</span>
            </div>
            <div className="space-y-4">
              <Panel title="Workflow" description="Mueve el caso dentro del flujo interno.">
                <div className="grid gap-3">
                  <LabeledSelect
                    disabled={!isEditMode}
                    label="Stage"
                    onChange={(value) => onWorkflowStageChange(value as WorkflowStage)}
                    options={Object.entries(workflowLabels).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                    value={workflowStageDraft}
                  />
                  <LabeledTextArea
                    disabled={!isEditMode}
                    label="Razón interna"
                    onChange={onWorkflowReasonChange}
                    rows={3}
                    value={workflowReason}
                  />
                  <button
                    className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                    disabled={!isEditMode || isMutating}
                    onClick={onWorkflowSave}
                    type="button"
                  >
                    Guardar workflow
                  </button>
                </div>
              </Panel>

              <Panel title="Estados públicos" description="Aprobación y estado operativo.">
                <div className="grid gap-3">
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="rounded-full bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
                      disabled={!isEditMode || isMutating}
                      onClick={approvalDraftHandlers.approve}
                      type="button"
                    >
                      Aprobar
                    </button>
                    <button
                      className="rounded-full bg-rose-600 px-3 py-2 text-xs font-semibold text-white"
                      disabled={!isEditMode || isMutating}
                      onClick={approvalDraftHandlers.reject}
                      type="button"
                    >
                      Rechazar
                    </button>
                    <button
                      className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                      disabled={!isEditMode || isMutating}
                      onClick={approvalDraftHandlers.pending}
                      type="button"
                    >
                      Pendiente
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      className="rounded-full bg-amber-500 px-3 py-2 text-xs font-semibold text-slate-950"
                      disabled={!isEditMode || isMutating}
                      onClick={operationalDraftHandlers.progress}
                      type="button"
                    >
                      En progreso
                    </button>
                    <button
                      className="rounded-full bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
                      disabled={!isEditMode || isMutating}
                      onClick={operationalDraftHandlers.resolved}
                      type="button"
                    >
                      Resuelto
                    </button>
                    <button
                      className="rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
                      disabled={!isEditMode || isMutating}
                      onClick={operationalDraftHandlers.unresolved}
                      type="button"
                    >
                      Sin resolver
                    </button>
                  </div>
                </div>
              </Panel>

              <Panel title="Prioridad y SLA" description="Ajusta severidad, fecha objetivo y resumen.">
                <div className="grid gap-3">
                  <LabeledSelect
                    disabled={!isEditMode}
                    label="Prioridad"
                    onChange={(value) => onPriorityDraftChange(value as CasePriority)}
                    options={Object.entries(priorityLabels).map(([value, label]) => ({
                      value,
                      label,
                    }))}
                    value={priorityDraft}
                  />
                  <button
                    className="rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 disabled:opacity-60"
                    disabled={!isEditMode || isMutating}
                    onClick={onPrioritySave}
                    type="button"
                  >
                    Guardar prioridad
                  </button>
                  <LabeledInput
                    disabled={!isEditMode}
                    label="SLA"
                    onChange={onSlaDraftChange}
                    type="datetime-local"
                    value={slaDraft}
                  />
                  <LabeledTextArea
                    disabled={!isEditMode}
                    label="Resumen de resolución"
                    onChange={onResolutionSummaryDraftChange}
                    rows={4}
                    value={resolutionSummaryDraft}
                  />
                  <button
                    className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                    disabled={!isEditMode || isMutating}
                    onClick={onSlaSave}
                    type="button"
                  >
                    Guardar SLA
                  </button>
                </div>
              </Panel>
            </div>
            </section>
          ) : null}

          {caseTab === "evidence" ? (
            <section className="space-y-4" id="case-section-evidence">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-950">Evidencia</h3>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">Evidencia</span>
            </div>
            {selectedCase.evidence.length === 0 ? (
              <EmptyState
                description="Este caso todavía no tiene archivos asociados."
                title="Sin evidencia"
              />
            ) : (
              <div className="grid gap-4">
                {selectedCase.evidence.map((evidence) => (
                  <EvidenceCard
                    editable={isEditMode}
                    key={evidence.id}
                    evidence={evidence}
                    onSave={(status, comment, sortOrder) =>
                      onUpdateEvidenceReview(evidence.id, status, comment, sortOrder)
                    }
                  />
                ))}
              </div>
            )}
            </section>
          ) : null}

          {caseTab === "activity" ? (
            <section className="space-y-4" id="case-section-activity">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-950">Actividad y auditoría</h3>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">Actividad</span>
            </div>
            <div className="space-y-4">
              <Panel title="Notas internas" description="Seguimiento y contexto del equipo.">
                <div className="grid gap-3">
                  <LabeledTextArea
                    disabled={!isEditMode}
                    label="Nueva nota"
                    onChange={onNoteDraftChange}
                    rows={4}
                    value={noteDraft}
                  />
                  <button
                    className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                    disabled={!isEditMode || isMutating || !noteDraft.trim()}
                    onClick={onCreateNote}
                    type="button"
                  >
                    Guardar nota
                  </button>
                </div>
                <div className="mt-4 space-y-2.5">
                  {selectedCase.notes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3"
                    >
                      <p className="text-sm text-slate-800">{note.body}</p>
                      <p className="mt-2 text-xs text-slate-500">
                        {note.author.name} · {formatDate(note.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              </Panel>
              <Panel title="Auditoría" description="Trazabilidad cronológica del caso.">
                <div className="space-y-2.5">
                  {auditEntries.map((entry) => (
                    <div
                      key={entry.id}
                      className="rounded-[18px] border border-slate-200 bg-white px-4 py-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900">{entry.action}</p>
                        <p className="text-xs text-slate-500">{formatDate(entry.created_at)}</p>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">
                        {entry.actor ?? "Sistema"}
                      </p>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
            </section>
          ) : null}

          {caseTab === "assignment" ? (
            <section className="space-y-4" id="case-section-assignment">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-950">Asignación</h3>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">Asignación</span>
            </div>
            <div className="space-y-4">
              <Panel title="Asignación" description="Área, owner y nota de routing.">
                <div className="grid gap-3">
                  <LabeledSelect
                    disabled={!isEditMode}
                    label="Área"
                    onChange={(value) =>
                      onAssignmentDraftChange({ ...assignmentDraft, area_id: value })
                    }
                    options={[
                      { value: "", label: "Sin área" },
                      ...areas.map((area) => ({ value: area.id, label: area.name })),
                    ]}
                    value={assignmentDraft.area_id}
                  />
                  <LabeledSelect
                    disabled={!isEditMode}
                    label="Owner"
                    onChange={(value) =>
                      onAssignmentDraftChange({ ...assignmentDraft, owner_id: value })
                    }
                    options={[
                      { value: "", label: "Sin owner" },
                      ...users.map((user) => ({ value: user.id, label: user.name })),
                    ]}
                    value={assignmentDraft.owner_id}
                  />
                  <LabeledTextArea
                    disabled={!isEditMode}
                    label="Nota"
                    onChange={(value) =>
                      onAssignmentDraftChange({ ...assignmentDraft, note: value })
                    }
                    rows={4}
                    value={assignmentDraft.note}
                  />
                  <button
                    className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
                    disabled={!isEditMode || isMutating}
                    onClick={onCreateAssignment}
                    type="button"
                  >
                    Guardar asignación
                  </button>
                </div>
              </Panel>
              <Panel title="Historial" description="Movimientos previos del caso.">
                <div className="space-y-2.5">
                  {selectedCase.assignments.map((assignment) => (
                    <div
                      key={assignment.id}
                      className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3"
                    >
                      <p className="text-sm font-semibold text-slate-900">
                        {assignment.area?.name ?? "Sin área"} · {assignment.owner?.name ?? "Sin owner"}
                      </p>
                      {assignment.note ? (
                        <p className="mt-1 text-sm text-slate-600">{assignment.note}</p>
                      ) : null}
                      <p className="mt-2 text-xs text-slate-500">
                        {assignment.actor.name} · {formatDate(assignment.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
            </section>
          ) : null}

          {caseTab === "communications" ? (
            <section className="space-y-4" id="case-section-communications">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-950">Comunicaciones</h3>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">
                Comunicaciones
              </span>
            </div>
            <div className="space-y-4">
              <CommunicationComposer
                editable={isEditMode}
                communicationDraft={communicationDraft}
                onChange={onCommunicationDraftChange}
                onSave={onSendCommunication}
                selectedCase={selectedCase}
                templates={templates}
              />
              <Panel title="Historial de comunicaciones" description="Envíos asociados a este caso.">
                <div className="space-y-2.5">
                  {selectedCase.communications.map((communication) => (
                    <div
                      key={communication.id}
                      className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-sm font-semibold text-slate-900">
                          {communication.subject || channelLabels[communication.channel]}
                        </p>
                        <Pill
                          tone={
                            communication.status === "sent"
                              ? "bg-emerald-100 text-emerald-900 ring-emerald-200"
                              : communication.status === "failed"
                                ? "bg-rose-100 text-rose-900 ring-rose-200"
                                : "bg-slate-200 text-slate-700 ring-slate-300"
                          }
                        >
                          {communication.status}
                        </Pill>
                      </div>
                      <p className="mt-1 text-sm text-slate-600">{communication.body}</p>
                      <p className="mt-2 text-xs text-slate-500">
                        {communication.actor?.name ?? "Sistema"} · {formatDate(communication.created_at)}
                      </p>
                    </div>
                  ))}
                </div>
              </Panel>
            </div>
            </section>
          ) : null}

          {caseTab === "reporter" ? (
            <section className="space-y-4" id="case-section-reporter">
            <div className="flex items-center justify-between gap-3">
              <h3 className="text-lg font-semibold text-slate-950">Reportante y contexto</h3>
              <span className="text-xs uppercase tracking-[0.16em] text-slate-500">Reportante</span>
            </div>
            <Panel title="Datos del reportante" description="PII y contexto sólo para uso interno.">
              <DataList
                items={[
                  { label: "Email", value: selectedCase.contact_email ?? "No provisto" },
                  {
                    label: "WhatsApp",
                    value: selectedCase.contact_whatsapp ?? "No provisto",
                  },
                  {
                    label: "Consentimiento",
                    value: selectedCase.contact_consent ? "Sí" : "No",
                  },
                  {
                    label: "Ubicación",
                    value: `${selectedCase.location_lat}, ${selectedCase.location_lng}`,
                  },
                  {
                    label: "Motivo de descarte",
                    value: selectedCase.discard_reason ?? "Sin motivo",
                  },
                  {
                    label: "Resumen de resolución",
                    value: selectedCase.resolution_summary ?? "Sin resumen",
                  },
                ]}
              />
            </Panel>
            </section>
          ) : null}
        </div>
      </Panel>
    </div>
  );
}

function CaseValidationPanel({
  selectedCase,
  mode,
  onChangeMode,
  caseTab,
  onJumpToTab,
}: {
  selectedCase: CaseDetail | null;
  mode: "overview" | "edit";
  onChangeMode: (mode: "overview" | "edit") => void;
  caseTab: CaseTab;
  onJumpToTab: (tab: CaseTab) => void;
}) {
  if (!selectedCase) {
    return null;
  }

  const checks = [
    {
      id: "summary" as CaseTab,
      label: "Información base",
      status:
        selectedCase.description.trim() && selectedCase.location_text.trim() ? "ok" : "warning",
      detail: "Descripción, ubicación y contexto del caso.",
    },
    {
      id: "reporter" as CaseTab,
      label: "Reportante y consentimiento",
      status:
        selectedCase.contact_email || selectedCase.contact_whatsapp
          ? selectedCase.contact_consent
            ? "ok"
            : "error"
          : "ok",
      detail: "Canales de contacto y permiso para seguimiento.",
    },
    {
      id: "evidence" as CaseTab,
      label: "Evidencia moderada",
      status:
        selectedCase.evidence.length === 0
          ? "warning"
          : selectedCase.evidence.every((item) => item.review.status !== "pending")
            ? "ok"
            : "warning",
      detail: `${selectedCase.evidence.length} archivos / ${
        selectedCase.evidence.filter((item) => item.review.status === "pending").length
      } pendientes`,
    },
    {
      id: "assignment" as CaseTab,
      label: "Asignación operativa",
      status:
        selectedCase.current_area && selectedCase.current_owner ? "ok" : "warning",
      detail: "Área y owner responsables del caso.",
    },
  ] as const;

  const validationReady = checks.every((item) => item.status === "ok");

  return (
    <div className="space-y-4 xl:sticky xl:top-4 xl:self-start">
      <Panel
        title="Checklist de validación"
        description="Guía operativa para revisión real del caso antes de mover estados."
        aside={
          <button
            className={`rounded-full px-4 py-2 text-xs font-semibold ${
              mode === "edit"
                ? "bg-slate-950 text-white"
                : "border border-slate-200 bg-white text-slate-700"
            }`}
            onClick={() => onChangeMode(mode === "edit" ? "overview" : "edit")}
            type="button"
          >
            {mode === "edit" ? "Salir de edición" : "Entrar a edición"}
          </button>
        }
      >
        <div className="space-y-3">
          <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-500">
              Estado del expediente
            </p>
            <p className="mt-2 text-sm font-semibold text-slate-950">
              {validationReady
                ? "Listo para avanzar"
                : "Todavía requiere revisión operativa"}
            </p>
          </div>
          {checks.map((item) => (
            <button
              key={item.label}
              className={`w-full rounded-[18px] border px-4 py-3 text-left transition ${
                caseTab === item.id
                  ? "border-sky-200 bg-sky-50"
                  : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50"
              }`}
              onClick={() => onJumpToTab(item.id)}
              type="button"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-slate-950">{item.label}</p>
                  <p className="mt-1 text-sm text-slate-500">{item.detail}</p>
                </div>
                <span
                  className={`mt-0.5 h-3 w-3 rounded-full ${
                    item.status === "ok"
                      ? "bg-emerald-500"
                      : item.status === "error"
                        ? "bg-rose-500"
                        : "bg-amber-400"
                  }`}
                />
              </div>
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Validación del rol" description="Punto de control para quien administra el caso.">
        <div className="space-y-3">
          <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-700">
            Revisa la tab <span className="font-semibold">Resumen</span> para validar datos
            clave, luego baja a <span className="font-semibold">Evidencia</span> para aprobar,
            observar u ocultar archivos según corresponda.
          </div>
          <div className="rounded-[18px] border border-slate-200 bg-slate-50/80 px-4 py-3 text-sm text-slate-700">
            Cuando todo esté correcto, cambia a <span className="font-semibold">Edición</span> y
            usa los controles de workflow, aprobación, prioridad y asignación.
          </div>
        </div>
      </Panel>
    </div>
  );
}

function EvidenceCard({
  evidence,
  onSave,
  editable = true,
}: {
  evidence: CaseDetail["evidence"][number];
  onSave: (status: EvidenceReviewStatus, comment: string, sortOrder: number) => void;
  editable?: boolean;
}) {
  const [status, setStatus] = useState<EvidenceReviewStatus>(evidence.review.status);
  const [comment, setComment] = useState(evidence.review.comment ?? "");
  const [sortOrder, setSortOrder] = useState(String(evidence.review.sort_order));

  return (
    <article className="rounded-[28px] border border-slate-200 bg-slate-50/80 p-5">
      <div className="overflow-hidden rounded-[22px] bg-slate-950/5">
        {evidence.mime_type.startsWith("image/") ? (
          <img
            alt={evidence.original_filename}
            className="h-72 w-full object-cover"
            src={evidence.url}
          />
        ) : (
          <div className="flex h-72 items-center justify-center bg-slate-900 text-sm font-semibold text-white">
            {evidence.mime_type}
          </div>
        )}
      </div>
      <div className="mt-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-sm font-semibold text-slate-900">{evidence.original_filename}</p>
            <p className="mt-1 text-sm text-slate-500">{formatDate(evidence.created_at)}</p>
          </div>
          <Pill tone="bg-slate-200 text-slate-700 ring-slate-300">
            {evidenceLabels[status]}
          </Pill>
        </div>
        <LabeledSelect
          disabled={!editable}
          label="Estado"
          onChange={(value) => setStatus(value as EvidenceReviewStatus)}
          options={Object.entries(evidenceLabels).map(([value, label]) => ({ value, label }))}
          value={status}
        />
        <LabeledInput
          disabled={!editable}
          label="Orden"
          onChange={setSortOrder}
          type="number"
          value={sortOrder}
        />
        <LabeledTextArea
          disabled={!editable}
          label="Comentario interno"
          onChange={setComment}
          rows={3}
          value={comment}
        />
        {editable ? (
          <button
            className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
            onClick={() => onSave(status, comment, Number(sortOrder) || 0)}
            type="button"
          >
            Guardar revisión
          </button>
        ) : null}
      </div>
    </article>
  );
}

function CommunicationComposer({
  communicationDraft,
  templates,
  selectedCase,
  onChange,
  onSave,
  editable = true,
}: {
  communicationDraft: {
    report_id: string;
    channel: Channel;
    template_id: string;
    destination: string;
    subject: string;
    body: string;
  };
  templates: CommunicationTemplate[];
  selectedCase: CaseDetail | null;
  onChange: (
    value: {
      report_id: string;
      channel: Channel;
      template_id: string;
      destination: string;
      subject: string;
      body: string;
    },
  ) => void;
  onSave: () => void;
  editable?: boolean;
}) {
  return (
    <Panel title="Enviar comunicación" description="Canal manual con plantilla o mensaje libre.">
      <div className="grid gap-3">
        <LabeledInput
          disabled={!editable}
          label="Caso"
          onChange={(value) => onChange({ ...communicationDraft, report_id: value })}
          value={communicationDraft.report_id}
        />
        <div className="grid gap-3 md:grid-cols-2">
          <LabeledSelect
            disabled={!editable}
            label="Canal"
            onChange={(value) => onChange({ ...communicationDraft, channel: value as Channel })}
            options={[
              { value: "email", label: "Email" },
              { value: "whatsapp", label: "WhatsApp" },
            ]}
            value={communicationDraft.channel}
          />
          <LabeledSelect
            disabled={!editable}
            label="Plantilla"
            onChange={(value) => onChange({ ...communicationDraft, template_id: value })}
            options={[
              { value: "", label: "Sin plantilla" },
              ...templates
                .filter((template) => template.channel === communicationDraft.channel)
                .map((template) => ({
                  value: template.id,
                  label: template.name,
                })),
            ]}
            value={communicationDraft.template_id}
          />
        </div>
        <LabeledInput
          disabled={!editable}
          label="Destino"
          onChange={(value) => onChange({ ...communicationDraft, destination: value })}
          value={
            communicationDraft.destination ||
            (communicationDraft.channel === "email"
              ? (selectedCase?.contact_email ?? "")
              : (selectedCase?.contact_whatsapp ?? ""))
          }
        />
        <LabeledInput
          disabled={!editable}
          label="Asunto"
          onChange={(value) => onChange({ ...communicationDraft, subject: value })}
          value={communicationDraft.subject}
        />
        <LabeledTextArea
          disabled={!editable}
          label="Mensaje"
          onChange={(value) => onChange({ ...communicationDraft, body: value })}
          rows={8}
          value={communicationDraft.body}
        />
        {editable ? (
          <button
            className="rounded-2xl bg-slate-950 px-4 py-3 text-sm font-semibold text-white"
            onClick={onSave}
            type="button"
          >
            Enviar
          </button>
        ) : null}
      </div>
    </Panel>
  );
}
