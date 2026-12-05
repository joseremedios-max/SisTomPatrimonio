import type { Patologia } from '../../../hooks/useVistoria';
import type { VistoriaDTO } from '../../../types/dtos';

export type NivelRisco = 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
export type FiltroNivelRisco = 'TODOS' | NivelRisco;
export type FiltroStatusVistoria = 'TODOS' | 'PLANEJADA' | 'EM_ANALISE' | 'REALIZADA';
export type ModoPainelVistoria = 'preencher' | 'visualizar';
export type ModoCriacaoAdmin = 'ORDEM_SERVICO' | 'LAUDO_EMERGENCIA';

export const OPCOES_SUBTITULO_DESCARTE = [
  {
    valor: 'DUPLICIDADE_SINCRONIZACAO_PWA',
    rotulo: 'Remoção de Laudo Duplicado (Reenvio em rede 3G/Offline PWA oscilante)',
  },
  {
    valor: 'LOCAL_INCORRETO_INVALIDO',
    rotulo: 'Exclusão de Vistoria Inválida (Inspeção realizada no casarão/local incorreto)',
  },
  {
    valor: 'ERRO_OPERACIONAL_CAMPO',
    rotulo: 'Descarte por Falha Operacional / Ordem de Serviço Cancelada',
  },
] as const;

export const OPCOES_FILTRO_RISCO = [
  { valor: 'TODOS', rotulo: 'Todos' },
  { valor: 'BAIXO', rotulo: 'Baixo' },
  { valor: 'MEDIO', rotulo: 'Médio' },
  { valor: 'ALTO', rotulo: 'Alto' },
  { valor: 'CRITICO', rotulo: 'Crítico' },
] as const;

export function extrairPatologiasDaVistoria(vistoria?: VistoriaDTO | null): Patologia[] {
  if (!vistoria?.patologias) return [];
  const rawItens = (vistoria.patologias as { itens?: unknown }).itens;
  if (Array.isArray(rawItens)) {
    return rawItens
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => ({
        tipo: String(item.tipo ?? 'Anomalia'),
        severidade: (['BAIXA', 'MEDIA', 'ALTA', 'CRITICA'].includes(String(item.severidade))
          ? String(item.severidade)
          : 'MEDIA') as Patologia['severidade'],
        descricao: String(item.descricao ?? ''),
      }));
  }
  return Object.entries(vistoria.patologias)
    .filter(
      ([k]) =>
        ![
          'itens',
          'sincronizadoPwa',
          'statusSincronizacaoPwa',
          'sincronizadoEm',
          'duplicidadeDetectada',
          'revisadoQaAdminEm',
          'revisadoQaPor',
        ].includes(k),
    )
    .map(([chave, valor]) => ({
      tipo: chave,
      severidade: 'MEDIA' as const,
      descricao: typeof valor === 'string' ? valor : JSON.stringify(valor),
    }));
}

export function badgeRiscoClasses(risco?: string): string {
  switch (risco) {
    case 'BAIXO':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
    case 'MEDIO':
      return 'bg-amber-100 text-amber-800 border border-amber-200';
    case 'ALTO':
      return 'bg-orange-100 text-orange-800 border border-orange-200';
    case 'CRITICO':
      return 'bg-red-100 text-red-800 border border-red-200';
    default:
      return 'bg-gray-100 text-gray-700 border border-gray-200';
  }
}

export function veioDeSincronizacaoPwa(vistoria: VistoriaDTO): boolean {
  if (vistoria.status === 'EM_ANALISE') return true;
  if (!vistoria.patologias) return false;
  return Boolean((vistoria.patologias as Record<string, unknown>).sincronizadoPwa);
}

export function vistoriaPossuiLaudo(vistoria: VistoriaDTO): boolean {
  return vistoria.status === 'REALIZADA' || vistoria.status === 'EM_ANALISE' || Boolean(vistoria.resumo);
}
