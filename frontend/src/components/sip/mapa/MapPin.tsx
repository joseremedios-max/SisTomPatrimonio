import type { FocusEvent, KeyboardEvent, MouseEvent } from 'react';
import type { EmblemaPin } from '../natureza';
import { RAIO_SELO, ancorar } from './seloGeometria';

export const PIN_PARCHMENT = '#F2E6C6';
/** Papel do selo: emblema e aro claros sobre a tinta da natureza. */
export const SELO_PAPEL = '#FBF6E9';

/** Silhuetas arquitetônicas do selo; `vazado` é a cor das aberturas (portas, janelas). */
export function EmblemaMedalhao({ emblema, c, vazado = PIN_PARCHMENT }: { emblema: EmblemaPin; c: string; vazado?: string }) {
  const p = vazado;
  switch (emblema) {
    case 'igreja':
      return (
        <g fill={c} stroke={c} strokeWidth="0.10" strokeLinejoin="round">
          <line x1="0" y1="-1.15" x2="0" y2="-0.60" strokeWidth="0.14" strokeLinecap="round" />
          <line x1="-0.18" y1="-0.92" x2="0.18" y2="-0.92" strokeWidth="0.14" strokeLinecap="round" />
          <path d="M -0.72,-0.55 L 0,-0.92 L 0.72,-0.55 Z" />
          <rect x="-0.72" y="-0.55" width="1.44" height="1.05" />
          <path d="M -0.20,0.50 L -0.20,0.10 A 0.20,0.20 0 0 1 0.20,0.10 L 0.20,0.50 Z" fill={p} stroke={c} strokeWidth="0.08" />
        </g>
      );
    case 'sobrado':
      return (
        <g fill={c} stroke={c} strokeWidth="0.10" strokeLinejoin="round">
          <path d="M -0.95,-0.20 L 0,-0.85 L 0.95,-0.20 L 0.78,-0.20 L 0.78,-0.05 L -0.78,-0.05 L -0.78,-0.20 Z" />
          <rect x="-0.78" y="-0.05" width="1.56" height="0.78" />
          <rect x="-0.50" y="0.05" width="0.22" height="0.30" fill={p} stroke={c} strokeWidth="0.07" />
          <rect x="0.28" y="0.05" width="0.22" height="0.30" fill={p} stroke={c} strokeWidth="0.07" />
          <rect x="-0.13" y="0.30" width="0.26" height="0.43" fill={p} stroke={c} strokeWidth="0.07" />
        </g>
      );
    case 'ruina':
      return (
        <g stroke={c} strokeWidth="0.16" fill="none" strokeLinejoin="round" strokeLinecap="round">
          <path d="M -0.85,0.62 L -0.85,-0.20 A 0.45,0.45 0 0 1 -0.40,-0.65" />
          <path d="M 0.85,0.62 L 0.85,0.05" />
          <path d="M 0.85,0.05 L 0.55,-0.40" strokeDasharray="0.16 0.14" strokeWidth="0.14" />
          <rect x="-1.05" y="0.55" width="2.10" height="0.22" fill={c} stroke={c} strokeWidth="0.05" />
          <line x1="-0.30" y1="0.20" x2="-0.05" y2="0.30" strokeWidth="0.09" />
          <line x1="0.18" y1="0.38" x2="0.42" y2="0.50" strokeWidth="0.09" />
          <circle cx="0.18" cy="0.40" r="0.07" fill={c} stroke="none" />
        </g>
      );
    case 'coroa':
      return (
        <g fill={c} stroke={c} strokeWidth="0.08" strokeLinejoin="round">
          <path d="M -0.90,0.45 L -0.90,-0.10 L -0.45,0.18 L 0,-0.75 L 0.45,0.18 L 0.90,-0.10 L 0.90,0.45 Z" />
          <line x1="-0.95" y1="0.45" x2="0.95" y2="0.45" strokeWidth="0.25" strokeLinecap="round" />
          <circle cx="-0.90" cy="-0.18" r="0.11" fill={c} />
          <circle cx="0" cy="-0.82" r="0.13" fill={c} />
          <circle cx="0.90" cy="-0.18" r="0.11" fill={c} />
          <circle cx="0" cy="0.18" r="0.10" fill={p} stroke={c} strokeWidth="0.07" />
        </g>
      );
    default:
      return (
        <g stroke={c} strokeWidth="0.12" fill={p} strokeLinejoin="round" strokeLinecap="round">
          <path d="M -0.78,-0.62 L 0.78,-0.62 Q 0.94,-0.40 0.78,-0.18 L -0.78,-0.18 Q -0.94,-0.40 -0.78,-0.62 Z" />
          <line x1="-0.78" y1="-0.40" x2="0.78" y2="-0.40" strokeWidth="0.07" opacity="0.7" />
          <path d="M -0.78,-0.18 L 0.78,-0.18 L 0.78,0.50 Q 0.94,0.72 0.78,0.86 L -0.78,0.86 Q -0.94,0.72 -0.78,0.50 Z" />
          <line x1="-0.45" y1="0.08" x2="0.45" y2="0.08" strokeWidth="0.07" />
          <line x1="-0.45" y1="0.30" x2="0.30" y2="0.30" strokeWidth="0.07" />
          <line x1="-0.45" y1="0.52" x2="0.20" y2="0.52" strokeWidth="0.07" />
        </g>
      );
  }
}

/** Selo do bem: disco na tinta da natureza, aro de papel e emblema claro. */
export function SeloBem({ emblema, tinta }: { emblema: EmblemaPin; tinta: string }) {
  return (
    <>
      <circle r={RAIO_SELO} fill={tinta} stroke={SELO_PAPEL} strokeWidth="0.3" />
      <circle r="1.36" fill="none" stroke={SELO_PAPEL} strokeWidth="0.06" opacity="0.4" />
      <g transform="translate(0 0.06) scale(0.84)">
        <EmblemaMedalhao emblema={emblema} c={SELO_PAPEL} vazado={tinta} />
      </g>
    </>
  );
}

/** Selo em miniatura usado em legendas, filtros e listas. */
export function PinMiniIcon({ emblema, tinta, size = 24 }: { emblema: EmblemaPin; tinta: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-2 -2 4 4" style={{ flexShrink: 0 }} aria-hidden="true">
      <SeloBem emblema={emblema} tinta={tinta} />
    </svg>
  );
}

interface MapPinProps {
  x: number;
  y: number;
  emblema: EmblemaPin;
  tinta: string;
  rotulo: string;
  /** Raio do selo em pixels de tela. */
  raioPx?: number;
  active?: boolean;
  onClick?: (e: MouseEvent<SVGGElement> | KeyboardEvent<SVGGElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  onFocus?: (e: FocusEvent<SVGGElement>) => void;
  onBlur?: (e: FocusEvent<SVGGElement>) => void;
}

/** Marcador do bem: selo centrado na coordenada, com sombra curta e halo quando ativo. */
export function MapPin({ x, y, emblema, tinta: c, rotulo, raioPx = 11, active, onClick, ...handlers }: MapPinProps) {
  const interativo = Boolean(onClick);
  const handleKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (!onClick || !['Enter', ' '].includes(e.key)) return;
    e.preventDefault();
    onClick(e);
  };

  return (
    <g
      style={ancorar(x, y, raioPx / RAIO_SELO)}
      onClick={onClick}
      onKeyDown={handleKeyDown}
      className={`map-pin-svg ${interativo ? 'clickable' : ''} ${active ? 'active' : ''}`}
      role={interativo ? 'button' : 'img'}
      tabIndex={interativo ? 0 : -1}
      aria-label={rotulo}
      {...handlers}
    >
      <title>{rotulo}</title>
      <g className="pin-inner">
        {active && <circle className="selo-pulso" r={RAIO_SELO} fill={c} />}
        <circle cy="0.22" r={RAIO_SELO + 0.12} fill="rgba(36,26,10,0.3)" />
        <SeloBem emblema={emblema} tinta={c} />
      </g>
    </g>
  );
}
