import { proxyBackofficeRequest } from "../../../../../../lib/backoffice-api";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.text();

  return proxyBackofficeRequest(`/api/v1/admin/reports/${id}/operational-state`, {
    method: "PATCH",
    body,
  });
}
