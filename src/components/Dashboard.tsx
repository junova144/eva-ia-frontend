"use client";

import { Calculator, MessageSquare, FlaskConical, GraduationCap } from "lucide-react";
import { Curso, ResumenPrograma } from "@/lib/types";

const ICONOS = { calculator: Calculator, "message-square": MessageSquare, "flask-conical": FlaskConical };

interface DashboardProps {
  resumen: ResumenPrograma;
  cursos: Curso[];
  siguienteTema: Record<string, string>;
}

export default function Dashboard({ resumen, cursos, siguienteTema }: DashboardProps) {
  return (
    <div className="flex-1 h-full overflow-y-auto px-8 py-8" style={{ background: "var(--surface-1)" }}>
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <GraduationCap size={20} style={{ color: "var(--accent-yellow)" }} />
          <h1 className="text-base font-medium" style={{ color: "var(--text-primary)" }}>
            {resumen.programa}
          </h1>
        </div>
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Última evaluación: {resumen.ultimaEvaluacion}
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <MetricCard label="Cursos activos" valor={String(resumen.cursosActivos)} />
        <MetricCard
          label="Temas completados"
          valor={`${resumen.temasCompletados}`}
          sufijo={` / ${resumen.temasTotal}`}
        />
        <MetricCard label="Nivel eval. inicial" valor={resumen.nivelEvalInicial} />
      </div>

      <div className="flex flex-col gap-3">
        {cursos.map((curso) => {
          const Icono = ICONOS[curso.icono];
          const pct = Math.round((curso.temasCompletados / curso.temasTotal) * 100);
          return (
            <div
              key={curso.id}
              className="rounded-xl px-5 py-4"
              style={{ background: "var(--surface-2)", border: "0.5px solid var(--border)" }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Icono size={17} style={{ color: curso.colorVar }} />
                  <span className="text-sm font-medium" style={{ color: "var(--text-primary)" }}>
                    {curso.nombre}
                  </span>
                </div>
                <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
                  {curso.temasCompletados} / {curso.temasTotal} temas
                </span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden mb-2" style={{ background: "var(--border)" }}>
                <div
                  className="h-full rounded-full"
                  style={{ width: `${pct}%`, background: curso.colorVar }}
                />
              </div>
              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                {curso.temasCompletados === 0
                  ? "Sin empezar"
                  : `Siguiente: ${siguienteTema[curso.id] ?? "—"}`}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function MetricCard({ label, valor, sufijo }: { label: string; valor: string; sufijo?: string }) {
  return (
    <div className="rounded-lg px-4 py-3" style={{ background: "var(--surface-2)" }}>
      <p className="text-xs mb-1" style={{ color: "var(--text-secondary)" }}>
        {label}
      </p>
      <p className="text-2xl font-medium" style={{ color: "var(--text-primary)" }}>
        {valor}
        {sufijo && (
          <span className="text-sm" style={{ color: "var(--text-muted)" }}>
            {sufijo}
          </span>
        )}
      </p>
    </div>
  );
}
