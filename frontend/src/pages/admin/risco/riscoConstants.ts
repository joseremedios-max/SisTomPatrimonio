import type { OcorrenciaRiscoDTO } from '../../../types/dtos';

export interface FormAlertaState {
  bemId: string;
  nivelRisco: string;
  situacaoConservacao: string;
  origemExterna: string;
  descricao: string;
}

export interface FormEdicaoState {
  nivelRisco: string;
  situacaoConservacao: string;
  statusTriagem: string;
  justificativa: string;
}

export interface ContadoresRisco {
  criticos: number;
  altos: number;
  ouvidoria: number;
  morosos: number;
}

export const OCORRENCIAS_FALLBACK: OcorrenciaRiscoDTO[] = [
  {
    id: 'BEM-risco-001',
    referenciaId: 'bem-slz-001',
    origem: 'ALERTA_EXECUTIVO_ADMIN',
    protocolo: 'CRISE-DC0142',
    bemId: 'bem-slz-001',
    bemCodigo: 'SLZ-MAT-001',
    bemNome: 'Casarão Colonial da Rua da Estrela nº 148',
    natureza: 'MATERIAL_EDIFICADO',
    nivelRisco: 'CRITICO',
    situacaoConservacao: 'DESABAMENTO_IMINENTE',
    statusTriagem: 'ABERTO',
    titulo: 'Defesa Civil Estadual — Ofício nº 142/2026',
    descricao: 'Fissura estrutural agravada com previsão de chuvas intensas; prioridade máxima de escoramento.',
    patologias: ['Fissura estrutural grave', 'Infiltração na cobertura'],
    criadoEm: '2026-11-10T09:00:00-03:00',
    diasEmAberto: 8,
    responsavelPerfil: 'ADMIN',
  },
  {
    id: 'VIST-risco-002',
    referenciaId: 'vist-campo-002',
    origem: 'VISTORIA_CAMPO',
    protocolo: 'VIST-2024-089',
    bemId: 'bem-arq-002',
    bemCodigo: 'ARQ-MA-019',
    bemNome: 'Sítio Arqueológico Sambaqui do Pindoba',
    natureza: 'ARQUEOLOGICO',
    nivelRisco: 'CRITICO',
    situacaoConservacao: 'EROSAO_SEVERA',
    statusTriagem: 'EM_ANALISE',
    titulo: 'Matriz de Patologias — Vistoria VIST-2024-089',
    descricao: 'Avanço erosivo e retirada irregular de solo sem contenção concluída há mais de dois anos.',
    patologias: ['Erosão costeira', 'Invasão de perímetro'],
    criadoEm: '2024-09-20T11:30:00-03:00',
    diasEmAberto: 789,
    responsavelPerfil: 'CONSULTOR',
  },
  {
    id: 'VIST-risco-003',
    referenciaId: 'vist-campo-003',
    origem: 'VISTORIA_CAMPO',
    protocolo: 'VIST-2026-114',
    bemId: 'bem-slz-003',
    bemCodigo: 'SLZ-MAT-044',
    bemNome: 'Sobrado Privado Tombado — Rua do Giz nº 92',
    natureza: 'MATERIAL_EDIFICADO',
    nivelRisco: 'ALTO',
    situacaoConservacao: 'ABANDONO_PROPRIETARIO',
    statusTriagem: 'ABERTO',
    titulo: 'Matriz de Patologias — Vistoria VIST-2026-114 (PWA)',
    descricao: 'Telhado parcialmente desabado por abandono do proprietário privado; passível de notificação e multa.',
    patologias: ['Telhado desabado', 'Desprendimento de azulejos'],
    criadoEm: '2026-08-12T15:10:00-03:00',
    diasEmAberto: 98,
    responsavelPerfil: 'CONSULTOR',
  },
  {
    id: 'OUV-risco-004',
    referenciaId: 'ouv-2026-004',
    origem: 'OUVIDORIA_CIDADA',
    protocolo: 'OUV-9F42A1B0',
    bemId: 'bem-slz-004',
    bemCodigo: 'SLZ-MAT-077',
    bemNome: 'Solar da Rua Portugal nº 210',
    natureza: 'MATERIAL_EDIFICADO',
    nivelRisco: 'MEDIO',
    situacaoConservacao: 'DENUNCIA_CIDADAO',
    statusTriagem: 'ABERTO',
    titulo: 'Denúncia Ouvidoria Cidadã (morador.centro@email.com)',
    descricao: 'Relato de movimentação de andaimes e demolição interna; requer verificação se há licença do IPHAN.',
    patologias: ['Relato Público'],
    criadoEm: '2026-11-15T18:20:00-03:00',
    diasEmAberto: 3,
    responsavelPerfil: 'OUVIDORIA',
  },
];

export const BADGE_NIVEL: Record<string, string> = {
  CRITICO: 'bg-red-700 text-white',
  ALTO: 'bg-orange-600 text-white',
  MEDIO: 'bg-amber-400 text-slate-950',
  BAIXO: 'bg-emerald-600 text-white',
};

export const LABEL_ORIGEM: Record<string, string> = {
  ALERTA_EXECUTIVO_ADMIN: 'Alerta Executivo (ADMIN)',
  VISTORIA_CAMPO: 'Vistoria em Campo (PWA)',
  OUVIDORIA_CIDADA: 'Ouvidoria Cidadã',
};
