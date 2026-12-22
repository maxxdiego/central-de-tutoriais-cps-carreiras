import type { PerfilId, VideoTutorial } from "@/types/portal";

const CDN_BASE = process.env.NEXT_PUBLIC_VIDEO_CDN_BASE?.replace(/\/$/, "");

export function getVideoStreamUrl(video: VideoTutorial): string {
  const isAdminVideo = video.arquivo.startsWith("administrador/");
  if (CDN_BASE && !isAdminVideo) {
    return `${CDN_BASE}/${video.arquivo}`;
  }
  const params = new URLSearchParams({
    file: video.arquivo,
  });
  return `/api/media/video?${params.toString()}`;
}

export function getVideoDownloadUrl(video: VideoTutorial): string {
  const isAdminVideo = video.arquivo.startsWith("administrador/");
  if (CDN_BASE && !isAdminVideo) {
    return `${CDN_BASE}/${video.arquivo}?download=1`;
  }
  const params = new URLSearchParams({
    file: video.arquivo,
    download: "1",
  });
  return `/api/media/video?${params.toString()}`;
}

export function getManualDownloadUrl(perfil: PerfilId, format: "pdf" | "docx"): string {
  const params = new URLSearchParams({ perfil, format });
  return `/api/media/manual?${params.toString()}`;
}

export function getAssetImageUrl(path?: string): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("/")) {
    return path;
  }
  return `/assets/${path}`;
}
