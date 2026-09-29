// src/app/api/agent/route.ts
import type { NextRequest } from 'next/server';

const BACKEND_URL = process.env.EVA_BACKEND_URL ?? 'http://localhost:8080';

// El backend ahora exige POST + Authorization: Bearer <google_id_token>.
// Este proxy solo reenvía; la verificación real ocurre en el backend.
export async function POST(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader) {
    return Response.json({ response: 'No autenticado.' }, { status: 401 });
  }

  const body = await request.json();

  try {
    const apiRes = await fetch(`${BACKEND_URL}/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
      },
      body: JSON.stringify(body), // { msg, curso, id_tema }
    });
    const data = await apiRes.json();
    return Response.json(data, { status: apiRes.status });
  } catch {
    return Response.json(
      { response: 'No se pudo conectar con el backend de EVA. Intenta de nuevo en unos segundos.' },
      { status: 502 }
    );
  }
}
