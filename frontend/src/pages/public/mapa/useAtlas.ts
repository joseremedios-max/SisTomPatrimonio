import { useMemo, useRef, useState } from 'react';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import type { GrupoPins } from '../../../components/sip/mapa/agruparPins';
import type { CameraMapa } from '../../../components/sip/mapa/cameraMapa';
import { VB_H, VB_W } from '../../../components/sip/mapa/maranhaoGeo';
import { ancorarBens } from '../../../components/sip/mapa/pinsDoAcervo';
import { VISTA_INICIAL, ZOOM_MAX } from '../../../components/sip/mapa/vistaMapa';
import { useFiltroAcervo } from './useFiltroAcervo';

/** Zoom mínimo ao focar um bem (escala municipal). */
const ZOOM_FOCO = 4.5;

/**
 * Estado do atlas do Maranhão: filtros do acervo, camadas e seleção. A vista
 * do mapa fica na câmera (`cameraRef`), que anima voos fora do React — focar um
 * bem ou abrir um agrupamento não renderiza a página a cada quadro.
 */
export function useAtlas(bens: BemCulturalPublicoDTO[]) {
  const filtro = useFiltroAcervo(bens);
  const [camadas, setCamadas] = useState({ nomes: true, cidades: true });
  const [selecionadoId, setSelecionadoId] = useState<string | null>(null);
  const [hover, setHover] = useState<BemCulturalPublicoDTO | null>(null);
  const cameraRef = useRef<CameraMapa>(null);

  const ancoras = useMemo(() => ancorarBens(filtro.filtrados), [filtro.filtrados]);
  const selecionado = filtro.filtrados.find((b) => b.id === selecionadoId) ?? null;
  const zoomAtual = () => cameraRef.current?.vista().zoom ?? 1;

  const selecionar = (bem: BemCulturalPublicoDTO | null) => {
    setSelecionadoId(bem?.id ?? null);
    if (!bem) return;
    const a = ancoras.find((x) => x.bem.id === bem.id);
    if (a) cameraRef.current?.voarPara({ zoom: Math.max(zoomAtual(), ZOOM_FOCO), x: a.x, y: a.y });
  };

  return {
    ...filtro,
    camadas,
    setCamadas,
    cameraRef,
    enquadrar: () => cameraRef.current?.voarPara(VISTA_INICIAL),
    ancoras,
    selecionado,
    selecionar,
    /** Enquadra o agrupamento: as âncoras passam a ocupar cerca de um terço da vista. */
    abrirGrupo: (g: GrupoPins) => {
      const w = Math.max(g.caixa.x1 - g.caixa.x0, 0.01);
      const h = Math.max(g.caixa.y1 - g.caixa.y0, 0.01);
      const alvo = Math.min(ZOOM_MAX, VB_W / (w * 3), VB_H / (h * 3));
      cameraRef.current?.voarPara({ zoom: Math.max(zoomAtual() * 1.6, alvo), x: (g.caixa.x0 + g.caixa.x1) / 2, y: (g.caixa.y0 + g.caixa.y1) / 2 });
    },
    hover,
    setHover,
  };
}

export type EstadoAtlas = ReturnType<typeof useAtlas>;
