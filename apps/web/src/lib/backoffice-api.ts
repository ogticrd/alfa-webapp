import { NextRequest, NextResponse } from "next/server";

const DEFAULT_API_BASE_URL =
  process.env.API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "http://localhost:3001";

const FORWARDED_HEADERS = [
  "content-type",
  "x-admin-actor-id",
  "accept",
  "content-disposition",
] as const;

export function getApiBaseUrl() {
  return DEFAULT_API_BASE_URL;
}

function buildHeaders(input?: HeadersInit, hasBody = false) {
  const headers = new Headers(input);

  if (hasBody && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  return headers;
}

export async function proxyApiRequest(
  path: string,
  init: RequestInit = {},
  request?: NextRequest | Request,
) {
  try {
    const hasBody =
      init.body !== undefined &&
      init.body !== null &&
      !["GET", "HEAD"].includes((init.method ?? request?.method ?? "GET").toUpperCase());
    const response = await fetch(new URL(path, getApiBaseUrl()), {
      ...init,
      cache: "no-store",
      headers: buildHeaders(init.headers, hasBody),
    });
    const body = await response.arrayBuffer();
    const headers = new Headers();

    for (const headerName of FORWARDED_HEADERS) {
      const value = response.headers.get(headerName);
      if (value) {
        headers.set(headerName, value);
      }
    }

    if (!headers.has("content-type")) {
      headers.set(
        "content-type",
        response.headers.get("content-type") || "application/json",
      );
    }

    return new NextResponse(body, {
      status: response.status,
      headers,
    });
  } catch {
    return NextResponse.json(
      {
        message:
          "No se pudo conectar con la API de ALFA. Verifica que apps/api este corriendo en el puerto configurado.",
      },
      { status: 502 },
    );
  }
}

export async function proxyBackofficeRequest(
  path: string,
  init: RequestInit = {},
  request?: NextRequest | Request,
) {
  return proxyApiRequest(path, init, request);
}

export function buildProxyPath(parts: string[], search = "") {
  const normalized = parts.filter(Boolean).join("/");
  return `/api/v1/${normalized}${search}`;
}
