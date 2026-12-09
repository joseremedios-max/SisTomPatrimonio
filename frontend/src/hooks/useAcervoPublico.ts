import { useEffect, useState } from 'react';
import { bemCulturalService } from '../services/bemCulturalService';
import type { BemCulturalPublicoDTO, NaturezaBem } from '../types/dtos';

interface Resultado {
  chave: string | null;
  bens: BemCulturalPublicoDTO[];
  erro: boolean;
}

/** Carrega o acervo público publicado (todas as naturezas, até 500 itens). */
export function useAcervoPublico(busca?: string, natureza?: NaturezaBem) {
  const chave = `${busca ?? ''}|${natureza ?? ''}`;
  const [res, setRes] = useState<Resultado>({ chave: null, bens: [], erro: false });

  useEffect(() => {
    let ativo = true;
    const timer = window.setTimeout(() => {
      bemCulturalService
        .listarPublicos(busca || undefined, natureza, 500)
        .then((page) => ativo && setRes({ chave, bens: page.content ?? [], erro: false }))
        .catch(() => ativo && setRes({ chave, bens: [], erro: true }));
    }, busca ? 220 : 0);
    return () => {
      ativo = false;
      window.clearTimeout(timer);
    };
  }, [chave, busca, natureza]);

  // Mantém a lista anterior visível durante uma nova busca, mas não ao trocar de natureza.
  const mesmaNatureza = res.chave?.split('|')[1] === (natureza ?? '');
  return { bens: mesmaNatureza ? res.bens : [], carregando: res.chave !== chave, erro: res.erro };
}
