import {
  useEffect,
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
  type Ref,
} from 'react';
import { ControleCamera, type CameraMapa } from './cameraMapa';
import { CartaMaranhao } from './MapaBase';
import { MapaChrome } from './MapaChrome';
import { MapaRotulos } from './MapaRotulos';
import { useMalhaMunicipal } from './useMalhaMunicipal';
import { VISTA_INICIAL, caixaVisivel, unidadesPorPixel, type CaixaMapa, type Tamanho, type VistaMapa } from './vistaMapa';

interface MapaMaranhaoProps {
  /**
   * Desenha os marcadores na vista assentada: `k` é o inverso do zoom; `upx`,
   * as unidades do viewBox por pixel; `regiao`, a área a desenhar (a vista com
   * uma margem de uma tela para cada lado).
   */
  renderPins?: (k: number, upx: number, regiao: CaixaMapa) => ReactNode;
  bare?: boolean;
  interactive?: boolean;
  showChrome?: boolean;
  /** Rótulos de rios, UFs vizinhas e oceano. */
  showLabels?: boolean;
  showCities?: boolean;
  /** Território das UFs vizinhas (malha IBGE); sem ele o estado aparece recortado. */
  showNeighbors?: boolean;
  /** Meridianos e paralelos de grau em grau, com coordenadas nas bordas. */
  showGraticule?: boolean;
  /** Aquarela e nomes das mesorregiões do IBGE. */
  showRegions?: boolean;
  /** Divisas e nomes dos 217 municípios (carregados sob demanda). */
  showMunicipalities?: boolean;
  showCompass?: boolean;
  showScale?: boolean;
  hideAttrib?: boolean;
  /** Controle da câmera (voos até um bem ou agrupamento). */
  ref?: Ref<CameraMapa>;
  /** Vista ao fim de cada gesto ou voo (não a cada quadro). */
  onViewChange?: (v: VistaMapa) => void;
  /** Clique em área vazia do mapa (sem arrasto). */
  onBackgroundClick?: () => void;
}

/**
 * Cartografia SVG do Maranhão sobre a malha territorial oficial do IBGE, em
 * duas camadas: a carta (fixa, desenhada uma vez) e a de rótulos e
 * marcadores. A câmera (cameraMapa.ts) move as duas sem passar pelo React; o
 * componente só renderiza de novo quando o movimento assenta.
 */
export function MapaMaranhao({
  renderPins,
  bare = false,
  interactive = false,
  showChrome = true,
  showLabels = true,
  showCities = true,
  showNeighbors = true,
  showGraticule = false,
  showRegions = true,
  showMunicipalities = false,
  showCompass = true,
  showScale = true,
  hideAttrib = false,
  ref,
  onViewChange,
  onBackgroundClick,
}: MapaMaranhaoProps) {
  const [estavel, setEstavel] = useState<VistaMapa>(VISTA_INICIAL);
  const [tamanho, setTamanho] = useState<Tamanho | null>(null);
  const [camera] = useState(() => new ControleCamera(setEstavel, interactive));
  // Callbacks de ref das camadas (funções fixas da câmera, sem estado do React).
  const { anexarVisao, anexarCarta, anexarSobre } = camera;
  const wrapRef = useRef<HTMLDivElement>(null);
  const uid = `carta${useId().replace(/[^\w-]/g, '')}`;
  const malhaMunicipal = useMalhaMunicipal(showMunicipalities);

  useEffect(() => {
    camera.avisarMudancas(onViewChange);
  });
  useImperativeHandle(ref, () => ({ voarPara: camera.voarPara, vista: camera.vista }), [camera]);

  // Tamanho real do mapa: --upx, escala gráfica e rótulos nas bordas dependem dele.
  useLayoutEffect(() => {
    const el = wrapRef.current;
    camera.anexarWrap(el);
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(([e]) => {
      const t = { w: e.contentRect.width, h: e.contentRect.height };
      camera.medir(t);
      setTamanho(t);
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, [camera]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!interactive || !el) return;
    el.addEventListener('wheel', camera.rodar, { passive: false });
    window.addEventListener('pointermove', camera.moverPonteiro);
    window.addEventListener('pointerup', camera.soltarPonteiro);
    window.addEventListener('pointercancel', camera.soltarPonteiro);
    return () => {
      el.removeEventListener('wheel', camera.rodar);
      window.removeEventListener('pointermove', camera.moverPonteiro);
      window.removeEventListener('pointerup', camera.soltarPonteiro);
      window.removeEventListener('pointercancel', camera.soltarPonteiro);
    };
  }, [interactive, camera]);

  useEffect(() => () => camera.encerrar(), [camera]);

  const upx = unidadesPorPixel(estavel.zoom, tamanho);
  const visivel = useMemo(() => caixaVisivel(estavel, tamanho), [estavel, tamanho]);
  const regiao = useMemo(() => caixaVisivel(estavel, tamanho, 1), [estavel, tamanho]);
  useEffect(() => camera.definirRegiao(regiao), [camera, regiao]);

  const naInterface = (alvo: EventTarget) => alvo instanceof Element && alvo.closest('.map-chrome') !== null;
  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!interactive || (e.pointerType === 'mouse' && e.button !== 0) || naInterface(e.target)) return;
    camera.apontar(e);
  };
  // O clique que encerra um arrasto não seleciona nem limpa nada.
  const onClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (camera.arrastou && !naInterface(e.target)) e.stopPropagation();
  };
  const onDoubleClick = (e: MouseEvent<HTMLDivElement>) => {
    if (!interactive || naInterface(e.target) || (e.target as Element).closest('.map-pin-svg')) return;
    const r = e.currentTarget.getBoundingClientRect();
    camera.zoomAnimado(e.shiftKey ? 0.5 : 2, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  };

  return (
    <div
      ref={wrapRef}
      className={`map-wrap${bare ? ' bare' : ''}${interactive ? ' interativo' : ''}`}
      onPointerDown={onPointerDown}
      onClickCapture={onClickCapture}
      onDoubleClick={onDoubleClick}
    >
      {interactive && (
        // Visão geral do estado, pintada uma vez: aparece nas bordas enquanto a carta é arrastada.
        <svg ref={anexarVisao} className="carta-visao" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
          <CartaMaranhao uid={`${uid}v`} bare={bare} vizinhos={showNeighbors} graticula={showGraticule} regioes={showRegions} />
        </svg>
      )}
      <svg ref={anexarCarta} className="carta-base" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
        <CartaMaranhao
          uid={uid}
          bare={bare}
          vizinhos={showNeighbors}
          graticula={showGraticule}
          regioes={showRegions}
          divisasMunicipais={malhaMunicipal?.divisas}
        />
      </svg>
      {!bare && <div className="carta-grao" aria-hidden="true" />}
      <svg
        ref={anexarSobre}
        className="carta-sobre"
        preserveAspectRatio="xMidYMid meet"
        onClick={() => onBackgroundClick?.()}
        role="img"
        aria-label="Mapa do estado do Maranhão com os bens culturais georreferenciados"
      >
        <MapaRotulos
          uid={uid}
          upx={upx}
          visivel={visivel}
          rotulos={showLabels}
          cidades={showCities}
          regioes={showRegions && showLabels && !bare}
          vizinhos={showNeighbors}
          graticula={showGraticule}
          municipios={estavel.zoom >= 1.4 ? malhaMunicipal : null}
        />
        <g>{renderPins?.(1 / estavel.zoom, upx, regiao)}</g>
      </svg>

      {showChrome && (
        <MapaChrome
          upx={tamanho ? upx : null}
          zoom={estavel.zoom}
          bussola={showCompass}
          escala={showScale}
          atribuicao={!hideAttrib}
          onZoom={interactive ? (f) => camera.zoomAnimado(f) : undefined}
          onEnquadrar={interactive ? () => camera.voarPara(VISTA_INICIAL) : undefined}
        />
      )}
    </div>
  );
}
