"use client";

import { FormEvent, useState } from "react";
import { api, mensajeDeError } from "@/lib/api";
import type { DatosRegistro } from "@/lib/types";

const GRADOS = ["4.º de secundaria", "5.º de secundaria", "Egresado de secundaria"];
const campo = "w-full rounded-xl px-3 py-2.5 text-sm";
const estiloCampo = { background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-primary)" };

export default function Registro({ nombre, onListo }: { nombre: string; onListo: () => void }) {
  const [datos, setDatos] = useState<DatosRegistro>({
    grado: "", institucion: "", tutor_nombre: "", modo_preparacion: "curso_completo",
  });
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const cambiar = (c: Partial<DatosRegistro>) => setDatos((d) => ({ ...d, ...c }));

  const guardar = async (e: FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setError("");
    try {
      await api.registrar(datos);
      onListo();
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  };

  return (
    <main className="min-h-screen flex items-center justify-center px-4 py-8" style={{ background: "var(--surface-0)" }}>
      <form onSubmit={guardar} className="w-full max-w-md rounded-2xl p-6 flex flex-col gap-4"
        style={{ background: "var(--surface-1)", border: "1px solid var(--border)" }}>
        <div>
          <h1 className="text-xl font-medium">Hola, {nombre.split(" ")[0]}</h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-secondary)" }}>Completa tu registro para empezar.</p>
        </div>

        <label className="text-sm flex flex-col gap-1.5">
          Grado
          <select required value={datos.grado} onChange={(e) => cambiar({ grado: e.target.value })} className={campo} style={estiloCampo}>
            <option value="" disabled>Elige una opción</option>
            {GRADOS.map((g) => <option key={g}>{g}</option>)}
          </select>
        </label>
        <label className="text-sm flex flex-col gap-1.5">
          Institución educativa
          <input required minLength={2} maxLength={255} value={datos.institucion}
            onChange={(e) => cambiar({ institucion: e.target.value })} className={campo} style={estiloCampo} />
        </label>
        <label className="text-sm flex flex-col gap-1.5">
          Nombre de tu tutor o tutora
          <input required minLength={2} maxLength={255} value={datos.tutor_nombre}
            onChange={(e) => cambiar({ tutor_nombre: e.target.value })} className={campo} style={estiloCampo} />
        </label>

        <fieldset className="flex flex-col gap-2">
          <legend className="text-sm mb-1.5">¿Cómo quieres prepararte?</legend>
          {([["curso_completo", "Curso completo", "Diagnóstico, clases y simulacros"],
             ["solo_simulacro", "Solo simulacros", "Practicar con preguntas de examen"]] as const).map(([valor, titulo, detalle]) => (
            <label key={valor} className="flex items-start gap-3 rounded-xl p-3 text-sm cursor-pointer"
              style={{ ...estiloCampo, borderColor: datos.modo_preparacion === valor ? "var(--accent-yellow)" : "var(--border)" }}>
              <input type="radio" name="modo" className="mt-1" checked={datos.modo_preparacion === valor}
                onChange={() => cambiar({ modo_preparacion: valor })} />
              <span>{titulo}<br /><span className="text-xs" style={{ color: "var(--text-secondary)" }}>{detalle}</span></span>
            </label>
          ))}
        </fieldset>

        {error && <p role="alert" className="text-sm" style={{ color: "var(--error)" }}>{error}</p>}
        <button disabled={enviando} className="rounded-xl py-2.5 text-sm font-medium disabled:opacity-50"
          style={{ background: "var(--accent-yellow)", color: "#201F1B" }}>
          {enviando ? "Guardando…" : "Empezar"}
        </button>
      </form>
    </main>
  );
}
