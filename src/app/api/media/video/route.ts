import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

const ALLOWED_VIDEO_PATH = /^[a-z0-9/_-]+\.mp4$/;

function getVideoBaseDir() {
  return (
    process.env.VIDEO_STORAGE_DIR ??
    path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "videos")
  );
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
    return NextResponse.json(
      {
        error: "Vídeo ainda não disponibilizado no diretório local de mídia.",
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
