import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Download,
  FileDown,
  FileText,
  Lightbulb,
  ListTree,
  PlayCircle,
} from "lucide-react";
import type { ContentBlock, GuiaItem, PerfilConfig } from "@/types/portal";
import {
  getManualDownloadUrl,
  getVideoDownloadUrl,
  getVideoStreamUrl,
} from "@/lib/media";
import { StepImageLightbox } from "@/components/StepImageLightbox";
import { ProfileIcon } from "@/components/ProfileIcon";
import { TutorialVideoPlayer } from "@/components/TutorialVideoPlayer";

interface GuideShellProps {
  perfil: PerfilConfig;
  guias: GuiaItem[];
  atual: GuiaItem;
}

function renderBlock(block: ContentBlock, idx: number, fallbackAlt: string) {
  switch (block.type) {
    case "paragraph":
      return (
        <p
          key={idx}
          className="text-sm leading-relaxed text-gray-700 dark:text-gray-300 sm:text-[15px]"
        >
          {block.text}
        </p>
      );
    case "steps":
      return (
        <ol key={idx} className="space-y-2.5">
          {block.items.map((item, stepIdx) => (
            <li
              key={stepIdx}
              className="flex items-start gap-3 rounded-xl border border-purple-100 bg-white/85 px-4 py-3 text-sm leading-relaxed text-gray-700 shadow-2xs dark:border-purple-900/50 dark:bg-gray-900/70 dark:text-gray-300"
            >
              <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-purple-600 to-purple-800 text-xs font-bold text-white shadow-2xs">
                {stepIdx + 1}
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ol>
      );
    case "tip":
      return (
        <div
          key={idx}
          className="flex items-start gap-3 rounded-xl border border-purple-200 bg-purple-50/90 px-4 py-3 text-sm leading-relaxed text-purple-950 dark:border-purple-800/60 dark:bg-purple-950/50 dark:text-purple-100"
        >
          <Lightbulb
            className="mt-0.5 h-4 w-4 shrink-0 text-purple-700 dark:text-purple-300"
            aria-hidden="true"
          />
          <div>
            <span className="mr-1.5 font-semibold text-purple-800 dark:text-purple-300">
              Dica:
            </span>
            {block.text}
          </div>
        </div>
      );
    case "image": {
      const src = block.src.startsWith("/") ? block.src : `/${block.src}`;
      return (
        <StepImageLightbox
          key={idx}
          src={src}
          alt={block.caption ?? fallbackAlt}
          legenda={block.caption}
        />
      );
    }
    case "table":
      return (
        <div
          key={idx}
          className="overflow-x-auto rounded-xl border border-purple-200/80 bg-white/90 dark:border-purple-900/50 dark:bg-gray-950/80"
        >
          <table className="w-full border-collapse text-left text-sm">
            {block.headers.length > 0 && (
              <thead className="bg-purple-50/90 text-xs font-semibold uppercase tracking-wide text-purple-900 dark:bg-purple-950/60 dark:text-purple-200">
                <tr>
                  {block.headers.map((header, hIdx) => (
                    <th
                      key={hIdx}
                      className="border-b border-purple-200/80 px-4 py-2.5 dark:border-purple-900/50"
                    >
                      {header}
                    </th>
                  ))}
                </tr>
              </thead>
            )}
            <tbody className="divide-y divide-purple-100 dark:divide-purple-900/40">
              {block.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 text-gray-700 dark:text-gray-300">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
  }
}

export function GuideShell({ perfil, guias, atual }: GuideShellProps) {
  const currentIndex = guias.findIndex((item) => item.slug === atual.slug);
  const anterior = currentIndex > 0 ? guias[currentIndex - 1] : null;
  const proximo =
    currentIndex >= 0 && currentIndex < guias.length - 1 ? guias[currentIndex + 1] : null;

  return (
    <div className="mx-auto grid w-full max-w-7xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[265px_minmax(0,1fr)_220px]">
      <aside className="rounded-2xl border border-purple-200/70 bg-white/75 p-4 backdrop-blur dark:border-purple-900/50 dark:bg-gray-900/65 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:self-start">
        <div className="mb-4 flex items-center justify-between border-b border-purple-100 pb-3 dark:border-purple-900/50">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-purple-600 to-purple-800 text-white">
              <ProfileIcon perfil={perfil.id} className="h-4 w-4" />
            </span>
            <h2 className="text-xs font-bold uppercase tracking-wide text-purple-800 dark:text-purple-300">
              {perfil.nome}
            </h2>
          </div>
          <span className="text-xs text-gray-500 dark:text-gray-400">{guias.length}</span>
        </div>
        <nav aria-label="Menu do perfil" className="space-y-5">
          {perfil.grupos.map((grupo) => {
            const itensGrupo = guias.filter((g) => g.grupo === grupo);
            if (itensGrupo.length === 0) return null;
            return (
              <div key={grupo}>
                <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                  {grupo}
                </p>
                <ul className="space-y-1">
                  {itensGrupo.map((item) => {
                    const isActive = item.slug === atual.slug;
                    return (
                      <li key={item.slug}>
                        <Link
                          href={`${perfil.rotaBase}/${item.slug}`}
                          className={`flex items-center justify-between rounded-lg px-3 py-1.5 text-sm transition ${
                            isActive
                              ? "bg-purple-100 font-semibold text-purple-900 dark:bg-purple-950/90 dark:text-purple-200"
                              : "text-gray-700 hover:bg-purple-50 dark:text-gray-300 dark:hover:bg-purple-950/50"
                          }`}
                        >
                          <span className="truncate">{item.titulo}</span>
                          {item.videos.length > 0 && (
                            <PlayCircle
                              aria-label="Possui vídeo tutorial"
                              className="ml-2 h-3.5 w-3.5 shrink-0 text-purple-600 dark:text-purple-400"
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}
        </nav>
      </aside>

      <article className="min-w-0 space-y-8 rounded-3xl border border-purple-200/70 bg-white/80 p-6 shadow-sm backdrop-blur dark:border-purple-900/50 dark:bg-gray-900/70 sm:p-8">
        <header className="space-y-3 border-b border-purple-100 pb-6 dark:border-purple-900/50">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2.5 py-0.5 font-medium text-purple-800 dark:bg-purple-950 dark:text-purple-200">
                <ProfileIcon perfil={perfil.id} className="h-3.5 w-3.5" />
                {perfil.nome}
              </span>
              <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                {atual.grupo}
              </span>
              <span className="inline-flex items-center gap-1 text-gray-500 dark:text-gray-400">
                <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                {atual.tempoEstimado}
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <a
                href={getManualDownloadUrl(perfil.id, "pdf")}
                download
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-white px-2.5 py-1 text-xs font-medium text-purple-800 transition hover:border-purple-400 hover:bg-purple-50 dark:border-purple-800 dark:bg-gray-950 dark:text-purple-200 dark:hover:bg-purple-950"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                Manual (.pdf)
              </a>
              <a
                href={getManualDownloadUrl(perfil.id, "docx")}
                download
                className="inline-flex items-center gap-1.5 rounded-lg border border-purple-200 bg-white px-2.5 py-1 text-xs font-medium text-purple-800 transition hover:border-purple-400 hover:bg-purple-50 dark:border-purple-800 dark:bg-gray-950 dark:text-purple-200 dark:hover:bg-purple-950"
              >
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                Manual (.docx)
              </a>
            </div>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-950 dark:text-gray-50 sm:text-3xl">
            {atual.titulo}
          </h1>
          <p className="text-base text-gray-600 dark:text-gray-300">{atual.resumo}</p>
        </header>

        {atual.videos.length > 0 && (
          <section id="video-tutorial" className="scroll-mt-24 space-y-4">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-gray-900 dark:text-gray-100">
              <PlayCircle className="h-5 w-5 text-purple-700 dark:text-purple-400" aria-hidden="true" />
              Vídeo tutorial
            </h2>
            <div className="grid gap-4">
              {atual.videos.map((video) => (
                <div
                  key={video.id}
                  className="overflow-hidden rounded-2xl border border-purple-200/80 bg-purple-50/40 dark:border-purple-900/50 dark:bg-gray-950/70"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-purple-100 px-4 py-2.5 text-sm dark:border-purple-900/50">
                    <span className="inline-flex items-center gap-2 font-medium text-gray-900 dark:text-gray-100">
                      <PlayCircle
                        className="h-4 w-4 text-purple-700 dark:text-purple-400"
                        aria-hidden="true"
                      />
                      {video.titulo}
                    </span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-gray-500 dark:text-gray-400">
                        {video.duracao ?? "~1 min"}
                      </span>
                      <a
                        href={getVideoDownloadUrl(video)}
                        download={video.arquivo.split("/").pop()}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-purple-600 to-purple-800 px-3 py-1 text-xs font-semibold text-white shadow-2xs transition hover:from-purple-700 hover:to-purple-900"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        Baixar vídeo (.mp4)
                      </a>
                    </div>
                  </div>
                  <div className="p-4">
                    <TutorialVideoPlayer
                      src={getVideoStreamUrl(video)}
                      title={video.titulo}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="space-y-8">
          {atual.sections.map((section) => (
            <section key={section.id} id={section.id} className="scroll-mt-24 space-y-4">
              <h2 className="text-xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
                {section.title}
              </h2>
              <div className="space-y-4">
                {section.blocks.map((block, bIdx) => renderBlock(block, bIdx, section.title))}
              </div>
            </section>
          ))}
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-purple-100 pt-6 dark:border-purple-900/50">
          {anterior ? (
            <Link
              href={`${perfil.rotaBase}/${anterior.slug}`}
              className="group rounded-xl border border-purple-200/80 bg-white/80 px-4 py-2.5 text-sm transition hover:border-purple-400 dark:border-purple-900/60 dark:bg-gray-950/60"
            >
              <span className="flex items-center gap-1 text-xs text-gray-500">
                <ArrowLeft className="h-3 w-3" aria-hidden="true" />
                Anterior
              </span>
              <span className="font-medium text-gray-900 group-hover:text-purple-700 dark:text-gray-100 dark:group-hover:text-purple-300">
                {anterior.titulo}
              </span>
            </Link>
          ) : (
            <div />
          )}
          {proximo ? (
            <Link
              href={`${perfil.rotaBase}/${proximo.slug}`}
              className="group rounded-xl border border-purple-200/80 bg-white/80 px-4 py-2.5 text-right text-sm transition hover:border-purple-400 dark:border-purple-900/60 dark:bg-gray-950/60"
            >
              <span className="flex items-center justify-end gap-1 text-xs text-gray-500">
                Próximo
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </span>
              <span className="font-medium text-gray-900 group-hover:text-purple-700 dark:text-gray-100 dark:group-hover:text-purple-300">
                {proximo.titulo}
              </span>
            </Link>
          ) : (
            <div />
          )}
        </footer>
      </article>

      <aside className="hidden lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:self-start">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400">
          <ListTree className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" aria-hidden="true" />
          Nesta página
        </p>
        <ul className="mt-3 space-y-2 border-l border-purple-200 pl-3 text-xs dark:border-purple-900/60">
          {atual.videos.length > 0 && (
            <li>
              <a
                href="#video-tutorial"
                className="inline-flex items-center gap-1 font-medium text-purple-700 hover:underline dark:text-purple-400"
              >
                <PlayCircle className="h-3.5 w-3.5" aria-hidden="true" />
                Vídeo tutorial
              </a>
            </li>
          )}
          {atual.sections.map((section) => (
            <li key={section.id}>
              <a
                href={`#${section.id}`}
                className="block leading-snug text-gray-600 hover:text-purple-700 dark:text-gray-400 dark:hover:text-purple-300"
              >
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
