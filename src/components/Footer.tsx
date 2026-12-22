"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Lock, LogOut, ShieldCheck } from "lucide-react";
import { useAdminAuth } from "@/components/AdminAuthProvider";

export function Footer() {
  const { isAdmin, logout } = useAdminAuth();
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    if (pathname.startsWith("/administrador")) {
      router.replace("/");
    }
    router.refresh();
  }

  return (
    <footer className="border-t border-purple-200/70 bg-white/60 py-6 text-xs text-gray-600 backdrop-blur dark:border-purple-900/50 dark:bg-gray-950/40 dark:text-gray-400">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 sm:flex-row">
        <p>Centro Paula Souza · Portal de Tutoriais CPS Carreiras</p>

        {isAdmin ? (
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-100 px-2.5 py-1 font-medium text-purple-800 dark:bg-purple-950 dark:text-purple-200">
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              Área de Administrador ativa
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 rounded-lg border border-purple-200 bg-white/80 px-2.5 py-1 font-medium text-gray-700 transition hover:border-purple-400 hover:text-purple-800 dark:border-purple-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:text-purple-200"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              Sair
            </button>
          </div>
        ) : (
          <Link
            href="/administrador/acesso"
            className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-gray-500 transition hover:bg-purple-100/70 hover:text-purple-800 dark:text-gray-400 dark:hover:bg-purple-950/60 dark:hover:text-purple-200"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            Área Restrita (Administrador)
          </Link>
        )}
      </div>
    </footer>
  );
}
