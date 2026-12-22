"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { X, ZoomIn } from "lucide-react";

interface StepImageLightboxProps {
  src: string;
  alt: string;
  legenda?: string;
}

export function StepImageLightbox({ src, alt, legenda }: StepImageLightboxProps) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const modal =
    open && typeof document !== "undefined"
      ? createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={alt}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs sm:p-6"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="relative flex max-h-[92vh] max-w-[94vw] flex-col overflow-hidden rounded-2xl border border-purple-800/40 bg-gray-950 shadow-2xl"
            >
              <div className="flex items-center justify-between gap-4 border-b border-white/10 px-4 py-2.5">
                <p className="truncate text-xs font-medium text-gray-300">
                  {legenda ?? alt}
                </p>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/25"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                  Fechar
                </button>
              </div>
              <div className="flex items-center justify-center overflow-auto p-3 sm:p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={alt}
                  className="block h-auto max-h-[78vh] w-auto max-w-[88vw] rounded-xl object-contain"
                />
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <>
      <figure className="mt-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative inline-flex max-w-full min-h-[56px] min-w-[140px] cursor-pointer items-center justify-center overflow-hidden rounded-xl border border-purple-200/80 bg-white text-left shadow-2xs dark:border-purple-900/50 dark:bg-gray-950"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="block h-auto max-h-[560px] w-auto max-w-full object-contain transition group-hover:scale-[1.01]"
          />
          <span className="absolute right-2.5 bottom-2.5 inline-flex items-center gap-1.5 rounded-lg bg-purple-950/80 px-2.5 py-1 text-xs font-medium text-white opacity-90 backdrop-blur transition group-hover:opacity-100">
            <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
            Ampliar
          </span>
        </button>
        {legenda && (
          <figcaption className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
            {legenda}
          </figcaption>
        )}
      </figure>

      {modal}
    </>
  );
}
