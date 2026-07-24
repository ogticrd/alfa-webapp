"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { API_URL } from "@/lib/api";

// Nota UX: el CTA existe en Figma (nodo 216:1737) pero no se entregó pantalla
// del formulario; este modal sigue el design system y queda para revisión.
export function SuggestInstitution() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("");
  const [contact, setContact] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">(
    "idle",
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/public/institution-suggestions`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          category: category || undefined,
          contact: contact || undefined,
          message: message || undefined,
        }),
      });
      setStatus(res.ok ? "ok" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <>
      <Button className="mt-2" onClick={() => setOpen(true)}>
        Recomendar institución
      </Button>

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
                  ¡Gracias por tu recomendación!
                </p>
                <p className="text-sm text-secondary-foreground">
                  Nuestro equipo la revisará para incluirla en los directorios.
                </p>
                <Button onClick={() => setOpen(false)}>Cerrar</Button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex flex-col gap-4">
                <h3 className="text-lg font-semibold text-primary">
                  Recomendar institución
                </h3>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="s-name">Nombre de la institución</Label>
                  <Input
                    id="s-name"
                    required
                    minLength={2}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>Categoría</Label>
                  <Select value={category} onValueChange={setCategory}>
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Seleccionar" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALBERGUE">Albergue</SelectItem>
                      <SelectItem value="CLINICA">
                        Clínica veterinaria
                      </SelectItem>
                      <SelectItem value="REFUGIO_ADOPCION">
                        Refugio / adopción
                      </SelectItem>
                      <SelectItem value="OTRO">Otro</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="s-contact">
                    Contacto de la institución (opcional)
                  </Label>
                  <Input
                    id="s-contact"
                    placeholder="Teléfono, email o dirección"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="s-msg">Comentario (opcional)</Label>
                  <Textarea
                    id="s-msg"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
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
