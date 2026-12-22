"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  BookOpen,
  Download,
  FileDown,
  FileText,
  Film,
  PlayCircle,
  Search,
} from "lucide-react";
import { GUIAS_POR_PERFIL, PERFIS } from "@/data/perfis";
import { getManualDownloadUrl, getVideoDownloadUrl } from "@/lib/media";
import { useAdminAuth } from "@/components/AdminAuthProvider";
import { ProfileIcon } from "@/components/ProfileIcon";
import type { PerfilId, VideoTutorial } from "@/types/portal";

interface VideoComContexto {
  video: VideoTutorial;
  guiaTitulo: string;
  guiaHref: string;
  grupo: string;
}

export default function DownloadsPage() {
  const { isAdmin } = useAdminAuth();
  const [perfilAtivo, setPerfilAtivo] = useState<PerfilId | "todos">("todos");
  const [busca, setBusca] = useState("");

  const perfisVisiveis = useMemo(
    () => PERFIS.filter((p) => isAdmin || p.id !== "administrador"),
    [isAdmin]
  );

  const totalVideosUnicos = useMemo(() => {
    const seen = new Set<string>();
    for (const perfil of perfisVisiveis) {
      for (const guia of GUIAS_POR_PERFIL[perfil.id]) {
        for (const video of guia.videos) {
          seen.add(video.arquivo);
        }
      }
    }
    return seen.size;
  }, [perfisVisiveis]);

  const dadosPorPerfil = useMemo(() => {
    const q = busca.trim().toLowerCase();
    const filtroAtual =
      !isAdmin && perfilAtivo === "administrador" ? "todos" : perfilAtivo;
    return perfisVisiveis
      .filter((p) => filtroAtual === "todos" || p.id === filtroAtual)
      .map((perfil) => {
      const seen = new Set<string>();
      const videos: VideoComContexto[] = [];

      for (const guia of GUIAS_POR_PERFIL[perfil.id]) {
        for (const video of guia.videos) {
          if (seen.has(video.arquivo)) continue;
          seen.add(video.arquivo);
          if (
            !q ||
            video.titulo.toLowerCase().includes(q) ||
            guia.titulo.toLowerCase().includes(q) ||
            guia.grupo.toLowerCase().includes(q) ||
            video.arquivo.toLowerCase().includes(q)
          ) {
            videos.push({
              video,
              guiaTitulo: guia.titulo,
              guiaHref: `${perfil.rotaBase}/${guia.slug}`,
              grupo: guia.grupo,
            });
          }
        }
      }

      return { perfil, videos };
    });
  }, [busca, isAdmin, perfilAtivo, perfisVisiveis]);

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-10">
      <header className="rounded-3xl bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 px-6 py-10 text-white shadow-lg sm:px-10">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl space-y-3">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wide">
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Central de Downloads · Manuais e Vídeos Offline
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Baixe os manuais completos e todos os vídeos tutoriais
            </h1>
            <p className="text-sm text-purple-100 sm:text-base">
              Todo o material oficial do CPS Carreiras organizado por perfil:{" "}
              {perfisVisiveis.length} manuais completos em PDF e DOCX editável e{" "}
              {totalVideosUnicos} vídeos em alta qualidade (`.mp4`).
            </p>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:w-auto">
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
              <div className="flex items-center gap-2 text-purple-200">
                <FileText className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-medium">Manuais</span>
              </div>
              <p className="mt-1 text-xl font-bold">{perfisVisiveis.length} Perfis</p>
              <p className="text-xs text-purple-200">PDF + DOCX</p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur">
              <div className="flex items-center gap-2 text-purple-200">
                <Film className="h-4 w-4" aria-hidden="true" />
                <span className="text-xs font-medium">Vídeos</span>
              </div>
              <p className="mt-1 text-xl font-bold">{totalVideosUnicos} Vídeos</p>
              <p className="text-xs text-purple-200">Formato MP4</p>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-col gap-4 rounded-2xl border border-purple-200/80 bg-white/85 p-4 shadow-xs backdrop-blur dark:border-purple-900/50 dark:bg-gray-900/75 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setPerfilAtivo("todos")}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
              perfilAtivo === "todos"
                ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-xs"
                : "bg-purple-50 text-purple-900 hover:bg-purple-100 dark:bg-purple-950/60 dark:text-purple-200 dark:hover:bg-purple-900/70"
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            Todos os Perfis
          </button>
          {perfisVisiveis.map((perfil) => (
            <button
              key={perfil.id}
              type="button"
              onClick={() => setPerfilAtivo(perfil.id)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                perfilAtivo === perfil.id
                  ? "bg-gradient-to-r from-purple-600 to-purple-800 text-white shadow-xs"
                  : "bg-purple-50 text-purple-900 hover:bg-purple-100 dark:bg-purple-950/60 dark:text-purple-200 dark:hover:bg-purple-900/70"
              }`}
            >
              <ProfileIcon perfil={perfil.id} className="h-3.5 w-3.5" />
              {perfil.nomeCurto}
            </button>
          ))}
        </div>

        <div className="relative sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-purple-600 dark:text-purple-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Filtrar vídeos por tema..."
            className="w-full rounded-xl border border-purple-200 bg-purple-50/40 py-2 pr-3 pl-9 text-sm outline-none focus:border-purple-500 dark:border-purple-800 dark:bg-gray-950 dark:text-gray-100"
          />
        </div>
      </div>

      <div className="space-y-8">
        {dadosPorPerfil.map(({ perfil, videos }) => (
          <section
            key={perfil.id}
            id={`downloads-${perfil.id}`}
            className="scroll-mt-24 overflow-hidden rounded-3xl border border-purple-200/80 bg-white/85 shadow-sm backdrop-blur dark:border-purple-900/50 dark:bg-gray-900/75"
          >
            <div className="flex flex-col gap-4 border-b border-purple-100 bg-gradient-to-r from-purple-50/90 to-white px-6 py-5 dark:border-purple-900/50 dark:from-purple-950/50 dark:to-gray-900/70 md:flex-row md:items-center md:justify-between">
              <div className="flex items-start gap-3.5">
                <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 text-white shadow">
                  <ProfileIcon perfil={perfil.id} className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-gray-50">
                    {perfil.nome}
                  </h2>
                  <p className="mt-0.5 text-sm text-gray-600 dark:text-gray-400">
                    Manual completo ilustrado + {videos.length} vídeo(s) tutorial(is)
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={getManualDownloadUrl(perfil.id, "pdf")}
                  download
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-purple-800 px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:from-purple-700 hover:to-purple-900"
                >
                  <FileDown className="h-4 w-4" aria-hidden="true" />
                  Manual (.pdf)
                </a>
                <a
                  href={getManualDownloadUrl(perfil.id, "docx")}
                  download
                  className="inline-flex items-center gap-2 rounded-xl border border-purple-300 bg-white px-4 py-2 text-xs font-semibold text-purple-900 transition hover:bg-purple-50 dark:border-purple-700 dark:bg-gray-950 dark:text-purple-200 dark:hover:bg-purple-950"
                >
                  <FileText className="h-4 w-4" aria-hidden="true" />
                  Manual (.docx)
                </a>
              </div>
            </div>

            <div className="p-6">
              {videos.length === 0 ? (
                <p className="py-4 text-center text-sm text-gray-500 dark:text-gray-400">
                  Nenhum vídeo corresponde ao filtro &ldquo;{busca}&rdquo; neste perfil.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {videos.map(({ video, guiaTitulo, guiaHref, grupo }) => (
                    <div
                      key={`${perfil.id}-${video.arquivo}`}
                      className="flex flex-col justify-between rounded-2xl border border-purple-100 bg-purple-50/35 p-4 transition hover:border-purple-300 hover:bg-white dark:border-purple-900/40 dark:bg-gray-950/60 dark:hover:border-purple-600/60 dark:hover:bg-gray-900"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 text-[11px] font-semibold uppercase tracking-wide text-purple-700 dark:text-purple-400">
                          <span className="truncate">{grupo}</span>
                          <span className="shrink-0 rounded-full bg-purple-100 px-2 py-0.5 text-purple-800 dark:bg-purple-950 dark:text-purple-200">
                            MP4
                          </span>
                        </div>
                        <h3 className="mt-2 font-semibold text-gray-900 dark:text-gray-100">
                          {video.titulo}
                        </h3>
                        <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                          Guia: {guiaTitulo}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-2 border-t border-purple-100 pt-3 dark:border-purple-900/40">
                        <Link
                          href={guiaHref}
                          className="inline-flex items-center gap-1 text-xs font-medium text-purple-700 hover:underline dark:text-purple-300"
                        >
                          <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                          Ver no portal
                        </Link>
                        <a
                          href={getVideoDownloadUrl(video)}
                          download={video.arquivo.split("/").pop()}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-purple-100 px-2.5 py-1.5 text-xs font-semibold text-purple-900 transition hover:bg-purple-200 dark:bg-purple-950 dark:text-purple-200 dark:hover:bg-purple-900"
                        >
                          <Download className="h-3.5 w-3.5" aria-hidden="true" />
                          Baixar .mp4
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
