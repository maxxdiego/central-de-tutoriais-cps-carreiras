export type PerfilId =
  | "aluno"
  | "professor"
  | "superintendente"
  | "administrador";

export interface VideoTutorial {
  id: string;
  titulo: string;
  arquivo: string;
  duracao?: string;
}

export type ContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "steps"; items: string[] }
  | { type: "tip"; text: string }
  | { type: "image"; src: string; width?: number; height?: number; caption?: string }
  | { type: "table"; headers: string[]; rows: string[][] };

export interface GuiaSection {
  id: string;
  key: string;
  title: string;
  blocks: ContentBlock[];
}

export interface GuiaItem {
  slug: string;
  titulo: string;
  resumo: string;
  grupo: string;
  tempoEstimado: string;
  videos: VideoTutorial[];
  sections: GuiaSection[];
}

export interface PerfilConfig {
  id: PerfilId;
  nome: string;
  nomeCurto: string;
  descricao: string;
  rotaBase: `/${PerfilId}`;
  manualLabel: string;
  grupos: string[];
}

export interface DuvidaRapida {
  id: string;
  pergunta: string;
  resposta: string;
  perfil: PerfilId;
  perfilLabel: string;
  rotaRelacionada: string;
}

export interface AtalhoPopular {
  titulo: string;
  descricao: string;
  href: string;
  perfil: PerfilId;
}
