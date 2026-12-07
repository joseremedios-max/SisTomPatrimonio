import { useEffect, useMemo, useRef, useState } from 'react';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { ZOOM_ABRIR_GRUPOS, type GrupoPins } from '../../../components/sip/mapa/agruparPins';
import { ancorarBens } from '../../../components/sip/mapa/pinsDoAcervo';
import { VISTA_INICIAL, limitarVista, type VistaMapa } from '../../../components/sip/mapa/vistaMapa';
import { useFiltroAcervo } from './useFiltroAcervo';

const DURACAO_VOO = 560;

/**
 * Estado do atlas do Maranhão: filtros do acervo, camadas, seleção e a vista do
 * mapa — com transições animadas ao focar um bem ou abrir um agrupamento.
 */
export function useAtlas(bens: BemCulturalPublicoDTO[]) {
  const filtro = useFiltroAcervo(bens);
  const [camadas, setCamadas] = useState({ nomes: true, cidades: true });
  const [vista, setVista] = useState<VistaMapa>(VISTA_INICIAL);
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [hover, setHover] = useState<BemCulturalPublicoDTO | null>(null);
  const vistaRef = useRef(vista);
  const quadro = useRef(0);

  useEffect(() => {
    vistaRef.current = vista;
  }, [vista]);
  useEffect(() => () => cancelAnimationFrame(quadro.current), []);

  const ancoras = useMemo(() => ancorarBens(filtro.filtrados), [filtro.filtrados]);
  const selecionado = filtro.filtrados.find((b) => b.id === selecionadoId) ?? null;

  const voarPara = (alvo: VistaMapa) => {
    cancelAnimationFrame(quadro.current);
    const de = vistaRef.current;
    const para = limitarVista(alvo);
    const inicio = performance.now();
    const passo = (agora: number) => {
      const p = Math.min(1, (agora - inicio) / DURACAO_VOO);
      const e = 1 - Math.pow(1 - p, 3);
      setVista({
        zoom: de.zoom * Math.pow(para.zoom / de.zoom, e),
        x: de.x + (para.x - de.x) * e,
        y: de.y + (para.y - de.y) * e,
      });
      if (p < 1) quadro.current = requestAnimationFrame(passo);
    };
    quadro.current = requestAnimationFrame(passo);
  };

  const selecionar = (bem: BemCulturalPublicoDTO | null) => {
    setSelecionadoId(bem?.id ?? null);
    if (!bem) return;
    const a = ancoras.find((x) => x.bem.id === bem.id);
    if (a) voarPara({ zoom: Math.max(vistaRef.current.zoom, ZOOM_ABRIR_GRUPOS + 0.9), x: a.x, y: a.y + 1.2 });
  };

  return {
    ...filtro,
    camadas,
    setCamadas,
    vista,
    mudarVista: (v: VistaMapa) => {
      cancelAnimationFrame(quadro.current);
      setVista(v);
    },
    enquadrar: () => voarPara(VISTA_INICIAL),
    ancoras,
    selecionado,
    selecionar,
    abrirGrupo: (g: GrupoPins) =>
      voarPara({ zoom: Math.max(vistaRef.current.zoom * 1.8, ZOOM_ABRIR_GRUPOS + 0.6), x: g.x, y: g.y }),
    hover,
    setHover,
  };
}

export type EstadoAtlas = ReturnType<typeof useAtlas>;
