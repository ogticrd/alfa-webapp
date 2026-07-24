import type { Metadata } from "next";
import { Wizard } from "./wizard";

export const metadata: Metadata = {
  title: "Reportar incidencia — ALFA",
};

export default function ReportarPage() {
  return <Wizard />;
}
