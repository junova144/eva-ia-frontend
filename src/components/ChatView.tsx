"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { ArrowUp, ChevronRight, ClipboardCheck } from "lucide-react";
import Markdown from "./Markdown";
import { api, ErrorApi, mensajeDeError } from "@/lib/api";
import { estiloCurso } from "@/lib/cursos";
import type { Curso, Mensaje, Tema } from "@/lib/types";

interface Props {
  curso: Curso;
  tema: Tema;
  onRendir: () => void;
  onSesionVencida: () => void;
}

// Se monta con key={id_tema}: cada tema tiene su propio historial y nunca se mezclan.
export default function ChatView({ curso, tema, onRendir, onSesionVencida }: Props) {
  const [mensajes, setMensajes] = useState<Mensaje[]>([]);
  const [cargandoHistorial, setCargandoHistorial] = useState(true);
  const [pensando, setPensando] = useState(false);
  const [error, setError] = useState("");
  const [texto, setTexto] = useState("");
  const fin = useRef<HTMLDivElement>(null);
  const { corto, color, suave } = estiloCurso(curso.nombre);

  useEffect(() => {
    let vigente = true;
    api.mensajes(curso.nombre, tema.id_tema)
      .then((r) => vigente && setMensajes(r.mensajes))
      .catch((e) => vigente && setError(mensajeDeError(e)))
      .finally(() => vigente && setCargandoHistorial(false));
    return () => { vigente = false; };
  }, [curso.nombre, tema.id_tema]);

  useEffect(() => { fin.current?.scrollIntoView({ behavior: "smooth" }); }, [mensajes, pensando]);

  const ocupado = pensando || cargandoHistorial;

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    const msg = texto.trim();
    if (!msg || ocupado) return;
    const propio: Mensaje = { id: `u-${Date.now()}`, rol: "usuario", contenido: msg };
    setMensajes((m) => [...m, propio]);
    setTexto("");
    setError("");
    setPensando(true);
    try {
      const { response } = await api.chat(msg, curso.nombre, tema.id_tema);
      setMensajes((m) => [...m, { id: `b-${Date.now()}`, rol: "asistente", contenido: response }]);
    } catch (err) {
      if (err instanceof ErrorApi && err.estado === 401) return onSesionVencida();
      setMensajes((m) => m.filter((x) => x.id !== propio.id));
      setTexto(msg); // no se pierde lo que escribió
      setError(mensajeDeError(err));
    } finally {
      setPensando(false);
    }
  };

  return (
    <main className="flex-1 min-w-0 h-full flex flex-col" style={{ background: "var(--surface-1)" }}>
      <header className="flex items-center gap-2 px-6 py-3 border-b shrink-0" style={{ borderColor: "var(--border)" }}>
        <span className="text-xs px-2.5 py-1 rounded-full shrink-0" style={{ background: suave, color }}>{corto}</span>
        <ChevronRight size={14} className="shrink-0" style={{ color: "var(--text-muted)" }} />
        <h1 className="text-xs truncate flex-1" style={{ color: "var(--text-secondary)" }}>{tema.tema}</h1>
        <button onClick={onRendir} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg shrink-0"
          style={{ border: "1px solid var(--accent-yellow)", color: "var(--accent-yellow)" }}>
          <ClipboardCheck size={14} /> Rendir mini evaluación
        </button>
      </header>

      <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-4" aria-live="polite">
        {mensajes.length === 0 && !pensando && (
          <p className="m-auto text-center max-w-sm text-sm" style={{ color: "var(--text-secondary)" }}>
            {cargandoHistorial ? "Cargando la conversación…" : <>Pregunta lo que quieras sobre <strong>{tema.tema}</strong>. EVA responde con el contenido de {curso.nombre}.</>}
          </p>
        )}
        {mensajes.map((m) => (
          <div key={m.id} className="max-w-[75%] rounded-2xl px-4 py-3 text-sm leading-relaxed"
            style={m.rol === "usuario"
              ? { alignSelf: "flex-end", background: color, color: "#16141F" }
              : { alignSelf: "flex-start", background: "var(--surface-2)", border: "1px solid var(--border)" }}>
            <Markdown>{m.contenido}</Markdown>
          </div>
        ))}
        {pensando && (
          <p className="self-start rounded-2xl px-4 py-3 text-sm" style={{ background: "var(--surface-2)", color: "var(--text-secondary)" }}>EVA está pensando…</p>
        )}
        <div ref={fin} />
      </div>

      {error && <p role="alert" className="px-6 pb-2 text-sm" style={{ color: "var(--error)" }}>{error}</p>}
      <form onSubmit={enviar} className="flex items-center gap-2 px-6 py-4 border-t shrink-0" style={{ borderColor: "var(--border)" }}>
        <input value={texto} onChange={(e) => setTexto(e.target.value)} disabled={ocupado} maxLength={4000}
          aria-label="Tu pregunta" placeholder={`Pregunta sobre ${tema.tema.replace(/^Clase \d+: /, "")}`}
          className="flex-1 rounded-xl px-4 py-2.5 text-sm"
          style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-primary)" }} />
        <button type="submit" disabled={ocupado} aria-label="Enviar"
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 disabled:opacity-50" style={{ background: "var(--accent-yellow)" }}>
          <ArrowUp size={16} color="#201F1B" />
        </button>
      </form>
    </main>
  );
}
