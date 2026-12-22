import { NextResponse } from "next/server";
import { GUIAS_POR_PERFIL, PERFIS } from "@/data/perfis";

export async function GET() {
  const totalGuias = Object.values(GUIAS_POR_PERFIL).reduce(
    (sum, items) => sum + items.length,
    0
  );

  return NextResponse.json({
    status: "ok",
    service: "portal-cps-carreiras",
    perfis: PERFIS.length,
    totalGuias,
    timestamp: new Date().toISOString(),
  });
}
