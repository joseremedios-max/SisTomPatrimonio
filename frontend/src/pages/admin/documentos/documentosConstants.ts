import type { DocumentoDTO } from '../../../types/dtos';

export type AbaCofre = 'COFRE' | 'QUARENTENA';

export type TipoAcaoModal =
  | 'CLAMAV_ADMIN'
  | 'SOFT_DELETE_ADMIN'
  | 'SOLICITAR_ADMIN'
  | 'REMOVER_CONDICIONAL';

export interface FormEdicaoDocumento {
  titulo: string;
  categoria: string;
  classificacao: string;
  autoriaExterna: string;
  descricao: string;
  segredoJustica: boolean;
}

export const CATEGORIAS_POR_PERFIL: Record<string, Array<{ value: string; label: string }>> = {
  ADMIN: [
    { value: 'PLANTA_ARQUITETONICA', label: 'Planta Arquitetônica' },
    { value: 'FOTOGRAFIA_HISTORICA', label: 'Fotografia Histórica' },
    { value: 'PORTARIA_IPHAN', label: 'Portaria IPHAN / Decreto' },
    { value: 'INVENTARIO_SONORO', label: 'Inventário Sonoro (Imaterial)' },
    { value: 'LIMINAR_JUDICIAL', label: 'Liminar / Embargo Judicial' },
    { value: 'EVIDENCIA_VISTORIA', label: 'Mídia de Vistoria (Foto/Vídeo)' },
  ],
  JURIDICO: [
    { value: 'LIMINAR_JUDICIAL', label: 'Liminar Judicial' },
    { value: 'DESPACHO_TRIBUNAL', label: 'Despacho / Sentença' },
    { value: 'EMBARGO_OBRA', label: 'Embargo de Obra' },
    { value: 'NOTIFICACAO_JUDICIAL', label: 'Notificação Judicial' },
    { value: 'PETICAO_RASCUNHO', label: 'Anexo de Petição (Rascunho)' },
  ],
  TECNICO: [
    { value: 'PLANTA_ARQUITETONICA', label: 'Planta Arquitetônica' },
    { value: 'FOTOGRAFIA_HISTORICA', label: 'Fotografia Histórica' },
    { value: 'PORTARIA_IPHAN', label: 'Portaria IPHAN' },
    { value: 'INVENTARIO_SONORO', label: 'Inventário Sonoro (Imaterial)' },
  ],
  CONSULTOR: [
    { value: 'EVIDENCIA_VISTORIA', label: 'Foto de Patologia / Vistoria em Campo' },
  ],
  LEITOR: [],
};

export const DOCUMENTOS_FALLBACK: DocumentoDTO[] = [
  {
    id: 'doc-cofre-001',
    titulo: 'Planta Baixa Original — Palácio dos Leões (1924)',
    categoria: 'PLANTA_ARQUITETONICA',
    classificacao: 'PUBLICA',
    statusValidacao: 'VALIDADO',
    bemNome: 'Palácio dos Leões',
    nomeArquivo: 'planta_palacio_1924.pdf',
    mimeType: 'application/pdf',
    tamanhoBytes: 4250000,
    sha256: 'a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3',
    autoriaExterna: 'Eng. Raimundo Neves (Arquivo Público MA, 1924)',
    descricao: 'Levantamento arquitetônico histórico com corte longitudinal da fachada.',
    bemHomologado: true,
    segredoJustica: false,
    emQuarentenaClamAv: false,
    metadados: { antivirusStatus: 'CLEAN', antivirusMotor: 'CLAMAV_DAEMON' },
  },
  {
    id: 'doc-cofre-002',
    titulo: 'Liminar de Embargo de Obra — Rua Portugal nº 210',
    categoria: 'EMBARGO_OBRA',
    classificacao: 'SIGILOSA',
    statusValidacao: 'VALIDADO',
    bemNome: 'Casarão Azulejado da Rua Portugal',
    nomeArquivo: 'liminar_embargo_0801234.pdf',
    mimeType: 'application/pdf',
    tamanhoBytes: 1850000,
    sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
    descricao: 'Decisão judicial sob Segredo de Justiça para proteção de prova pericial.',
    segredoJustica: true,
    vinculadoProcessoEmAndamento: true,
    rascunhoPeticao: false,
    emQuarentenaClamAv: false,
    metadados: {
      antivirusStatus: 'CLEAN',
      processoJudicialNumero: '0801234-55.2026.8.10.0001',
      segredoJustica: true,
    },
  },
  {
    id: 'doc-cofre-003',
    titulo: 'Planta Antiga Digitalizada — Igreja de São José (Quarentena ClamAV)',
    categoria: 'PLANTA_ARQUITETONICA',
    classificacao: 'INTERNA',
    statusValidacao: 'REJEITADO',
    bemNome: 'Igreja de São José do Desterro',
    nomeArquivo: 'planta_scan_legado_1958.pdf',
    mimeType: 'application/pdf',
    tamanhoBytes: 7900000,
    sha256: '8f434346648f6b96df89dda901c5176b10a6d83961dd3c1ac88b59b2dc327aa4',
    descricao: 'PDF digitalizado retido em quarentena por heurística de stream antigo.',
    emQuarentenaClamAv: true,
    segredoJustica: false,
    bemHomologado: false,
    metadados: {
      antivirusStatus: 'INFECTED',
      antivirusMotor: 'CLAMAV_HEURISTIC',
      antivirusAssinatura: 'Heuristics.PDF.LegacyEmbeddedStream',
    },
  },
  {
    id: 'doc-cofre-004',
    titulo: 'Registro Fotográfico de Infiltração na Cobertura',
    categoria: 'EVIDENCIA_VISTORIA',
    classificacao: 'INTERNA',
    statusValidacao: 'VALIDADO',
    vistoriaId: 'vist-001',
    bemNome: 'Sobrado da Praia Grande',
    nomeArquivo: 'foto_infiltracao_telhado_01.jpg',
    mimeType: 'image/jpeg',
    tamanhoBytes: 3120000,
    sha256: '2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae',
    autoriaExterna: 'Equipe de Campo — Sincronizado via PWA',
    descricao: 'Evidência fotográfica consolidada de infiltração e desprendimento de reboco.',
    bemHomologado: false,
    segredoJustica: false,
    emQuarentenaClamAv: false,
    metadados: { antivirusStatus: 'CLEAN' },
  },
  {
    id: 'doc-cofre-005',
    titulo: 'Minuta de Notificação Extrajudicial (Rascunho Petição)',
    categoria: 'PETICAO_RASCUNHO',
    classificacao: 'RESTRITA',
    statusValidacao: 'VALIDADO',
    bemNome: 'Forte de Santo Antônio',
    nomeArquivo: 'rascunho_peticao_pge.pdf',
    mimeType: 'application/pdf',
    tamanhoBytes: 640000,
    sha256: '4e07408562bedb8b60ce05c1decfe3ad16b72230967de01f640b7e4729b49fce',
    descricao: 'Anexo preliminar antes de protocolar no PJe.',
    segredoJustica: true,
    rascunhoPeticao: true,
    vinculadoProcessoEmAndamento: false,
    emQuarentenaClamAv: false,
    metadados: { antivirusStatus: 'CLEAN', rascunhoPeticao: true },
  },
];
