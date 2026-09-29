// Datos de prueba. Cuando exista GET /programas/{programa}/cursos y
// GET /alumnos/{id}/progreso, estas funciones se reemplazan por fetch()
// manteniendo la misma forma de retorno — nada más en la UI cambia.

import { Curso, Sesion, ResumenPrograma, Evaluacion, PreguntaExamen } from "./types";

export const evaluacionesMock: Evaluacion[] = [
  { id: "eval-inicial", tipo: "Eval Inicial", estado: "pendiente", intentos: 0 },
  { id: "simulacro", tipo: "Simulacro", estado: "completado", intentos: 2, mejorPorcentaje: 78, ultimaFecha: "hace 3 días" },
];

export const preguntasExamenMock: PreguntaExamen[] = [
  {
    id: "B18_0020",
    pregunta: "Observa la balanza. ¿Qué conjunto pesa lo mismo que 2 cilindros y 1 cubo?",
    imagenUrl: undefined,
    alternativas: { A: "3 esferas", B: "2 cubos y 1 esfera", C: "4 esferas", D: "1 cubo y 2 esferas" },
  },
  {
    id: "B18EV013",
    pregunta: "¿Cuál de los siguientes números es divisible entre 3?",
    alternativas: { A: "84", B: "82", C: "80", D: "83" },
  },
  {
    id: "B18EV_N05",
    pregunta: "Hallar el mcm(15, 20, 25)",
    alternativas: { A: "300", B: "150", C: "100", D: "200" },
  },
];

export const cursosMock: Curso[] = [
  {
    id: "razonamiento-matematico",
    nombre: "Razonamiento matemático",
    nombreCorto: "Raz. matemático",
    icono: "calculator",
    colorVar: "var(--curso-rm)",
    colorSoftVar: "var(--curso-rm-soft)",
    temasCompletados: 8,
    temasTotal: 24,
  },
  {
    id: "razonamiento-verbal",
    nombre: "Razonamiento verbal",
    nombreCorto: "Raz. verbal",
    icono: "message-square",
    colorVar: "var(--curso-rv)",
    colorSoftVar: "var(--curso-rv-soft)",
    temasCompletados: 3,
    temasTotal: 24,
  },
  {
    id: "ciencia-tecnologia",
    nombre: "Ciencia y tecnología",
    nombreCorto: "Ciencia y tec.",
    icono: "flask-conical",
    colorVar: "var(--curso-cta)",
    colorSoftVar: "var(--curso-cta-soft)",
    temasCompletados: 0,
    temasTotal: 6,
  },
];

export const sesionesMock: Sesion[] = [
  { id: "s-rm-1", cursoId: "razonamiento-matematico", numero: 1, claseNumero: 1, temaNombre: "Números y operaciones I" },
  { id: "s-rm-2", cursoId: "razonamiento-matematico", numero: 2, claseNumero: 2, temaNombre: "Fracciones" },
  { id: "s-rm-3", cursoId: "razonamiento-matematico", numero: 3, claseNumero: 3, temaNombre: "Divisibilidad" },
  { id: "s-rv-1", cursoId: "razonamiento-verbal", numero: 1, claseNumero: 1, temaNombre: "Tipos de textos" },
  { id: "s-rv-2", cursoId: "razonamiento-verbal", numero: 2, claseNumero: 2, temaNombre: "Textos expositivos" },
];

export const resumenProgramaMock: ResumenPrograma = {
  programa: "Beca 18",
  cursosActivos: 3,
  temasCompletados: 11,
  temasTotal: 54,
  nivelEvalInicial: "Medio",
  ultimaEvaluacion: "hace 3 días",
};

// Próximo tema sugerido por curso — en producción viene de determinar_siguiente_tema
export const siguienteTemaMock: Record<string, string> = {
  "razonamiento-matematico": "Clase 4 · Números y operaciones IV (MCM y MCD)",
  "razonamiento-verbal": "Clase 4 · Antonimia textual",
  "ciencia-tecnologia": "Clase 1 · Movimiento rectilíneo uniforme (MRU)",
};
