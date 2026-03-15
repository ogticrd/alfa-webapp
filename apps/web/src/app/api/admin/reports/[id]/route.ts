import { proxyBackofficeRequest } from "../../../../../lib/backoffice-api";

export async function GET(
  _: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  return proxyBackofficeRequest(`/api/v1/admin/reports/${id}`);
}
