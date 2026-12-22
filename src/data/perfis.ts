import alunoJson from "@/content/aluno.json";
import professorJson from "@/content/professor.json";
import superintendenteJson from "@/content/superintendente.json";
import administradorJson from "@/content/administrador.json";
import faqJson from "@/content/faq.json";
import type {
  AtalhoPopular,
  ContentBlock,
  DuvidaRapida,
  GuiaItem,
  GuiaSection,
  PerfilConfig,
  PerfilId,
  VideoTutorial,
} from "@/types/portal";

interface RawPage {
  profile: string;
  profileLabel: string;
  order: number;
  group: string;
  slug: string;
  route: string;
  title: string;
  summary: string;
  videos: string[];
  sections: GuiaSection[];
}

interface RawProfileFile {
  profile: PerfilId;
  label: string;
  pages: RawPage[];
}

interface RawFaqFile {
  items: Array<{
    id: string;
    profile: PerfilId;
    profileLabel: string;
    question: string;
    answer: string;
  }>;
}

const VIDEO_TITLES: Record<string, string> = {
  "aluno/aluno-01-apresentacao.mp4": "Página de Apresentação",
  "aluno/aluno-02-login.mp4": "Login na Plataforma",
  "aluno/aluno-03-mapeamento-de-carreira.mp4": "Mapeamento de Carreira",
  "aluno/aluno-04-pagina-inicial.mp4": "Página Inicial e Meu Acesso",
  "aluno/aluno-05-perfil.mp4": "Editar Perfil e Redes Sociais",
  "aluno/aluno-06-avatar.mp4": "Personalizar Avatar",
  "aluno/aluno-07-trilhas-formativas.mp4": "Trilhas Formativas",
  "aluno/aluno-08-buscando-e-iniciando-trilha.mp4": "Buscando e Iniciando uma Trilha",
  "aluno/aluno-09-respondendo-quiz.mp4": "Aulas e Quiz",
  "aluno/aluno-10-meus-certificados.mp4": "Meus Certificados",
  "aluno/aluno-11-simulador-de-entrevistas.mp4": "Simulador de Entrevistas com IA",
  "aluno/aluno-12-simulador-de-entrevistas-libras.mp4": "Simulador com Acessibilidade em Libras",
  "aluno/aluno-13-plataformas-de-emprego.mp4": "Plataformas de Emprego",
  "aluno/aluno-14-noticias-e-artigos.mp4": "Notícias e Artigos",
  "aluno/aluno-15-botao-do-panico-e-area-da-unidade.mp4": "Botão do Pânico e Área da Unidade",
  "professor/professor-01-perfil.mp4": "Menu, Perfil e Página Inicial do Professor",
  "professor/professor-02-area-da-unidade-eventos-e-avisos.mp4": "Área da Unidade, Eventos e Avisos",
  "professor/professor-03-cadastro-de-empresas.mp4": "Cadastro de Empresas",
  "superintendente/superintendente-01-perfil-unidade-e-dashboard.mp4": "Visão Geral, Perfil e Unidade",
  "superintendente/superintendente-02-permissoes-de-edicao-e-unidade.mp4":
    "Permissões de Edição, Eventos e Avisos",
  "administrador/administrador-01-dashboard-e-logs.mp4": "Dashboard Administrativo e Logs",
  "administrador/administrador-02-gerenciar-formacoes.mp4": "Gerenciar Formações",
  "administrador/administrador-03-gerenciar-trilhas.mp4": "Gerenciar Trilhas",
  "administrador/administrador-04-mapeamento-de-carreira.mp4": "Mapeamento de Carreira",
  "administrador/administrador-05-gerenciar-avatares.mp4": "Gerenciar Avatares",
  "administrador/administrador-06-gerenciar-insignias.mp4": "Gerenciar Insígnias",
  "administrador/administrador-07-gerenciar-noticias.mp4": "Gerenciar Notícias",
  "administrador/administrador-08-gerenciar-artigos.mp4": "Gerenciar Artigos",
  "administrador/administrador-09-gerenciar-unidades.mp4": "Gerenciar Unidades",
  "administrador/administrador-10-gerenciar-empresas.mp4": "Gerenciar Empresas",
  "administrador/administrador-11-gerenciar-usuarios.mp4": "Gerenciar Usuários",
  "compartilhados/geral-01-dashboard-fonte-de-talentos.mp4": "Dashboard da Fonte de Talentos",
};

function formatVideoTitle(arquivo: string): string {
  if (VIDEO_TITLES[arquivo]) return VIDEO_TITLES[arquivo];
  const base = arquivo.split("/").pop()?.replace(/\.mp4$/i, "") ?? arquivo;
  return base.replace(/[-_]+/g, " ");
}

function estimateReadingTime(page: RawPage): string {
  const blockCount = page.sections.reduce((acc, sec) => acc + sec.blocks.length, 0);
  const mins = Math.max(1, Math.min(8, Math.ceil(blockCount / 6) + page.videos.length));
  return `${mins} min`;
}

function mapRawPages(file: RawProfileFile): GuiaItem[] {
  return file.pages.map((page) => {
    const videos: VideoTutorial[] = (page.videos ?? []).map((arquivo, idx) => ({
      id: `${page.profile}-${page.slug}-v${idx + 1}`,
      titulo: formatVideoTitle(arquivo),
      arquivo,
      duracao: "~1 min",
    }));

    return {
      slug: page.slug,
      titulo: page.title,
      resumo: page.summary,
      grupo: page.group,
      tempoEstimado: estimateReadingTime(page),
      videos,
      sections: page.sections as GuiaSection[],
    };
  });
}

function uniqueGroups(pages: GuiaItem[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const p of pages) {
    if (!seen.has(p.grupo)) {
      seen.add(p.grupo);
      out.push(p.grupo);
    }
  }
  return out;
}

export const GUIAS_POR_PERFIL: Record<PerfilId, GuiaItem[]> = {
  aluno: mapRawPages(alunoJson as unknown as RawProfileFile),
  professor: mapRawPages(professorJson as unknown as RawProfileFile),
  superintendente: mapRawPages(superintendenteJson as unknown as RawProfileFile),
  administrador: mapRawPages(administradorJson as unknown as RawProfileFile),
};

export const PERFIS: PerfilConfig[] = [
  {
    id: "aluno",
    nome: "Aluno / Egresso",
    nomeCurto: "Aluno",
    descricao:
      "Primeiro acesso, mapeamento de carreira, trilhas formativas, certificados, simulador com IA e plataformas de emprego.",
    rotaBase: "/aluno",
    manualLabel: "Baixar Manual do Aluno",
    grupos: uniqueGroups(GUIAS_POR_PERFIL.aluno),
  },
  {
    id: "professor",
    nome: "Professor",
    nomeCurto: "Professor",
    descricao:
      "Perfil docente, área da unidade, eventos e avisos, cadastro de empresas parceiras e dashboard da fonte de talentos.",
    rotaBase: "/professor",
    manualLabel: "Baixar Manual do Professor",
    grupos: uniqueGroups(GUIAS_POR_PERFIL.professor),
  },
  {
    id: "superintendente",
    nome: "Superintendente / Coordenador",
    nomeCurto: "Superintendente/Coordenador",
    descricao:
      "Gestão da unidade, permissões de edição para professores, eventos, avisos e inteligência de mercado.",
    rotaBase: "/superintendente",
    manualLabel: "Baixar Manual do Superintendente",
    grupos: uniqueGroups(GUIAS_POR_PERFIL.superintendente),
  },
  {
    id: "administrador",
    nome: "Administrador",
    nomeCurto: "Administrador",
    descricao:
      "Painel global, logs de auditoria e gestão completa de formações, trilhas, usuários, unidades, empresas e conteúdo.",
    rotaBase: "/administrador",
    manualLabel: "Baixar Manual do Administrador",
    grupos: uniqueGroups(GUIAS_POR_PERFIL.administrador),
  },
];

export const PERFIL_MAP: Record<PerfilId, PerfilConfig> = PERFIS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<PerfilId, PerfilConfig>
);

export const ATALHOS_POPULARES: AtalhoPopular[] = [
  {
    titulo: "Primeiro Acesso e Login",
    descricao: "Como entrar com e-mail institucional e recuperar senha.",
    href: "/aluno/login",
    perfil: "aluno",
  },
  {
    titulo: "Trilhas e Certificados",
    descricao: "Inicie trilhas formativas e emita seus certificados.",
    href: "/aluno/trilhas",
    perfil: "aluno",
  },
  {
    titulo: "Simulador de Entrevista com IA",
    descricao: "Treine respostas com feedback instantâneo e Libras.",
    href: "/aluno/simulador",
    perfil: "aluno",
  },
  {
    titulo: "Área da Unidade",
    descricao: "Indicadores, eventos, avisos e permissões da escola.",
    href: "/professor/area-da-unidade",
    perfil: "professor",
  },
  {
    titulo: "Dashboard da Fonte de Talentos",
    descricao: "Explore as 9 abas de inteligência de mercado do LinkedIn.",
    href: "/superintendente/dashboard-talentos",
    perfil: "superintendente",
  },
  {
    titulo: "Gerenciar Usuários",
    descricao: "Perfis, status, permissões e vínculos de unidades.",
    href: "/administrador/usuarios",
    perfil: "administrador",
  },
];

function inferFaqRoute(profile: PerfilId, question: string): string {
  const q = question.toLowerCase();
  const guias = GUIAS_POR_PERFIL[profile] ?? [];
  const rules: Array<[RegExp, string]> = [
    [/mapeamento/, "mapeamento"],
    [/certificado/, "certificados"],
    [/simulador|entrevista|libras/, "simulador"],
    [/trilha|quiz|cadeado|formaç/, "trilhas"],
    [/avatar/, "avatar"],
    [/permiss/, "permissoes"],
    [/empresa/, "empresas"],
    [/usuário|usuario/, "usuarios"],
    [/unidade|pânico|panico|evento|aviso/, "area-da-unidade"],
    [/dashboard|talento|linkedin|log/, "dashboard-talentos"],
    [/perfil|cpf|senha/, "perfil"],
    [/login|entrar|laboratório|sair/, "login"],
  ];

  for (const [pattern, slug] of rules) {
    if (pattern.test(q) && guias.some((g) => g.slug === slug)) {
      return `/${profile}/${slug}`;
    }
  }
  return `/${profile}`;
}

export const DUVIDAS_RAPIDAS: DuvidaRapida[] = (faqJson as unknown as RawFaqFile).items.map(
  (item) => ({
    id: item.id,
    pergunta: item.question,
    resposta: item.answer,
    perfil: item.profile,
    perfilLabel: item.profileLabel,
    rotaRelacionada: inferFaqRoute(item.profile, item.question),
  })
);

export function isPerfilId(value: string): value is PerfilId {
  return value in PERFIL_MAP;
}

export function getGuiasByPerfil(perfil: PerfilId): GuiaItem[] {
  return GUIAS_POR_PERFIL[perfil] ?? [];
}

export function getGuia(perfil: PerfilId, slug: string): GuiaItem | undefined {
  return getGuiasByPerfil(perfil).find((item) => item.slug === slug);
}

function blockMatchesQuery(block: ContentBlock, q: string): boolean {
  if (block.type === "paragraph" || block.type === "tip") {
    return block.text.toLowerCase().includes(q);
  }
  if (block.type === "steps") {
    return block.items.some((item) => item.toLowerCase().includes(q));
  }
  if (block.type === "image") {
    return (block.caption ?? "").toLowerCase().includes(q);
  }
  if (block.type === "table") {
    return (
      block.headers.some((h) => h.toLowerCase().includes(q)) ||
      block.rows.some((row) => row.some((cell) => cell.toLowerCase().includes(q)))
    );
  }
  return false;
}

export function searchGuias(query: string, perfil?: PerfilId) {
  const q = query.trim().toLowerCase();
  const perfisToSearch: PerfilId[] = perfil ? [perfil] : (Object.keys(PERFIL_MAP) as PerfilId[]);

  const results: Array<{ perfil: PerfilId; guia: GuiaItem }> = [];
  for (const p of perfisToSearch) {
    for (const guia of GUIAS_POR_PERFIL[p]) {
      if (
        !q ||
        guia.titulo.toLowerCase().includes(q) ||
        guia.resumo.toLowerCase().includes(q) ||
        guia.grupo.toLowerCase().includes(q) ||
        guia.sections.some(
          (sec) =>
            sec.title.toLowerCase().includes(q) ||
            sec.blocks.some((block) => blockMatchesQuery(block, q))
        )
      ) {
        results.push({ perfil: p, guia });
      }
    }
  }
  return results;
}
