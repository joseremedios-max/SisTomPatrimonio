import { useMemo, useState } from 'react';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { NATUREZA_META } from '../natureza';

export const TODOS = 'Todos';

export type OrdemAcervo = 'nome' | 'municipio' | 'codigo' | 'natureza';

export const OPCOES_ORDEM: [OrdemAcervo, string][] = [
  ['nome', 'Nome'],
  ['municipio', 'Município'],
  ['codigo', 'Código'],
  ['natureza', 'Natureza'],
];

const comparar = (a = '', b = '') => a.localeCompare(b, 'pt-BR', { sensitivity: 'base' });

/**
 * Filtro por município, ordenação e paginação feitos no cliente sobre o
 * acervo público já carregado (o endpoint público só filtra por busca e natureza).
 */
export function useListagemAcervo(bens: BemCulturalPublicoDTO[], porPagina = 12) {
  const [municipio, setMunicipio] = useState(TODOS);
  const [ordem, setOrdem] = useState<OrdemAcervo>('nome');
  const [pagina, setPagina] = useState(1);

  const municipios = useMemo(
    () => [TODOS, ...Array.from(new Set(bens.map((b) => b.municipioNome).filter((m): m is string => !!m))).sort(comparar)],
    [bens]
  );

  const filtrados = useMemo(() => {
    const lista = municipio === TODOS ? [...bens] : bens.filter((b) => b.municipioNome === municipio);
    return lista.sort((a, b) => {
      if (ordem === 'municipio') return comparar(a.municipioNome ?? '', b.municipioNome ?? '') || comparar(a.nome, b.nome);
      if (ordem === 'codigo') return comparar(a.codigo, b.codigo);
      if (ordem === 'natureza')
        return comparar(NATUREZA_META[a.natureza]?.label, NATUREZA_META[b.natureza]?.label) || comparar(a.nome, b.nome);
      return comparar(a.nome, b.nome);
    });
  }, [bens, municipio, ordem]);

  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / porPagina));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const inicio = (paginaAtual - 1) * porPagina;
  const itens = filtrados.slice(inicio, inicio + porPagina);

  return {
    municipio,
    setMunicipio: (m: string) => {
      setMunicipio(m);
      setPagina(1);
    },
    municipios,
    ordem,
    setOrdem: (o: OrdemAcervo) => {
      setOrdem(o);
      setPagina(1);
    },
    filtrados,
    itens,
    paginacao: {
      pagina: paginaAtual,
      totalPaginas,
      inicio: filtrados.length ? inicio + 1 : 0,
      fim: inicio + itens.length,
      total: filtrados.length,
      onChange: (p: number) => {
        setPagina(p);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      },
    },
  };
}
