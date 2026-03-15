"use client";

import {
  startTransition,
  useDeferredValue,
  useEffect,
  useState,
} from "react";

type ApprovalState = "pending" | "approved" | "rejected";
type OperationalState = "in_progress" | "resolved" | "unresolved";
type PublicState = "received" | "in_progress" | "resolved" | "unresolved" | "hidden";

type AdminReportSummary = {
  id: string;
  type: string;
  description: string;
  location_text: string;
  contact_email: string | null;
  contact_whatsapp: string | null;
  contact_consent: boolean;
  tech_state: string;
  approval_state: ApprovalState;
  operational_state: OperationalState;
  public_state: PublicState;
  created_at: string;
};

type AdminReportDetail = AdminReportSummary & {
  location_lat: number;
  location_lng: number;
  internal_subreason: string | null;
  evidence: Array<{
    id: string;
    type: string;
    mime_type: string;
    url: string;
    created_at: string;
  }>;
};

type AuditEntry = {
  id: string;
  actor: string | null;
  report_id: string;
  action: string;
  payload: Record<string, unknown> | null;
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

const approvalOptions: Array<{ value: ApprovalState | "all"; label: string }> = [
  { value: "all", label: "Todas las aprobaciones" },
  { value: "pending", label: "Pendientes" },
  { value: "approved", label: "Aprobadas" },
  { value: "rejected", label: "Rechazadas" },
];

const operationalOptions: Array<{ value: OperationalState | "all"; label: string }> = [
  { value: "all", label: "Todos los estados operativos" },
  { value: "in_progress", label: "En progreso" },
  { value: "resolved", label: "Resueltos" },
  { value: "unresolved", label: "Sin resolver" },
];

const knownTypeLabels: Record<string, string> = {
  abuse: "Abuso",
  injury: "Lesión",
  perdido: "Perdido",
  encontrado: "Encontrado",
  maltrato: "Maltrato",
  emergencia: "Emergencia",
  "sin-hogar": "Sin hogar",
  otro: "Otro",
};

function formatDate(value: string) {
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

function getPillClasses(tone: "neutral" | "success" | "warning" | "danger") {
  if (tone === "success") {
    return "bg-emerald-100 text-emerald-800 ring-emerald-200";
  }

  if (tone === "warning") {
    return "bg-amber-100 text-amber-800 ring-amber-200";
  }

  if (tone === "danger") {
    return "bg-rose-100 text-rose-800 ring-rose-200";
  }

  return "bg-slate-100 text-slate-700 ring-slate-200";
}

function toneForApproval(state: ApprovalState): "neutral" | "success" | "warning" | "danger" {
  if (state === "approved") {
    return "success";
  }

  if (state === "rejected") {
    return "danger";
  }

  return "warning";
}

function toneForOperational(
  state: OperationalState,
): "neutral" | "success" | "warning" | "danger" {
  if (state === "resolved") {
    return "success";
  }

  if (state === "unresolved") {
    return "danger";
  }

  return "warning";
}

function typeLabel(value: string) {
  return knownTypeLabels[value] || value;
}

function payloadSummary(payload: AuditEntry["payload"]) {
  if (!payload) {
    return "Sin payload adicional.";
  }

  if (
    typeof payload.from === "string" &&
    typeof payload.to === "string" &&
    typeof payload.publicState === "string"
  ) {
    return `Transicion: ${payload.from} -> ${payload.to} · Publico: ${payload.publicState}`;
  }

  if (typeof payload.count === "number") {
    return `Archivos adjuntos: ${payload.count}`;
  }

  if (typeof payload.channel === "string" && typeof payload.event === "string") {
    return `Canal: ${payload.channel} · Evento: ${payload.event}`;
  }

  return JSON.stringify(payload);
}

async function readJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "content-type": "application/json",
      ...(init?.headers ?? {}),
    },
  });

  if (!response.ok) {
    const body = (await response.json().catch(() => ({}))) as { message?: string };
    throw new Error(body.message || "No se pudo completar la solicitud.");
  }

  return (await response.json()) as T;
}

function KpiCard({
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
    <article className="rounded-[28px] border border-white/70 bg-white/88 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
            {label}
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-900">{value}</p>
        </div>
        <div
          className="h-12 w-12 rounded-2xl shadow-inner"
          style={{
            background: `linear-gradient(145deg, ${accent}, rgba(255,255,255,0.92))`,
          }}
        />
      </div>
      <p className="mt-4 text-sm text-slate-500">{hint}</p>
    </article>
  );
}

function DistributionBars({
  title,
  items,
}: {
  title: string;
  items: Array<{ label: string; value: number; color: string }>;
}) {
  const max = Math.max(...items.map((item) => item.value), 1);

  return (
    <section className="rounded-[28px] border border-white/70 bg-white/88 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur">
      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <div className="mt-5 space-y-4">
        {items.map((item) => (
          <div key={item.label} className="space-y-2">
            <div className="flex items-center justify-between text-sm text-slate-600">
              <span>{item.label}</span>
              <span className="font-semibold text-slate-900">{item.value}</span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-100">
              <div
                className="h-full rounded-full transition-[width] duration-300"
                style={{
                  width: `${Math.max((item.value / max) * 100, item.value > 0 ? 16 : 0)}%`,
                  background: item.color,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function StatusPill({
  label,
  tone,
}: {
  label: string;
  tone: "neutral" | "success" | "warning" | "danger";
}) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ring-1 ${getPillClasses(
        tone,
      )}`}
    >
      {label}
    </span>
  );
}

function EmptyInspector({ message }: { message: string }) {
  return (
    <div className="rounded-[28px] border border-dashed border-slate-300 bg-white/72 p-8 text-sm text-slate-500">
      {message}
    </div>
  );
}

export default function BackofficeShell() {
  const [reports, setReports] = useState<AdminReportSummary[]>([]);
  const [detail, setDetail] = useState<AdminReportDetail | null>(null);
  const [audit, setAudit] = useState<AuditEntry[]>([]);
  const [metrics, setMetrics] = useState<MetricsSnapshot | null>(null);
  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [approvalFilter, setApprovalFilter] = useState<ApprovalState | "all">("all");
  const [operationalFilter, setOperationalFilter] = useState<OperationalState | "all">("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshingInspector, setIsRefreshingInspector] = useState(false);
  const [isMutating, setIsMutating] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [dashboardReloadKey, setDashboardReloadKey] = useState(0);
  const [inspectorReloadKey, setInspectorReloadKey] = useState(0);

  const deferredSearch = useDeferredValue(search);

  useEffect(() => {
    async function loadDashboard() {
      setIsLoading(true);
      setLoadError(null);

      const params = new URLSearchParams();
      if (approvalFilter !== "all") {
        params.set("approval_state", approvalFilter);
      }
      if (operationalFilter !== "all") {
        params.set("operational_state", operationalFilter);
      }
      if (typeFilter !== "all") {
        params.set("type", typeFilter);
      }

      const query = params.toString();
      const reportsPath = query ? `/api/admin/reports?${query}` : "/api/admin/reports";

      try {
        const [reportsResponse, metricsResponse] = await Promise.all([
          readJson<AdminReportSummary[]>(reportsPath),
          readJson<MetricsSnapshot>("/api/internal/metrics").catch(() => null),
        ]);

        setReports(reportsResponse);
        setMetrics(metricsResponse);

        if (reportsResponse.length === 0) {
          setSelectedReportId(null);
          setDetail(null);
          setAudit([]);
          return;
        }

        setSelectedReportId((current) =>
          current && reportsResponse.some((report) => report.id === current)
            ? current
            : reportsResponse[0].id,
        );
      } catch (error) {
        setReports([]);
        setMetrics(null);
        setDetail(null);
        setAudit([]);
        setSelectedReportId(null);
        setLoadError(
          error instanceof Error
            ? error.message
            : "No se pudo cargar el backoffice en este momento.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    void loadDashboard();
  }, [approvalFilter, dashboardReloadKey, operationalFilter, typeFilter]);

  useEffect(() => {
    if (!selectedReportId) {
      return;
    }

    async function loadInspector() {
      setIsRefreshingInspector(true);

      try {
        const [detailResponse, auditResponse] = await Promise.all([
          readJson<AdminReportDetail>(`/api/admin/reports/${selectedReportId}`),
          readJson<AuditEntry[]>(`/api/admin/audit?report_id=${selectedReportId}`),
        ]);

        setDetail(detailResponse);
        setAudit(auditResponse);
      } catch (error) {
        setNotice({
          tone: "error",
          text:
            error instanceof Error
              ? error.message
              : "No se pudo cargar el inspector del caso seleccionado.",
        });
      } finally {
        setIsRefreshingInspector(false);
      }
    }

    void loadInspector();
  }, [inspectorReloadKey, selectedReportId]);

  const visibleReports = reports.filter((report) => {
    if (!deferredSearch.trim()) {
      return true;
    }

    const haystack = [
      report.id,
      report.type,
      report.description,
      report.location_text,
      report.contact_email || "",
      report.contact_whatsapp || "",
    ]
      .join(" ")
      .toLowerCase();

    return haystack.includes(deferredSearch.trim().toLowerCase());
  });

  useEffect(() => {
    if (visibleReports.length === 0) {
      return;
    }

    if (!selectedReportId || !visibleReports.some((report) => report.id === selectedReportId)) {
      startTransition(() => {
        setSelectedReportId(visibleReports[0].id);
      });
    }
  }, [selectedReportId, visibleReports]);

  const totalReports = reports.length;
  const pendingReports = reports.filter((report) => report.approval_state === "pending").length;
  const inProgressReports = reports.filter(
    (report) => report.operational_state === "in_progress",
  ).length;
  const resolvedReports = reports.filter(
    (report) => report.operational_state === "resolved",
  ).length;

  const approvalBreakdown = [
    {
      label: "Pendientes",
      value: reports.filter((report) => report.approval_state === "pending").length,
      color: "linear-gradient(90deg, #f59e0b, #fbbf24)",
    },
    {
      label: "Aprobadas",
      value: reports.filter((report) => report.approval_state === "approved").length,
      color: "linear-gradient(90deg, #2563eb, #38bdf8)",
    },
    {
      label: "Rechazadas",
      value: reports.filter((report) => report.approval_state === "rejected").length,
      color: "linear-gradient(90deg, #ef4444, #fb7185)",
    },
  ];

  const typeCounts = Object.entries(
    reports.reduce<Record<string, number>>((acc, report) => {
      acc[report.type] = (acc[report.type] || 0) + 1;
      return acc;
    }, {}),
  )
    .sort((left, right) => right[1] - left[1])
    .slice(0, 5)
    .map(([label, value], index) => ({
      label: typeLabel(label),
      value,
      color: [
        "linear-gradient(90deg, #1d4ed8, #38bdf8)",
        "linear-gradient(90deg, #7c3aed, #c084fc)",
        "linear-gradient(90deg, #0f766e, #2dd4bf)",
        "linear-gradient(90deg, #ea580c, #fb923c)",
        "linear-gradient(90deg, #be185d, #f472b6)",
      ][index % 5],
    }));

  const typeOptions = [
    { value: "all", label: "Todos los tipos" },
    ...Array.from(
      new Set([
        ...(typeFilter !== "all" ? [typeFilter] : []),
        ...reports.map((report) => report.type),
      ]),
    )
      .sort((left, right) => left.localeCompare(right))
      .map((value) => ({
        value,
        label: typeLabel(value),
      })),
  ];

  const handleMutation = async (
    path: string,
    payload: Record<string, string>,
    successMessage: string,
  ) => {
    if (!selectedReportId) {
      return;
    }

    setIsMutating(true);
    setNotice(null);

    try {
      await readJson(path, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });
      setNotice({ tone: "success", text: successMessage });
      startTransition(() => {
        setDashboardReloadKey((value) => value + 1);
        setInspectorReloadKey((value) => value + 1);
      });
    } catch (error) {
      setNotice({
        tone: "error",
        text:
          error instanceof Error
            ? error.message
            : "No se pudo completar la accion solicitada.",
      });
    } finally {
      setIsMutating(false);
    }
  };

  return (
    <main className="backoffice-theme min-h-screen">
      <div className="backoffice-grid">
        <div className="mx-auto max-w-[1520px] px-4 py-6 sm:px-6 lg:px-8">
          <section className="overflow-hidden rounded-[36px] border border-white/15 bg-[linear-gradient(135deg,rgba(15,23,42,0.96),rgba(12,74,110,0.92),rgba(37,99,235,0.82))] p-6 text-white shadow-[0_34px_100px_rgba(15,23,42,0.35)] lg:p-8">
            <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl">
                <div className="inline-flex items-center rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.28em] text-sky-100">
                  Operaciones y aprobaciones
                </div>
                <h1 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">
                  Centro de Operaciones ALFA
                </h1>
                <p className="mt-4 max-w-2xl text-sm leading-6 text-slate-200 sm:text-base">
                  Back office moderno para revisar casos, aprobar o rechazar reportes,
                  coordinar seguimiento operativo y auditar cada cambio con una vista de
                  tablero profesional.
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <QuickAction
                  label="Dashboard"
                  value={formatCompact(totalReports)}
                  caption="casos en cola"
                />
                <QuickAction
                  label="API Health"
                  value={formatCompact(metrics?.totals.requests || 0)}
                  caption="requests monitoreados"
                />
                <QuickAction
                  label="Backoffice"
                  value={detail ? publicLabels[detail.public_state] : "Listo"}
                  caption="estado publico actual"
                />
              </div>
            </div>
          </section>

          <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              label="Reportes totales"
              value={formatCompact(totalReports)}
              hint="Volumen cargado para la vista actual."
              accent="#93c5fd"
            />
            <KpiCard
              label="Pendientes de aprobacion"
              value={formatCompact(pendingReports)}
              hint="Casos que requieren una decision editorial."
              accent="#fdba74"
            />
            <KpiCard
              label="Operaciones activas"
              value={formatCompact(inProgressReports)}
              hint="Casos que siguen en curso."
              accent="#67e8f9"
            />
            <KpiCard
              label="Casos resueltos"
              value={formatCompact(resolvedReports)}
              hint="Cierre operativo completado."
              accent="#86efac"
            />
          </section>

          {notice ? (
            <div
              className={`mt-6 rounded-2xl border px-4 py-3 text-sm font-medium ${
                notice.tone === "success"
                  ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                  : "border-rose-200 bg-rose-50 text-rose-800"
              }`}
            >
              {notice.text}
            </div>
          ) : null}

          <div className="mt-8 grid gap-6 xl:grid-cols-[1.8fr_1.2fr_1fr]">
            <div className="space-y-6 xl:col-span-2">
              <section className="rounded-[32px] border border-white/70 bg-white/88 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur lg:p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                      Dashboard operativo
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                      Dashboard operativo
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                      Lectura rapida del pipeline de aprobacion, mix de incidentes y salud
                      de la API interna.
                    </p>
                  </div>
                  <button
                    className="inline-flex h-11 items-center justify-center rounded-2xl border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 transition hover:-translate-y-0.5 hover:border-sky-300 hover:text-sky-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-50"
                    onClick={() => {
                      startTransition(() => {
                        setDashboardReloadKey((value) => value + 1);
                        setInspectorReloadKey((value) => value + 1);
                      });
                    }}
                    type="button"
                  >
                    Recargar datos
                  </button>
                </div>

                <div className="mt-6 grid gap-4 lg:grid-cols-3">
                  <DistributionBars title="Pipeline de estados" items={approvalBreakdown} />
                  <DistributionBars
                    title="Tipos mas frecuentes"
                    items={
                      typeCounts.length > 0
                        ? typeCounts
                        : [{ label: "Sin datos", value: 0, color: "linear-gradient(90deg,#cbd5e1,#e2e8f0)" }]
                    }
                  />
                  <section className="rounded-[28px] border border-white/70 bg-white/88 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur">
                    <h3 className="text-base font-semibold text-slate-900">Actividad interna</h3>
                    <div className="mt-5 rounded-3xl bg-slate-950 px-5 py-6 text-white">
                      <div className="flex items-center justify-between text-sm text-slate-300">
                        <span>Requests monitorizados</span>
                        <span className="backoffice-mono text-base text-white">
                          {formatCompact(metrics?.totals.requests || 0)}
                        </span>
                      </div>
                      <div className="mt-4 flex items-center justify-between text-sm text-slate-300">
                        <span>Errores backend</span>
                        <span className="backoffice-mono text-base text-emerald-300">
                          {formatCompact(metrics?.totals.errors || 0)}
                        </span>
                      </div>
                      <div className="mt-6 space-y-3">
                        {(metrics?.routes.slice(0, 3) || []).map((route) => (
                          <div
                            key={route.route}
                            className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3"
                          >
                            <p className="truncate text-xs uppercase tracking-[0.18em] text-slate-400">
                              {route.route}
                            </p>
                            <div className="mt-2 flex items-center justify-between text-sm">
                              <span>{route.requests} reqs</span>
                              <span className="text-slate-400">{route.errors} errores</span>
                            </div>
                          </div>
                        ))}
                        {metrics?.routes.length ? null : (
                          <p className="text-sm text-slate-400">
                            Sin metricas disponibles. El backend responde, pero no entrego
                            counters.
                          </p>
                        )}
                      </div>
                    </div>
                  </section>
                </div>
              </section>

              <section className="rounded-[32px] border border-white/70 bg-white/88 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur lg:p-6">
                <div className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                      Cola de decision
                    </p>
                    <h2 className="mt-2 text-2xl font-semibold text-slate-950">
                      Bandeja operativa
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                      Filtra por aprobacion, estado operativo o tipo. Selecciona un caso para
                      revisar evidencia, PII y auditoria.
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-3 lg:grid-cols-[1.2fr_repeat(3,minmax(0,1fr))]">
                  <label className="flex flex-col gap-2 text-sm text-slate-700">
                    <span className="font-medium">Buscar</span>
                    <input
                      className="h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="ID, ubicacion, contacto o descripcion"
                      value={search}
                    />
                  </label>
                  <FilterSelect
                    label="Aprobacion"
                    onChange={setApprovalFilter}
                    options={approvalOptions}
                    value={approvalFilter}
                  />
                  <FilterSelect
                    label="Operacion"
                    onChange={setOperationalFilter}
                    options={operationalOptions}
                    value={operationalFilter}
                  />
                  <FilterSelect
                    label="Tipo"
                    onChange={setTypeFilter}
                    options={typeOptions}
                    value={typeFilter}
                  />
                </div>

                {loadError ? (
                  <div className="mt-6 rounded-[28px] border border-rose-200 bg-rose-50 p-6 text-sm text-rose-800">
                    <p className="font-semibold">No se pudo cargar la bandeja.</p>
                    <p className="mt-2">{loadError}</p>
                    <p className="mt-2 text-rose-700/80">
                      Asegurate de tener `apps/api` corriendo y que `API_BASE_URL` apunte al
                      puerto correcto.
                    </p>
                  </div>
                ) : null}

                <div className="mt-6 overflow-hidden rounded-[28px] border border-slate-200 bg-white">
                  <div className="hidden grid-cols-[1.4fr_0.9fr_0.9fr_0.8fr_0.9fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-4 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 lg:grid">
                    <span>Caso</span>
                    <span>Aprobacion</span>
                    <span>Operacion</span>
                    <span>Publico</span>
                    <span>Creado</span>
                  </div>

                  <div className="divide-y divide-slate-200">
                    {isLoading ? (
                      Array.from({ length: 4 }).map((_, index) => (
                        <div
                          key={`loading-${index}`}
                          className="grid gap-3 px-5 py-5 lg:grid-cols-[1.4fr_0.9fr_0.9fr_0.8fr_0.9fr]"
                        >
                          {Array.from({ length: 5 }).map((__, itemIndex) => (
                            <div
                              key={`${index}-${itemIndex}`}
                              className="h-4 animate-pulse rounded-full bg-slate-200"
                            />
                          ))}
                        </div>
                      ))
                    ) : visibleReports.length > 0 ? (
                      visibleReports.map((report) => {
                        const isSelected = selectedReportId === report.id;

                        return (
                          <button
                            key={report.id}
                            className={`grid w-full gap-3 px-5 py-5 text-left transition lg:grid-cols-[1.4fr_0.9fr_0.9fr_0.8fr_0.9fr] ${
                              isSelected
                                ? "bg-sky-50"
                                : "hover:bg-slate-50 focus-visible:bg-sky-50"
                            } focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-sky-500`}
                            onClick={() => setSelectedReportId(report.id)}
                            type="button"
                          >
                            <div>
                              <p className="backoffice-mono text-xs uppercase tracking-[0.18em] text-slate-400">
                                {report.id.slice(0, 8)}
                              </p>
                              <p className="mt-2 text-sm font-semibold text-slate-900">
                                {typeLabel(report.type)}
                              </p>
                              <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                                {report.description}
                              </p>
                              <p className="mt-2 text-xs text-slate-400">{report.location_text}</p>
                            </div>
                            <div className="lg:pt-1">
                              <StatusPill
                                label={approvalLabels[report.approval_state]}
                                tone={toneForApproval(report.approval_state)}
                              />
                            </div>
                            <div className="lg:pt-1">
                              <StatusPill
                                label={operationalLabels[report.operational_state]}
                                tone={toneForOperational(report.operational_state)}
                              />
                            </div>
                            <div className="lg:pt-1">
                              <StatusPill
                                label={publicLabels[report.public_state]}
                                tone={
                                  report.public_state === "hidden"
                                    ? "danger"
                                    : report.public_state === "resolved"
                                      ? "success"
                                      : "neutral"
                                }
                              />
                            </div>
                            <div className="text-sm text-slate-500 lg:pt-1">
                              {formatDate(report.created_at)}
                            </div>
                          </button>
                        );
                      })
                    ) : (
                      <div className="px-5 py-10 text-center text-sm text-slate-500">
                        No hay reportes que coincidan con los filtros actuales.
                      </div>
                    )}
                  </div>
                </div>
              </section>
            </div>

            <aside className="xl:sticky xl:top-6 xl:self-start">
              <section className="rounded-[32px] border border-white/70 bg-white/88 p-5 shadow-[0_24px_80px_rgba(15,23,42,0.12)] backdrop-blur lg:p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.22em] text-slate-500">
                  Vista de caso
                </p>
                <div className="mt-2 flex items-center justify-between gap-3">
                  <h2 className="text-2xl font-semibold text-slate-950">Inspector del caso</h2>
                  {isRefreshingInspector ? (
                    <span className="text-xs font-medium text-slate-500">Actualizando...</span>
                  ) : null}
                </div>

                {detail ? (
                  <div className="mt-6 space-y-6">
                    <div className="rounded-[28px] bg-slate-950 px-5 py-5 text-white">
                      <p className="backoffice-mono text-xs uppercase tracking-[0.18em] text-slate-400">
                        {detail.id}
                      </p>
                      <h3 className="mt-3 text-xl font-semibold">{typeLabel(detail.type)}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-300">
                        {detail.description}
                      </p>
                      <div className="mt-4 flex flex-wrap gap-2">
                        <StatusPill
                          label={approvalLabels[detail.approval_state]}
                          tone={toneForApproval(detail.approval_state)}
                        />
                        <StatusPill
                          label={operationalLabels[detail.operational_state]}
                          tone={toneForOperational(detail.operational_state)}
                        />
                        <StatusPill
                          label={publicLabels[detail.public_state]}
                          tone={
                            detail.public_state === "resolved"
                              ? "success"
                              : detail.public_state === "hidden"
                                ? "danger"
                                : "neutral"
                          }
                        />
                      </div>
                    </div>

                    <div className="grid gap-4 rounded-[28px] border border-slate-200 bg-slate-50 p-4">
                      <InfoRow label="Ubicacion" value={detail.location_text} />
                      <InfoRow
                        label="Coordenadas"
                        value={`${detail.location_lat}, ${detail.location_lng}`}
                      />
                      <InfoRow label="Email" value={detail.contact_email || "No disponible"} />
                      <InfoRow
                        label="WhatsApp"
                        value={detail.contact_whatsapp || "No disponible"}
                      />
                      <InfoRow
                        label="Consentimiento"
                        value={detail.contact_consent ? "Otorgado" : "No otorgado"}
                      />
                    </div>

                    <ActionCluster
                      active={detail.approval_state}
                      disabled={isMutating}
                      label="Aprobacion editorial"
                      onSelect={(value) =>
                        handleMutation(
                          `/api/admin/reports/${detail.id}/approval`,
                          { approval_state: value },
                          `Aprobacion actualizada a ${approvalLabels[value]}.`,
                        )
                      }
                      options={[
                        { value: "pending", label: "Pendiente" },
                        { value: "approved", label: "Aprobar" },
                        { value: "rejected", label: "Rechazar" },
                      ]}
                    />

                    <ActionCluster
                      active={detail.operational_state}
                      disabled={isMutating}
                      label="Estado operativo"
                      onSelect={(value) =>
                        handleMutation(
                          `/api/admin/reports/${detail.id}/operational-state`,
                          { operational_state: value },
                          `Estado operativo actualizado a ${operationalLabels[value]}.`,
                        )
                      }
                      options={[
                        { value: "in_progress", label: "En progreso" },
                        { value: "resolved", label: "Resuelto" },
                        { value: "unresolved", label: "Sin resolver" },
                      ]}
                    />

                    <section>
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-slate-900">Evidencia</h3>
                        <span className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                          {detail.evidence.length} adjuntos
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3">
                        {detail.evidence.length > 0 ? (
                          detail.evidence.map((item) => (
                            <a
                              key={item.id}
                              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 transition hover:border-sky-300 hover:bg-sky-50"
                              href={item.url}
                              rel="noreferrer"
                              target="_blank"
                            >
                              <div>
                                <p className="font-semibold text-slate-900">{item.type}</p>
                                <p className="text-xs text-slate-500">{item.mime_type}</p>
                              </div>
                              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sky-700">
                                Abrir
                              </span>
                            </a>
                          ))
                        ) : (
                          <EmptyInspector message="No hay evidencia adjunta para este caso." />
                        )}
                      </div>
                    </section>

                    <section>
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-semibold text-slate-900">Auditoria</h3>
                        <span className="text-xs font-medium uppercase tracking-[0.18em] text-slate-400">
                          {audit.length} eventos
                        </span>
                      </div>
                      <div className="mt-4 space-y-3">
                        {audit.length > 0 ? (
                          audit.map((entry) => (
                            <div
                              key={entry.id}
                              className="rounded-2xl border border-slate-200 bg-white px-4 py-4"
                            >
                              <div className="flex items-center justify-between gap-3">
                                <p className="text-sm font-semibold text-slate-900">
                                  {entry.action}
                                </p>
                                <span className="text-xs text-slate-400">
                                  {formatDate(entry.created_at)}
                                </span>
                              </div>
                              <p className="mt-2 text-sm text-slate-500">
                                {payloadSummary(entry.payload)}
                              </p>
                            </div>
                          ))
                        ) : (
                          <EmptyInspector message="Aun no hay eventos auditados para este caso." />
                        )}
                      </div>
                    </section>
                  </div>
                ) : (
                  <div className="mt-6">
                    <EmptyInspector
                      message={
                        loadError
                          ? "Conecta la API y selecciona un reporte para habilitar acciones y auditoria."
                          : "Selecciona un caso desde la bandeja para ver detalle, evidencia y acciones."
                      }
                    />
                  </div>
                )}
              </section>
            </aside>
          </div>
        </div>
      </div>
    </main>
  );
}

function QuickAction({
  label,
  value,
  caption,
}: {
  label: string;
  value: string;
  caption: string;
}) {
  return (
    <div className="rounded-[26px] border border-white/15 bg-white/8 px-4 py-4 backdrop-blur">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-sky-100/80">
        {label}
      </p>
      <p className="mt-3 text-xl font-semibold text-white">{value}</p>
      <p className="mt-2 text-xs text-slate-200">{caption}</p>
    </div>
  );
}

function FilterSelect<T extends string>({
  label,
  onChange,
  options,
  value,
}: {
  label: string;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: string }>;
  value: T;
}) {
  return (
    <label className="flex flex-col gap-2 text-sm text-slate-700">
      <span className="font-medium">{label}</span>
      <select
        className="h-11 rounded-2xl border border-slate-200 bg-white px-4 text-sm text-slate-900 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-200"
        onChange={(event) => onChange(event.target.value as T)}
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

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-3 text-sm">
      <span className="font-medium text-slate-500">{label}</span>
      <span className="max-w-[16rem] text-right text-slate-900">{value}</span>
    </div>
  );
}

function ActionCluster<T extends string>({
  active,
  disabled,
  label,
  onSelect,
  options,
}: {
  active: T;
  disabled: boolean;
  label: string;
  onSelect: (value: T) => void;
  options: Array<{ value: T; label: string }>;
}) {
  return (
    <section>
      <h3 className="text-base font-semibold text-slate-900">{label}</h3>
      <div className="mt-3 grid gap-2 sm:grid-cols-3">
        {options.map((option) => {
          const isActive = option.value === active;

          return (
            <button
              key={option.value}
              className={`h-11 rounded-2xl border px-3 text-sm font-semibold transition ${
                isActive
                  ? "border-sky-500 bg-sky-600 text-white shadow-[0_18px_36px_rgba(37,99,235,0.24)]"
                  : "border-slate-200 bg-white text-slate-700 hover:border-sky-300 hover:text-sky-700"
              } disabled:cursor-not-allowed disabled:opacity-60`}
              disabled={disabled}
              onClick={() => onSelect(option.value)}
              type="button"
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
