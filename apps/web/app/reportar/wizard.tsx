"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Stepper } from "@/components/wizard/stepper";
import { API_URL, REPORT_TYPE_LABELS } from "@/lib/api";
import type { SubmitResult, WizardData } from "./types";
import { Req } from "@/components/wizard/req";
import { StepContact } from "./steps/step-contact";
import { StepDetails } from "./steps/step-details";
import { StepLocation } from "./steps/step-location";
import { StepSuccess } from "./steps/step-success";
import { StepType } from "./steps/step-type";

// El ciudadano nunca debe ver errores técnicos en inglés
function translateApiError(msg: unknown): string {
  const raw = Array.isArray(msg) ? msg.join(". ") : String(msg ?? "");
  const rules: [RegExp, string][] = [
    [/Too Many Requests|ThrottlerException/i,
      "Has enviado demasiadas solicitudes seguidas. Espera un minuto e intenta de nuevo."],
    [/description must be longer|MinLength/i,
      "La descripción es obligatoria (mínimo 10 caracteres)."],
    [/lat must be|lng must be|latitude|longitude/i,
      "Selecciona la ubicación del incidente en el mapa."],
    [/address should not be empty|address must be/i,
      "La dirección es obligatoria."],
    [/email must be an email/i,
      "El correo electrónico no tiene un formato válido."],
    [/type must be one of|type should not be empty/i,
      "Selecciona un tipo de reporte válido."],
    [/File too large|file size/i,
      "Uno de los archivos supera el tamaño máximo permitido (25 MB)."],
  ];
  for (const [re, es] of rules) if (re.test(raw)) return es;
  // Si el mensaje ya viene en español (validaciones de negocio), se muestra tal cual
  if (raw && /[áéíóúñ¿]| el | la | de /i.test(raw)) return raw;
  return "No se pudo enviar el reporte. Revisa los datos e intenta de nuevo.";
}

const now = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    date: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
};

const initialData = (): WizardData => ({
  type: "",
  files: [],
  incidentDate: now().date,
  incidentTime: now().time,
  description: "",
  species: "",
  breed: "",
  color: "",
  size: "",
  tagId: "",
  hasOffspring: "",
  lat: null,
  lng: null,
  address: "",
  city: "",
  province: "",
  postalCode: "",
  reference: "",
  wantsNotifications: false,
  cedula: "",
  fullName: "",
  email: "",
  phone: "",
  consentAccepted: false,
});

const TITLES: Record<number, { title: string; subtitle: string }> = {
  1: {
    title: "¿Qué deseas reportar?",
    subtitle:
      "Selecciona el tipo de incidente que quieres reportar para comenzar el proceso.",
  },
  2: {
    title: "Cuéntanos qué ocurrió",
    subtitle:
      "Detalla los pormenores del incidente para poder brindar la asistencia adecuada.",
  },
  3: {
    title: "Ubicación del incidente",
    subtitle:
      "Ingresa los detalles de la ubicación exacta para facilitar la identificación y búsqueda.",
  },
  4: {
    title: "Datos para notificaciones",
    subtitle:
      "Por favor, proporcione sus datos de contacto para recibir notificaciones sobre el estado de su reporte.",
  },
  5: {
    title: "Datos para notificaciones",
    subtitle:
      "Por favor, proporcione sus datos de contacto para recibir notificaciones sobre el estado de su reporte.",
  },
};

export function Wizard() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<WizardData>(initialData);
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(null);

  const update = (patch: Partial<WizardData>) => {
    setError("");
    setData((d) => ({ ...d, ...patch }));
  };

  function validate(): string {
    if (step === 1 && !data.type) return "Selecciona un tipo de reporte.";
    if (step === 2) {
      if (data.description.trim().length < 10)
        return "La descripción es obligatoria (mínimo 10 caracteres).";
    }
    if (step === 3) {
      if (data.lat == null || data.lng == null)
        return "Selecciona la ubicación en el mapa.";
      if (!data.address.trim()) return "La dirección es obligatoria.";
    }
    if (step === 4 && data.wantsNotifications) {
      if (!data.email.trim() && !data.phone.trim())
        return "Ingresa al menos un canal de contacto (correo o WhatsApp).";
      if (!data.consentAccepted)
        return "Debes aceptar los términos de privacidad para recibir notificaciones.";
    }
    return "";
  }

  function next() {
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setStep((s) => Math.min(5, s + 1));
    window.scrollTo({ top: 0 });
  }

  async function submit() {
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setSending(true);
    setError("");
    try {
      const fd = new FormData();
      fd.set("type", data.type);
      fd.set("description", data.description.trim());
      if (data.species) fd.set("species", data.species);
      if (data.breed) fd.set("breed", data.breed);
      if (data.color) fd.set("color", data.color);
      if (data.size) fd.set("size", data.size);
      if (data.tagId) fd.set("tagId", data.tagId);
      if (data.hasOffspring) fd.set("hasOffspring", data.hasOffspring);
      if (data.incidentDate && data.incidentTime)
        fd.set(
          "incidentAt",
          new Date(`${data.incidentDate}T${data.incidentTime}`).toISOString(),
        );
      fd.set("lat", String(data.lat));
      fd.set("lng", String(data.lng));
      fd.set("address", data.address.trim());
      if (data.city) fd.set("city", data.city);
      if (data.province) fd.set("province", data.province);
      if (data.postalCode) fd.set("postalCode", data.postalCode);
      if (data.reference) fd.set("reference", data.reference);
      fd.set("wantsNotifications", String(data.wantsNotifications));
      if (data.wantsNotifications) {
        if (data.cedula) fd.set("cedula", data.cedula);
        if (data.fullName) fd.set("fullName", data.fullName);
        if (data.email) fd.set("email", data.email);
        if (data.phone) fd.set("phone", data.phone);
        fd.set("consentAccepted", String(data.consentAccepted));
      }
      for (const f of data.files) fd.append("evidence", f);

      const res = await fetch(`${API_URL}/reports`, {
        method: "POST",
        body: fd,
      });
      const body = await res.json();
      if (!res.ok) {
        setError(translateApiError(body.message));
        return;
      }
      setResult({ publicId: body.publicId, createdAt: body.createdAt });
      setStep(5);
      window.scrollTo({ top: 0 });
    } catch {
      setError(
        "No se pudo enviar el reporte por un problema de conexión. Tus datos siguen aquí: intenta de nuevo.",
      );
    } finally {
      setSending(false);
    }
  }

  const meta = TITLES[step];

  return (
    <div className="bg-roan-50">
      <div className="mx-auto flex min-h-[70vh] max-w-[1160px] flex-col px-6 py-8">
        {step > 1 && step < 5 && data.type && (
          <span className="mb-3 w-fit rounded-full bg-accent px-3 py-1 text-[12px] leading-4 text-primary">
            <span className="font-medium">Tipo de reporte seleccionado:</span>{" "}
            {REPORT_TYPE_LABELS[data.type]}
          </span>
        )}
        <h1 className="text-[24px] font-bold tracking-[-0.6px] text-primary">
          {meta.title}
        </h1>
        <p className="mt-1 text-sm leading-5 text-secondary-foreground">
          {meta.subtitle}
        </p>
        {step < 5 && (
          <p className="mt-1 text-xs text-muted-foreground">
            Los campos marcados con
            <Req /> son obligatorios.
          </p>
        )}

        <div className="mt-6">
          <Stepper current={step} />
        </div>

        <div className="mt-8 flex-1">
          {step === 1 && (
            <StepType value={data.type} onChange={(v) => update({ type: v })} />
          )}
          {step === 2 && <StepDetails data={data} update={update} />}
          {step === 3 && <StepLocation data={data} update={update} />}
          {step === 4 && <StepContact data={data} update={update} />}
          {step === 5 && result && (
            <StepSuccess result={result} type={data.type} />
          )}
        </div>

        {error && (
          <p className="mt-4 text-center text-sm font-medium text-destructive">
            {error}
          </p>
        )}

        {step < 5 && (
          <div className="mt-8 flex items-center justify-between">
            {step > 1 ? (
              <Button
                type="button"
                variant="secondary"
                onClick={() => {
                  setStep((s) => Math.max(1, s - 1));
                  setError("");
                  window.scrollTo({ top: 0 });
                }}
              >
                Atrás
              </Button>
            ) : (
              <span />
            )}
            {step < 4 ? (
              <Button type="button" onClick={next}>
                Continuar
              </Button>
            ) : (
              <Button type="button" onClick={submit} disabled={sending}>
                {sending ? "Enviando…" : "Enviar Reporte"}
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
