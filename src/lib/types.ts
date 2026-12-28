// Tipos de las respuestas del backend (backend/main.py).

export type EstadoTema = "pendiente" | "en_progreso" | "completado" | "dominado";
export type Alternativa = "A" | "B" | "C" | "D";
export type TipoExamen = "eval_inicial" | "simulacro" | "evaluacion_tema";

export interface Perfil {
  email: string;
  nombre: string;
  programa: string;
  onboarding_completado: boolean;
}

export interface DatosRegistro {
  grado: string;
  institucion: string;
  tutor_nombre: string;
  modo_preparacion: "curso_completo" | "solo_simulacro";
}

export interface Tema {
  id_tema: string;
  tema: string; // "Clase 3: Divisibilidad"
  estado: EstadoTema;
}

export interface Curso {
  nombre: string; // nombre oficial de la malla: identifica al módulo
  temas: Tema[];
  siguiente_tema: string | null;
}

export interface ResumenEvaluacion {
  intentos: number;
  mejor_porcentaje: number;
  ultima_fecha: string;
}

export interface Panel {
  programa: string;
  desbloqueados: boolean;
  cursos: Curso[];
  evaluaciones: Partial<Record<"eval_inicial" | "simulacro", ResumenEvaluacion>>;
}

export interface Mensaje {
  id: string | number;
  rol: "usuario" | "asistente";
  contenido: string; // markdown, puede incluir LaTeX
}

export interface PreguntaExamen {
  id: string;
  curso: string;
  pregunta: string;
  tiene_imagen: boolean;
  imagen_url: string | null;
  texto: { titulo: string | null; contenido: string } | null;
  alternativas: Record<Alternativa, string>;
}

export interface Examen {
  evaluacion_id: string;
  preguntas: PreguntaExamen[];
  total_preguntas: number;
}

export interface ResultadoExamen {
  total_preguntas: number;
  respuestas_correctas: number;
  porcentaje_acierto: number;
  analisis_por_tema: Record<string, { correctas: number; total: number; porcentaje: number; nivel: string }>;
}

export interface SolicitudExamen {
  tipo: TipoExamen;
  curso?: string;
  tema?: Tema;
}
