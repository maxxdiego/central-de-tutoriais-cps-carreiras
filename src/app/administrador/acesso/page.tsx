"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { FormEvent, Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { useAdminAuth } from "@/components/AdminAuthProvider";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAdmin, loading, refresh } = useAdminAuth();

  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const rawNext = searchParams.get("next") ?? "/administrador";
  const nextPath =
    rawNext.startsWith("/administrador") && rawNext !== "/administrador/acesso"
      ? rawNext
      : "/administrador";

  useEffect(() => {
    if (!loading && isAdmin) {
      router.replace(nextPath);
    }
  }, [isAdmin, loading, nextPath, router]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await res.json().catch(() => ({}))) as { error?: string };

      if (!res.ok) {
        setError(data.error ?? "Não foi possível validar a senha.");
        setSubmitting(false);
        return;
      }

      await refresh();
      router.replace(nextPath);
      router.refresh();
    } catch {
      setError("Erro de conexão ao verificar a senha. Tente novamente.");
      setSubmitting(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col justify-center px-4 py-12">
      <div className="overflow-hidden rounded-3xl border border-purple-200/80 bg-white/90 shadow-xl backdrop-blur dark:border-purple-900/60 dark:bg-gray-900/85">
        <div className="bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 px-6 py-7 text-white">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 shadow-inner backdrop-blur">
            <ShieldCheck className="h-6 w-6 text-purple-100" aria-hidden="true" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight">
            Área Restrita · Administrador
          </h1>
          <p className="mt-1.5 text-sm leading-relaxed text-purple-100">
            Informe a senha da equipe de gestão para liberar os manuais, vídeos e guias
            administrativos do CPS Carreiras.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          <div className="space-y-2">
            <label
              htmlFor="admin-password"
              className="flex items-center gap-1.5 text-sm font-semibold text-gray-800 dark:text-gray-200"
            >
              <KeyRound
                className="h-4 w-4 text-purple-600 dark:text-purple-400"
                aria-hidden="true"
              />
              Senha da equipe
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                required
                autoFocus
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite a senha de acesso..."
                className="w-full rounded-xl border border-purple-200 bg-purple-50/40 py-2.5 pr-11 pl-3.5 text-sm text-gray-900 outline-none transition focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 dark:border-purple-800 dark:bg-gray-950 dark:text-gray-100"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-lg p-1.5 text-gray-500 transition hover:bg-purple-100 hover:text-purple-800 dark:text-gray-400 dark:hover:bg-purple-950 dark:hover:text-purple-200"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-800 dark:border-red-900/60 dark:bg-red-950/60 dark:text-red-200"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting || !password.trim()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-purple-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-purple-700 hover:to-purple-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Lock className="h-4 w-4" aria-hidden="true" />
            {submitting ? "Verificando..." : "Desbloquear área de Administrador"}
          </button>

          <div className="border-t border-purple-100 pt-4 text-center dark:border-purple-900/40">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-purple-700 hover:underline dark:text-purple-300"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              Voltar para a página inicial
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminAcessoPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto flex min-h-[60vh] max-w-md items-center justify-center px-4">
          <div className="h-72 w-full animate-pulse rounded-3xl bg-purple-100/70 dark:bg-purple-950/40" />
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
