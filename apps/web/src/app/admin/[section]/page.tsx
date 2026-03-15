import { notFound } from "next/navigation";
import AdminShell, { type AdminSection } from "../../../components/admin/admin-shell";

const validSections = new Set([
  "dashboard",
  "cases",
  "communications",
  "users",
  "roles",
  "areas",
  "directories",
  "content",
  "analytics",
  "settings",
]);

export default async function AdminSectionPage({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;

  if (!validSections.has(section)) {
    notFound();
  }

  return <AdminShell section={section as AdminSection} />;
}
