"use client";

import { useCallback, useEffect, useState } from "react";
import { signIn, signOut, useSession } from "next-auth/react";
import { GraduationCap, LogOut } from "lucide-react";
import ChatView from "@/components/ChatView";
import Dashboard from "@/components/Dashboard";
import ExamenView from "@/components/ExamenView";
import Registro from "@/components/Registro";
import Sidebar from "@/components/Sidebar";
import { api, ErrorApi, mensajeDeError } from "@/lib/api";
import type { Panel, Perfil, SolicitudExamen } from "@/lib/types";

type Vista =
  | { tipo: "panel" }
  | { tipo: "chat"; curso: string; idTema: string }
  | { tipo: "examen"; solicitud: SolicitudExamen; intento: number };

export default function Page() {
  const { status } = useSession();
  const [perfil, setPerfil] = useState<Perfil | null>(null);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [vista, setVista] = useState<Vista>({ tipo: "panel" });
  const [error, setError] = useState("");
  const [vencida, setVencida] = useState(false);

  const manejar = useCallback((e: unknown) => {
    if (e instanceof ErrorApi && e.estado === 401) setVencida(true);
    else setError(mensajeDeError(e));
  }, []);

  const cargar = useCallback(async () => {
    setError("");
    try {
      const p = await api.perfil();
      setPerfil(p);
      if (p.onboarding_completado) setPanel(await api.panel());
    } catch (e) { manejar(e); }
  }, [manejar]);

  const actualizarPanel = useCallback(() => { api.panel().then(setPanel).catch(manejar); }, [manejar]);

  useEffect(() => { if (status === "authenticated") void cargar(); }, [status, cargar]);

  if (status === "unauthenticated" || vencida) {
    return (
      <Portada>
        {vencida && <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Tu sesión terminó. Vuelve a entrar para continuar.</p>}
        <Boton onClick={() => signIn("google")}>Iniciar sesión con Google</Boton>
      </Portada>
    );
  }
  if (perfil && !perfil.onboarding_completado) return <Registro nombre={perfil.nombre} onListo={cargar} />;
  if (!perfil || !panel) {
    return (
      <Portada>
        {error ? (
          <>
            <p role="alert" className="text-sm" style={{ color: "var(--error)" }}>{error}</p>
            <Boton onClick={cargar}>Reintentar</Boton>
          </>
        ) : <p className="text-sm" style={{ color: "var(--text-secondary)" }}>Cargando…</p>}
      </Portada>
    );
  }

  const curso = vista.tipo === "chat" ? panel.cursos.find((c) => c.nombre === vista.curso) : undefined;
  const tema = vista.tipo === "chat" ? curso?.temas.find((t) => t.id_tema === vista.idTema) : undefined;
  const rendir = (solicitud: SolicitudExamen) => setVista({ tipo: "examen", solicitud, intento: Date.now() });

  return (
    <div className="flex h-screen">
      <Sidebar panel={panel} vista={vista.tipo} temaActivo={tema?.id_tema}
        examenActivo={vista.tipo === "examen" ? vista.solicitud.tipo : undefined}
        onAbrirTema={(c, t) => setVista({ tipo: "chat", curso: c.nombre, idTema: t.id_tema })}
        onRendir={(tipo) => rendir({ tipo })} onVerPanel={() => { setVista({ tipo: "panel" }); actualizarPanel(); }} />

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex items-center justify-end gap-3 px-6 py-2.5 border-b shrink-0" style={{ borderColor: "var(--border)", background: "var(--surface-1)" }}>
          {error && <p role="alert" className="text-xs mr-auto" style={{ color: "var(--error)" }}>{error}</p>}
          <span className="text-xs truncate max-w-[220px]" style={{ color: "var(--text-secondary)" }}>{perfil.email}</span>
          <button onClick={() => signOut()} className="flex items-center gap-1 text-xs" style={{ color: "var(--text-secondary)" }}>
            <LogOut size={12} /> Cerrar sesión
          </button>
        </div>
        <div className="flex-1 flex overflow-hidden">
          {vista.tipo === "examen" ? (
            <ExamenView key={vista.intento} alumno={perfil.email} onSesionVencida={() => setVencida(true)}
              solicitud={vista.solicitud} onTerminado={actualizarPanel}
              onSalir={() => setVista({ tipo: "panel" })} />
          ) : curso && tema ? (
            <ChatView key={tema.id_tema} curso={curso} tema={tema} onSesionVencida={() => setVencida(true)}
              onRendir={() => rendir({ tipo: "evaluacion_tema", curso: curso.nombre, tema })} />
          ) : (
            <Dashboard panel={panel} onAbrirTema={(c, t) => setVista({ tipo: "chat", curso: c.nombre, idTema: t.id_tema })} />
          )}
        </div>
      </div>
    </div>
  );
}

function Portada({ children }: { children: React.ReactNode }) {
  return (
    <main className="h-screen flex flex-col items-center justify-center gap-6 px-6 text-center" style={{ background: "var(--surface-0)" }}>
      <div className="flex items-center gap-2">
        <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: "var(--accent-yellow)" }}>
          <GraduationCap size={20} color="#201F1B" />
        </div>
        <span className="text-lg font-medium">EVA IA</span>
      </div>
      {children}
    </main>
  );
}

function Boton({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button onClick={onClick} className="px-6 py-3 rounded-xl text-sm font-medium" style={{ background: "var(--accent-yellow)", color: "#201F1B" }}>{children}</button>
  );
}
