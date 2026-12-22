import type { Metadata } from "next";
import { Suspense } from "react";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Header } from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CPS Carreiras — Central de Tutoriais",
  description:
    "Portal interativo com manuais e vídeos tutoriais do CPS Carreiras organizados por perfil: Aluno, Professor, Superintendente/Coordenador e Administrador.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="pt-BR"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} antialiased`}
    >
      <body className="relative flex min-h-dvh flex-col bg-purple-50 text-gray-900 transition-colors duration-300 dark:bg-gray-900 dark:text-gray-100">
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 -z-10 bg-gradient-to-br from-purple-50 via-white to-purple-100 transition-colors duration-300 dark:from-gray-900 dark:via-gray-900 dark:to-purple-950"
        />
        <ThemeProvider>
          <Suspense
            fallback={
              <header className="h-16 border-b border-purple-100 bg-white/85 dark:border-purple-900/50 dark:bg-gray-950/80" />
            }
          >
            <Header />
          </Suspense>
          <main className="flex-1">{children}</main>
          <footer className="border-t border-purple-200/70 bg-white/60 py-6 text-center text-xs text-gray-600 backdrop-blur dark:border-purple-900/50 dark:bg-gray-950/40 dark:text-gray-400">
            Centro Paula Souza · Portal de Tutoriais CPS Carreiras
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
