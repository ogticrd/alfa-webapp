export default function Loading() {
  return (
    <div className="space-y-4" aria-busy="true" aria-label="Cargando">
      <div className="flex gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-8 w-28 animate-pulse rounded-full bg-neutral-soft"
          />
        ))}
      </div>
      <div className="overflow-hidden rounded-lg border border-border bg-surface shadow-[--shadow-card]">
        <div className="h-10 animate-pulse bg-app" />
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="h-12 animate-pulse border-b border-border bg-surface odd:bg-surface-zebra"
          />
        ))}
      </div>
    </div>
  );
}
