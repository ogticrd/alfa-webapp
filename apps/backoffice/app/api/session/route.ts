import { NextRequest, NextResponse } from 'next/server';
import { API_BASE } from '@/lib/api';

export async function POST(req: NextRequest) {
  const body = await req.json();
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    cache: 'no-store',
  });
  if (!res.ok) {
    return NextResponse.json(
      { message: 'Credenciales inválidas' },
      { status: 401 },
    );
  }
  const data = await res.json();
  const response = NextResponse.json({ admin: data.admin });
  response.cookies.set('alfa_token', data.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: 60 * 60 * 12,
    path: '/',
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set('alfa_token', '', { maxAge: 0, path: '/' });
  return response;
}
