"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import { ChevronRight, ArrowUp } from "lucide-react";
import { Curso, Sesion, Mensaje } from "@/lib/types";

interface ChatViewProps {
  curso: Curso;
  sesion: Sesion;
  mensajes: Mensaje[];
  cargando: boolean;
  onEnviar: (texto: string) => void;
}

export default function ChatView({ curso, sesion, mensajes, cargando, onEnviar }: ChatViewProps) {
  const [texto, setTexto] = useState("");
  const finRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    finRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [mensajes, cargando]);

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    if (!texto.trim() || cargando) return;
    onEnviar(texto);
    setTexto("");
  };

  return (
    <div className="flex-1 h-full flex flex-col" style={{ background: "var(--surface-1)" }}>
      <header
        className="flex items-center gap-2 px-6 py-4 border-b shrink-0"
        style={{ borderColor: "var(--border)" }}
      >
        <span
          className="text-xs px-2.5 py-1 rounded-full"
          style={{ background: curso.colorSoftVar, color: curso.colorVar }}
        >
          {curso.nombreCorto}
        </span>
        <ChevronRight size={14} style={{ color: "var(--text-muted)" }} />
        <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
          Sesión {sesion.numero} · Clase {sesion.claseNumero}: {sesion.temaNombre}
        </span>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4">
        {mensajes.length === 0 && (
          <div className="m-auto text-center max-w-sm">
            <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
              Empieza la conversación sobre <strong>{sesion.temaNombre}</strong>. EVA arma la teoría,
              ejemplos y ejercicios a partir de la malla de {curso.nombre}.
            </p>
          </div>
        )}

        {mensajes.map((m) => (
          <div
            key={m.id}
            className="max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
            style={
              m.rol === "usuario"
                ? { alignSelf: "flex-end", background: curso.colorVar, color: "#fff" }
                : {
                    alignSelf: "flex-start",
                    background: "var(--surface-2)",
                    border: "0.5px solid var(--border)",
                    color: "var(--text-primary)",
                  }
            }
          >
            <div className="prose-eva">
              <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                {m.contenido}
              </ReactMarkdown>
            </div>
            {m.imagenUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={m.imagenUrl}
                alt="Figura del ejercicio"
                className="mt-2 rounded-lg border max-w-full"
                style={{ borderColor: "var(--border)" }}
              />
            )}
          </div>
        ))}

        {cargando && (
          <div
            className="max-w-[75%] rounded-2xl px-4 py-3 text-sm"
            style={{ alignSelf: "flex-start", background: "var(--surface-2)", color: "var(--text-muted)" }}
          >
            EVA está pensando…
          </div>
        )}
        <div ref={finRef} />
      </div>

      <form
        onSubmit={enviar}
        className="flex items-center gap-2 px-6 py-4 border-t shrink-0"
        style={{ borderColor: "var(--border)" }}
      >
        <input
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={`Pregunta algo sobre ${sesion.temaNombre.toLowerCase()}`}
          disabled={cargando}
          className="flex-1 rounded-xl px-4 py-2.5 text-sm outline-none"
          style={{
            background: "var(--surface-2)",
            border: "0.5px solid var(--border)",
            color: "var(--text-primary)",
          }}
        />
        <button
          type="submit"
          disabled={cargando}
          aria-label="Enviar"
          className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-50"
          style={{ background: "var(--accent-yellow)" }}
        >
          <ArrowUp size={16} color="#201F1B" />
        </button>
      </form>
    </div>
  );
}
