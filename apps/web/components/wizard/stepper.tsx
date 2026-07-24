import { IconCheck } from "@/components/site/icons";
import { cn } from "@/lib/utils";

const STEPS = ["Tipo", "Detalles", "Ubicación", "Contacto", "Resumen"];

export function Stepper({ current }: { current: number }) {
  return (
    <div className="flex w-full items-center gap-2 overflow-x-auto py-2">
      {STEPS.map((label, i) => {
        const n = i + 1;
        const state =
          n < current ? "done" : n === current ? "active" : "pending";
        return (
          <div key={label} className="flex items-center gap-2">
            {i > 0 && (
              <div
                className={cn(
                  "h-px w-8 shrink-0 sm:w-14 md:w-20",
                  n <= current ? "bg-success" : "bg-border",
                )}
              />
            )}
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full text-base font-medium",
                  state === "done" && "bg-success text-white",
                  state === "active" && "bg-primary text-primary-foreground",
                  state === "pending" &&
                    "border border-border bg-white text-muted-foreground",
                )}
              >
                {state === "done" ? <IconCheck className="size-4" /> : n}
              </span>
              <span
                className={cn(
                  "whitespace-nowrap text-base font-medium",
                  state === "done" && "text-success",
                  state === "active" && "text-primary",
                  state === "pending" && "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
