"use client";

import { GraduationCap } from "lucide-react";
import { avance, estiloCurso } from "@/lib/cursos";
import type { Curso, Panel, Tema } from "@/lib/types";

interface Props {
  panel: Panel;
  onAbrirTema: (curso: Curso, tema: Tema) => void;
}

export default function Dashboard({ panel, onAbrirTema }: Props) {
  const totales = panel.cursos.map(avance);
  const suma = (k: "hechos" | "total") => totales.reduce((s, a) => s + a[k], 0);
  const { eval_inicial: inicial, simulacro } = panel.evaluaciones;

  return (
    <main className="flex-1 h-full overflow-y-auto px-8 py-8" style={{ background: "var(--surface-1)" }}>
      <div className="flex items-center gap-2 mb-6">
        <GraduationCap size={20} style={{ color: "var(--accent-yellow)" }} />
        <h1 className="text-base font-medium">Mi progreso en {panel.programa}</h1>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <Metrica label="Temas completados" valor={`${suma("hechos")} / ${suma("total")}`} />
        <Metrica label="Evaluación inicial" valor={inicial ? `${inicial.mejor_porcentaje}%` : "Pendiente"} />
        <Metrica label="Mejor simulacro" valor={simulacro ? `${simulacro.mejor_porcentaje}%` : "Sin intentos"} />
      </div>

      <div className="flex flex-col gap-3">
        {panel.cursos.map((curso, i) => {
          const { icono: Icono, color } = estiloCurso(curso.nombre);
          const { hechos, total, pct } = totales[i];
          const siguiente = curso.temas.find((t) => t.id_tema === curso.siguiente_tema);
          return (
            <section key={curso.nombre} className="rounded-xl px-5 py-4"
              style={{ background: "var(--surface-2)", border: "1px solid var(--border)" }}>
              <div className="flex items-center justify-between mb-2">
                <h2 className="flex items-center gap-2 text-sm font-medium"><Icono size={17} style={{ color }} />{curso.nombre}</h2>
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{hechos} / {total} temas</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden mb-2" style={{ background: "var(--border)" }}>
                <div className="h-full rounded-full" style={{ width: `${pct}%`, background: color }} />
              </div>
              {!panel.desbloqueados ? (
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>Se abre al rendir la evaluación inicial</span>
              ) : siguiente ? (
                <button onClick={() => onAbrirTema(curso, siguiente)} className="text-xs text-left underline underline-offset-2" style={{ color }}>
                  Continuar con {siguiente.tema}
                </button>
              ) : (
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>Curso completado</span>
              )}
            </section>
          );
        })}
      </div>
    </main>
  );
}

function Metrica({ label, valor }: { label: string; valor: string }) {
  return (
    <div className="rounded-lg px-4 py-3" style={{ background: "var(--surface-2)" }}>
      <p className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>{label}</p>
      <p className="text-2xl font-medium">{valor}</p>
    </div>
  );
}
