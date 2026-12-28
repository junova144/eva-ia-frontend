# EVA IA · Interfaz web

Interfaz de EVA IA, un tutor adaptativo para el examen de Beca 18. Está hecha con Next.js y consume la [API de EVA](https://github.com/junova144/Eva).

## Recorrido del alumno

1. Entra con su cuenta de Google y completa su registro.
2. Rinde la evaluación inicial, que abre los cursos y define su ruta.
3. Estudia por temas. Cada curso es un módulo cerrado y cada tema tiene su propia conversación.
4. Completa el tema con una mini evaluación y practica con simulacros.

## Seguridad

- El token de Google se guarda en una cookie `httpOnly` cifrada y nunca llega al código del navegador.
- El navegador solo habla con `/api/eva`, un proxy que admite únicamente las rutas que usa la interfaz.
- La sesión dura una hora, igual que el token de Google. Al vencer, se pide entrar de nuevo.
- Los candados de la interfaz son una ayuda visual: la API vuelve a comprobar el registro, el acceso a los cursos y la propiedad de cada examen.

## Ejecución local

Necesitas Node.js 20 o superior, la API en marcha y un cliente OAuth de Google con `http://localhost:3000/api/auth/callback/google` como URI de redirección autorizada.

```bash
npm ci
cp .env.example .env.local   # completa los valores
npm run dev
```

`GOOGLE_CLIENT_ID` debe ser el mismo valor que `GOOGLE_OAUTH_CLIENT_ID` en la API.

## Estructura

```text
src/
  app/page.tsx               Sesión, registro y navegación entre vistas
  app/api/auth/              Inicio de sesión con Google (NextAuth)
  app/api/eva/               Proxy hacia la API
  components/                Registro, menú de cursos, chat, exámenes y progreso
  lib/api.ts                 Llamadas a la API
  lib/types.ts               Tipos de las respuestas
```

## Créditos

El inicio de sesión parte de la plantilla [agentui-withlogin](https://github.com/macespinoza/agentui-withlogin), de macespinoza.
