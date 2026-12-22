"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, HelpCircle, PlayCircle, Search } from "lucide-react";
import { DUVIDAS_RAPIDAS, PERFIS } from "@/data/perfis";
import { useAdminAuth } from "@/components/AdminAuthProvider";
import { ProfileIcon } from "@/components/ProfileIcon";
import type { PerfilId } from "@/types/portal";

export default function DuvidasRapidasPage() {
  const { isAdmin } = useAdminAuth();
  const [perfilFiltro, setPerfilFiltro] = useState<PerfilId | "todos">("todos");
  const [busca, setBusca] = useState("");

  const perfisVisiveis = useMemo(
    () => PERFIS.filter((p) => isAdmin || p.id !== "administrador"),
    [isAdmin]
  );

  const duvidasVisiveis = useMemo(
    () => DUVIDAS_RAPIDAS.filter((item) => isAdmin || item.perfil !== "administrador"),
    [isAdmin]
  );

  const filtradas = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const filtroAtual =
      !isAdmin && perfilFiltro === "administrador" ? "todos" : perfilFiltro;
    return duvidasVisiveis.filter((item) => {
      const matchPerfil = filtroAtual === "todos" || item.perfil === filtroAtual;
      const matchTexto =
        !q ||
        item.pergunta.toLowerCase().includes(q) ||
        item.resposta.toLowerCase().includes(q);
      return matchPerfil && matchTexto;
    });
  }, [busca, duvidasVisiveis, isAdmin, perfilFiltro]);

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10">
      <header className="flex items-start gap-4">
        <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 text-white shadow">
          <HelpCircle className="h-6 w-6" aria-hidden="true" />
        </span>
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-gray-950 dark:text-gray-50">
            Central de Dúvidas Rápidas
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {duvidasVisiveis.length} respostas diretas consolidadas dos manuais oficiais do
            CPS Carreiras.
          </p>
        </div>
      </header>

      <div className="space-y-3 rounded-2xl border border-purple-200/80 bg-white/85 p-4 shadow-xs backdrop-blur dark:border-purple-900/50 dark:bg-gray-900/75">
        <div className="relative">
          <Search
            className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-purple-600 dark:text-purple-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Filtrar dúvidas por palavra-chave..."
            className="w-full rounded-xl border border-purple-200 bg-purple-50/40 py-2.5 pr-4 pl-10 text-sm outline-none focus:border-purple-500 dark:border-purple-800 dark:bg-gray-950 dark:text-gray-100"
          />
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPerfilFiltro("todos")}
            className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
              perfilFiltro === "todos"
                ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-2xs"
                : "bg-purple-50 text-purple-900 hover:bg-purple-100 dark:bg-purple-950/60 dark:text-purple-200 dark:hover:bg-purple-900/70"
            }`}
          >
            Todos ({duvidasVisiveis.length})
          </button>
          {perfisVisiveis.map((perfil) => {
            const count = duvidasVisiveis.filter((d) => d.perfil === perfil.id).length;
            return (
              <button
                key={perfil.id}
                type="button"
                onClick={() => setPerfilFiltro(perfil.id)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  perfilFiltro === perfil.id
                    ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-2xs"
                    : "bg-purple-50 text-purple-900 hover:bg-purple-100 dark:bg-purple-950/60 dark:text-purple-200 dark:hover:bg-purple-900/70"
                }`}
              >
                <ProfileIcon perfil={perfil.id} className="h-3.5 w-3.5" />
                {perfil.nomeCurto} ({count})
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-4">
        {filtradas.length === 0 ? (
          <p className="rounded-2xl border border-purple-200/80 bg-white/80 p-6 text-center text-sm text-gray-500 dark:border-purple-900/50 dark:bg-gray-900/70 dark:text-gray-400">
            Nenhuma dúvida encontrada com os filtros selecionados.
          </p>
        ) : (
          filtradas.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-purple-200/70 bg-white/85 p-5 shadow-2xs backdrop-blur dark:border-purple-900/50 dark:bg-gray-900/75"
            >
              <h2 className="font-semibold text-gray-900 dark:text-gray-100">
                {item.pergunta}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300">
                {item.resposta}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-medium text-purple-800 dark:bg-purple-950 dark:text-purple-200">
                  <ProfileIcon perfil={item.perfil} className="h-3.5 w-3.5" />
                  {item.perfilLabel}
                </span>
                <Link
                  href={item.rotaRelacionada}
                  className="inline-flex items-center gap-1 text-sm font-medium text-purple-700 hover:underline dark:text-purple-400"
                >
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                  Ver tutorial e vídeo
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
