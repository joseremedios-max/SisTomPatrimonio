import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { bemCulturalService } from '../../../services/bemCulturalService';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import type { DossiePublicoDTO } from '../../../types/publicDossier';

interface Resultado {
  id?: string;
  bem: BemCulturalPublicoDTO | null;
  dossie: DossiePublicoDTO | null;
  erro: string | null;
}

/**
 * Carrega o dossiê público do bem (com proteções, eventos, documentos e
 * salvaguardas); se indisponível, recai na ficha pública simples.
 */
export function useFichaPublica(id?: string) {
  const { hash } = useLocation();
  const [res, setRes] = useState<Resultado>({ bem: null, dossie: null, erro: null });

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
    if (!id) return;
    let ativo = true;
    bemCulturalService
      .buscarDossiePublico(id)
      .then((dados) => {
        if (!ativo) return;
        const prot = dados.protecoes?.[0];
        const bem = prot
          ? {
              ...dados.bem,
              livroTombo: prot.livroTombo || dados.bem.livroTombo,
              instrumentoProtecao: prot.atoNormativo || dados.bem.instrumentoProtecao,
              esferaProtecao: dados.bem.esferaProtecao || prot.esfera,
            }
          : dados.bem;
        setRes({ id, bem, dossie: dados, erro: null });
      })
      .catch(() =>
        bemCulturalService
          .buscarPublico(id)
          .then((bem) => ativo && setRes({ id, bem, dossie: null, erro: null }))
          .catch((error: Error) =>
            ativo && setRes({ id, bem: null, dossie: null, erro: error.message || 'Bem cultural não encontrado.' })
          )
      );
    return () => {
      ativo = false;
    };
  }, [id]);

  const atual = res.id === id;
  const bem = atual ? res.bem : null;

  // Âncoras vindas de outras telas (ex.: #visita-360).
  useEffect(() => {
    if (!bem || !hash) return;
    const timer = window.setTimeout(() => {
      document.getElementById(hash.replace('#', ''))?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 80);
    return () => window.clearTimeout(timer);
  }, [bem, hash]);

  return { bem, dossie: atual ? res.dossie : null, carregando: !atual, erro: atual ? res.erro : null };
}
