"use client";

import { useEffect, useRef, useState } from "react";
import { Play } from "lucide-react";

interface TutorialVideoPlayerProps {
  src: string;
  title: string;
  poster?: string;
  className?: string;
}

const PLAY_EVENT = "cps-portal-video-play";

export function TutorialVideoPlayer({
  src,
  title,
  poster = "/images/video-thumb-default.png",
  className = "aspect-video w-full rounded-xl bg-white ring-1 ring-purple-100 dark:ring-purple-900/40",
}: TutorialVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  // Reseta a capa ao trocar de vídeo
  useEffect(() => {
    setHasStarted(false);
  }, [src]);

  // Pausa este vídeo se outro vídeo começar a tocar na página
  useEffect(() => {
    const onOtherVideoPlay = (event: Event) => {
      const custom = event as CustomEvent<HTMLVideoElement | null>;
      const current = videoRef.current;
      if (current && custom.detail !== current && !current.paused) {
        current.pause();
      }
    };

    window.addEventListener(PLAY_EVENT, onOtherVideoPlay);
    return () => {
      window.removeEventListener(PLAY_EVENT, onOtherVideoPlay);
    };
  }, []);

  // Pausa ao trocar o vídeo ou desmontar o componente
  useEffect(() => {
    const current = videoRef.current;
    return () => {
      if (current && !current.paused) {
        current.pause();
      }
    };
  }, [src]);

  const handlePlay = () => {
    const current = videoRef.current;
    if (!current) return;

    setHasStarted(true);

    // Pausa imediatamente qualquer outro elemento <video> no DOM
    document.querySelectorAll("video").forEach((el) => {
      if (el !== current && !el.paused) {
        el.pause();
      }
    });

    window.dispatchEvent(new CustomEvent(PLAY_EVENT, { detail: current }));
  };

  const handleStartFromCover = () => {
    setHasStarted(true);
    const current = videoRef.current;
    if (current) {
      void current.play().catch(() => {
        // Caso o navegador bloqueie autoplay programático, os controles ficam visíveis
      });
    }
  };

  return (
    <div className={`relative overflow-hidden ${className}`}>
      <video
        key={src}
        ref={videoRef}
        controls={hasStarted}
        preload="none"
        poster={poster}
        aria-label={title}
        onPlay={handlePlay}
        className="h-full w-full bg-black object-contain"
        src={src}
      >
        Seu navegador não suporta reprodução de vídeo HTML5.
      </video>

      {!hasStarted && (
        <button
          type="button"
          onClick={handleStartFromCover}
          aria-label={`Reproduzir vídeo: ${title}`}
          className="group absolute inset-0 flex h-full w-full cursor-pointer items-center justify-center bg-inherit focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt={title}
            className="h-full w-full object-contain transition duration-300 group-hover:scale-[1.02]"
          />
          <span
            aria-hidden="true"
            className="absolute inset-0 bg-black/0 transition duration-300 group-hover:bg-black/15"
          />
          <span className="absolute inline-flex h-16 w-16 items-center justify-center rounded-full bg-purple-700/90 text-white shadow-xl ring-4 ring-white/40 backdrop-blur-xs transition duration-300 group-hover:scale-110 group-hover:bg-purple-600">
            <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
          </span>
        </button>
      )}
    </div>
  );
}
