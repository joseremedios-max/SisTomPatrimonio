import type { ResultadoRelatorioDTO, TemplateRelatorioDTO } from '../../../types/dtos';

export type OpcaoConsulta = {
  value: string;
  label: string;
  perfis: string[];
};

export const OPCOES_CONSULTA: OpcaoConsulta[] = [
  {
    value: 'RISCO_VISTORIA_PROCESSO',
    label: 'Cruzamento Estratégico: Risco × Vistorias × Processos',
    perfis: ['ADMIN', 'LEITOR', 'TECNICO', 'JURIDICO'],
  },
  {
    value: 'TOMBAMENTO_PARADO_5_ANOS',
    label: 'Monitoramento de Prazos: Processos "Em Instrução" (> 5 anos)',
    perfis: ['ADMIN', 'LEITOR', 'TECNICO'],
  },
  {
    value: 'SEM_VISTORIA_12_MESES',
    label: 'Operacional: Bens/Municípios sem vistoria nos últimos 12 meses',
    perfis: ['ADMIN', 'TECNICO', 'LEITOR'],
  },
  {
    value: 'SALVAGUARDA_EXPIRANDO',
    label: 'Salvaguarda Imaterial: Planos expirando no ano de referência',
    perfis: ['ADMIN', 'TECNICO', 'LEITOR'],
  },
  {
    value: 'PROCESSOS_ATIVOS_CNJ',
    label: 'Processos Judiciais Ativos (Embargos / Negligência Patrimonial)',
    perfis: ['ADMIN', 'JURIDICO', 'LEITOR'],
  },
  {
    value: 'SEGREDO_JUSTICA_MOVIMENTACOES',
    label: 'Movimentações de Processos em Segredo de Justiça (Exclusivo JURIDICO)',
    perfis: ['JURIDICO'],
  },
  {
    value: 'PRODUCAO_INDIVIDUAL_CONSULTOR',
    label: 'Minha Produção Individual de Laudos (Faturamento SECMA)',
    perfis: ['CONSULTOR', 'ADMIN'],
  },
];

export const TEMPLATES_FALLBACK: TemplateRelatorioDTO[] = [
  {
    id: 'tpl-risco-centro-2026',
    nome: 'Imóveis em Risco Crítico no Centro Histórico — 2026',
    descricao: 'Cruzamento oficial Risco × Vistorias × Processos Judiciais.',
    tipoConsulta: 'RISCO_VISTORIA_PROCESSO',
    oficialAdmin: true,
    criadoPorEmail: 'admin@secma.ma.gov.br',
  },
  {
    id: 'tpl-tce-5anos',
    nome: 'Monitoramento — Tombamentos em Instrução (> 5 anos)',
    descricao: 'Indicador de prazos e morosidade em processos de proteção.',
    tipoConsulta: 'TOMBAMENTO_PARADO_5_ANOS',
    oficialAdmin: true,
    criadoPorEmail: 'admin@secma.ma.gov.br',
  },
  {
    id: 'tpl-salvaguarda-2026',
    nome: 'Planos de Salvaguarda Expirando em 2026',
    descricao: 'Lista de renovação de fomento e oficinas culturais.',
    tipoConsulta: 'SALVAGUARDA_EXPIRANDO',
    oficialAdmin: true,
    criadoPorEmail: 'admin@secma.ma.gov.br',
  },
];

export function gerarResultadoFallback(
  tipo: string,
  perfil: string,
  email: string
): ResultadoRelatorioDTO {
  const agora = new Date().toISOString();
  switch (tipo) {
    case 'PRODUCAO_INDIVIDUAL_CONSULTOR':
      return {
        titulo: `Produção Individual de Laudos (${email})`,
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['codigo', 'bemNome', 'status', 'homologada', 'realizadaEm'],
        linhas: [
          {
            codigo: 'VIST-2026-114',
            bemNome: 'Sobrado Privado — Rua do Giz nº 92',
            status: 'REALIZADA',
            homologada: 'APROVADO (Faturável)',
            realizadaEm: '2026-11-04',
          },
          {
            codigo: 'VIST-2026-118',
            bemNome: 'Casarão Azulejado — Rua Portugal nº 210',
            status: 'REALIZADA',
            homologada: 'APROVADO (Faturável)',
            realizadaEm: '2026-11-12',
          },
        ],
        totalRegistros: 2,
      };
    case 'SEGREDO_JUSTICA_MOVIMENTACOES':
      return {
        titulo: 'Movimentações Explícitas — Processos em Segredo de Justiça (CNJ)',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: false,
        colunas: ['numeroCnj', 'tribunal', 'fase', 'dataMovimentacao', 'descricaoMovimentacao'],
        linhas: [
          {
            numeroCnj: '0809876-12.2026.4.01.3700',
            tribunal: 'TRF1',
            fase: 'INSTRUCAO',
            dataMovimentacao: '2026-03-05',
            descricaoMovimentacao:
              'Decretado Segredo de Justiça e bloqueio cautelar de alienação de imóvel tombado.',
          },
        ],
        totalRegistros: 1,
      };
    case 'TOMBAMENTO_PARADO_5_ANOS':
      return {
        titulo: 'Monitoramento de Prazos — Tombamentos em Instrução (> 5 anos)',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['numeroProcesso', 'bemNome', 'fase', 'dataAbertura', 'anosEmInstrucao'],
        linhas: [
          {
            numeroProcesso: 'PROC-TOMB-2020/00041-SECMA',
            bemNome: 'Conjunto Ferroviário Histórico de Caxias',
            fase: 'EM_INSTRUCAO',
            dataAbertura: '2020-04-15',
            anosEmInstrucao: 6,
          },
        ],
        totalRegistros: 1,
      };
    case 'SEM_VISTORIA_12_MESES':
      return {
        titulo: 'Operacional — Bens sem Vistoria Técnica nos Últimos 12 Meses',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['codigo', 'nome', 'natureza', 'status', 'ultimaVistoria'],
        linhas: [
          {
            codigo: 'ALC-MAT-012',
            nome: 'Ruínas da Igreja de São Matias (Alcântara)',
            natureza: 'MATERIAL_EDIFICADO',
            status: 'TOMBADO',
            ultimaVistoria: '2024-10-02',
          },
        ],
        totalRegistros: 1,
      };
    case 'SALVAGUARDA_EXPIRANDO':
      return {
        titulo: 'Planos de Salvaguarda Imaterial Expirando em 2026',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['bemNome', 'planoAcao', 'status', 'dataPrevisaoFim'],
        linhas: [
          {
            bemNome: 'Tambor de Crioula do Maranhão',
            planoAcao: 'Oficinas de percussão e fomento às mestras coreiras',
            status: 'ATIVO',
            dataPrevisaoFim: '2026-12-20',
          },
        ],
        totalRegistros: 1,
      };
    case 'PROCESSOS_ATIVOS_CNJ':
      return {
        titulo: 'Processos Judiciais Ativos — Embargos e Negligência Patrimonial',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: perfil !== 'JURIDICO' && perfil !== 'ADMIN',
        colunas: ['numeroCnj', 'tribunal', 'tipoAcao', 'fase', 'sigilo'],
        linhas: [
          {
            numeroCnj: '0801234-55.2026.8.10.0001',
            tribunal: 'TJMA',
            tipoAcao: 'EMBARGO_OBRA',
            fase: 'INSTRUCAO',
            sigilo: 'PUBLICO',
          },
        ],
        totalRegistros: 1,
      };
    default:
      return {
        titulo: 'Cruzamento Estratégico — Bens, Risco de Conservação e Vistorias',
        tipoConsulta: tipo,
        perfilExecutor: perfil,
        geradoEm: agora,
        sanitizado: true,
        colunas: ['codigo', 'nome', 'natureza', 'status', 'nivelRisco'],
        linhas: [
          {
            codigo: 'SLZ-MAT-001',
            nome: 'Casarão Colonial — Rua da Estrela nº 148',
            natureza: 'MATERIAL_EDIFICADO',
            status: 'TOMBADO',
            nivelRisco: 'CRITICO',
          },
          {
            codigo: 'ARQ-MA-019',
            nome: 'Sítio Arqueológico Sambaqui do Pindoba',
            natureza: 'ARQUEOLOGICO',
            status: 'EM_INSTRUCAO',
            nivelRisco: 'CRITICO',
          },
        ],
        totalRegistros: 2,
      };
  }
}

