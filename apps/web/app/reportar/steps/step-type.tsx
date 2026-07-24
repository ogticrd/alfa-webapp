"use client";

import {
  TypeIconDanger,
  TypeIconDog,
  TypeIconHome,
  TypeIconPlus,
  TypeIconSearch,
  TypeIconTruck,
} from "@/components/wizard/type-icons";
import { cn } from "@/lib/utils";
import { TYPE_OPTIONS } from "../types";

const ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  search: TypeIconSearch,
  dog: TypeIconDog,
  danger: TypeIconDanger,
  truck: TypeIconTruck,
  home: TypeIconHome,
  plus: TypeIconPlus,
};

export function StepType({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div className="mx-auto grid w-full max-w-[758px] gap-5 sm:grid-cols-2">
      {TYPE_OPTIONS.map((opt) => {
        const Icon = ICONS[opt.icon];
        const selected = value === opt.value;
        return (
          <button
            key={opt.value}
            type="button"
            onClick={() => onChange(opt.value)}
            className={cn(
              "flex w-full flex-col items-center rounded-lg border border-border py-6 text-center transition-all",
              selected
                ? "bg-card-foreground text-primary-foreground shadow-[0px_0px_0px_2px_var(--background),0px_0px_0px_4px_var(--primary)]"
                : "bg-card text-primary hover:bg-roan-50",
            )}
          >
            <span
              className={cn(
                "flex size-[90px] items-center justify-center rounded-full",
                selected
                  ? "bg-roan-50 text-primary"
                  : opt.icon === "danger"
                    ? "bg-accent text-primary"
                    : "bg-secondary text-primary",
              )}
            >
              <Icon className="size-[41px]" />
            </span>
            <span className="flex w-full flex-col gap-1.5 p-6">
              <span
                className={cn(
                  "text-[20px] font-semibold leading-none tracking-[-0.6px]",
                  selected ? "text-primary-foreground" : "text-primary",
                )}
              >
                {opt.title}
              </span>
              <span
                className={cn(
                  "text-sm leading-5",
                  selected
                    ? "text-primary-foreground/90"
                    : "text-secondary-foreground",
                )}
              >
                {opt.description}
              </span>
            </span>
          </button>
        );
      })}
    </div>
  );
}
