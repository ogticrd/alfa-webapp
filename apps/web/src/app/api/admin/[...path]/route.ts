import { NextRequest } from "next/server";
import { buildProxyPath, proxyApiRequest } from "../../../../lib/backoffice-api";

type RouteContext = {
  params: Promise<{
    path: string[];
  }>;
};

async function forward(request: NextRequest, context: RouteContext) {
  const { path } = await context.params;
  const search = request.nextUrl.search || "";
  const method = request.method.toUpperCase();
  const body =
    method === "GET" || method === "HEAD" ? undefined : await request.text();

  return proxyApiRequest(
    buildProxyPath(["admin", ...path], search),
    {
      method,
      body,
      headers: {
        "content-type": request.headers.get("content-type") || "application/json",
        "x-admin-actor-id": request.headers.get("x-admin-actor-id") || "",
      },
    },
    request,
  );
}

export function GET(request: NextRequest, context: RouteContext) {
  return forward(request, context);
}

export function POST(request: NextRequest, context: RouteContext) {
  return forward(request, context);
}

export function PATCH(request: NextRequest, context: RouteContext) {
  return forward(request, context);
}

export function PUT(request: NextRequest, context: RouteContext) {
  return forward(request, context);
}
