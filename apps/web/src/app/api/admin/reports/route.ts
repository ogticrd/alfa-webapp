import { NextRequest } from "next/server";
import { proxyBackofficeRequest } from "../../../../lib/backoffice-api";

export async function GET(request: NextRequest) {
  const search = request.nextUrl.searchParams.toString();
  const query = search ? `?${search}` : "";

  return proxyBackofficeRequest(`/api/v1/admin/reports${query}`);
}
