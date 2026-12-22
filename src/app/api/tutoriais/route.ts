import { NextRequest, NextResponse } from "next/server";
import { isPerfilId, searchGuias } from "@/data/perfis";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const query = searchParams.get("q") ?? "";
  const perfilParam = searchParams.get("perfil") ?? undefined;
  const perfil = perfilParam && isPerfilId(perfilParam) ? perfilParam : undefined;

  const items = searchGuias(query, perfil).map(({ perfil: p, guia }) => ({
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
