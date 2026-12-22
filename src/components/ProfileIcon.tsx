import {
  BookOpenCheck,
  Building2,
  GraduationCap,
  ShieldCheck,
} from "lucide-react";
import type { PerfilId } from "@/types/portal";

interface ProfileIconProps {
  perfil: PerfilId;
  className?: string;
}

export function ProfileIcon({ perfil, className = "h-5 w-5" }: ProfileIconProps) {
  switch (perfil) {
    case "aluno":
      return <GraduationCap className={className} aria-hidden="true" />;
    case "professor":
      return <BookOpenCheck className={className} aria-hidden="true" />;
    case "superintendente":
      return <Building2 className={className} aria-hidden="true" />;
    case "administrador":
      return <ShieldCheck className={className} aria-hidden="true" />;
  }
}
