"use client";

import { useEffect, useState } from "react";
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
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <figure className="mt-3">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="group relative block w-full overflow-hidden rounded-xl border border-purple-200/80 bg-white text-left shadow-2xs dark:border-purple-900/50 dark:bg-gray-950"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            loading="lazy"
            className="w-full object-contain transition group-hover:scale-[1.01]"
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

      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={alt}
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[92vh] max-w-6xl overflow-auto rounded-2xl border border-purple-800/40 bg-gray-950 p-3 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-lg bg-white/15 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur hover:bg-white/25"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              Fechar
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={alt}
              className="max-h-[82vh] w-auto rounded-xl object-contain"
            />
            {legenda && (
              <p className="mt-2 text-center text-xs text-gray-300">{legenda}</p>
            )}
          </div>
        </div>
      )}
    </>
  );
}
