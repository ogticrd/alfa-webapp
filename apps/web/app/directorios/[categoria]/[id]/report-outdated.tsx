"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { API_URL } from "@/lib/api";

export function ReportOutdated({
  categoria,
  entryId,
}: {
  categoria: string;
  entryId: string;
}) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">(
    "idle",
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(
        `${API_URL}/public/directories/${categoria}/${entryId}/corrections`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            contactEmail: email || undefined,
          }),
        },
      );
      setStatus(res.ok ? "ok" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="text-sm text-muted-foreground underline underline-offset-2 hover:text-primary"
      >
        reportar dato desactualizado
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-lg border border-border bg-card p-6 text-left shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            {status === "ok" ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <p className="text-lg font-semibold text-primary">
                  ¡Gracias por avisarnos!
                </p>
                <p className="text-sm text-secondary-foreground">
                  Revisaremos la corrección y actualizaremos la información.
                </p>
                <Button onClick={() => setOpen(false)}>Cerrar</Button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-4">
                <h3 className="text-lg font-semibold text-primary">
                  Reportar dato desactualizado
                </h3>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="c-msg">¿Qué dato está desactualizado?</Label>
                  <Textarea
                    id="c-msg"
                    required
                    minLength={5}
                    placeholder="Ej: el teléfono ya no funciona, el horario cambió…"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="c-email">Tu correo (opcional)</Label>
                  <Input
                    id="c-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                {status === "error" && (
                  <p className="text-sm text-destructive">
                    No se pudo enviar. Intenta de nuevo.
                  </p>
                )}
                <div className="flex justify-end gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setOpen(false)}
                  >
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={status === "sending"}>
                    {status === "sending" ? "Enviando…" : "Enviar"}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
