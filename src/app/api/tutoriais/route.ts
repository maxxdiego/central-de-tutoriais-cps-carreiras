import { NextRequest, NextResponse } from "next/server";
import { isPerfilId, searchGuias } from "@/data/perfis";
import {
  ADMIN_SESSION_COOKIE,
  verifyAdminSessionToken,
} from "@/lib/admin-auth";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const perfilParam = searchParams.get("perfil") ?? undefined;
  const perfil = perfilParam && isPerfilId(perfilParam) ? perfilParam : undefined;

  const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
  const isAdmin = await verifyAdminSessionToken(token);

  if (perfil === "administrador" && !isAdmin) {
    return NextResponse.json(
      { error: "Acesso restrito. Informe a senha da equipe em /administrador/acesso." },
      { status: 401 }
    );
  }

  const items = searchGuias(query, perfil)
    .filter(({ perfil: p }) => isAdmin || p !== "administrador")
    .map(({ perfil: p, guia }) => ({
      perfil: p,
      slug: guia.slug,
      href: `/${p}/${guia.slug}`,
      titulo: guia.titulo,
      resumo: guia.resumo,
      grupo: guia.grupo,
      tempoEstimado: guia.tempoEstimado,
      videosCount: guia.videos.length,
    }));

  return NextResponse.json({
    query,
    perfil: perfil ?? "todos",
    total: items.length,
    items,
  });
}
