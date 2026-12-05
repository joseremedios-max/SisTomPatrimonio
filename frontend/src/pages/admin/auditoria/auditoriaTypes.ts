export interface LogAuditoria {
  id: number;
  usuarioId?: string;
  usuarioNome?: string;
  usuarioEmail?: string;
  ocorridoEm: string;
  acao: string;
  metodoHttp?: string;
  endpoint?: string;
  entidade: string;
  entidadeId?: string;
  dadosAnteriores: Record<string, unknown> | null;
  dadosNovos: Record<string, unknown> | null;
  origem: string;
  correlationId: string;
}

export const LOGS_FORENSES_FALLBACK: LogAuditoria[] = [
  {
    id: 9041,
    usuarioEmail: 'tecnico.silva@secma.ma.gov.br',
    usuarioNome: 'Carlos Silva',
    ocorridoEm: '2026-11-17T22:15:11.450-03:00',
    acao: 'SOFT_DELETE_DOCUMENTO_SHA256',
    metodoHttp: 'DELETE',
    endpoint: '/api/v1/documentos/hash-xyz',
    entidade: 'Documento',
    entidadeId: 'proc-0801234-embargo',
    dadosAnteriores: { statusValidacao: 'VALIDADO', nomeArquivo: 'laudo_embargo_pge.pdf' },
    dadosNovos: { excluidoLogicamente: true, sha256Preservado: 'e3b0c44298fc1c149afbf4c8996fb924' },
    origem: '177.105.84.22 (Rede Móvel 4G)',
    correlationId: 'req-987abc-456',
  },
  {
    id: 9042,
    usuarioEmail: 'consultor.ext@terceiro.ma.gov.br',
    usuarioNome: 'Consultor Externo',
    ocorridoEm: '2026-11-18T03:12:08.119-03:00',
    acao: 'LEITURA_DOCUMENTO_SEGREDO_JUSTICA',
    metodoHttp: 'GET',
    endpoint: '/api/v1/documentos/doc-sigiloso-002',
    entidade: 'ProcessoJudicial',
    entidadeId: '0809876-12.2026.4.01.3700',
    dadosAnteriores: null,
    dadosNovos: { segredoJustica: true, perfilAcesso: 'CONSULTOR', resultado: 'VISUALIZACAO_SINALIZADA' },
    origem: '189.44.19.102',
    correlationId: 'req-654def-321',
  },
  {
    id: 9043,
    usuarioEmail: 'admin@secma.ma.gov.br',
    usuarioNome: 'Administrador Geral SECMA',
    ocorridoEm: '2026-11-18T14:19:33.450-03:00',
    acao: 'ALTERACAO_CONFIGURACAO_GLOBAL_ADMIN',
    metodoHttp: 'PUT',
    endpoint: '/api/v1/configuracoes/upload_maximo_mb',
    entidade: 'CONFIGURACAO_GLOBAL',
    entidadeId: 'cfg-upload-mb',
    dadosAnteriores: { chave: 'upload_maximo_mb', valorAnterior: '50' },
    dadosNovos: { chave: 'upload_maximo_mb', valorNovo: '30', ipOrigem: '10.10.2.15' },
    origem: '10.10.2.15 (Rede SECMA)',
    correlationId: 'req-987abc-456',
  },
  {
    id: 9044,
    usuarioEmail: 'cartografo@iphan.gov.br',
    usuarioNome: 'Perito Cartógrafo IPHAN',
    ocorridoEm: '2020-05-12T10:04:22.018-03:00',
    acao: 'VALIDACAO_CAMADA_GIS_ADMIN',
    metodoHttp: 'PUT',
    endpoint: '/api/v1/gis/camadas/slz-mat-001',
    entidade: 'GeorreferenciamentoGIS',
    entidadeId: 'slz-mat-001',
    dadosAnteriores: { validadaParaPublicacao: false },
    dadosNovos: { datum: 'SIRGAS 2000 (EPSG:4326)', geom_exata: 'POLYGON((-44.3082 -2.5284,...))', semAlteracoesApos: '2020-05-12' },
    origem: '200.137.10.4 (Rede IPHAN-MA)',
    correlationId: 'req-gis-2020-001',
  },
];

export function formatarTimestampMilissegundos(iso: string): string {
  const dt = new Date(iso);
  if (Number.isNaN(dt.getTime())) return iso;
  const pad = (n: number, len = 2) => String(n).padStart(len, '0');
  return `${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}/${dt.getFullYear()} ${pad(
    dt.getHours()
  )}:${pad(dt.getMinutes())}:${pad(dt.getSeconds())}.${pad(dt.getMilliseconds(), 3)}`;
}

