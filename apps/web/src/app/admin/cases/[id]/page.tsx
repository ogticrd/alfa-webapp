import AdminShell from "../../../../components/admin/admin-shell";

export default async function AdminCaseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <AdminShell caseId={id} section="cases" />;
}
