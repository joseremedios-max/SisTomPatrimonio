import type {
  BemCulturalDTO,
  ClassificacaoSeguranca,
  NaturezaBem,
  StatusBemCultural,
} from '../../../types/dtos';

export type CampoValor = string | number | boolean;
export type DadosCadastro = Record<string, CampoValor>;

export const ETAPAS_WIZARD = [
  'Identificação',
  'Localização',
  'Características arquitetônicas',
  'Proteção e tombamento',
  'Situação jurídica',
  'Conservação e risco',
  'Vistorias',
  'Imagens e documentos',
  'Observações e histórico',
  'Revisão final',
];

export function normalizarDadosEspecificos(
  raw?: Record<string, unknown> | null,
  lat?: number,
  lng?: number,
): DadosCadastro {
  const resultado: DadosCadastro = {};
  if (raw && typeof raw === 'object') {
    for (const [chave, val] of Object.entries(raw)) {
      if (typeof val === 'string' || typeof val === 'number' || typeof val === 'boolean') {
        resultado[chave] = val;
      } else if (val !== null && val !== undefined) {
        resultado[chave] = JSON.stringify(val);
      }
    }
  }
  if (lat !== undefined && lat !== null && resultado.latitude === undefined) {
    resultado.latitude = String(lat);
  }
  if (lng !== undefined && lng !== null && resultado.longitude === undefined) {
    resultado.longitude = String(lng);
  }
  return resultado;
}

/** Valida os campos obrigatórios mínimos (Etapa 1) antes de prosseguir no Wizard. */
export function validarEtapaWizard(etapa: number, codigo: string, nome: string): string | null {
  if (etapa >= 1) {
    if (!codigo.trim()) {
      return 'Informe o Código identificador obrigatório na Etapa 1 antes de prosseguir.';
    }
    if (!nome.trim()) {
      return 'Informe o Nome do bem cultural obrigatório na Etapa 1 antes de prosseguir.';
    }
  }
  return null;
}

/** Garante que rascunhos sem Código/Nome válidos não iniciem acima da Etapa 1. */
export function resolverEtapaInicialSegura(
  etapaCandidata: number,
  codigo: string,
  nome: string,
): number {
  if (etapaCandidata <= 1) return 1;
  return validarEtapaWizard(1, codigo, nome) ? 1 : Math.min(etapaCandidata, ETAPAS_WIZARD.length);
}

export interface MontarPayloadWizardParams {
  codigo: string;
  nome: string;
  natureza: NaturezaBem;
  resumoPublico: string;
  descricao: string;
  observacoesInternas: string;
  classificacao: ClassificacaoSeguranca;
  status: StatusBemCultural;
  organizacaoResponsavelId: string;
  dados: DadosCadastro;
  extraDados?: Record<string, CampoValor>;
}

/** Constrói o DTO padronizado para rascunho em etapa ou salvamento final no backend. */
export function montarPayloadBemWizard({
  codigo,
  nome,
  natureza,
  resumoPublico,
  descricao,
  observacoesInternas,
  classificacao,
  status,
  organizacaoResponsavelId,
  dados,
  extraDados,
}: MontarPayloadWizardParams): BemCulturalDTO {
  const latNum = dados.latitude ? Number(dados.latitude) : undefined;
  const lngNum = dados.longitude ? Number(dados.longitude) : undefined;

  return {
    codigo,
    nome,
    natureza,
    resumoPublico,
    descricao,
    observacoesInternas: observacoesInternas || String(dados.observacoesHistorico ?? ''),
    classificacao,
    status,
    organizacaoResponsavelId: organizacaoResponsavelId.trim() || undefined,
    latitude: latNum !== undefined && !Number.isNaN(latNum) ? latNum : undefined,
    longitude: lngNum !== undefined && !Number.isNaN(lngNum) ? lngNum : undefined,
    dadosEspecificos: extraDados ? { ...dados, ...extraDados } : dados,
  };
}


