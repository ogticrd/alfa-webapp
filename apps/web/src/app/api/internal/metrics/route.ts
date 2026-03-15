import { proxyBackofficeRequest } from "../../../../lib/backoffice-api";

export async function GET() {
  return proxyBackofficeRequest("/api/v1/internal/metrics");
}
