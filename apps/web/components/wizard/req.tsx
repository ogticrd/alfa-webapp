// Marcador visual de campo obligatorio del wizard
export function Req() {
  return (
    <span
      className="text-destructive"
      aria-label="obligatorio"
      title="Campo obligatorio"
    >
      {" "}
      *
    </span>
  );
}
