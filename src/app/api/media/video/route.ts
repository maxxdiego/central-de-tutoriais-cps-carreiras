import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { list } from "@vercel/blob";
import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

const ALLOWED_VIDEO_PATH = /^[a-z0-9/_-]+\.mp4$/;
const adminBlobUrlCache = new Map<string, string>();

function getVideoBaseDir() {
  return (
    process.env.VIDEO_STORAGE_DIR ??
    path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "videos")
  );
}

async function resolveAdminBlobUrl(fileParam: string): Promise<string | null> {
  const cached = adminBlobUrlCache.get(fileParam);
  if (cached) return cached;

  const token = process.env.BLOB_READ_WRITE_TOKEN;
  const adminPrefix = process.env.ADMIN_BLOB_PREFIX?.replace(/^\/+|\/+$/g, "");
  if (!token || !adminPrefix) return null;

  const stem = `${adminPrefix}/${fileParam.replace(/\.mp4$/, "")}`;
  const { blobs } = await list({ prefix: stem, limit: 10, token });
  const match = blobs.find(
    (blob) =>
      blob.pathname === `${adminPrefix}/${fileParam}` ||
      (blob.pathname.startsWith(`${stem}-`) && blob.pathname.endsWith(".mp4"))
  );

  if (!match) return null;
  adminBlobUrlCache.set(fileParam, match.url);
  return match.url;
}

async function proxyRemoteVideo(
  remoteUrl: string,
  downloadName: string,
  isDownload: boolean,
  rangeHeader: string | null
): Promise<NextResponse> {
  const upstreamHeaders: HeadersInit = {};
  if (rangeHeader && !isDownload) {
    upstreamHeaders.Range = rangeHeader;
  }

  const upstream = await fetch(remoteUrl, {
    headers: upstreamHeaders,
    cache: "no-store",
  });

  if (!upstream.ok && upstream.status !== 206) {
    return NextResponse.json(
      { error: "Não foi possível carregar o vídeo no armazenamento remoto." },
      { status: upstream.status === 404 ? 404 : 502 }
    );
  }

  const headers = new Headers();
  headers.set("Content-Type", upstream.headers.get("content-type") ?? "video/mp4");
  headers.set("Accept-Ranges", upstream.headers.get("accept-ranges") ?? "bytes");
  headers.set("Cache-Control", "private, no-store");

  const contentLength = upstream.headers.get("content-length");
  if (contentLength) headers.set("Content-Length", contentLength);

  const contentRange = upstream.headers.get("content-range");
  if (contentRange) headers.set("Content-Range", contentRange);

  if (isDownload) {
    headers.set("Content-Disposition", `attachment; filename="${downloadName}"`);
  }

  return new NextResponse(upstream.body, {
    status: upstream.status,
    headers,
  });
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const fileParam = (searchParams.get("file") ?? "").replace(/\\/g, "/").replace(/^\/+/, "");
  const isDownload = searchParams.get("download") === "1";

  if (
    !fileParam ||
    fileParam.includes("..") ||
    path.isAbsolute(fileParam) ||
    !ALLOWED_VIDEO_PATH.test(fileParam)
  ) {
    return NextResponse.json({ error: "Arquivo de vídeo inválido." }, { status: 400 });
  }

  if (fileParam.startsWith("administrador/")) {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const authenticated = await verifyAdminSessionToken(token);
    if (!authenticated) {
      return NextResponse.json(
        { error: "Acesso restrito. Informe a senha da equipe em /administrador/acesso." },
        { status: 401 }
      );
    }
  }

  const baseDir = path.resolve(/*turbopackIgnore: true*/ getVideoBaseDir());
  const filePath = path.resolve(/*turbopackIgnore: true*/ baseDir, ...fileParam.split("/"));

  if (!filePath.startsWith(baseDir + path.sep)) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
    const downloadName = path.basename(fileParam);
    const range = request.headers.get("range");

    if (fileParam.startsWith("administrador/")) {
      const adminBlobUrl = await resolveAdminBlobUrl(fileParam);
      if (adminBlobUrl) {
        return proxyRemoteVideo(adminBlobUrl, downloadName, isDownload, range);
      }
    } else {
      const cdnBase = process.env.NEXT_PUBLIC_VIDEO_CDN_BASE?.replace(/\/$/, "");
      if (cdnBase) {
        const target = `${cdnBase}/${fileParam}${isDownload ? "?download=1" : ""}`;
        return NextResponse.redirect(target, 302);
      }
    }

    return NextResponse.json(
      {
        error: "Vídeo ainda não disponibilizado no armazenamento de mídia.",
        expectedFile: fileParam,
      },
      { status: 404 }
    );
  }

  const stat = fs.statSync(/*turbopackIgnore: true*/ filePath);
  const fileSize = stat.size;
  const range = request.headers.get("range");
  const downloadName = path.basename(filePath);

  const baseHeaders: Record<string, string> = {
    "Content-Type": "video/mp4",
    "Accept-Ranges": "bytes",
  };

  if (isDownload) {
    baseHeaders["Content-Disposition"] = `attachment; filename="${downloadName}"`;
  }

  if (range && !isDownload) {
    const match = /bytes=(\d+)-(\d*)/.exec(range);
    const start = match ? Number.parseInt(match[1], 10) : 0;
    const end = match && match[2] ? Number.parseInt(match[2], 10) : fileSize - 1;

    if (start >= fileSize || end >= fileSize || start > end) {
      return new NextResponse(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${fileSize}` },
      });
    }

    const chunkSize = end - start + 1;
    const stream = fs.createReadStream(/*turbopackIgnore: true*/ filePath, { start, end });
    const webStream = Readable.toWeb(stream) as ReadableStream;

    return new NextResponse(webStream, {
      status: 206,
      headers: {
        ...baseHeaders,
        "Content-Range": `bytes ${start}-${end}/${fileSize}`,
        "Content-Length": String(chunkSize),
      },
    });
  }

  const stream = fs.createReadStream(/*turbopackIgnore: true*/ filePath);
  const webStream = Readable.toWeb(stream) as ReadableStream;

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      ...baseHeaders,
      "Content-Length": String(fileSize),
    },
  });
}
