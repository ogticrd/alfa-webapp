import { NextRequest, NextResponse } from 'next/server';
import { API_BASE } from '@/lib/api';

// Proxy autenticado: el token vive en cookie httpOnly, nunca en el cliente.
async function forward(req: NextRequest, path: string[]) {
  const token = req.cookies.get('alfa_token')?.value;
  if (!token) {
    return NextResponse.json({ message: 'No autenticado' }, { status: 401 });
  }
  const url = new URL(`${API_BASE}/${path.join('/')}`);
  req.nextUrl.searchParams.forEach((v, k) => url.searchParams.set(k, v));

  const init: RequestInit = {
    method: req.method,
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  };
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    const contentType = req.headers.get('content-type') ?? '';
    if (contentType.startsWith('multipart/form-data')) {
      // Subidas de archivos: reenviar el cuerpo binario tal cual
      const body = await req.arrayBuffer();
      if (body.byteLength > 0) {
        init.body = body;
        (init.headers as Record<string, string>)['Content-Type'] = contentType;
      }
    } else {
      const body = await req.text();
      if (body) {
        init.body = body;
        (init.headers as Record<string, string>)['Content-Type'] =
          'application/json';
      }
    }
  }
  const res = await fetch(url, init);
  const contentType = res.headers.get('content-type') ?? '';

  // Streaming binario (evidencia)
  if (!contentType.includes('application/json')) {
    return new NextResponse(res.body, {
      status: res.status,
      headers: {
        'content-type': contentType,
        'content-disposition': res.headers.get('content-disposition') ?? '',
      },
    });
  }
  return NextResponse.json(await res.json(), { status: res.status });
}

type Ctx = { params: Promise<{ path: string[] }> };

export async function GET(req: NextRequest, ctx: Ctx) {
  return forward(req, (await ctx.params).path);
}
export async function POST(req: NextRequest, ctx: Ctx) {
  return forward(req, (await ctx.params).path);
}
export async function PATCH(req: NextRequest, ctx: Ctx) {
  return forward(req, (await ctx.params).path);
}
export async function DELETE(req: NextRequest, ctx: Ctx) {
  return forward(req, (await ctx.params).path);
}
