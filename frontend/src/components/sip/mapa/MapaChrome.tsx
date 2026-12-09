import { Icon } from '../Icon';
import { KM_POR_UNIDADE } from './maranhaoGeo';
import { ZOOM_MAX } from './vistaMapa';

/** Rosa dos ventos de oito pontas, com o norte em destaque. */
function RosaDosVentos() {
  const ponta = (ang: number, r: number, w: number, escura: string, clara: string) => (
    <g key={`${ang}-${r}`} transform={`rotate(${ang})`}>
      <path d={`M0,${-r} L${w},0 L0,0 Z`} fill={escura} />
      <path d={`M0,${-r} L${-w},0 L0,0 Z`} fill={clara} />
    </g>
  );
  return (
    <svg width="64" height="64" viewBox="-32 -32 64 64">
      <circle r="17" fill="rgba(251,246,233,0.7)" stroke="#5B4A2C" strokeOpacity="0.55" strokeWidth="0.8" />
      <circle r="14.5" fill="none" stroke="#5B4A2C" strokeOpacity="0.4" strokeWidth="0.5" strokeDasharray="1 1.4" />
      {[45, 135, 225, 315].map((a) => ponta(a, 13, 2.4, '#7D6A46', '#D9CBA6'))}
      {[90, 180, 270].map((a) => ponta(a, 21, 3.4, '#3E3220', '#C9B88E'))}
      {ponta(0, 24, 3.6, '#8B3E27', '#D88A6A')}
      <circle r="1.6" fill="#FBF6E9" stroke="#3E3220" strokeWidth="0.6" />
      <text y="-25.5" textAnchor="middle" fontFamily="var(--font-display)" fontSize="9" fill="#3E3220">
        N
      </text>
    </svg>
  );
}

const ESCALAS_KM = [1, 2, 5, 10, 20, 25, 50, 100, 200, 250, 500];

interface ChromeProps {
  /** Unidades do viewBox por pixel na vista assentada (ou null antes da 1ª medição). */
  upx: number | null;
  zoom: number;
  bussola: boolean;
  escala: boolean;
  atribuicao: boolean;
  /** Botões de zoom; ausentes nos mapas estáticos. */
  onZoom?: (fator: number) => void;
  onEnquadrar?: () => void;
}

/**
 * Elementos de leitura sobre a carta: rosa dos ventos, escala gráfica,
 * fonte dos limites e botões de zoom. Ficam fora das camadas SVG
 * (`.map-chrome`): o arrasto do mapa não começa neles.
 */
export function MapaChrome({ upx, zoom, bussola, escala, atribuicao, onZoom, onEnquadrar }: ChromeProps) {
  const kmPorPx = upx ? KM_POR_UNIDADE * upx : null;
  const kmEscala = kmPorPx ? [...ESCALAS_KM].reverse().find((km) => km / kmPorPx <= 130) ?? 1 : null;
  const pxEscala = kmPorPx && kmEscala ? Math.round(kmEscala / kmPorPx) : 0;

  return (
    <div className="map-chrome">
      {bussola && (
        <div className="map-compass" aria-hidden="true">
          <RosaDosVentos />
        </div>
      )}
      {escala && kmEscala && pxEscala > 0 && (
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
      {atribuicao && <div className="map-attrib">Limites: IBGE (malha territorial) · SIRGAS 2000</div>}
      {onZoom && (
        <div className="gis-btn-group map-zoom-ctrl">
          <button type="button" title="Aproximar" aria-label="Aproximar" onClick={() => onZoom(1.6)} disabled={zoom >= ZOOM_MAX - 0.01}>
            <Icon name="plus" size={14} />
          </button>
          <button type="button" title="Afastar" aria-label="Afastar" onClick={() => onZoom(1 / 1.6)} disabled={zoom <= 1.001}>
            <Icon name="minus" size={14} />
          </button>
          <button type="button" title="Enquadrar o estado" aria-label="Enquadrar o estado" onClick={onEnquadrar}>
            <Icon name="compass" size={14} />
          </button>
        </div>
      )}
    </div>
  );
}
