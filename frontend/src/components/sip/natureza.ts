import type { NaturezaBem, StatusBemCultural } from '../../types/dtos';

export type EmblemaPin = 'igreja' | 'sobrado' | 'ruina' | 'coroa' | 'pergaminho';

export interface NaturezaMeta {
  label: string;
  plural: string;
  codigo: string;
  /** Classe de badge do protótipo (.badge.<classe>). */
  badge: string;
  /** Emblema gravado no medalhão do mapa. */
  emblema: EmblemaPin;
  /** Cor de tinta do medalhão (paleta PIN_COLORS do protótipo). */
  tinta: string;
  /** Cor sólida usada em pontos e barras. */
  cor: string;
}

/**
 * O backend classifica os bens pela natureza do patrimônio. O protótipo usa a
 * mesma linguagem de medalhões gravados (igreja, coroa, ruína) para o mapa,
 * então cada natureza recebe um emblema e uma tinta da paleta original.
 */
export const NATUREZA_META: Record<NaturezaBem, NaturezaMeta> = {
  MATERIAL_EDIFICADO: {
    label: 'Material edificado',
    plural: 'Bens materiais edificados',
    codigo: 'MAT',
    badge: 'preservado',
    emblema: 'igreja',
    tinta: '#3F5240',
    cor: 'var(--moss)',
  },
  IMATERIAL: {
    label: 'Patrimônio imaterial',
    plural: 'Patrimônio imaterial',
    codigo: 'IMA',
    badge: 'tombado',
    emblema: 'coroa',
    tinta: '#75571F',
    cor: 'var(--gold)',
  },
  ARQUEOLOGICO: {
    label: 'Sítio arqueológico',
    plural: 'Sítios arqueológicos',
    codigo: 'ARQ',
    badge: 'risco',
    emblema: 'ruina',
    tinta: '#8B3E27',
    cor: 'var(--clay)',
  },
};

export const NATUREZAS: NaturezaBem[] = ['MATERIAL_EDIFICADO', 'IMATERIAL', 'ARQUEOLOGICO'];

export function metaNatureza(natureza?: string): NaturezaMeta {
  return NATUREZA_META[(natureza as NaturezaBem) || 'MATERIAL_EDIFICADO'] ?? NATUREZA_META.MATERIAL_EDIFICADO;
}

/** Status do fluxo editorial → variante de badge do protótipo. */
export const STATUS_BADGE: Record<StatusBemCultural, { label: string; badge: string }> = {
  RASCUNHO: { label: 'Rascunho', badge: 'semvist' },
  EM_PREENCHIMENTO: { label: 'Em preenchimento', badge: 'semvist' },
  EM_REVISAO: { label: 'Em revisão', badge: 'atencao' },
  APROVADO: { label: 'Aprovado', badge: 'restaurado' },
  PUBLICADO: { label: 'Publicado', badge: 'preservado' },
  TOMBADO: { label: 'Tombado', badge: 'tombado' },
  ARQUIVADO: { label: 'Arquivado', badge: 'semvist' },
  EXCLUIDO_ADMINISTRATIVAMENTE: { label: 'Excluído', badge: 'risco' },
  INATIVO: { label: 'Inativo', badge: 'semvist' },
};
