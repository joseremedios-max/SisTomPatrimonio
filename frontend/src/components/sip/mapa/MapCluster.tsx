import type { KeyboardEvent, MouseEvent } from 'react';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { NATUREZAS, NATUREZA_META } from '../natureza';
import { PIN_PARCHMENT } from './MapPin';

interface MapClusterProps {
  x: number;
  y: number;
  bens: BemCulturalPublicoDTO[];
  rotulo: string;
  size?: number;
  active?: boolean;
  onClick?: (e: MouseEvent<SVGGElement> | KeyboardEvent<SVGGElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

const R = 2.05;
const CIRC = 2 * Math.PI * R;

/**
 * Agrupamento de bens próximos: medalhão de pergaminho com a contagem e um anel
 * segmentado na tinta de cada natureza, ancorado pela mesma haste dos pinos.
 */
export function MapCluster({ x, y, bens, rotulo, size = 1, active, onClick, onMouseEnter, onMouseLeave }: MapClusterProps) {
  const total = bens.length;
  const segmentos = NATUREZAS.map((n) => ({ n, comprimento: (bens.filter((b) => b.natureza === n).length / total) * CIRC }))
    .filter((s) => s.comprimento > 0)
    .map((s, i, todos) => ({ ...s, inicio: todos.slice(0, i).reduce((soma, t) => soma + t.comprimento, 0) }));

  const onKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (!onClick || !['Enter', ' '].includes(e.key)) return;
    e.preventDefault();
    onClick(e);
  };

  return (
    <g
      transform={`translate(${x} ${y}) scale(${size})`}
      className={`map-pin-svg map-cluster clickable ${active ? 'active' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={rotulo}
      onClick={onClick}
      onKeyDown={onKeyDown}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <title>{rotulo}</title>
      <g className="pin-inner">
        <g stroke="#2B2A22" strokeWidth="0.20" strokeLinecap="round">
          <line x1="-0.50" y1="0" x2="0.50" y2="0" />
          <line x1="0" y1="-0.50" x2="0" y2="0.50" />
          <circle cx="0" cy="0" r="0.13" fill="#2B2A22" stroke="none" />
        </g>
        <line x1="0" y1="-0.55" x2="0" y2="-1.45" stroke="#2B2A22" strokeWidth="0.13" strokeLinecap="round" />
        <g transform="translate(0, -3.55)">
          {active && <circle r={R + 0.75} fill="rgba(201,162,75,0.18)" stroke="#C9A24B" strokeWidth="0.16" />}
          <ellipse cx="0.12" cy={R + 0.12} rx={R * 0.9} ry="0.24" fill="rgba(20,18,12,0.24)" />
          <circle cx="0.42" cy="-0.34" r={R} fill="#E6D7AE" stroke="#6E6346" strokeWidth="0.12" />
          <circle r={R} fill={PIN_PARCHMENT} />
          {segmentos.map((s) => (
            <circle
              key={s.n}
              r={R}
              fill="none"
              stroke={NATUREZA_META[s.n].tinta}
              strokeWidth="0.34"
              strokeDasharray={`${s.comprimento} ${CIRC - s.comprimento}`}
              strokeDashoffset={-s.inicio}
              transform="rotate(-90)"
            />
          ))}
          <circle r={R - 0.36} fill="none" stroke="#6E6346" strokeWidth="0.06" opacity="0.6" />
          <text
            y="0.62"
            textAnchor="middle"
            fontFamily="var(--font-display)"
            fontSize="1.75"
            fill="#1E2420"
            style={{ pointerEvents: 'none' }}
          >
            {total}
          </text>
        </g>
      </g>
    </g>
  );
}
