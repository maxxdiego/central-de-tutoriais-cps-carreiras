"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Download,
  ExternalLink,
  HelpCircle,
  Lock,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import { PERFIS, searchGuias } from "@/data/perfis";
import { useTheme } from "@/components/ThemeProvider";
import { useAdminAuth } from "@/components/AdminAuthProvider";
import { ProfileIcon } from "@/components/ProfileIcon";

export function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const { isAdmin } = useAdminAuth();
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");

  // Garante que qualquer vídeo em reprodução seja pausado ao trocar de rota
  useEffect(() => {
    document.querySelectorAll("video").forEach((video) => {
      if (!video.paused) {
        video.pause();
      }
    });
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      } else if (event.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const perfisVisiveis = useMemo(
    () => PERFIS.filter((p) => isAdmin || p.id !== "administrador"),
    [isAdmin]
  );

  const results = useMemo(() => {
    if (!searchOpen) return [];
    return searchGuias(query)
      .filter(({ perfil }) => isAdmin || perfil !== "administrador")
      .slice(0, 12);
  }, [isAdmin, query, searchOpen]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-purple-200/70 bg-white/85 backdrop-blur-md transition-colors duration-300 dark:border-purple-900/50 dark:bg-gray-950/80">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            href="/"
            className="flex items-center gap-2.5 font-semibold text-gray-900 dark:text-gray-50"
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/cps-carreiras-logo-light.png"
              alt="CPS Carreiras"
              className="block h-8 w-auto object-contain dark:hidden"
            />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/cps-carreiras-logo-dark.png"
              alt="CPS Carreiras"
              className="hidden h-8 w-auto object-contain dark:block"
            />
            <span className="hidden border-l border-purple-200 pl-2.5 text-xs font-medium text-purple-800 dark:border-purple-800 dark:text-purple-200 xl:inline">
              Central de Tutoriais
            </span>
          </Link>

          <nav aria-label="Navegação principal" className="flex flex-wrap items-center gap-1">
            {perfisVisiveis.map((perfil) => {
              const active = pathname.startsWith(perfil.rotaBase);
              return (
                <Link
                  key={perfil.id}
                  href={perfil.rotaBase}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-sm"
                      : "text-gray-700 hover:bg-purple-100/80 hover:text-purple-900 dark:text-gray-300 dark:hover:bg-purple-950/70 dark:hover:text-purple-200"
                  }`}
                >
                  <ProfileIcon perfil={perfil.id} className="h-4 w-4" />
                  <span>{perfil.nomeCurto}</span>
                </Link>
              );
            })}

            <Link
              href="/downloads"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                pathname.startsWith("/downloads")
                  ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-sm"
                  : "text-purple-800 hover:bg-purple-100/80 dark:text-purple-300 dark:hover:bg-purple-950/70"
              }`}
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Downloads</span>
            </Link>

            <Link
              href="/duvidas-rapidas"
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                pathname.startsWith("/duvidas-rapidas")
                  ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-sm"
                  : "text-gray-700 hover:bg-purple-100/80 hover:text-purple-900 dark:text-gray-300 dark:hover:bg-purple-950/70 dark:hover:text-purple-200"
              }`}
            >
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              <span>FAQ</span>
            </Link>

            {!isAdmin && (
              <Link
                href="/administrador/acesso"
                title="Área Restrita (Administrador)"
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-medium transition ${
                  pathname.startsWith("/administrador")
                    ? "border-transparent bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-sm"
                    : "border-purple-200 bg-purple-50/70 text-purple-800 hover:border-purple-400 hover:bg-purple-100/80 dark:border-purple-800/70 dark:bg-purple-950/50 dark:text-purple-200 dark:hover:border-purple-600 dark:hover:bg-purple-950"
                }`}
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Área Restrita</span>
              </Link>
            )}
          </nav>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="inline-flex items-center gap-2 rounded-lg border border-purple-200 bg-white/80 px-3 py-1.5 text-sm text-gray-700 transition hover:border-purple-400 hover:text-purple-800 dark:border-purple-800/70 dark:bg-gray-900/80 dark:text-gray-200 dark:hover:border-purple-500"
            >
              <Search className="h-4 w-4 text-purple-600 dark:text-purple-400" aria-hidden="true" />
              <span className="hidden sm:inline">Buscar</span>
              <kbd className="hidden rounded bg-purple-100 px-1.5 py-0.5 text-[11px] font-medium text-purple-800 dark:bg-purple-950 dark:text-purple-200 md:inline">
                Ctrl+K
              </kbd>
            </button>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Ativar modo claro" : "Ativar modo escuro"}
              title={theme === "dark" ? "Modo claro" : "Modo escuro"}
              className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-white/80 px-2.5 py-1.5 text-sm text-gray-700 transition hover:border-purple-400 hover:bg-purple-50 dark:border-purple-800/70 dark:bg-gray-900/80 dark:text-purple-200 dark:hover:bg-purple-950"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-purple-700" aria-hidden="true" />
              )}
              <span className="hidden md:inline">{theme === "dark" ? "Claro" : "Escuro"}</span>
            </button>

            <a
              href="https://plataformacarreiras.cps.sp.gov.br"
              target="_blank"
              rel="noreferrer"
              className="hidden items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-purple-800 px-3 py-1.5 text-sm font-medium text-white shadow-sm transition hover:from-purple-700 hover:to-purple-900 sm:inline-flex"
            >
              <span>Acessar plataforma</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {searchOpen && (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 p-4 pt-20 backdrop-blur-xs"
          onClick={() => setSearchOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl border border-purple-200 bg-white p-4 shadow-2xl dark:border-purple-800/60 dark:bg-gray-900"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative flex items-center">
              <Search
                className="pointer-events-none absolute left-3.5 h-4 w-4 text-purple-600 dark:text-purple-400"
                aria-hidden="true"
              />
              <input
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar tela, funcionalidade, botão ou dúvida..."
                className="w-full rounded-xl border border-purple-200 bg-purple-50/40 py-2.5 pr-10 pl-10 text-sm outline-none focus:border-purple-500 dark:border-purple-800 dark:bg-gray-950 dark:text-gray-100"
              />
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                aria-label="Fechar busca"
                className="absolute right-2.5 rounded-lg p-1 text-gray-400 hover:bg-purple-100 hover:text-gray-700 dark:hover:bg-purple-950 dark:hover:text-gray-200"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-3 max-h-80 divide-y divide-purple-100 overflow-y-auto dark:divide-purple-900/40">
              {results.length === 0 ? (
                <p className="py-6 text-center text-sm text-gray-500 dark:text-gray-400">
                  Nenhum tutorial encontrado para &ldquo;{query}&rdquo;.
                </p>
              ) : (
                results.map(({ perfil, guia }) => (
                  <Link
                    key={`${perfil}-${guia.slug}`}
                    href={`/${perfil}/${guia.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="block rounded-lg px-2.5 py-2.5 transition hover:bg-purple-50 dark:hover:bg-purple-950/60"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium text-gray-900 dark:text-gray-100">
                        {guia.titulo}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-xs font-medium capitalize text-purple-800 dark:bg-purple-950 dark:text-purple-200">
                        <ProfileIcon perfil={perfil} className="h-3 w-3" />
                        {perfil}
                      </span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-xs text-gray-500 dark:text-gray-400">
                      {guia.resumo}
                    </p>
                  </Link>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
