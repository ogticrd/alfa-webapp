"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { API_URL } from "@/lib/api";

export function FaqForm() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "error">(
    "idle",
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch(`${API_URL}/public/contact-messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, message }),
      });
      setStatus(res.ok ? "ok" : "error");
      if (res.ok) {
        setEmail("");
        setMessage("");
      }
    } catch {
      setStatus("error");
    }
  }

  if (status === "ok") {
    return (
      <p className="mt-6 text-center text-sm font-medium text-success">
        ¡Gracias! Recibimos tu consulta y te responderemos a la brevedad.
      </p>
    );
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-4 sm:grid-cols-2">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="faq-email">Tu correo electrónico</Label>
        <Input
          id="faq-email"
          type="email"
          required
          className="bg-white"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      <div className="flex flex-col gap-1.5 sm:col-span-2 sm:col-start-1">
        <Label htmlFor="faq-msg">Asunto</Label>
        <Textarea
          id="faq-msg"
          required
          minLength={10}
          className="bg-white"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>
      {status === "error" && (
        <p className="text-sm text-destructive sm:col-span-2">
          No se pudo enviar la consulta. Intenta de nuevo.
        </p>
      )}
      <div className="sm:col-span-2">
        <Button type="submit" disabled={status === "sending"}>
          {status === "sending" ? "Enviando…" : "Enviar consulta"}
        </Button>
      </div>
    </form>
  );
}
