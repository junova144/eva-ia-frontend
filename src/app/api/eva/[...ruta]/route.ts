import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const BACKEND_URL = process.env.EVA_BACKEND_URL ?? "http://localhost:8080";

// Solo se reenvían las rutas que usa la interfaz.
const PERMITIDAS: [string, RegExp][] = [
  ["GET", /^alumnos\/me$/],
  ["POST", /^alumnos\/perfil$/],
  ["GET", /^cursos$/],
  ["GET", /^mensajes$/],
  ["POST", /^chat$/],
  ["POST", /^evaluaciones\/generar$/],
  ["POST", /^evaluaciones\/[0-9a-f-]{36}\/enviar$/],
];

async function reenviar(request: NextRequest, { params }: { params: Promise<{ ruta: string[] }> }) {
  const ruta = (await params).ruta.join("/");
  if (!PERMITIDAS.some(([metodo, patron]) => metodo === request.method && patron.test(ruta))) {
    return Response.json({ detail: "Ruta no encontrada" }, { status: 404 });
  }

  const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET });
  if (!token?.googleIdToken) {
    return Response.json({ detail: "Inicia sesión para continuar" }, { status: 401 });
  }

  try {
    const respuesta = await fetch(`${BACKEND_URL}/${ruta}${request.nextUrl.search}`, {
      method: request.method,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token.googleIdToken}`,
      },
      body: request.method === "POST" ? await request.text() : undefined,
      cache: "no-store",
    });
    return new Response(await respuesta.text(), {
      status: respuesta.status,
      headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
    });
  } catch {
    return Response.json({ detail: "No se pudo conectar con EVA. Intenta de nuevo." }, { status: 502 });
  }
}

export { reenviar as GET, reenviar as POST };
