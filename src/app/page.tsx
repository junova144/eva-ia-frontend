"use client";

import { useSession, signIn, signOut } from "next-auth/react";
import { useState } from "react";
import { GraduationCap, LogOut } from "lucide-react";
import Sidebar from "@/components/Sidebar";
import ChatView from "@/components/ChatView";
import Dashboard from "@/components/Dashboard";
import ExamenView from "@/components/ExamenView";
import {
  cursosMock, sesionesMock, resumenProgramaMock, siguienteTemaMock,
  evaluacionesMock, preguntasExamenMock,
} from "@/lib/mockData";
import { CursoId, Mensaje, Sesion } from "@/lib/types";

export default function Page() {
  const { data: realSession } = useSession();

  // Modo de prueba local: pon NEXT_PUBLIC_SKIP_AUTH=true en .env.local
  // para ver la app sin configurar Google OAuth todavía.
  const skipAuth = process.env.NEXT_PUBLIC_SKIP_AUTH === "true";
  const session = skipAuth
    ? { user: { email: "alumno.prueba@eva-ia.pe" }, googleIdToken: undefined }
    : realSession;

  const [vista, setVista] = useState<"chat" | "dashboard" | "examen">("chat");
  const [evaluacionActivaId, setEvaluacionActivaId] = useState<string>("");
  const [cursoActivoId, setCursoActivoId] = useState<CursoId>("razonamiento-matematico");
  const [sesiones, setSesiones] = useState<Sesion[]>(sesionesMock);
  const [sesionActivaId, setSesionActivaId] = useState<string>("s-rm-3");
  const [mensajesPorSesion, setMensajesPorSesion] = useState<Record<string, Mensaje[]>>({});
  const [cargando, setCargando] = useState(false);

  if (!session) {
    return (
      <div className="h-screen flex flex-col items-center justify-center gap-6" style={{ background: "var(--surface-0)" }}>
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-yellow)" }}>
            <GraduationCap size={20} color="#201F1B" />
          </div>
          <span className="text-lg font-medium" style={{ color: "var(--text-primary)" }}>EVA IA</span>
        </div>
        <button
          onClick={() => signIn("google")}
          className="px-6 py-3 rounded-xl text-sm font-medium"
          style={{ background: "var(--text-primary)", color: "#fff" }}
        >
          Iniciar sesión con Google
        </button>
      </div>
    );
  }

  const cursoActivo = cursosMock.find((c) => c.id === cursoActivoId)!;
  const sesionActiva = sesiones.find((s) => s.id === sesionActivaId)!;
  const mensajes = mensajesPorSesion[sesionActivaId] ?? [];

  const seleccionarSesion = (cId: CursoId, sId: string) => {
    setCursoActivoId(cId);
    setSesionActivaId(sId);
    setVista("chat");
  };

  const nuevaSesion = (cId: CursoId) => {
    const numero = sesiones.filter((s) => s.cursoId === cId).length + 1;
    const nueva: Sesion = {
      id: `s-${cId}-${Date.now()}`,
      cursoId: cId,
      numero,
      claseNumero: numero,
      temaNombre: "Nuevo tema",
    };
    setSesiones((prev) => [...prev, nueva]);
    seleccionarSesion(cId, nueva.id);
  };

  const enviarMensaje = async (texto: string) => {
    const userMsg: Mensaje = { id: `u-${Date.now()}`, rol: "usuario", contenido: texto };
    setMensajesPorSesion((prev) => ({
      ...prev,
      [sesionActivaId]: [...(prev[sesionActivaId] ?? []), userMsg],
    }));
    setCargando(true);

    try {
      const idToken = session.googleIdToken;
      if (!idToken) {
        throw new Error("No hay token de sesión disponible");
      }
      const res = await fetch("/api/agent", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          msg: texto,
          curso: cursoActivo.nombre,
          id_tema: sesionActiva.id, // ajustar cuando el id_tema real de malla_curricular esté disponible en Sesion
        }),
      });
      const data = await res.json();
      const botMsg: Mensaje = {
        id: `b-${Date.now()}`,
        rol: "asistente",
        contenido: data.response ?? "No pude generar una respuesta, intenta de nuevo.",
      };
      setMensajesPorSesion((prev) => ({
        ...prev,
        [sesionActivaId]: [...(prev[sesionActivaId] ?? []), botMsg],
      }));
    } catch {
      const errMsg: Mensaje = {
        id: `e-${Date.now()}`,
        rol: "asistente",
        contenido: "Hubo un problema de conexión con el backend. Intenta de nuevo.",
      };
      setMensajesPorSesion((prev) => ({
        ...prev,
        [sesionActivaId]: [...(prev[sesionActivaId] ?? []), errMsg],
      }));
    } finally {
      setCargando(false);
    }
  };

  const seleccionarEvaluacion = (evaluacionId: string) => {
    setEvaluacionActivaId(evaluacionId);
    setVista("examen");
  };

  return (
    <div className="flex h-screen">
      <Sidebar
        cursos={cursosMock}
        sesiones={sesiones}
        evaluaciones={evaluacionesMock}
        cursoActivoId={cursoActivoId}
        sesionActivaId={sesionActivaId}
        vista={vista}
        evaluacionActivaId={evaluacionActivaId}
        onSeleccionarSesion={seleccionarSesion}
        onNuevaSesion={nuevaSesion}
        onVerDashboard={() => setVista("dashboard")}
        onSeleccionarEvaluacion={seleccionarEvaluacion}
      />

      <div className="flex-1 flex flex-col">
        <div
          className="flex items-center justify-end gap-3 px-6 py-2.5 border-b shrink-0"
          style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}
        >
          <span
            className="text-xs truncate max-w-[220px]"
            style={{ color: "var(--text-secondary)" }}
          >
            {session.user?.email}
          </span>
          <button
            onClick={() => signOut()}
            className="flex items-center gap-1 text-xs shrink-0"
            style={{ color: "var(--text-muted)" }}
          >
            <LogOut size={12} />
            Cerrar sesión
          </button>
        </div>

        <div className="flex-1 flex overflow-hidden">
          {vista === "chat" ? (
            <ChatView
              curso={cursoActivo}
              sesion={sesionActiva}
              mensajes={mensajes}
              cargando={cargando}
              onEnviar={enviarMensaje}
            />
          ) : vista === "examen" ? (
            <ExamenView
              evaluacion={evaluacionesMock.find((e) => e.id === evaluacionActivaId)!}
              preguntas={preguntasExamenMock}
              onSalir={() => setVista("dashboard")}
            />
          ) : (
            <Dashboard resumen={resumenProgramaMock} cursos={cursosMock} siguienteTema={siguienteTemaMock} />
          )}
        </div>
      </div>
    </div>
  );
}
