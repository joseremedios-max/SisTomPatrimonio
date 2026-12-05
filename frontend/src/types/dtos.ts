// src/types/dtos.ts
// Tipagem estática rigorosa espelhada nos DTOs da API RESTful Spring Boot do SIP-MA

export const NaturezaBem = {
  MATERIAL_EDIFICADO: 'MATERIAL_EDIFICADO',
  IMATERIAL: 'IMATERIAL',
  ARQUEOLOGICO: 'ARQUEOLOGICO'
} as const;
export type NaturezaBem = typeof NaturezaBem[keyof typeof NaturezaBem];

export const ClassificacaoSeguranca = {
  PUBLICA: 'PUBLICA',
  INTERNA: 'INTERNA',
  RESTRITA: 'RESTRITA',
  SIGILOSA: 'SIGILOSA'
} as const;
export type ClassificacaoSeguranca = typeof ClassificacaoSeguranca[keyof typeof ClassificacaoSeguranca];

export const StatusBemCultural = {
  RASCUNHO: 'RASCUNHO',
  EM_PREENCHIMENTO: 'EM_PREENCHIMENTO',
  EM_REVISAO: 'EM_REVISAO',
  APROVADO: 'APROVADO',
  PUBLICADO: 'PUBLICADO',
  TOMBADO: 'TOMBADO',
  ARQUIVADO: 'ARQUIVADO',
  EXCLUIDO_ADMINISTRATIVAMENTE: 'EXCLUIDO_ADMINISTRATIVAMENTE',
  INATIVO: 'INATIVO'
} as const;
export type StatusBemCultural = typeof StatusBemCultural[keyof typeof StatusBemCultural];

export interface DiagnosticoExclusaoBemDTO {
  bemId: string;
  codigo: string;
  nome: string;
  statusAtual: string;
  podeExcluir: boolean;
  processosJudiciaisAtivos: number;
  atosTombamentoHomologados: number;
  documentosComHashSha256: number;
  bloqueios: string[];
}

export const PerfilUsuario = {
  ADMIN: 'ADMIN',
  TECNICO: 'TECNICO',
  CONSULTOR: 'CONSULTOR',
  LEITOR: 'LEITOR',
  JURIDICO: 'JURIDICO'
} as const;
export type PerfilUsuario = typeof PerfilUsuario[keyof typeof PerfilUsuario];

export const StatusVistoria = {
  PLANEJADA: 'PLANEJADA',
  PENDENTE: 'PENDENTE',
  EM_CAMPO: 'EM_CAMPO',
  EM_ANALISE: 'EM_ANALISE',
  REALIZADA: 'REALIZADA',
  CANCELADA: 'CANCELADA'
} as const;
export type StatusVistoria = typeof StatusVistoria[keyof typeof StatusVistoria];

export const StatusValidacaoDocumento = {
  PENDENTE: 'PENDENTE',
  VALIDADO: 'VALIDADO',
  REJEITADO: 'REJEITADO'
} as const;
export type StatusValidacaoDocumento = typeof StatusValidacaoDocumento[keyof typeof StatusValidacaoDocumento];

export interface UsuarioDTO {
  id: string;
  nome: string;
  email: string;
  organizacaoId?: string;
  perfil: PerfilUsuario;
  cpf?: string;
  matriculaInstitucional?: string;
  telefone?: string;
  registroProfissional?: string;
  ativo: boolean;
  doisFatores: boolean;
  criadoEm?: string;
  ultimoAcessoEm?: string;
}

export interface LoginResponseDTO extends UsuarioDTO {
  token?: string;
  expiresIn?: number;
}

export interface PageDTO<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  number: number;
  size: number;
}

// Interfaces de Metadados Específicos para JSONB
export interface DadosMaterialEdificado {
  tipoImovel?: string;
  tipologiaArquitetonica?: string;
  usoOriginal?: string;
  usoAtual?: string;
  dominioAtual?: string;
  anoInicio?: number;
  anoFim?: number;
  areaConstruidaM2?: number;
  areaTerrenoM2?: number;
  numeroPavimentos?: number;
  estrutura?: string;
  cobertura?: string;
}

export interface DadosImaterial {
  categoriaImaterial?: string;
  periodicidade?: string;
  contextoPratica?: string;
  riscosContinuidade?: string;
}

export interface DadosArqueologico {
  tipoSitio?: string;
  periodoCultural?: string;
  regimeAcesso?: string;
  restrito?: boolean;
  geomExataConfidencial?: string;
}

export type DadosEspecificosJSONB = 
  | DadosMaterialEdificado 
  | DadosImaterial 
  | DadosArqueologico 
  | Record<string, unknown>;

export interface BemCulturalDTO {
  id?: string;
  codigo: string;
  natureza: NaturezaBem;
  nome: string;
  resumoPublico?: string;
  descricao?: string;
  observacoesInternas?: string;
  classificacao: ClassificacaoSeguranca;
  status?: StatusBemCultural;
  organizacaoResponsavelId?: string;
  organizacaoNome?: string;
  latitude?: number;
  longitude?: number;
  
  // Metadados dinâmicos semiestruturados (JSONB)
  dadosEspecificos?: DadosEspecificosJSONB;

  // Auditoria e autoria
  criadoPor?: string;
  criadoPorId?: string;
  criadoPorNome?: string;
  criadoEm?: string;
  atualizadoPor?: string;
  atualizadoPorId?: string;
  atualizadoPorNome?: string;
  atualizadoEm?: string;
  publicadoEm?: string;
}

export interface ResponsavelVistoriaDTO {
  id: string;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
}

export interface VistoriaDTO {
  id?: string;
  codigo: string;
  bemId: string;
  bemNome?: string;
  status: StatusVistoria;
  agendadaEm?: string;
  realizadaEm?: string;
  responsavelId?: string;
  responsavelNome?: string;
  responsavelPerfil?: string;
  organizacaoId?: string;
  equipe?: Record<string, unknown>;
  situacaoConservacao?: string;
  nivelRisco?: 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
  patologias?: Record<string, unknown>;
  resumo?: string;
  recomendacao?: string;
  proximaVistoria?: string;
  emergencia?: boolean;
  homologada?: boolean;
  homologadaPorNome?: string;
  homologadaEm?: string;
  criadoEm?: string;
}

export interface DocumentoDTO {
  id?: string;
  codigo?: string;
  titulo: string;
  categoria?: string;
  classificacao: ClassificacaoSeguranca;
  statusValidacao: StatusValidacaoDocumento;
  bemId?: string;
  bemNome?: string;
  vistoriaId?: string;
  protecaoId?: string;
  nomeArquivo: string;
  mimeType?: string;
  tamanhoBytes?: number;
  storageKey?: string;
  sha256?: string;
  versao?: number;
  autoriaExterna?: string;
  dataDocumento?: string;
  descricao?: string;
  metadados?: Record<string, unknown>;
  publicacaoAutorizada?: boolean;
  segredoJustica?: boolean;
  emQuarentenaClamAv?: boolean;
  excluidoLogicamente?: boolean;
  solicitacaoRemocaoAdmin?: boolean;
  bemHomologado?: boolean;
  vinculadoProcessoEmAndamento?: boolean;
  rascunhoPeticao?: boolean;
  criadoEm?: string;
}

export interface EventoBemDTO {
  id: string;
  tipo: string;
  titulo: string;
  descricao: string;
  dataInicio?: string;
  anoInicio?: number;
  custo?: number;
}

export interface ProcessoJudicialDTO {
  id?: string;
  numeroProcesso: string;
  tribunal: string;
  varaComarca?: string;
  tipoAcao?: string;
  fase: string;
  dataDistribuicao?: string;
  assunto?: string;
  valorCausa?: number;
  segredoJustica?: boolean;
  classificacao?: string;
  quantidadeMovimentacoes?: number;
  quantidadeBensVinculados?: number;
  quantidadeDocumentosSha256?: number;
  podeRemoverComoRascunho?: boolean;
  solicitacaoExclusaoAdmin?: boolean;
}

export interface BemCulturalPublicoDTO {
  id: string;
  codigo: string;
  natureza: NaturezaBem;
  nome: string;
  resumoPublico?: string;
  descricao?: string;
  periodoHistorico?: string;
  tipologia?: string;
  esferaProtecao?: string;
  livroTombo?: string;
  instrumentoProtecao?: string;
  significanciaCultural?: string;
  status: StatusBemCultural;
  municipioNome?: string;
  latitude?: number;
  longitude?: number;
}

export interface GeoJsonFeature {
  type: 'Feature';
  id: string;
  geometry: { type: 'Point'; coordinates: [number, number] };
  properties: Record<string, string>;
}

export interface GeoJsonFeatureCollection {
  type: 'FeatureCollection';
  features: GeoJsonFeature[];
}

export interface MunicipioPublicoDTO {
  id: string;
  codigoIbge: string;
  nome: string;
  uf: string;
}

export interface SalvaguardaDTO {
  id: string;
  bemCulturalId: string;
  planoAcao: string;
  status: string;
  dataInicio?: string;
  dataPrevisaoFim?: string;
  dataConclusao?: string;
  responsavelId: string;
  objetivo?: string;
  orcamento?: number;
  acoes?: Record<string, unknown>;
  excluidoLogicamente?: boolean;
  solicitacaoRemocaoAdmin?: boolean;
  motivoSolicitacaoRemocao?: string;
}

export interface DashboardDTO {
  totalBens: number;
  bensPublicados: number;
  bensEmRevisao: number;
  vistoriasPendentes: number;
  bensAltoRisco: number;
  processosAbertos: number;
}

export interface AlertaDTO {
  tipo: string;
  severidade: string;
  mensagem: string;
  referenciaId: string;
}

export interface ProcessoBemDTO {
  bemId: string;
  papelDoBem?: string;
  impactoConservacao?: string;
  observacao?: string;
}

export interface MovimentacaoJudicialDTO {
  id?: string;
  dataMovimentacao: string;
  descricao: string;
  observacao?: string;
  nomeDocumento?: string;
  sha256?: string;
}

export interface OcorrenciaRiscoDTO {
  id: string;
  referenciaId: string;
  origem: 'VISTORIA_CAMPO' | 'OUVIDORIA_CIDADA' | 'ALERTA_EXECUTIVO_ADMIN';
  protocolo: string;
  bemId: string;
  bemCodigo: string;
  bemNome: string;
  natureza?: string;
  nivelRisco: 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
  situacaoConservacao: string;
  statusTriagem: 'ABERTO' | 'EM_ANALISE' | 'RESOLVIDO' | 'ARQUIVADO';
  titulo: string;
  descricao: string;
  patologias?: string[];
  criadoEm: string;
  diasEmAberto: number;
  responsavelPerfil?: string;
  justificativaIntervencao?: string;
}

export interface PontoGpsVistoriaDTO {
  id: string;
  vistoriaCodigo: string;
  latitude: number;
  longitude: number;
  precisaoMetros?: number;
  descricaoFoto?: string;
  registradoPorEmail?: string;
  registradoEm?: string;
}

export interface CamadaEspacialDTO {
  bemId: string;
  bemCodigo: string;
  bemNome: string;
  natureza?: string;
  status?: string;
  latitudeExata: number;
  longitudeExata: number;
  sigilosoArqueologico: boolean;
  datum: string;
  tipoFeicao: string;
  tipoZonaCartografica?: string;
  poligonalTombamento?: {
    type: string;
    coordinates: unknown;
  } | null;
  validadaParaPublicacao: boolean;
  observacaoCartografica?: string;
  atualizadoPorPerfil?: string;
  pontosVistoriaGps?: PontoGpsVistoriaDTO[];
}

export interface TemplateRelatorioDTO {
  id: string;
  nome: string;
  descricao?: string;
  tipoConsulta: string;
  filtros?: Record<string, unknown>;
  oficialAdmin?: boolean;
  criadoPorEmail?: string;
  atualizadoEm?: string;
}

export interface ResultadoRelatorioDTO {
  titulo: string;
  tipoConsulta: string;
  perfilExecutor: string;
  geradoEm: string;
  sanitizado: boolean;
  colunas: string[];
  linhas: Array<Record<string, unknown>>;
  totalRegistros: number;
}
