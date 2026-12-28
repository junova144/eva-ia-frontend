"use client";

import { useEffect, useRef, useState } from "react";
import { ImageOff } from "lucide-react";
import Markdown from "./Markdown";
import { api, ErrorApi, mensajeDeError } from "@/lib/api";
import type { Alternativa, Examen, ResultadoExamen, SolicitudExamen } from "@/lib/types";

const LETRAS: Alternativa[] = ["A", "B", "C", "D"];
const TITULOS = { eval_inicial: "Evaluación inicial", simulacro: "Simulacro", evaluacion_tema: "Mini evaluación" };
const amarillo = { background: "var(--accent-yellow)", color: "#201F1B" };

// El avance se guarda en la pestaña: sobrevive a una recarga o a una sesión vencida.
interface Borrador { examen: Examen; respuestas: Record<string, Alternativa>; indice: number }

function leerBorrador(clave: string): Borrador | null {
  try { return JSON.parse(sessionStorage.getItem(clave) ?? "null"); } catch { return null; }
}

interface Props {
  alumno: string;
  solicitud: SolicitudExamen;
  onTerminado: () => void; // recarga el progreso
  onSalir: () => void;
  onSesionVencida: () => void;
}

export default function ExamenView({ alumno, solicitud, onTerminado, onSalir, onSesionVencida }: Props) {
  const clave = `eva:examen:${alumno}:${solicitud.tipo}:${solicitud.tema?.id_tema ?? ""}`;
  const [borrador] = useState(() => leerBorrador(clave));
  const [examen, setExamen] = useState<Examen | null>(null);
  const [resultado, setResultado] = useState<ResultadoExamen | null>(null);
  const [respuestas, setRespuestas] = useState<Record<string, Alternativa>>({});
  const [indice, setIndice] = useState(0);
  const [ocupado, setOcupado] = useState(false);
  const [error, setError] = useState("");
  const cuerpo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (examen && !resultado) sessionStorage.setItem(clave, JSON.stringify({ examen, respuestas, indice }));
  }, [clave, examen, resultado, respuestas, indice]);

  useEffect(() => { cuerpo.current?.scrollTo(0, 0); }, [indice]);

  const titulo = solicitud.tema ? `${TITULOS[solicitud.tipo]} · ${solicitud.tema.tema}` : TITULOS[solicitud.tipo];

  const ejecutar = async (accion: () => Promise<void>) => {
    setOcupado(true);
    setError("");
    try { await accion(); } catch (e) {
      if (e instanceof ErrorApi && e.estado === 401) return onSesionVencida();
      setError(mensajeDeError(e));
    } finally { setOcupado(false); }
  };
  const empezar = () => ejecutar(async () => setExamen(await api.generarExamen(solicitud)));
  const continuar = ({ examen, respuestas, indice }: Borrador) => {
    setRespuestas(respuestas);
    setIndice(indice);
    setExamen(examen);
  };
  const enviar = () => {
    if (!examen) return;
    const faltan = examen.total_preguntas - Object.keys(respuestas).length;
    if (faltan && !window.confirm(`Te faltan ${faltan} preguntas por responder. ¿Quieres enviar de todos modos?`)) return;
    void ejecutar(async () => {
      const r = await api.enviarExamen(examen.evaluacion_id, respuestas);
      sessionStorage.removeItem(clave);
      setResultado(r);
      onTerminado();
    });
  };

  const alerta = error && <p role="alert" className="text-sm my-3" style={{ color: "var(--error)" }}>{error}</p>;

  if (!examen || resultado) {
    const aprobado = resultado && resultado.porcentaje_acierto >= 70;
    return (
      <main className="flex-1 h-full flex items-center justify-center px-6" style={{ background: "var(--surface-0)" }}>
        <div className="rounded-2xl p-8 max-w-md w-full text-center" style={{ background: "var(--surface-1)", border: "1px solid var(--border)" }}>
          <h1 className="text-base font-medium mb-3">{titulo}</h1>
          {resultado ? (
            <>
              <p className="text-4xl font-medium mb-1" style={{ color: "var(--accent-yellow)" }}>{resultado.porcentaje_acierto}%</p>
              <p className="text-sm mb-4" style={{ color: "var(--text-secondary)" }}>
                {resultado.respuestas_correctas} de {resultado.total_preguntas} respuestas correctas
              </p>
              <p className="text-sm mb-6">
                {solicitud.tipo === "eval_inicial" ? "Tus cursos ya están abiertos y tu ruta empieza por lo que más necesitas."
                  : solicitud.tipo === "simulacro" ? "Tu resultado quedó guardado en tu progreso."
                  : aprobado ? "¡Tema completado! Ya puedes pasar al siguiente." : "Necesitas 70% para completar el tema. Repásalo y vuelve a intentarlo."}
              </p>
              <button onClick={onSalir} className="w-full rounded-xl py-2.5 text-sm font-medium" style={amarillo}>Continuar</button>
            </>
          ) : (
            <>
              <p className="text-sm mb-6" style={{ color: "var(--text-secondary)" }}>
                {solicitud.tipo === "eval_inicial" ? "Incluye los tres cursos y define tu ruta de estudio. Si sales a la mitad, podrás continuarla mientras no cierres esta pestaña."
                  : solicitud.tipo === "simulacro" ? "Preguntas aleatorias tipo examen. Puedes repetirlo cuando quieras."
                  : "Preguntas breves sobre este tema. Necesitas 70% para completarlo."}
              </p>
              {alerta}
              {borrador && (
                <button onClick={() => continuar(borrador)} disabled={ocupado} className="w-full rounded-xl py-2.5 mb-2 text-sm font-medium" style={amarillo}>
                  Continuar donde lo dejé
                </button>
              )}
              <button onClick={empezar} disabled={ocupado} className="w-full rounded-xl py-2.5 text-sm font-medium disabled:opacity-50"
                style={borrador ? { border: "1px solid var(--border)" } : amarillo}>
                {ocupado ? "Preparando…" : borrador ? "Empezar de nuevo" : "Empezar"}
              </button>
            </>
          )}
        </div>
      </main>
    );
  }

  const pregunta = examen.preguntas[indice];
  const total = examen.total_preguntas;
  const ultima = indice === total - 1;

  return (
    <main ref={cuerpo} className="flex-1 h-full overflow-y-auto" style={{ background: "var(--surface-0)" }}>
      <div className="max-w-2xl w-full mx-auto px-8 py-8">
        <div className="flex items-center justify-between gap-4 mb-2 text-xs" style={{ color: "var(--text-secondary)" }}>
          <span className="truncate">{titulo}</span>
          <span className="shrink-0">Pregunta {indice + 1} de {total} · {Object.keys(respuestas).length} respondidas</span>
        </div>
        <div className="h-1 rounded-full overflow-hidden mb-6" style={{ background: "var(--border)" }}>
          <div className="h-full rounded-full" style={{ width: `${((indice + 1) / total) * 100}%`, background: "var(--accent-yellow)" }} />
        </div>

        <p className="text-xs mb-3" style={{ color: "var(--text-secondary)" }}>{pregunta.curso}</p>
        {pregunta.texto && (
          <article className="rounded-xl p-4 mb-4 text-sm leading-relaxed max-h-72 overflow-y-auto"
            style={{ background: "var(--surface-1)", border: "1px solid var(--border)" }}>
            {pregunta.texto.titulo && <h2 className="font-medium mb-2">{pregunta.texto.titulo}</h2>}
            <Markdown>{pregunta.texto.contenido}</Markdown>
          </article>
        )}
        <div className="text-base font-medium mb-4"><Markdown>{pregunta.pregunta}</Markdown></div>
        {pregunta.imagen_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={pregunta.imagen_url} alt="Figura de la pregunta" className="rounded-lg mb-4 max-w-full" />
        ) : pregunta.tiene_imagen && (
          <p className="flex items-center gap-2 rounded-lg p-3 mb-4 text-sm" style={{ background: "var(--surface-1)", color: "var(--text-secondary)" }}>
            <ImageOff size={18} /> No se pudo cargar la figura de esta pregunta.
          </p>
        )}

        <div className="flex flex-col gap-2" role="radiogroup" aria-label="Alternativas">
          {LETRAS.map((letra) => {
            const elegida = respuestas[pregunta.id] === letra;
            return (
              <button key={letra} role="radio" aria-checked={elegida}
                onClick={() => setRespuestas((r) => ({ ...r, [pregunta.id]: letra }))}
                className="flex gap-3 text-left rounded-xl px-4 py-3 text-sm transition"
                style={{
                  background: elegida ? "var(--accent-yellow-soft)" : "var(--surface-1)",
                  border: `1px solid ${elegida ? "var(--accent-yellow)" : "var(--border)"}`,
                }}>
                <span className="font-medium">{letra}</span>
                <Markdown>{String(pregunta.alternativas[letra])}</Markdown>
              </button>
            );
          })}
        </div>

        {alerta}
        <div className="flex items-center justify-between mt-6">
          <button onClick={() => setIndice((i) => i - 1)} disabled={indice === 0 || ocupado}
            className="text-sm px-4 py-2 rounded-lg disabled:opacity-40" style={{ color: "var(--text-secondary)", border: "1px solid var(--border)" }}>
            Anterior
          </button>
          <button onClick={ultima ? enviar : () => setIndice((i) => i + 1)} disabled={ocupado}
            className="text-sm px-4 py-2 rounded-lg disabled:opacity-50" style={amarillo}>
            {ultima ? (ocupado ? "Enviando…" : "Enviar examen") : "Siguiente"}
          </button>
        </div>
      </div>
    </main>
  );
}
