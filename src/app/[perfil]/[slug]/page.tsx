import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { GuideShell } from "@/components/GuideShell";
import {
  getGuia,
  getGuiasByPerfil,
  GUIAS_POR_PERFIL,
  isPerfilId,
  PERFIL_MAP,
} from "@/data/perfis";
import type { PerfilId } from "@/types/portal";

export function generateStaticParams() {
  const params: Array<{ perfil: PerfilId; slug: string }> = [];
  for (const perfil of Object.keys(GUIAS_POR_PERFIL) as PerfilId[]) {
    for (const guia of GUIAS_POR_PERFIL[perfil]) {
      params.push({ perfil, slug: guia.slug });
    }
  }
  return params;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ perfil: string; slug: string }>;
}): Promise<Metadata> {
  const { perfil, slug } = await params;
  if (!isPerfilId(perfil)) return {};
  const guia = getGuia(perfil, slug);
  if (!guia) return {};
  return {
    title: `${guia.titulo} · ${PERFIL_MAP[perfil].nomeCurto} | CPS Carreiras`,
    description: guia.resumo,
    ...(perfil === "administrador"
      ? { robots: { index: false, follow: false } }
      : {}),
  };
}

export default async function GuiaPage({
  params,
}: {
  params: Promise<{ perfil: string; slug: string }>;
}) {
  const { perfil, slug } = await params;

  if (!isPerfilId(perfil)) {
    notFound();
  }

  const guia = getGuia(perfil, slug);
  if (!guia) {
    notFound();
  }

  const guias = getGuiasByPerfil(perfil);

  return <GuideShell perfil={PERFIL_MAP[perfil]} guias={guias} atual={guia} />;
}
