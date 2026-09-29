// Tipos del dominio EVA IA.
// Reflejan la forma que tendrán las respuestas reales del backend
// (malla_curricular, progreso_alumno) para que cambiar de mock a fetch
// real sea un cambio de una función, no de estructura.

export type CursoId = "razonamiento-matematico" | "razonamiento-verbal" | "ciencia-tecnologia";

export interface Curso {
  id: CursoId;
  nombre: string;
  nombreCorto: string;
  icono: "calculator" | "message-square" | "flask-conical";
  colorVar: string; // referencia a --curso-* en globals.css
  colorSoftVar: string;
  temasCompletados: number;
  temasTotal: number;
}

export interface Sesion {
  id: string; // = thread_id en el backend
  cursoId: CursoId;
  numero: number;
  temaNombre: string;
  claseNumero: number;
}

export interface Mensaje {
  id: string;
  rol: "usuario" | "asistente";
  contenido: string; // markdown, puede incluir $...$ / $$...$$ para LaTeX
  imagenUrl?: string;
}

export interface Evaluacion {
  id: string;
  tipo: "Eval Inicial" | "Simulacro";
  estado: "pendiente" | "completado";
  intentos: number;
  mejorPorcentaje?: number;
  ultimaFecha?: string;
}

export interface PreguntaExamen {
  id: string;
  pregunta: string;
  imagenUrl?: string;
  alternativas: { A: string; B: string; C: string; D: string };
}

export interface ResumenPrograma {
  programa: string;
  cursosActivos: number;
  temasCompletados: number;
  temasTotal: number;
  nivelEvalInicial: string;
  ultimaEvaluacion: string;
}
