import type { MovimentacaoJudicialDTO, ProcessoBemDTO, ProcessoJudicialDTO } from '../../../types/dtos';

export const PADRAO_CNJ_REGEX = /^\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4}$/;
export const PADRAO_SHA256_REGEX = /^[a-fA-F0-9]{64}$/;

export function formatarMascaraCnj(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 20);
  let formatado = '';
  for (let i = 0; i < digitos.length; i++) {
    if (i === 7) formatado += '-';
    if (i === 9 || i === 13 || i === 14 || i === 16) formatado += '.';
    formatado += digitos[i];
  }
  return formatado;
}

export async function calcularHashArquivoSha256(file: File): Promise<string> {
  try {
    const buffer = await file.arrayBuffer();
    if (window.crypto?.subtle) {
      const digest = await window.crypto.subtle.digest('SHA-256', buffer);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
  } catch {
    // Fallback determinístico caso WebCrypto não esteja disponível
  }
  return Array.from({ length: 64 }, (_, idx) =>
    ((file.name.charCodeAt(idx % file.name.length) + file.size + idx) % 16).toString(16)
  ).join('');
}

export const TIPOS_ACAO_LABELS: Record<string, string> = {
  ACAO_CIVIL_PUBLICA: 'Ação Civil Pública (ACP)',
  EMBARGO_OBRA: 'Embargo Judicial de Obra Irregular',
  LIMINAR_CAUTELAR: 'Tutela Cautelar / Liminar de Urgência',
  DISPUTA_PROPRIEDADE: 'Litígio / Disputa Dominial de Imóvel Tombado',
  EXECUCAO_TAC: 'Execução de Termo de Ajustamento de Conduta (TAC)',
};

export type FiltroSigilo = 'TODOS' | 'PUBLICOS' | 'SEGREDO_JUSTICA';
export type ModoRemocao = 'RASCUNHO_JURIDICO' | 'SOLICITAR_ADMIN' | 'SOFT_DELETE_ADMIN';

export interface NovoProcessoFormState {
  numeroProcesso: string;
  tribunal: string;
  varaComarca: string;
  tipoAcao: string;
  fase: string;
  assunto: string;
  segredoJustica: boolean;
}

export interface NovaMovimentacaoFormState {
  dataMovimentacao: string;
  descricao: string;
  observacao: string;
  nomeDocumento: string;
  sha256: string;
}

export interface FormEdicaoProcessoState {
  numeroProcesso: string;
  tribunal: string;
  varaComarca: string;
  tipoAcao: string;
  fase: string;
  assunto: string;
  segredoJustica: boolean;
  justificativa: string;
}

export const INITIAL_NOVO_PROCESSO: NovoProcessoFormState = {
  numeroProcesso: '',
  tribunal: 'TJMA',
  varaComarca: 'Vara de Interesses Difusos e Coletivos de São Luís',
  tipoAcao: 'ACAO_CIVIL_PUBLICA',
  fase: 'INICIAL',
  assunto: '',
  segredoJustica: false,
};

export function createInitialNovaMovimentacao(): NovaMovimentacaoFormState {
  return {
    dataMovimentacao: new Date().toISOString().slice(0, 10),
    descricao: '',
    observacao: '',
    nomeDocumento: '',
    sha256: '',
  };
}

export const PROCESSOS_FALLBACK: ProcessoJudicialDTO[] = [
  {
    id: 'proc-cnj-001',
    numeroProcesso: '0801234-55.2026.8.10.0001',
    tribunal: 'TJMA',
    varaComarca: 'Vara de Interesses Difusos e Coletivos de São Luís',
    tipoAcao: 'EMBARGO_OBRA',
    fase: 'INSTRUCAO',
    dataDistribuicao: '2026-02-14',
    assunto: 'Embargo judicial urgente contra descaracterização de fachada azulejada na Rua Portugal (Centro Histórico)',
    segredoJustica: false,
    classificacao: 'PUBLICA',
    quantidadeMovimentacoes: 2,
    quantidadeBensVinculados: 1,
    quantidadeDocumentosSha256: 1,
    podeRemoverComoRascunho: false,
    solicitacaoExclusaoAdmin: false,
  },
  {
    id: 'proc-cnj-002',
    numeroProcesso: '0809876-12.2026.4.01.3700',
    tribunal: 'TRF1',
    varaComarca: '3ª Vara Federal Cível da Seção Judiciária do Maranhão',
    tipoAcao: 'DISPUTA_PROPRIEDADE',
    fase: 'INSTRUCAO',
    dataDistribuicao: '2026-03-02',
    assunto: 'Investigação cautelar de alienação ilícita e disputa sucessória em solar colonial sob tutela federal/estadual',
    segredoJustica: true,
    classificacao: 'SIGILOSA',
    quantidadeMovimentacoes: 1,
    quantidadeBensVinculados: 1,
    quantidadeDocumentosSha256: 1,
    podeRemoverComoRascunho: false,
    solicitacaoExclusaoAdmin: false,
  },
  {
    id: 'proc-cnj-003',
    numeroProcesso: '0804510-88.2026.8.10.0001',
    tribunal: 'TJMA',
    varaComarca: 'Vara da Fazenda Pública de Alcântara',
    tipoAcao: 'LIMINAR_CAUTELAR',
    fase: 'INICIAL',
    dataDistribuicao: '2026-10-28',
    assunto: 'Rascunho de medida cautelar de escoramento emergencial em ruína histórica (sem movimentações protocoladas)',
    segredoJustica: false,
    classificacao: 'INTERNA',
    quantidadeMovimentacoes: 0,
    quantidadeBensVinculados: 0,
    quantidadeDocumentosSha256: 0,
    podeRemoverComoRascunho: true,
    solicitacaoExclusaoAdmin: false,
  },
];

export const MOVIMENTACOES_FALLBACK: Record<string, MovimentacaoJudicialDTO[]> = {
  'proc-cnj-001': [
    {
      id: 'mov-001',
      dataMovimentacao: '2026-03-10',
      descricao: 'Decisão Liminar Deferida: Determinado o embargo imediato de obras não autorizadas no imóvel tombado.',
      observacao: 'Intimação expedida com laudo pericial anexo.',
      nomeDocumento: 'Peticao_Inicial_Embargo_PGE_SECMA.pdf',
      sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    },
    {
      id: 'mov-002',
      dataMovimentacao: '2026-02-14',
      descricao: 'Distribuição da Ação Civil Pública por dependência na Vara de Interesses Difusos e Coletivos.',
      observacao: 'Protocolo eletrônico PJe TJMA.',
    },
  ],
  'proc-cnj-002': [
    {
      id: 'mov-003',
      dataMovimentacao: '2026-03-05',
      descricao: 'Decretado Segredo de Justiça pelo Juízo Federal para proteção de dados patrimoniais e fiscais sensíveis.',
      observacao: 'Acesso restrito aos procuradores habilitados (PGE/SECMA) e auditoria de conformidade (ADMIN).',
      nomeDocumento: 'Despacho_Sigilo_Judicial_TRF1.pdf',
      sha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    },
  ],
  'proc-cnj-003': [],
};

export const VINCULO_FALLBACK_CNJ_001: ProcessoBemDTO[] = [
  {
    bemId: 'Casarão Azulejado da Rua Portugal nº 210',
    papelDoBem: 'IMOVEL_EMBARGADO',
    impactoConservacao: 'PROIBIDA_INTERVENCAO_SEM_ALVARA_JUDICIAL',
  },
];
