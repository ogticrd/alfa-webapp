"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { IconCheck, IconCopy } from "@/components/site/icons";
import { REPORT_TYPE_LABELS } from "@/lib/api";
import type { SubmitResult } from "../types";

export function StepSuccess({
  result,
  type,
}: {
  result: SubmitResult;
  type: string;
}) {
  const [copied, setCopied] = useState(false);

  const fecha = new Date(result.createdAt).toLocaleString("es-DO", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });

  async function copyId() {
    await navigator.clipboard.writeText(result.publicId);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="mx-auto w-full max-w-[758px]">
      <section className="flex flex-col items-center rounded-lg border border-border bg-card px-6 py-10 text-center">
        <span className="flex size-[51px] items-center justify-center rounded-full bg-success text-white">
          <IconCheck className="size-6" />
        </span>
        <h2 className="mt-4 text-[24px] font-bold tracking-[-0.6px] text-primary">
          Reporte recibido
        </h2>
        <p className="mt-1 max-w-[480px] text-sm leading-5 text-secondary-foreground">
          Su reporte ha sido enviado correctamente. Gracias por contribuir al
          bienestar animal.
        </p>

        <div className="mt-8 flex w-full max-w-[560px] flex-col items-center gap-6 sm:flex-row">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/assets/w5_imgGroup3.svg"
            alt=""
            className="h-[140px] shrink-0"
          />
          <div className="flex w-full flex-col items-center rounded-lg bg-accent/60 p-5">
            <p className="text-xs font-medium text-secondary-foreground">
              ID del Reporte:
            </p>
            <p className="mt-1 text-[26px] font-bold tracking-wide text-primary">
              {result.publicId}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-2 bg-white"
              onClick={copyId}
            >
              <IconCopy className="size-4" />
              {copied ? "¡Copiado!" : "Copiar ID"}
            </Button>
            <p className="mt-2 text-xs text-muted-foreground">
              Guarde este identificador para consultas futuras
            </p>
          </div>
        </div>

        <div className="mt-8 grid w-full max-w-[560px] grid-cols-1 gap-4 rounded-lg border border-border p-4 text-left sm:grid-cols-3">
          <div>
            <p className="text-xs text-muted-foreground">Tipo de reporte:</p>
            <p className="text-sm font-medium text-primary">
              {REPORT_TYPE_LABELS[type] ?? type}
            </p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Fecha de envío:</p>
            <p className="text-sm font-medium text-primary">{fecha}</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Estado:</p>
            <p className="text-sm font-medium text-success">Recibido</p>
          </div>
        </div>

        <p className="mt-6 max-w-[520px] text-sm leading-6 text-secondary-foreground">
          Recibirá una notificación por correo electrónico y whatsapp con los
          detalles de su reporte y próximos pasos. Nuestro equipo revisará su
          caso a la brevedad.
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <Button asChild variant="outline">
            <Link href="/directorios">Ver directorios</Link>
          </Button>
          <Button asChild>
            <Link href="/">Volver al inicio</Link>
          </Button>
        </div>

        <p className="mt-8 text-sm leading-6 text-secondary-foreground">
          ¿Tiene alguna pregunta?{" "}
          <a
            href="mailto:contacto@portalalfa.org"
            className="font-medium text-primary underline underline-offset-2"
          >
            Contáctenos
          </a>{" "}
          o visite nuestra sección de{" "}
          <Link
            href="/faq"
            className="font-medium text-primary underline underline-offset-2"
          >
            Preguntas Frecuentes
          </Link>
          .
        </p>
      </section>
    </div>
  );
}
