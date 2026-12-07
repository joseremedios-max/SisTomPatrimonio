import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode, type WheelEvent } from 'react';
import { Icon } from '../Icon';
import { CartaMaranhao } from './MapaBase';
import { GRATICULA, KM_POR_UNIDADE, LENCOIS, MA_CITIES, RIOS, ROTULOS_CONTEXTO, VB_H, VB_W, type AncoraRotulo } from './maranhaoGeo';
import { VISTA_INICIAL, caixaDaVista, limitarVista, zoomNoPonto, type VistaMapa } from './vistaMapa';

interface MapaMaranhaoProps {
  /** Recebe o fator de escala inversa do zoom para manter os pinos legíveis. */
  renderPins?: (k: number) => ReactNode;
  bare?: boolean;
  /** Paleta para fundos escuros (atlas). */
  escuro?: boolean;
  interactive?: boolean;
  showChrome?: boolean;
  /** Rótulos de rios, UFs vizinhas e oceano. */
  showLabels?: boolean;
  showCities?: boolean;
  /** Território das UFs vizinhas (malha IBGE); sem ele o estado aparece recortado. */
  showNeighbors?: boolean;
  /** Meridianos e paralelos de grau em grau, com coordenadas nas bordas. */
  showGraticule?: boolean;
  showCompass?: boolean;
  showScale?: boolean;
  hideAttrib?: boolean;
  /** Vista controlada: quando informada, o componente apenas a exibe. */
  view?: VistaMapa;
  onViewChange?: (v: VistaMapa) => void;
  /** Clique em área vazia do mapa (sem arrasto). */
  onBackgroundClick?: () => void;
}

const ESCALAS_KM = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500];

function posicaoRotulo(ancora: AncoraRotulo, x: number, y: number, k: number, capital: boolean) {
  const folga = (capital ? 1.25 : 0.8) * k;
  switch (ancora) {
    case 'e':
      return { x: x - folga, y: y + 0.5 * k, anchor: 'end' as const };
    case 'a':
      return { x, y: y - 1.1 * k, anchor: 'middle' as const };
    case 'b':
      return { x, y: y + (capital ? 2.75 : 2.2) * k, anchor: 'middle' as const };
    default:
      return { x: x + folga, y: y + 0.5 * k, anchor: 'start' as const };
  }
}

const grau = (v: number, pos: string, neg: string) => (v === 0 ? '0°' : `${Math.abs(v)}°${v > 0 ? pos : neg}`);

/** Cartografia SVG do Maranhão sobre a malha territorial oficial do IBGE. */
export function MapaMaranhao({
  renderPins,
  bare = false,
  escuro = false,
  interactive = false,
  showChrome = true,
  showLabels = true,
  showCities = true,
  showNeighbors = true,
  showGraticule = false,
  showCompass = true,
  showScale = true,
  hideAttrib = false,
  view,
  onViewChange,
  onBackgroundClick,
}: MapaMaranhaoProps) {
  const [interna, setInterna] = useState<VistaMapa>(VISTA_INICIAL);
  const [arrastando, setArrastando] = useState(false);
  const [tamanho, setTamanho] = useState<{ w: number; h: number } | null>(null);
  const drag = useRef<{ x: number; y: number; origem: VistaMapa; moveu: boolean } | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const vista = limitarVista(view ?? interna);
  const { vx, vy, vw, vh } = caixaDaVista(vista);
  const k = 1 / vista.zoom;
  const mudar = (v: VistaMapa) => {
    const lim = limitarVista(v);
    if (onViewChange) onViewChange(lim);
    else setInterna(lim);
  };
  const mudarRef = useRef(mudar);
  useEffect(() => {
    mudarRef.current = mudar;
  });

  // Tamanho real do SVG: escala gráfica e coordenadas nas bordas dependem dele.
  useEffect(() => {
    const el = svgRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const obs = new ResizeObserver(([e]) => setTamanho({ w: e.contentRect.width, h: e.contentRect.height }));
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    if (!interactive) return;
    const move = (e: PointerEvent) => {
      const rect = svgRef.current?.getBoundingClientRect();
      const d = drag.current;
      if (!d || !rect) return;
      const escala = Math.max(VB_W / rect.width, VB_H / rect.height) / d.origem.zoom;
      const dx = (e.clientX - d.x) * escala;
      const dy = (e.clientY - d.y) * escala;
      if (Math.hypot(e.clientX - d.x, e.clientY - d.y) > 4) d.moveu = true;
      mudarRef.current({ ...d.origem, x: d.origem.x - dx, y: d.origem.y - dy });
    };
    const up = () => {
      if (drag.current) setArrastando(false);
      setTimeout(() => (drag.current = null), 0);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    return () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
    };
  }, [interactive]);

  const onWheel = (e: WheelEvent<HTMLDivElement>) => {
    const rect = svgRef.current?.getBoundingClientRect();
    if (!interactive || !rect) return;
    const fator = Math.exp(-e.deltaY * 0.0016);
    const fx = (e.clientX - rect.left) / rect.width;
    const fy = (e.clientY - rect.top) / rect.height;
    mudar(zoomNoPonto(vista, vista.zoom * fator, fx, fy, rect.width / rect.height));
  };
  const onPointerDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (!interactive || e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, origem: vista, moveu: false };
    if (vista.zoom > 1.001) setArrastando(true);
  };
  const onSvgClick = () => {
    if (drag.current?.moveu) return;
    onBackgroundClick?.();
  };
  const zoomPor = (f: number) => mudar({ ...vista, zoom: vista.zoom * f });

  // Área realmente visível (preserveAspectRatio "meet" acrescenta faixas ao viewBox).
  const pxPorUnidade = tamanho ? Math.min(tamanho.w / vw, tamanho.h / vh) : null;
  const meiaL = tamanho && pxPorUnidade ? tamanho.w / pxPorUnidade / 2 : vw / 2;
  const meiaA = tamanho && pxPorUnidade ? tamanho.h / pxPorUnidade / 2 : vh / 2;
  const visivel = { x0: vx + vw / 2 - meiaL, y0: vy + vh / 2 - meiaA, x1: vx + vw / 2 + meiaL, y1: vy + vh / 2 + meiaA };

  const kmPorPx = pxPorUnidade ? KM_POR_UNIDADE / pxPorUnidade : null;
  const kmEscala = kmPorPx ? [...ESCALAS_KM].reverse().find((km) => km / kmPorPx <= 130) ?? 1 : null;
  const pxEscala = kmPorPx && kmEscala ? Math.round(kmEscala / kmPorPx) : 0;

  const corContexto = escuro ? 'rgba(232,224,198,0.42)' : '#8E8566';
  const corOceano = escuro ? '#7FA9AA' : '#56777A';
  const corRios = escuro ? '#8DBDBD' : '#2F5F64';
  const nivelVisivel = vista.zoom >= 3.2 ? 3 : vista.zoom >= 1.8 ? 2 : 1;

  return (
    <div
      className={`map-wrap${bare ? ' bare' : ''}`}
      onWheel={onWheel}
      style={interactive ? { cursor: arrastando ? 'grabbing' : vista.zoom > 1 ? 'grab' : 'default', overscrollBehavior: 'contain', touchAction: 'none' } : undefined}
    >
      <svg
        ref={svgRef}
        viewBox={`${vx} ${vy} ${vw} ${vh}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', userSelect: 'none' }}
        onPointerDown={onPointerDown}
        onClick={onSvgClick}
        role="img"
        aria-label="Mapa do estado do Maranhão com os bens culturais georreferenciados"
      >
        <CartaMaranhao bare={bare} escuro={escuro} vizinhos={showNeighbors} graticula={showGraticule} />

        {showGraticule && (
          <g fontFamily="var(--font-mono)" fontSize={1.05 * k} fill={corContexto} fillOpacity="0.8" style={{ pointerEvents: 'none' }}>
            {GRATICULA.meridianos
              .filter(({ x }) => x > visivel.x0 + 4 * k && x < visivel.x1 - 2 * k)
              .map(({ lon, x }) => (
                <text key={lon} x={x + 0.4 * k} y={visivel.y1 - 1.2 * k}>
                  {grau(lon, 'L', 'O')}
                </text>
              ))}
            {GRATICULA.paralelos
              .filter(({ y }) => y > visivel.y0 + 3 * k && y < visivel.y1 - 3 * k)
              .map(({ lat, y }) => (
                <text key={lat} x={visivel.x1 - 0.8 * k} y={y - 0.45 * k} textAnchor="end">
                  {grau(lat, 'N', 'S')}
                </text>
              ))}
          </g>
        )}

        {showLabels && (
          <g fontFamily="var(--font-mono)" fontStyle="italic" fill={corRios} style={{ pointerEvents: 'none' }}>
            {RIOS.map((r) => (
              <text key={r.id} fontSize={1.25 * k} letterSpacing={0.06 * k} dy={-0.7 * k} paintOrder="stroke" stroke={escuro ? 'rgba(16,24,23,0.7)' : 'rgba(244,236,214,0.85)'} strokeWidth={0.3 * k}>
                <textPath href={`#${r.id}`} startOffset="50%" textAnchor="middle">
                  {r.nome}
                </textPath>
              </text>
            ))}
          </g>
        )}
        {showLabels && vista.zoom >= 1.8 && (
          <text
            x={LENCOIS.cx}
            y={LENCOIS.cy + 0.35 * k}
            textAnchor="middle"
            fontFamily="var(--font-mono)"
            fontStyle="italic"
            fontSize={1.05 * k}
            letterSpacing={0.05 * k}
            fill="#7A5A22"
            paintOrder="stroke"
            stroke="rgba(246,236,206,0.8)"
            strokeWidth={0.25 * k}
            style={{ pointerEvents: 'none' }}
          >
            Lençóis Maranhenses
          </text>
        )}
        {showLabels && showNeighbors && (
          <g fontFamily="var(--font-mono)" textAnchor="middle" style={{ pointerEvents: 'none' }}>
            {ROTULOS_CONTEXTO.map(([texto, x, y, mar]) => (
              <text
                key={texto}
                x={x}
                y={y}
                fontSize={(mar ? 1.5 : 1.75) * k}
                letterSpacing={0.5 * k}
                fontStyle={mar ? 'italic' : undefined}
                fill={mar ? corOceano : corContexto}
              >
                {texto}
              </text>
            ))}
          </g>
        )}
        {showCities && (
          <g fontFamily="var(--font-mono)" style={{ pointerEvents: 'none' }}>
            {MA_CITIES.filter((c) => c.nivel <= nivelVisivel).map(({ nome, x, y, capital, ancora }) => {
              const r = posicaoRotulo(ancora, x, y, k, capital);
              return (
                <g key={nome}>
                  {capital ? (
                    <g transform={`translate(${x} ${y}) scale(${k})`}>
                      <circle r="0.95" fill="#FBF7EC" stroke="#3A3325" strokeWidth="0.3" />
                      <path d="M 0,-0.85 L 0.20,-0.27 L 0.81,-0.27 L 0.33,0.10 L 0.50,0.69 L 0,0.34 L -0.50,0.69 L -0.33,0.10 L -0.81,-0.27 L -0.20,-0.27 Z" fill="#3A3325" />
                    </g>
                  ) : (
                    <circle cx={x} cy={y} r={0.3 * k} fill="#5A5038" fillOpacity="0.75" stroke="#FBF3DC" strokeWidth={0.12 * k} />
                  )}
                  <text
                    x={r.x}
                    y={r.y}
                    textAnchor={r.anchor}
                    fontSize={capital ? 1.85 * k : 1.42 * k}
                    fill={capital ? '#1A1408' : '#2A2214'}
                    fillOpacity={capital ? 0.88 : 0.66}
                    fontWeight={capital ? 600 : 500}
                    letterSpacing="0.04"
                    paintOrder="stroke"
                    stroke="rgba(244,234,208,0.92)"
                    strokeWidth={0.38 * k}
                    strokeLinejoin="round"
                  >
                    {nome}
                  </text>
                </g>
              );
            })}
          </g>
        )}
        <g>{renderPins?.(k)}</g>
      </svg>

      {showChrome && (
        <>
          {showCompass && (
            <div className="map-compass" aria-hidden="true">
              <svg width="34" height="34" viewBox="0 0 34 34">
                <polygon points="17,5 19,17 17,15 15,17" fill="var(--clay)" />
                <polygon points="17,29 19,17 17,19 15,17" fill="var(--ink-2)" opacity="0.65" />
                <circle cx="17" cy="17" r="1.4" fill="var(--paper)" stroke="var(--ink-2)" strokeWidth="0.5" />
              </svg>
              <span>N</span>
            </div>
          )}
          {showScale && kmEscala && pxEscala > 0 && (
            <div className="map-scale" aria-label={`Escala gráfica: ${kmEscala} km`}>
              <div className="map-scale-bar" style={{ width: pxEscala }}>
                <i />
                <i />
              </div>
              <div className="map-scale-n" style={{ width: pxEscala }}>
                <span>0</span>
                <span>{kmEscala} km</span>
              </div>
            </div>
          )}
          {!hideAttrib && <div className="map-attrib">Limites: IBGE (malha territorial) · SIRGAS 2000</div>}
          {interactive && (
            <div className="gis-btn-group map-zoom-ctrl">
              <button type="button" title="Aproximar" aria-label="Aproximar" onClick={() => zoomPor(1.5)} disabled={vista.zoom >= 5.99}>
                <Icon name="plus" size={14} />
              </button>
              <button type="button" title="Afastar" aria-label="Afastar" onClick={() => zoomPor(1 / 1.5)} disabled={vista.zoom <= 1.001}>
                <Icon name="minus" size={14} />
              </button>
              <button type="button" title="Enquadrar o estado" aria-label="Enquadrar o estado" onClick={() => mudar(VISTA_INICIAL)}>
                <Icon name="compass" size={14} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
