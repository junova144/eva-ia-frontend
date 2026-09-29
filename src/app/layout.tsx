// src/app/layout.tsx
import type { Metadata } from "next";
import "./globals.css";
import "katex/dist/katex.min.css";
import AuthProvider from "./AuthProvider";

export const metadata: Metadata = {
  title: "EVA - Agente Educativo",
  description: "Multi-agente Educativo de Aprendizaje Adaptativo",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es">
      <body className="min-h-screen">
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}
