"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/", label: "Inicio" },
  { href: "/directorios", label: "Directorios" },
  { href: "/faq", label: "Preguntas frecuentes" },
  { href: "/privacidad", label: "Privacidad" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-muted bg-white">
      <div className="flex h-[70px] items-center">
        <Link
          href="/"
          className="flex h-full items-center justify-center border-r border-muted px-6 lg:w-[257px]"
        >
          <span className="relative flex items-end">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/imgGroup5.svg"
              alt=""
              className="h-[38px] w-[39px]"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/assets/imgGroup4.svg"
              alt="ALFA"
              className="mb-[6px] ml-2 h-[24px] w-[109px]"
            />
          </span>
        </Link>

        <nav className="mx-auto hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-h-[40px] items-center rounded-md px-4 py-2 text-sm font-medium text-primary transition-colors hover:bg-accent",
                pathname === item.href && "bg-accent/60",
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden pr-6 md:block lg:pr-12">
          <Button asChild>
            <Link href="/reportar">Reportar Incidencia</Link>
          </Button>
        </div>

        <button
          className="ml-auto p-4 text-primary md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Abrir menú"
        >
          {open ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-muted bg-white p-4 md:hidden">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setOpen(false)}
              className="rounded-md px-4 py-3 text-sm font-medium text-primary hover:bg-accent"
            >
              {item.label}
            </Link>
          ))}
          <Button asChild className="mt-2">
            <Link href="/reportar" onClick={() => setOpen(false)}>
              Reportar Incidencia
            </Link>
          </Button>
        </nav>
      )}
    </header>
  );
}
