import { notFound, redirect } from "next/navigation";
import { getGuiasByPerfil, isPerfilId, PERFIS } from "@/data/perfis";

export function generateStaticParams() {
  return PERFIS.map((perfil) => ({ perfil: perfil.id }));
}

export default async function PerfilIndexPage({
  params,
}: {
  params: Promise<{ perfil: string }>;
}) {
  const { perfil } = await params;

  if (!isPerfilId(perfil)) {
    notFound();
  }

  const guias = getGuiasByPerfil(perfil);
  if (guias.length === 0) {
    notFound();
  }

  redirect(`/${perfil}/${guias[0].slug}`);
}
