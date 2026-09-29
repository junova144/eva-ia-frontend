"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";
import { Evaluacion, PreguntaExamen } from "@/lib/types";

interface ExamenViewProps {
  evaluacion: Evaluacion;
  preguntas: PreguntaExamen[];
  onSalir: () => void;
}

export default function ExamenView({ evaluacion, preguntas, onSalir }: ExamenViewProps) {
  const [indice, setIndice] = useState(0);
  const [respuestas, setRespuestas] = useState<Record<string, "A" | "B" | "C" | "D">>({});
  const [enviado, setEnviado] = useState(false);

  const pregunta = preguntas[indice];
  const total = preguntas.length;
  const progreso = Math.round(((indice + 1) / total) * 100);
  const letras: ("A" | "B" | "C" | "D")[] = ["A", "B", "C", "D"];

  if (enviado) {
    // Mock de calificación local — en producción esto lo hace el agente evaluador
    // comparando contra `Correcta` en Postgres y devolviendo el desglose real.
    const respondidas = Object.keys(respuestas).length;
    return (
      <div className="flex-1 h-full flex flex-col items-center justify-center px-6" style={{ background: "var(--surface-0)" }}>
        <div className="rounded-2xl p-8 max-w-sm w-full text-center" style={{ background: "var(--surface-1)", border: "0.5px solid var(--border)" }}>
          <p className="text-xs mb-2" style={{ color: "var(--text-secondary)" }}>{evaluacion.tipo}</p>
          <p className="text-3xl font-medium mb-1" style={{ color: "var(--accent-yellow)" }}>
            {respondidas} / {total}
          </p>
          <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>preguntas respondidas</p>
          <p className="text-xs mb-6" style={{ color: "var(--text-muted)" }}>
            El detalle por tema y la nota final los calcula el agente evaluador al llegar al backend.
          </p>
          <button
            onClick={onSalir}
            className="w-full rounded-xl py-2.5 text-sm"
            style={{ background: "var(--accent-yellow)", color: "#201F1B" }}
          >
            Volver
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full flex flex-col" style={{ background: "var(--surface-0)" }}>
      <header className="px-8 pt-8 pb-4 max-w-lg w-full mx-auto">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs" style={{ color: "var(--text-secondary)" }}>{evaluacion.tipo}</span>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>Pregunta {indice + 1} / {total}</span>
        </div>
        <div className="h-1 rounded-full overflow-hidden" style={{ background: "var(--border)" }}>
          <div className="h-full rounded-full" style={{ width: `${progreso}%`, background: "var(--accent-yellow)" }} />
        </div>
      </header>

      <div className="flex-1 flex flex-col max-w-lg w-full mx-auto px-8">
        <p className="text-base font-medium mb-4" style={{ color: "var(--text-primary)" }}>
          {pregunta.pregunta}
        </p>

        {pregunta.imagenUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pregunta.imagenUrl} alt="Figura de la pregunta" className="rounded-lg mb-4 max-w-full" />
        ) : (
          <div
            className="w-full h-24 rounded-lg flex items-center justify-center mb-4"
            style={{ background: "var(--surface-1)", border: "0.5px solid var(--border)" }}
          >
            <ImageOff size={20} style={{ color: "var(--text-muted)" }} />
          </div>
        )}

        <div className="flex flex-col gap-2">
          {letras.map((letra) => {
            const seleccionada = respuestas[pregunta.id] === letra;
            return (
              <button
                key={letra}
                onClick={() => setRespuestas((prev) => ({ ...prev, [pregunta.id]: letra }))}
                className="text-left rounded-xl px-4 py-3 text-sm transition"
                style={{
                  background: seleccionada ? "var(--accent-yellow-soft)" : "var(--surface-1)",
                  border: seleccionada ? "1.5px solid var(--accent-yellow)" : "0.5px solid var(--border)",
                  color: "var(--text-primary)",
                }}
              >
                <span className="font-medium mr-2">{letra}</span>
                {pregunta.alternativas[letra]}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between mt-6 mb-8">
          <button
            onClick={() => setIndice((i) => Math.max(0, i - 1))}
            disabled={indice === 0}
            className="text-sm px-4 py-2 rounded-lg disabled:opacity-40"
            style={{ color: "var(--text-secondary)", border: "0.5px solid var(--border)" }}
          >
            Anterior
          </button>
          {indice < total - 1 ? (
            <button
              onClick={() => setIndice((i) => Math.min(total - 1, i + 1))}
              className="text-sm px-4 py-2 rounded-lg"
              style={{ background: "var(--accent-yellow)", color: "#201F1B" }}
            >
              Siguiente
            </button>
          ) : (
            <button
              onClick={() => setEnviado(true)}
              className="text-sm px-4 py-2 rounded-lg"
              style={{ background: "var(--accent-yellow)", color: "#201F1B" }}
            >
              Enviar examen
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
