import fs from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { NextRequest, NextResponse } from "next/server";
import { isPerfilId } from "@/data/perfis";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";
import type { PerfilId } from "@/types/portal";

const MANUAL_FILES: Record<PerfilId, string> = {
  aluno: "Manual_CPS_Carreiras_Aluno",
  professor: "Manual_CPS_Carreiras_Professor",
  superintendente: "Manual_CPS_Carreiras_Superintendente_Coordenador",
  administrador: "Manual_CPS_Carreiras_Administrador",
};

const MIME_TYPES = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
} as const;

function getManualBaseDir(perfil: PerfilId) {
  if (process.env.MANUAL_STORAGE_DIR) {
    return process.env.MANUAL_STORAGE_DIR;
  }
  if (perfil === "administrador") {
    return path.join(/*turbopackIgnore: true*/ process.cwd(), "private", "manuais");
  }
  return path.join(/*turbopackIgnore: true*/ process.cwd(), "public", "manuais");
}

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const perfil = searchParams.get("perfil") ?? "";
  const format = searchParams.get("format") ?? "";

  if (!isPerfilId(perfil) || (format !== "pdf" && format !== "docx")) {
    return NextResponse.json(
      { error: "Parâmetros inválidos. Informe perfil e format (pdf ou docx)." },
      { status: 400 }
    );
  }

  if (perfil === "administrador") {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const authenticated = await verifyAdminSessionToken(token);
    if (!authenticated) {
      return NextResponse.json(
        { error: "Acesso restrito. Informe a senha da equipe em /administrador/acesso." },
        { status: 401 }
      );
    }
  }

  const fileName = `${MANUAL_FILES[perfil]}.${format}`;
  const baseDir = path.resolve(/*turbopackIgnore: true*/ getManualBaseDir(perfil));
  const filePath = path.resolve(/*turbopackIgnore: true*/ baseDir, fileName);

  if (!filePath.startsWith(baseDir)) {
    return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
  }

  if (!fs.existsSync(/*turbopackIgnore: true*/ filePath)) {
    return NextResponse.json(
      {
        error: "Manual ainda não disponibilizado no diretório local de downloads.",
        expectedFile: fileName,
      },
      { status: 404 }
    );
  }

  const stat = fs.statSync(/*turbopackIgnore: true*/ filePath);
  const stream = fs.createReadStream(/*turbopackIgnore: true*/ filePath);
  const webStream = Readable.toWeb(stream) as ReadableStream;

  return new NextResponse(webStream, {
    status: 200,
    headers: {
      "Content-Type": MIME_TYPES[format],
      "Content-Length": String(stat.size),
      "Content-Disposition": `attachment; filename="${fileName}"`,
    },
  });
}
