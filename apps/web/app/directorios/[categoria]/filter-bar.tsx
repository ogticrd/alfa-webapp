"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { IconSearch } from "@/components/site/icons";

const ALL = "__all__";

export function FilterBar({
  zones,
  tags,
}: {
  zones: string[];
  tags: string[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const [search, setSearch] = useState(sp.get("search") ?? "");
  const [zone, setZone] = useState(sp.get("zone") ?? ALL);
  const [tag, setTag] = useState(sp.get("tag") ?? ALL);
  const [order, setOrder] = useState(sp.get("order") ?? "az");

  function apply() {
    const q = new URLSearchParams();
    if (search) q.set("search", search);
    if (zone !== ALL) q.set("zone", zone);
    if (tag !== ALL) q.set("tag", tag);
    if (order !== "az") q.set("order", order);
    router.push(`${pathname}?${q.toString()}`);
  }

  function clear() {
    setSearch("");
    setZone(ALL);
    setTag(ALL);
    setOrder("az");
    router.push(pathname);
  }

  return (
    <div className="flex flex-wrap items-end gap-4">
      <div className="flex min-w-[240px] flex-1 flex-col gap-1.5 sm:max-w-[441px]">
        <Label htmlFor="dir-search">Buscar</Label>
        <div className="relative">
          <IconSearch className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            id="dir-search"
            className="pl-9"
            placeholder="Buscar por nombre…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && apply()}
          />
        </div>
      </div>

      <div className="flex w-[200px] flex-col gap-1.5">
        <Label>Zona</Label>
        <Select value={zone} onValueChange={setZone}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Cualquier zona" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Cualquier zona</SelectItem>
            {zones.map((z) => (
              <SelectItem key={z} value={z}>
                {z}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-[200px] flex-col gap-1.5">
        <Label>Filtrar por</Label>
        <Select value={tag} onValueChange={setTag}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Todas las etiquetas" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>Todas las etiquetas</SelectItem>
            {tags.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex w-[160px] flex-col gap-1.5">
        <Label>Ordenar por</Label>
        <Select value={order} onValueChange={setOrder}>
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="az">Nombre A–Z</SelectItem>
            <SelectItem value="za">Nombre Z–A</SelectItem>
            <SelectItem value="recent">Actualización reciente</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="flex gap-2">
        <Button variant="outline" onClick={clear}>
          Limpiar
        </Button>
        <Button onClick={apply}>Buscar</Button>
      </div>
    </div>
  );
}
