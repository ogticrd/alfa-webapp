"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { IconMapPin } from "@/components/site/icons";
import {
  ProvinceSelect,
  matchProvince,
} from "@/components/wizard/province-select";
import { Req } from "@/components/wizard/req";
import { reverseGeocode } from "@/lib/geocode";
import type { WizardData } from "../types";

const LeafletMap = dynamic(
  () => import("../leaflet-map").then((m) => m.LeafletMap),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-[320px] w-full items-center justify-center rounded-md border border-border bg-secondary text-sm text-secondary-foreground">
        Cargando mapa…
      </div>
    ),
  },
);

export function StepLocation({
  data,
  update,
}: {
  data: WizardData;
  update: (patch: Partial<WizardData>) => void;
}) {
  const [geoError, setGeoError] = useState("");
  const [locating, setLocating] = useState(false);
  const [resolving, setResolving] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastResolved = useRef<string>("");

  // Autocompleta dirección/ciudad/provincia/CP desde el pin (Nominatim/OSM).
  // Nunca bloquea: si el servicio falla, el ciudadano escribe manualmente (E7).
  useEffect(() => {
    if (data.lat == null || data.lng == null) return;
    const key = `${data.lat.toFixed(5)},${data.lng.toFixed(5)}`;
    if (key === lastResolved.current) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      lastResolved.current = key;
      setResolving(true);
      const r = await reverseGeocode(data.lat!, data.lng!);
      setResolving(false);
      if (!r) return;
      update({
        ...(r.address ? { address: r.address } : {}),
        ...(r.city ? { city: r.city } : {}),
        ...(r.province ? { province: matchProvince(r.province) || r.province } : {}),
        ...(r.postalCode ? { postalCode: r.postalCode } : {}),
      });
    }, 700);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data.lat, data.lng]);

  function useMyLocation() {
    setGeoError("");
    if (!navigator.geolocation) {
      setGeoError(
        "Tu navegador no permite obtener la ubicación. Selecciona el punto manualmente en el mapa.",
      );
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        update({ lat: pos.coords.latitude, lng: pos.coords.longitude });
      },
      () => {
        setLocating(false);
        setGeoError(
          "No pudimos obtener tu ubicación. Selecciona el punto manualmente en el mapa o ingresa la dirección.",
        );
      },
      { timeout: 8000 },
    );
  }

  return (
    <div className="mx-auto w-full max-w-[758px]">
      <section className="rounded-lg border border-border bg-card p-6">
        <h2 className="text-[18px] font-semibold text-primary">
          Ubicación del incidente
          <Req />
        </h2>
        <p className="mt-1 text-sm leading-5 text-secondary-foreground">
          Por favor, indique la ubicación exacta donde ocurrió el incidente.
          Puede usar el botón para detectar automáticamente su ubicación o mover
          el pin en el mapa para seleccionarla manualmente. La dirección se
          completa automáticamente desde el pin; revísela y corríjala si es
          necesario.
        </p>

        <Button
          type="button"
          variant="outline"
          className="mt-4"
          onClick={useMyLocation}
          disabled={locating}
        >
          <IconMapPin className="size-4" />
          {locating ? "Obteniendo ubicación…" : "Usar mi ubicación"}
        </Button>
        {geoError && (
          <p className="mt-2 text-sm text-destructive">{geoError}</p>
        )}

        <div className="mt-4">
          <LeafletMap
            lat={data.lat}
            lng={data.lng}
            onChange={(lat, lng) => update({ lat, lng })}
          />
          {resolving && (
            <p className="mt-1.5 text-xs text-muted-foreground">
              Buscando la dirección del punto seleccionado…
            </p>
          )}
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="direccion">
              Dirección
              <Req />
            </Label>
            <Input
              id="direccion"
              required
              placeholder="Av. Constitución 1523, Centro"
              value={data.address}
              onChange={(e) => update({ address: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="ciudad">Ciudad</Label>
            <Input
              id="ciudad"
              placeholder="Santo Domingo"
              value={data.city}
              onChange={(e) => update({ city: e.target.value })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="provincia">Provincia</Label>
            <ProvinceSelect
              id="provincia"
              value={data.province}
              onChange={(v) => update({ province: v })}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="cp">Código Postal</Label>
            <Input
              id="cp"
              placeholder="44100"
              value={data.postalCode}
              onChange={(e) => update({ postalCode: e.target.value })}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-1.5">
          <Label htmlFor="referencia">Punto de referencia (opcional)</Label>
          <p className="text-sm text-muted-foreground">
            Proporcione detalles adicionales que ayuden a identificar el lugar
            exacto
          </p>
          <Textarea
            id="referencia"
            placeholder='Ejemplo: "Frente al supermercado Mercadona" o "En la esquina con la calle Reforma"'
            value={data.reference}
            onChange={(e) => update({ reference: e.target.value })}
          />
        </div>
      </section>
    </div>
  );
}
