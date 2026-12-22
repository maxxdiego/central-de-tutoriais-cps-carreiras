"use client";

import Link from "next/link";
import { useMemo } from "react";
import {
  ArrowRight,
  Award,
  BarChart3,
  Bot,
  Building2,
  Clock,
  Download,
  FileDown,
  FileText,
  Film,
  HelpCircle,
  LogIn,
  PlayCircle,
  Sparkles,
  Users,
} from "lucide-react";
import { ATALHOS_POPULARES, GUIAS_POR_PERFIL, PERFIS } from "@/data/perfis";
import {
  getManualDownloadUrl,
  getVideoDownloadUrl,
  getVideoStreamUrl,
} from "@/lib/media";
import { useAdminAuth } from "@/components/AdminAuthProvider";
import { ProfileIcon } from "@/components/ProfileIcon";
import { TutorialVideoPlayer } from "@/components/TutorialVideoPlayer";
import type { VideoTutorial } from "@/types/portal";

const HERO_VIDEO: VideoTutorial = {
  id: "hero-intro-cps-carreiras",
  titulo: "Conheça o CPS Carreiras",
  arquivo: "compartilhados/geral-00-introducao-cps-carreiras.mp4",
  duracao: "01:52",
};

function ShortcutIcon({ href }: { href: string }) {
  if (href.includes("login")) return <LogIn className="h-5 w-5" aria-hidden="true" />;
  if (href.includes("trilhas")) return <Award className="h-5 w-5" aria-hidden="true" />;
  if (href.includes("simulador")) return <Bot className="h-5 w-5" aria-hidden="true" />;
  if (href.includes("area-da-unidade"))
    return <Building2 className="h-5 w-5" aria-hidden="true" />;
  if (href.includes("dashboard-talentos"))
    return <BarChart3 className="h-5 w-5" aria-hidden="true" />;
  return <Users className="h-5 w-5" aria-hidden="true" />;
}

export default function HomePage() {
  const { isAdmin } = useAdminAuth();

  const perfisVisiveis = useMemo(
    () => PERFIS.filter((p) => isAdmin || p.id !== "administrador"),
    [isAdmin]
  );

  const atalhosVisiveis = useMemo(
    () => ATALHOS_POPULARES.filter((a) => isAdmin || a.perfil !== "administrador"),
    [isAdmin]
  );

  const gridColsClass = isAdmin ? "sm:grid-cols-2 lg:grid-cols-4" : "sm:grid-cols-2 lg:grid-cols-3";

  return (
    <div className="mx-auto max-w-7xl space-y-14 px-4 py-10 sm:py-12">
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-700 via-purple-800 to-indigo-900 px-6 py-10 text-white shadow-xl sm:px-10 lg:py-12">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-purple-400/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-indigo-400/20 blur-3xl"
        />

        <div className="relative grid items-center gap-8 lg:grid-cols-[1.05fr_1fr] lg:gap-10">
          <div className="space-y-5 text-center lg:text-left">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-1.5 text-xs font-semibold tracking-wide backdrop-blur">
              <Sparkles className="h-3.5 w-3.5 text-purple-200" aria-hidden="true" />
              Guia Interativo Unificado · Manuais + Vídeos
            </span>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl xl:text-[2.75rem] xl:leading-[1.15]">
              O que você quer aprender no CPS Carreiras?
            </h1>
            <p className="text-sm leading-relaxed text-purple-100 sm:text-base">
              Assista à apresentação rápida ao lado, escolha seu perfil abaixo ou use a busca
              global (Ctrl+K) para acessar tutoriais em vídeo, passo a passo ilustrado e
              downloads oficiais.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-1 lg:justify-start">
              <Link
                href="/aluno/login"
                className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-purple-900 shadow-sm transition hover:bg-purple-50"
              >
                <PlayCircle className="h-4 w-4 text-purple-700" aria-hidden="true" />
                Primeiro Acesso
              </Link>
              <Link
                href="/downloads"
                className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/15 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/25"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Downloads
              </Link>
              <Link
                href="/duvidas-rapidas"
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-white/20"
              >
                <HelpCircle className="h-4 w-4" aria-hidden="true" />
                FAQ
              </Link>
            </div>
          </div>

          <div className="rounded-2xl border border-white/20 bg-white/10 p-3 shadow-2xl backdrop-blur-md">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/20 text-white">
                  <PlayCircle className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold tracking-wide text-white sm:text-sm">
                    {HERO_VIDEO.titulo}
                  </p>
                  <p className="text-[11px] text-purple-200">
                    Tour inicial pela plataforma
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full bg-black/25 px-2.5 py-0.5 text-[11px] font-medium text-purple-100">
                  <Clock className="h-3 w-3" aria-hidden="true" />
                  {HERO_VIDEO.duracao}
                </span>
                <a
                  href={getVideoDownloadUrl(HERO_VIDEO)}
                  download="geral-00-introducao-cps-carreiras.mp4"
                  className="inline-flex items-center gap-1 rounded-lg bg-white/20 px-2.5 py-1 text-[11px] font-semibold text-white transition hover:bg-white/30"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  Baixar .mp4
                </a>
              </div>
            </div>

            <div className="overflow-hidden rounded-xl ring-1 ring-white/15">
              <TutorialVideoPlayer
                src={getVideoStreamUrl(HERO_VIDEO)}
                title={HERO_VIDEO.titulo}
                poster="/images/hero-video-thumb.png"
                className="aspect-video w-full bg-[#16082c]"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            Escolha seu perfil
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Navegação personalizada com os menus, manuais ilustrados e vídeos de cada tipo de
            acesso.
          </p>
        </div>
        <div className={`grid gap-5 ${gridColsClass}`}>
          {perfisVisiveis.map((perfil) => {
            const guias = GUIAS_POR_PERFIL[perfil.id];
            const totalVideos = new Set(
              guias.flatMap((g) => g.videos.map((v) => v.arquivo))
            ).size;
            return (
              <Link
                key={perfil.id}
                href={perfil.rotaBase}
                className="group flex flex-col justify-between rounded-2xl border border-purple-200/80 bg-white/85 p-6 shadow-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-purple-500 hover:shadow-md dark:border-purple-900/50 dark:bg-gray-900/75 dark:hover:border-purple-500/80"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 text-white shadow">
                      <ProfileIcon perfil={perfil.id} className="h-6 w-6" />
                    </span>
                    <div className="flex flex-col items-end gap-1">
                      <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-semibold text-purple-800 dark:bg-purple-950 dark:text-purple-200">
                        {guias.length} guias
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500 dark:text-gray-400">
                        <Film
                          className="h-3 w-3 text-purple-600 dark:text-purple-400"
                          aria-hidden="true"
                        />
                        {totalVideos} vídeos
                      </span>
                    </div>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-gray-900 group-hover:text-purple-700 dark:text-gray-50 dark:group-hover:text-purple-300">
                    {perfil.nome}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-400">
                    {perfil.descricao}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-purple-700 transition group-hover:gap-2 dark:text-purple-400">
                  Abrir guia
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="rounded-3xl border border-purple-200/80 bg-white/85 p-6 shadow-sm backdrop-blur dark:border-purple-900/50 dark:bg-gray-900/75 sm:p-8">
        <div className="flex flex-col gap-4 border-b border-purple-100 pb-6 dark:border-purple-900/50 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3.5">
            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-purple-600 to-purple-800 text-white shadow">
              <Download className="h-6 w-6" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
                Downloads
              </h2>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                Baixe os {perfisVisiveis.length} manuais completos (`.pdf` e `.docx`) ou acesse
                todos os vídeos tutoriais (`.mp4`) divididos por perfil.
              </p>
            </div>
          </div>
          <Link
            href="/downloads"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-purple-800 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:from-purple-700 hover:to-purple-900"
          >
            <Film className="h-4 w-4" aria-hidden="true" />
            Ver todos os manuais e vídeos
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className={`mt-6 grid gap-4 ${gridColsClass}`}>
          {perfisVisiveis.map((perfil) => (
            <div
              key={perfil.id}
              className="flex flex-col justify-between rounded-2xl border border-purple-100 bg-purple-50/40 p-4 dark:border-purple-900/40 dark:bg-gray-950/60"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300">
                  <ProfileIcon perfil={perfil.id} className="h-4 w-4" />
                </span>
                <h3 className="text-sm font-bold text-gray-900 dark:text-gray-100">
                  {perfil.nome}
                </h3>
              </div>

              <div className="mt-4 flex flex-col gap-2">
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={getManualDownloadUrl(perfil.id, "pdf")}
                    download
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-purple-700 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:bg-purple-800"
                  >
                    <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                    PDF
                  </a>
                  <a
                    href={getManualDownloadUrl(perfil.id, "docx")}
                    download
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-purple-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-purple-900 transition hover:bg-purple-50 dark:border-purple-700 dark:bg-gray-900 dark:text-purple-200 dark:hover:bg-purple-950"
                  >
                    <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    DOCX
                  </a>
                </div>
                <Link
                  href={`/downloads#downloads-${perfil.id}`}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-purple-200/80 bg-white/70 px-2.5 py-1.5 text-xs font-medium text-purple-800 transition hover:border-purple-400 hover:bg-purple-50 dark:border-purple-900/60 dark:bg-gray-900/60 dark:text-purple-300 dark:hover:bg-purple-950"
                >
                  <Film className="h-3.5 w-3.5" aria-hidden="true" />
                  Vídeos do perfil (.mp4)
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-50">
            Atalhos populares
          </h2>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Os tutoriais mais acessados pela comunidade do Centro Paula Souza.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {atalhosVisiveis.map((atalho) => (
            <Link
              key={atalho.href}
              href={atalho.href}
              className="group flex items-start gap-3.5 rounded-2xl border border-purple-200/70 bg-white/80 p-5 shadow-xs backdrop-blur transition hover:border-purple-400 hover:bg-white dark:border-purple-900/50 dark:bg-gray-900/70 dark:hover:border-purple-500/70 dark:hover:bg-gray-900"
            >
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-purple-100 text-purple-700 transition group-hover:bg-purple-700 group-hover:text-white dark:bg-purple-950 dark:text-purple-300 dark:group-hover:bg-purple-600 dark:group-hover:text-white">
                <ShortcutIcon href={atalho.href} />
              </span>
              <div className="min-w-0">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-purple-700 dark:text-purple-400">
                  {atalho.perfil}
                </span>
                <h3 className="mt-0.5 font-semibold text-gray-900 group-hover:text-purple-700 dark:text-gray-100 dark:group-hover:text-purple-300">
                  {atalho.titulo}
                </h3>
                <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                  {atalho.descricao}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
