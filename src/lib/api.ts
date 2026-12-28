import type { DatosRegistro, Examen, Mensaje, Panel, Perfil, ResultadoExamen, SolicitudExamen, Alternativa } from "./types";

export class ErrorApi extends Error {
  constructor(public estado: number, mensaje: string) {
    super(mensaje);
  }
}

async function pedir<T>(ruta: string, cuerpo?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`/api/eva/${ruta}`, {
      method: cuerpo === undefined ? "GET" : "POST",
      headers: { "Content-Type": "application/json" },
      body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
    });
  } catch {
    throw new ErrorApi(0, "No hay conexión. Revisa tu internet e intenta de nuevo.");
  }
  const datos = await res.json().catch(() => null);
  if (!res.ok) {
    const detalle = typeof datos?.detail === "string" ? datos.detail : "Revisa los datos e intenta de nuevo.";
    throw new ErrorApi(res.status, detalle);
  }
  return datos as T;
}

export const api = {
  perfil: () => pedir<Perfil>("alumnos/me"),
  registrar: (datos: DatosRegistro) => pedir("alumnos/perfil", datos),
  panel: () => pedir<Panel>("cursos"),
  mensajes: (curso: string, idTema: string) =>
    pedir<{ mensajes: Mensaje[] }>(`mensajes?${new URLSearchParams({ curso, id_tema: idTema })}`),
  chat: (msg: string, curso: string, idTema: string) =>
    pedir<{ response: string }>("chat", { msg, curso, id_tema: idTema }),
  generarExamen: ({ tipo, curso, tema }: SolicitudExamen) =>
    pedir<Examen>("evaluaciones/generar", { tipo_examen: tipo, curso, id_tema: tema?.id_tema }),
  enviarExamen: (id: string, respuestas: Record<string, Alternativa>) =>
    pedir<ResultadoExamen>(`evaluaciones/${id}/enviar`, { respuestas }),
};

export const mensajeDeError = (e: unknown) =>
  e instanceof Error ? e.message : "Ocurrió un error. Intenta de nuevo.";
