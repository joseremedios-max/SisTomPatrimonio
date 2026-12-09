import { useMemo, useState } from 'react';
import type { BemCulturalPublicoDTO, NaturezaBem } from '../../../types/dtos';
import { indicadoresDoAcervo } from '../../../components/sip/mapa/pinsDoAcervo';

export interface GrupoMunicipio {
  municipio: string;
  bens: BemCulturalPublicoDTO[];
}

const normalizar = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase();

/** Busca, filtro por natureza e agrupamento por município dos mapas públicos. */
export function useFiltroAcervo(bens: BemCulturalPublicoDTO[]) {
  const [busca, setBusca] = useState('');
  const [ocultas, setOcultas] = useState<NaturezaBem[]>([]);

  const filtrados = useMemo(() => {
    const q = normalizar(busca.trim());
    return bens.filter((b) => {
      if (ocultas.includes(b.natureza)) return false;
      if (!q) return true;
      return normalizar(`${b.nome} ${b.codigo} ${b.tipologia ?? ''} ${b.municipioNome ?? ''}`).includes(q);
    });
  }, [bens, busca, ocultas]);

  const total = useMemo(() => indicadoresDoAcervo(bens), [bens]);
  const visiveis = useMemo(() => indicadoresDoAcervo(filtrados), [filtrados]);

  const porMunicipio = useMemo<GrupoMunicipio[]>(() => {
    const mapa = new Map<string, BemCulturalPublicoDTO[]>();
    filtrados.forEach((b) => {
      const m = b.municipioNome || 'Município não informado';
      mapa.set(m, [...(mapa.get(m) ?? []), b]);
    });
    return [...mapa.entries()]
      .map(([municipio, lista]) => ({ municipio, bens: [...lista].sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) }))
      .sort((a, b) => b.bens.length - a.bens.length || a.municipio.localeCompare(b.municipio, 'pt-BR'));
  }, [filtrados]);

  return {
    busca,
    setBusca,
    ocultas,
    alternarNatureza: (n: NaturezaBem) =>
      setOcultas((atual) => (atual.includes(n) ? atual.filter((x) => x !== n) : [...atual, n])),
    limparFiltros: () => {
      setBusca('');
      setOcultas([]);
    },
    filtrosAtivos: busca.trim() !== '' || ocultas.length > 0,
    filtrados,
    porMunicipio,
    total,
    visiveis,
  };
}

export type FiltroAcervo = ReturnType<typeof useFiltroAcervo>;
