import { BookOpen, Calculator, FlaskConical, MessageSquare, type LucideIcon } from "lucide-react";
import type { Curso } from "./types";

interface Estilo { corto: string; icono: LucideIcon; color: string; suave: string }

// Solo presentación: los cursos que existen los define la malla del backend.
const ESTILOS: Record<string, Estilo> = {
  "Razonamiento Matemático": { corto: "Raz. matemático", icono: Calculator, color: "var(--curso-rm)", suave: "var(--curso-rm-soft)" },
  "Razonamiento Verbal": { corto: "Raz. verbal", icono: MessageSquare, color: "var(--curso-rv)", suave: "var(--curso-rv-soft)" },
  "Ciencia y Tecnología": { corto: "Ciencia y tec.", icono: FlaskConical, color: "var(--curso-cta)", suave: "var(--curso-cta-soft)" },
};

export const estiloCurso = (nombre: string): Estilo =>
  ESTILOS[nombre] ?? { corto: nombre, icono: BookOpen, color: "var(--accent-yellow)", suave: "var(--accent-yellow-soft)" };

export function avance(curso: Curso) {
  const hechos = curso.temas.filter((t) => t.estado === "completado" || t.estado === "dominado").length;
  const total = curso.temas.length;
  return { hechos, total, pct: total ? Math.round((hechos / total) * 100) : 0 };
}
