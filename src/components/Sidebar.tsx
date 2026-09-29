"use client";

import { useState } from "react";
import {
  Calculator, MessageSquare, FlaskConical, Plus, BarChart3,
  GraduationCap, Search, ClipboardCheck, FileCheck2, ChevronDown, Lock,
} from "lucide-react";
import { Curso, Sesion, CursoId, Evaluacion } from "@/lib/types";

const ICONOS = {
  calculator: Calculator,
  "message-square": MessageSquare,
  "flask-conical": FlaskConical,
};

const SESIONES_VISIBLES = 5;

interface SidebarProps {
  cursos: Curso[];
  sesiones: Sesion[];
  evaluaciones: Evaluacion[];
  cursoActivoId: CursoId;
  sesionActivaId: string;
  vista: "chat" | "dashboard" | "examen";
  evaluacionActivaId?: string;
  onSeleccionarSesion: (cursoId: CursoId, sesionId: string) => void;
  onNuevaSesion: (cursoId: CursoId) => void;
  onVerDashboard: () => void;
  onSeleccionarEvaluacion: (evaluacionId: string) => void;
}

export default function Sidebar({
  cursos,
  sesiones,
  evaluaciones,
  cursoActivoId,
  sesionActivaId,
  vista,
  evaluacionActivaId,
  onSeleccionarSesion,
  onNuevaSesion,
  onVerDashboard,
  onSeleccionarEvaluacion,
}: SidebarProps) {
  const [cursoExpandido, setCursoExpandido] = useState<CursoId>(cursoActivoId);
  const [busqueda, setBusqueda] = useState("");
  const [verTodasSesiones, setVerTodasSesiones] = useState(false);

  const evalInicial = evaluaciones.find((e) => e.tipo === "Eval Inicial");
  const cursosDesbloqueados = evalInicial?.estado === "completado";

  const cursosFiltrados = cursos.filter((c) =>
    c.nombre.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <aside
      className="w-64 shrink-0 h-screen flex flex-col border-r"
      style={{ background: "var(--surface-1)", borderColor: "var(--border)" }}
    >
      <div className="flex items-center gap-2 px-4 pt-4 pb-3">
        <div
          className="w-7 h-7 rounded-md flex items-center justify-center shrink-0"
          style={{ background: "var(--accent-yellow)" }}
        >
          <GraduationCap size={16} color="#201F1B" />
        </div>
        <div>
          <p className="text-sm font-medium leading-none" style={{ color: "var(--text-primary)" }}>
            EVA IA
          </p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
            Beca 18
          </p>
        </div>
      </div>

      {/* Buscador de cursos — siempre visible, imprescindible cuando un programa tenga muchos cursos */}
      <div className="px-3 pb-2">
        <div
          className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg"
          style={{ background: "var(--surface-2)", border: "0.5px solid var(--border)" }}
        >
          <Search size={13} style={{ color: "var(--text-muted)" }} />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar curso"
            className="bg-transparent text-xs flex-1 outline-none"
            style={{ color: "var(--text-primary)" }}
          />
        </div>
      </div>


      <nav className="flex-1 overflow-y-auto px-3 pb-3 flex flex-col gap-2">
        {!cursosDesbloqueados && (
          <button
            onClick={() => evalInicial && onSeleccionarEvaluacion(evalInicial.id)}
            className="text-left rounded-xl p-3 mb-1"
            style={{ background: "var(--accent-yellow-soft)", border: "0.5px solid var(--accent-yellow)" }}
          >
            <p className="text-xs font-medium mb-0.5" style={{ color: "var(--accent-yellow)" }}>
              Rinde tu evaluación inicial
            </p>
            <p className="text-xs" style={{ color: "var(--text-secondary)" }}>
              La necesitamos para saber tu nivel y armar tu ruta de estudio por curso.
            </p>
          </button>
        )}
        {cursosFiltrados.map((curso) => {
          const Icono = ICONOS[curso.icono];
          const expandido = cursoExpandido === curso.id;
          const pct = Math.round((curso.temasCompletados / curso.temasTotal) * 100);
          const sesionesCurso = sesiones.filter((s) => s.cursoId === curso.id);
          const sesionesAMostrar = verTodasSesiones && expandido
            ? sesionesCurso
            : sesionesCurso.slice(-SESIONES_VISIBLES);
          const hayOcultas = sesionesCurso.length > SESIONES_VISIBLES;

          return (
            <div
              key={curso.id}
              className="rounded-xl p-1.5"
              style={{ background: expandido ? "var(--surface-2)" : "transparent" }}
            >
              <button
                onClick={() => cursosDesbloqueados && setCursoExpandido(expandido ? ("" as CursoId) : curso.id)}
                disabled={!cursosDesbloqueados}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left hover:bg-white/5 transition disabled:hover:bg-transparent disabled:cursor-not-allowed"
              >
                <Icono size={16} className="shrink-0" style={{ color: cursosDesbloqueados ? curso.colorVar : "var(--text-muted)" }} />
                <span className="text-sm flex-1 truncate" style={{ color: cursosDesbloqueados ? "var(--text-primary)" : "var(--text-muted)" }}>
                  {curso.nombreCorto}
                </span>
                {cursosDesbloqueados ? (
                  <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{pct}%</span>
                ) : (
                  <Lock size={12} style={{ color: "var(--text-muted)" }} />
                )}
              </button>

              <div className="px-2">
                <div className="h-1.5 rounded-full overflow-hidden mb-1.5" style={{ background: "var(--border)" }}>
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: cursosDesbloqueados ? curso.colorVar : "var(--border-strong)" }} />
                </div>
              </div>

              {expandido && cursosDesbloqueados && (
                <div className="flex flex-col gap-1 px-1 pb-1 pt-1">
                  {hayOcultas && !verTodasSesiones && (
                    <button
                      onClick={() => setVerTodasSesiones(true)}
                      className="flex items-center gap-1 text-left text-xs px-2.5 py-1.5 rounded-lg"
                      style={{ color: "var(--text-muted)" }}
                    >
                      <ChevronDown size={12} />
                      Ver {sesionesCurso.length - SESIONES_VISIBLES} sesiones anteriores
                    </button>
                  )}
                  {sesionesAMostrar.map((sesion) => {
                    const activa = vista === "chat" && sesion.id === sesionActivaId;
                    return (
                      <button
                        key={sesion.id}
                        onClick={() => onSeleccionarSesion(curso.id, sesion.id)}
                        className="text-left text-xs px-2.5 py-2 rounded-lg truncate transition"
                        style={{
                          color: activa ? curso.colorVar : "var(--text-secondary)",
                          background: activa ? curso.colorSoftVar : "transparent",
                          borderLeft: activa ? "2px solid var(--accent-yellow)" : "2px solid transparent",
                        }}
                      >
                        Sesión {sesion.numero} · {sesion.temaNombre}
                      </button>
                    );
                  })}
                  <button
                    onClick={() => onNuevaSesion(curso.id)}
                    className="flex items-center gap-1.5 text-left text-xs px-2.5 py-2 rounded-lg mt-0.5 hover:bg-white/5 transition"
                    style={{ color: "var(--text-muted)" }}
                  >
                    <Plus size={12} />
                    Nueva sesión
                  </button>
                </div>
              )}
            </div>
          );
        })}
        {cursosFiltrados.length === 0 && (
          <p className="text-xs px-2 py-4 text-center" style={{ color: "var(--text-muted)" }}>
            Ningún curso coincide con &quot;{busqueda}&quot;
          </p>
        )}
      </nav>

      {/* Sección de evaluaciones: aparte de los cursos, porque no pertenecen a un solo tema */}
      <div className="px-3 pt-2 pb-2 border-t" style={{ borderColor: "var(--border)" }}>
        <p className="text-xs px-2 pb-1.5" style={{ color: "var(--text-muted)" }}>Evaluaciones</p>
        <div className="flex flex-col gap-1">
          {evaluaciones.map((ev) => {
            const Icono = ev.tipo === "Eval Inicial" ? ClipboardCheck : FileCheck2;
            const activa = vista === "examen" && evaluacionActivaId === ev.id;
            return (
              <button
                key={ev.id}
                onClick={() => onSeleccionarEvaluacion(ev.id)}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left transition"
                style={{
                  background: activa ? "var(--surface-2)" : "transparent",
                  borderLeft: activa ? "2px solid var(--accent-yellow)" : "2px solid transparent",
                }}
              >
                <Icono size={15} style={{ color: "var(--text-secondary)" }} />
                <span className="text-xs flex-1" style={{ color: "var(--text-primary)" }}>
                  {ev.tipo}
                </span>
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {ev.estado === "completado" ? `${ev.mejorPorcentaje}%` : "Pendiente"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="px-3 py-3 border-t" style={{ borderColor: "var(--border)" }}>
        <button
          onClick={onVerDashboard}
          className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm hover:bg-white/5 transition"
          style={{
            color: vista === "dashboard" ? "var(--text-primary)" : "var(--text-secondary)",
            background: vista === "dashboard" ? "var(--surface-2)" : "transparent",
          }}
        >
          <BarChart3 size={16} />
          Mi progreso
        </button>
      </div>
    </aside>
  );
}
