"use client";

import { useState } from "react";
import { BarChart3, Check, ChevronDown, ClipboardCheck, FileCheck2, GraduationCap, Lock, Play, Search } from "lucide-react";
import { avance, estiloCurso } from "@/lib/cursos";
import type { Curso, Panel, Tema } from "@/lib/types";

const TEMAS_VISIBLES = 5;

interface Props {
  panel: Panel;
  temaActivo?: string;
  vista: "panel" | "chat" | "examen";
  examenActivo?: string;
  onAbrirTema: (curso: Curso, tema: Tema) => void;
  onRendir: (tipo: "eval_inicial" | "simulacro") => void;
  onVerPanel: () => void;
}

// Muestra una ventana de temas alrededor del que toca estudiar.
function ventana(curso: Curso, activo?: string) {
  const foco = curso.temas.findIndex((t) => t.id_tema === activo);
  const base = foco >= 0 ? foco : Math.max(0, curso.temas.findIndex((t) => t.id_tema === curso.siguiente_tema));
  const inicio = Math.max(0, Math.min(base - 2, curso.temas.length - TEMAS_VISIBLES));
  return curso.temas.slice(inicio, inicio + TEMAS_VISIBLES);
}

export default function Sidebar({ panel, temaActivo, vista, examenActivo, onAbrirTema, onRendir, onVerPanel }: Props) {
  const [abierto, setAbierto] = useState<string | null>(panel.cursos[0]?.nombre ?? null);
  const [completa, setCompleta] = useState<string | null>(null);
  const [busqueda, setBusqueda] = useState("");
  const libre = panel.desbloqueados;
  const cursos = panel.cursos.filter((c) => c.nombre.toLowerCase().includes(busqueda.trim().toLowerCase()));

  return (
    <aside className="w-72 shrink-0 h-screen flex flex-col border-r" style={{ background: "var(--surface-1)", borderColor: "var(--border)" }}>
      <div className="flex items-center gap-2 px-4 pt-4 pb-3">
        <div className="w-7 h-7 rounded-md flex items-center justify-center" style={{ background: "var(--accent-yellow)" }}>
          <GraduationCap size={16} color="#201F1B" />
        </div>
        <div>
          <p className="text-sm font-medium leading-none">EVA IA</p>
          <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>{panel.programa}</p>
        </div>
      </div>

      <div className="mx-3 mb-2 flex items-center gap-2 px-2.5 py-1.5 rounded-lg" style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
        <Search size={13} style={{ color: "var(--text-muted)" }} />
        <input value={busqueda} onChange={(e) => setBusqueda(e.target.value)} placeholder="Buscar curso" aria-label="Buscar curso"
          className="bg-transparent text-xs flex-1 min-w-0" />
      </div>

      <nav aria-label="Cursos" className="flex-1 overflow-y-auto px-3 pb-3 flex flex-col gap-2">
        {!libre && (
          <button onClick={() => onRendir("eval_inicial")} className="text-left rounded-xl p-3"
            style={{ background: "var(--accent-yellow-soft)", border: "1px solid var(--accent-yellow)" }}>
            <span className="block text-xs font-medium mb-0.5" style={{ color: "var(--accent-yellow)" }}>Rinde tu evaluación inicial</span>
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>Abre los cursos y define tu ruta de estudio.</span>
          </button>
        )}

        {cursos.map((curso) => {
          const { icono: Icono, corto, color, suave } = estiloCurso(curso.nombre);
          const { pct } = avance(curso);
          const expandido = libre && abierto === curso.nombre;
          const todos = completa === curso.nombre;
          return (
            <div key={curso.nombre} className="rounded-xl p-1.5" style={{ background: expandido ? "var(--surface-2)" : "transparent" }}>
              <button onClick={() => setAbierto(expandido ? null : curso.nombre)} disabled={!libre} aria-expanded={expandido}
                className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left disabled:cursor-not-allowed">
                <Icono size={16} className="shrink-0" style={{ color: libre ? color : "var(--text-muted)" }} />
                <span className="text-sm flex-1 truncate" style={{ color: libre ? "var(--text-primary)" : "var(--text-muted)" }}>{corto}</span>
                {libre ? <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{pct}%</span> : <Lock size={12} aria-label="Bloqueado" style={{ color: "var(--text-muted)" }} />}
              </button>
              <div className="mx-2 h-1.5 rounded-full overflow-hidden mb-1.5" style={{ background: "var(--border)" }}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
              </div>

              {expandido && (
                <div className="flex flex-col gap-1 p-1">
                  {(todos ? curso.temas : ventana(curso, temaActivo)).map((tema) => {
                    const activo = vista === "chat" && tema.id_tema === temaActivo;
                    const hecho = tema.estado === "completado" || tema.estado === "dominado";
                    return (
                      <button key={tema.id_tema} onClick={() => onAbrirTema(curso, tema)} title={tema.tema} aria-current={activo || undefined}
                        className="flex items-center gap-2 text-left text-xs px-2.5 py-2 rounded-lg"
                        style={{ color: activo ? color : "var(--text-secondary)", background: activo ? suave : "transparent" }}>
                        <span className="w-3 shrink-0">
                          {hecho ? <Check size={12} aria-label={tema.estado === "dominado" ? "Dominado" : "Completado"} style={{ color: "var(--curso-cta)" }} />
                            : tema.id_tema === curso.siguiente_tema && <Play size={11} aria-label="Siguiente recomendado" style={{ color: "var(--accent-yellow)" }} />}
                        </span>
                        <span className="truncate">{tema.tema}</span>
                      </button>
                    );
                  })}
                  {curso.temas.length > TEMAS_VISIBLES && (
                    <button onClick={() => setCompleta(todos ? null : curso.nombre)} className="flex items-center gap-1.5 text-xs px-2.5 py-1.5" style={{ color: "var(--text-secondary)" }}>
                      <ChevronDown size={12} style={{ transform: todos ? "rotate(180deg)" : undefined }} />
                      {todos ? "Ver menos" : `Ver los ${curso.temas.length} temas`}
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
        {cursos.length === 0 && <p className="text-xs px-2 py-4 text-center" style={{ color: "var(--text-secondary)" }}>Ningún curso coincide con &quot;{busqueda}&quot;</p>}
      </nav>

      <div className="px-3 py-2 border-t flex flex-col gap-1" style={{ borderColor: "var(--border)" }}>
        <p className="text-xs px-2 pb-1" style={{ color: "var(--text-secondary)" }}>Evaluaciones</p>
        {([["eval_inicial", "Evaluación inicial", ClipboardCheck], ["simulacro", "Simulacro", FileCheck2]] as const).map(([tipo, titulo, Icono]) => {
          const resumen = panel.evaluaciones[tipo];
          const cerrada = tipo === "eval_inicial" && !!resumen; // el diagnóstico se rinde una vez
          return (
            <button key={tipo} onClick={() => onRendir(tipo)} disabled={cerrada}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-left disabled:cursor-default"
              style={{ background: vista === "examen" && examenActivo === tipo ? "var(--surface-2)" : "transparent" }}>
              <Icono size={15} style={{ color: "var(--text-secondary)" }} />
              <span className="text-xs flex-1">{titulo}</span>
              <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{resumen ? `${resumen.mejor_porcentaje}%` : "Pendiente"}</span>
            </button>
          );
        })}
      </div>

      <div className="p-3 border-t" style={{ borderColor: "var(--border)" }}>
        <button onClick={onVerPanel} className="w-full flex items-center gap-2 px-2 py-2 rounded-lg text-sm"
          style={{ background: vista === "panel" ? "var(--surface-2)" : "transparent" }}>
          <BarChart3 size={16} /> Mi progreso
        </button>
      </div>
    </aside>
  );
}
