import type { BemCulturalPublicoDTO } from './dtos';

export interface ProtecaoPublicaDTO {
  id: string;
  numeroProcesso: string;
  esfera?: string;
  tipoProtecao?: string;
  fase: string;
  atoNormativo?: string;
  livroTombo?: string;
  numeroInscricao?: string;
  folha?: string;
  dataAbertura?: string;
  dataDecisao?: string;
  observacao?: string;
}

export interface EventoHistoricoPublicoDTO {
  id: string;
  tipo: string;
  titulo: string;
  descricao?: string;
  anoInicio?: number;
  anoFim?: number;
  dataInicio?: string;
  dataFim?: string;
  organizacaoNome?: string;
}

export interface SalvaguardaPublicaDTO {
  id: string;
  titulo: string;
  versao?: string;
  status: string;
  vigenciaInicio?: string;
  vigenciaFim?: string;
  objetivo?: string;
}

export interface DocumentoPublicoItemDTO {
  id: string;
  codigo?: string;
  titulo: string;
  categoria?: string;
  nomeArquivo: string;
  mimeType?: string;
  tamanhoBytes?: number;
  dataDocumento?: string;
  descricao?: string;
}

export interface DossiePublicoDTO {
  bem: BemCulturalPublicoDTO;
  protecoes: ProtecaoPublicaDTO[];
  eventos: EventoHistoricoPublicoDTO[];
  documentos: DocumentoPublicoItemDTO[];
  salvaguardas: SalvaguardaPublicaDTO[];
}

