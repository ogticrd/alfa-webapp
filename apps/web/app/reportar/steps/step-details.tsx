"use client";

import { useRef, useState } from "react";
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
import { cn } from "@/lib/utils";
import { Req } from "@/components/wizard/req";
import type { WizardData } from "../types";

const MAX_FILES = 5;

function SectionCard({
  title,
  subtitle,
  children,
}: {
  title: React.ReactNode;
  subtitle?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-lg border border-border bg-card p-6">
      <h2 className="text-[18px] font-semibold text-primary">{title}</h2>
      {subtitle && (
        <p className="mt-1 text-sm leading-5 text-secondary-foreground">
          {subtitle}
        </p>
      )}
      <div className="mt-4">{children}</div>
    </section>
  );
}

function TipsBox({ title, tips }: { title: string; tips: string[] }) {
  return (
    <div className="rounded-md border border-border bg-roan-50 p-4">
      <p className="text-sm font-medium text-primary">{title}</p>
      <ul className="mt-2 flex list-disc flex-col gap-1 pl-5">
        {tips.map((t) => (
          <li key={t} className="text-sm leading-5 text-secondary-foreground">
            {t}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function StepDetails({
  data,
  update,
}: {
  data: WizardData;
  update: (patch: Partial<WizardData>) => void;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [saved, setSaved] = useState(false);

  function addFiles(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list).filter((f) =>
      /^(image\/(jpeg|png|webp|heic|heif)|video\/(mp4|quicktime|webm))$/.test(
        f.type,
      ),
    );
    update({ files: [...data.files, ...incoming].slice(0, MAX_FILES) });
  }

  function removeFile(i: number) {
    update({ files: data.files.filter((_, idx) => idx !== i) });
  }

  return (
    <div className="mx-auto flex w-full max-w-[758px] flex-col gap-6">
      <div className="flex items-start gap-3 rounded-md border border-roan-500/40 bg-accent/50 p-4">
        <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-roan-500 text-xs font-bold text-white">
          !
        </span>
        <div>
          <p className="text-sm font-medium text-primary">Aviso importante</p>
          <p className="text-sm leading-5 text-secondary-foreground">
            Para denuncias, evita incluir datos personales de terceros. Describe
            únicamente los hechos observables de manera objetiva.
          </p>
        </div>
      </div>

      <SectionCard title="¿Tienes evidencias fotográficas o de video?">
        <TipsBox
          title="Consejos para mejores fotografías:"
          tips={[
            "Busca buena iluminación para que se aprecien los detalles",
            "Evita usar zoom digital, mejor acércate al animal",
            "Incluye el entorno para ayudar a identificar la ubicación",
          ]}
        />
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            addFiles(e.dataTransfer.files);
          }}
          className={cn(
            "mt-4 flex flex-col items-center gap-2 rounded-md border-2 border-dashed border-border px-6 py-10 text-center",
            dragOver && "border-roan-500 bg-roan-50",
          )}
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-10 text-muted-foreground"
          >
            <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
            <circle cx="9" cy="9" r="2" />
            <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
          </svg>
          <p className="text-sm text-secondary-foreground">
            Arrastra y suelta archivos aquí o
          </p>
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInput.current?.click()}
          >
            Seleccionar archivos
          </Button>
          <p className="text-xs text-muted-foreground">
            Formatos aceptados: JPG, PNG, MP4. Máximo {MAX_FILES} archivos.
          </p>
          <input
            ref={fileInput}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/heic,video/mp4,video/quicktime,video/webm"
            className="hidden"
            onChange={(e) => {
              addFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </div>

        {data.files.length > 0 && (
          <div className="mt-4">
            <p className="text-sm font-medium text-primary">
              Fotos subidas ({data.files.length})
            </p>
            <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {data.files.map((f, i) => (
                <div
                  key={`${f.name}-${i}`}
                  className="relative overflow-hidden rounded-md border border-border"
                >
                  {f.type.startsWith("image/") ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={URL.createObjectURL(f)}
                      alt={f.name}
                      className="h-[100px] w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-[100px] w-full items-center justify-center bg-secondary text-xs text-secondary-foreground">
                      ▶ {f.name.slice(0, 18)}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => removeFile(i)}
                    className="absolute right-1 top-1 rounded bg-destructive px-1.5 py-0.5 text-[10px] font-medium text-white"
                  >
                    Eliminar
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </SectionCard>

      <SectionCard
        title="Horario del incidente"
        subtitle="Indica cuándo ocurrió el incidente lo más preciso posible."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="fecha">Fecha</Label>
            <Input
              id="fecha"
              type="date"
              value={data.incidentDate}
              onChange={(e) => update({ incidentDate: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="hora">Hora</Label>
            <Input
              id="hora"
              type="time"
              value={data.incidentTime}
              onChange={(e) => update({ incidentTime: e.target.value })}
            />
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={() => {
            setSaved(true);
            setTimeout(() => setSaved(false), 1500);
          }}
        >
          {saved ? "Guardado ✓" : "Guardar Cambios"}
        </Button>
      </SectionCard>

      <SectionCard title={<>Descripción del incidente<Req /></>}>
        <TipsBox
          title="Consejos para tu descripción:"
          tips={[
            "Incluye la condición física del animal (heridas visibles, comportamiento)",
            "Menciona si el animal lleva collar o alguna identificación",
            "Describe el entorno donde ocurrió el incidente",
            "Si hay testigos, menciona cuántos y su relación con el incidente",
            "Cualquier otra información relevante que pueda ayudar",
          ]}
        />
        <Textarea
          className="mt-4 min-h-[120px]"
          placeholder="Describe con detalle lo que ocurrió..."
          value={data.description}
          onChange={(e) => update({ description: e.target.value })}
        />
      </SectionCard>

      <SectionCard title="Detalles adicionales">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label>Especie (opcional)</Label>
            <Select
              value={data.species}
              onValueChange={(v) => update({ species: v })}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Perro">Perro</SelectItem>
                <SelectItem value="Gato">Gato</SelectItem>
                <SelectItem value="Ave">Ave</SelectItem>
                <SelectItem value="Otro">Otro</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="raza">Raza (opcional)</Label>
            <Input
              id="raza"
              placeholder="Escribe la raza del animal"
              value={data.breed}
              onChange={(e) => update({ breed: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="color">Color del animal (opcional)</Label>
            <Input
              id="color"
              placeholder="Ej: Negro con manchas blancas"
              value={data.color}
              onChange={(e) => update({ color: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>Tamaño aproximado (opcional)</Label>
            <Select value={data.size} onValueChange={(v) => update({ size: v })}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Seleccionar" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Pequeño">Pequeño</SelectItem>
                <SelectItem value="Mediano">Mediano</SelectItem>
                <SelectItem value="Grande">Grande</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="placa">Placa/Identificación (opcional)</Label>
            <Input
              id="placa"
              placeholder="Número o texto en la placa"
              value={data.tagId}
              onChange={(e) => update({ tagId: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label>¿Hay crías? (opcional)</Label>
            <div className="flex gap-2">
              {[
                { v: "SI", label: "Sí" },
                { v: "NO", label: "No" },
                { v: "NO_SE", label: "No sé" },
              ].map((o) => (
                <button
                  key={o.v}
                  type="button"
                  onClick={() => update({ hasOffspring: o.v })}
                  className={cn(
                    "rounded-md border border-border px-4 py-2 text-sm",
                    data.hasOffspring === o.v
                      ? "bg-primary text-primary-foreground"
                      : "bg-card text-secondary-foreground hover:bg-roan-50",
                  )}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </SectionCard>
    </div>
  );
}
