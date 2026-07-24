"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { API_URL } from "@/lib/api";
import { formatCedula } from "@/lib/geocode";
import { Req } from "@/components/wizard/req";
import type { WizardData } from "../types";

export function StepContact({
  data,
  update,
}: {
  data: WizardData;
  update: (patch: Partial<WizardData>) => void;
}) {
  const [cedulaMsg, setCedulaMsg] = useState("");
  const [validating, setValidating] = useState(false);

  async function validateCedula() {
    setCedulaMsg("");
    if (!data.cedula) return;
    setValidating(true);
    try {
      const res = await fetch(`${API_URL}/public/cedula/validate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ cedula: data.cedula }),
      });
      const body = await res.json();
      if (res.ok && body.fullName) {
        update({ fullName: body.fullName });
        setCedulaMsg("Nombre autocompletado correctamente.");
      } else {
        setCedulaMsg(
          body.message ??
            "La validación no está disponible en este momento. Puedes escribir tu nombre manualmente.",
        );
      }
    } catch {
      setCedulaMsg(
        "La validación no está disponible en este momento. Puedes escribir tu nombre manualmente.",
      );
    } finally {
      setValidating(false);
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-[758px] flex-col gap-6">
      <section className="flex items-center justify-between gap-4 rounded-lg border border-border bg-card p-6">
        <p className="text-sm font-medium leading-5 text-primary">
          ¿Deseas dar seguimiento y recibir notificaciones sobre el estado de la
          incidencia reportada?
        </p>
        <Switch
          checked={data.wantsNotifications}
          onCheckedChange={(v) =>
            update({ wantsNotifications: v === true })
          }
        />
      </section>

      {data.wantsNotifications ? (
        <section className="rounded-lg border border-border bg-card p-6">
          <h2 className="text-[18px] font-semibold text-primary">
            Datos personales
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="cedula">Cédula</Label>
              <div className="flex gap-2">
                <Input
                  id="cedula"
                  placeholder="000-0000000-0"
                  inputMode="numeric"
                  maxLength={13}
                  value={data.cedula}
                  onChange={(e) =>
                    update({ cedula: formatCedula(e.target.value) })
                  }
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={validateCedula}
                  disabled={validating || !data.cedula}
                >
                  {validating ? "Validando…" : "Validar"}
                </Button>
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="nombre">Nombre Completo</Label>
              <Input
                id="nombre"
                placeholder="Nombre completo"
                value={data.fullName}
                onChange={(e) => update({ fullName: e.target.value })}
              />
            </div>
          </div>
          {cedulaMsg && (
            <p className="mt-2 text-sm text-secondary-foreground">
              {cedulaMsg}
            </p>
          )}

          <h2 className="mt-6 text-[18px] font-semibold text-primary">
            Contacto
            <Req />
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Ingresa al menos un canal (correo o WhatsApp) para poder
            notificarte.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">Correo electrónico</Label>
              <Input
                id="email"
                type="email"
                placeholder="Ingrese su correo electrónico"
                value={data.email}
                onChange={(e) => update({ email: e.target.value })}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="telefono">Número de teléfono (WhatsApp)</Label>
              <Input
                id="telefono"
                placeholder="+1 000 - 000 - 0000"
                value={data.phone}
                onChange={(e) => update({ phone: e.target.value })}
              />
            </div>
          </div>

          <label className="mt-6 flex items-start gap-2">
            <Checkbox
              checked={data.consentAccepted}
              onCheckedChange={(v) =>
                update({ consentAccepted: v === true })
              }
              className="mt-0.5"
            />
            <span className="text-sm leading-5 text-secondary-foreground">
              <Req />{" "}
              Acepto que Portal ALFA utilice mis datos para el seguimiento de
              este caso y acepto los{" "}
              <Link
                href="/privacidad"
                className="font-medium text-primary underline underline-offset-2"
              >
                términos de privacidad
              </Link>
              .
            </span>
          </label>
        </section>
      ) : null}

      <div className="flex flex-col gap-1 px-1">
        <p className="text-xs text-destructive">
          * Los campos marcados con asterisco son obligatorios.
        </p>
        <p className="text-xs text-muted-foreground">
          Sus datos serán tratados con confidencialidad según nuestra política
          de privacidad.
        </p>
      </div>
    </div>
  );
}
