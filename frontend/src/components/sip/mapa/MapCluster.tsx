import type { KeyboardEvent, MouseEvent } from 'react';
import type { BemCulturalPublicoDTO, NaturezaBem } from '../../../types/dtos';
import { NATUREZAS, NATUREZA_META } from '../natureza';
import { SELO_PAPEL } from './MapPin';
import { RAIO_SELO, ancorar, raioGrupo } from './seloGeometria';

const TINTA_GRUPO = '#2C2A21';

/** Disco escuro com a contagem e um anel com a proporção de cada natureza. */
function DiscoGrupo({ contagem }: { contagem: { n: NaturezaBem; qtd: number }[] }) {
  const total = contagem.reduce((s, c) => s + c.qtd, 0);
  const R = raioGrupo(total);
  const circ = 2 * Math.PI * R;
  const fresta = contagem.length > 1 ? 0.14 : 0;
  const segmentos = contagem.map(({ n, qtd }, i) => {
    const anteriores = contagem.slice(0, i).reduce((s, c) => s + c.qtd, 0);
    const comprimento = (qtd / total) * circ;
    return { n, comprimento: Math.max(0.01, comprimento - fresta), inicio: (anteriores / total) * circ };
  });
  const digitos = String(total).length;

  return (
    <>
      <circle r={R + 0.24} fill={SELO_PAPEL} />
      {segmentos.map((s) => (
        <circle
          key={s.n}
          r={R}
          fill="none"
          stroke={NATUREZA_META[s.n].tinta}
          strokeWidth="0.42"
          strokeDasharray={`${s.comprimento} ${circ - s.comprimento}`}
          strokeDashoffset={-s.inicio}
          transform="rotate(-90)"
        />
      ))}
      <circle r={R - 0.3} fill={TINTA_GRUPO} />
      <text
        y={digitos > 2 ? 0.42 : 0.5}
        textAnchor="middle"
        fontFamily="var(--font-sans)"
        fontWeight="600"
        fontSize={digitos > 2 ? 1.05 : 1.4}
        fill={SELO_PAPEL}
        style={{ pointerEvents: 'none' }}
      >
        {total}
      </text>
    </>
  );
}

const contar = (bens: BemCulturalPublicoDTO[]) =>
  NATUREZAS.map((n) => ({ n, qtd: bens.filter((b) => b.natureza === n).length })).filter((c) => c.qtd > 0);

/** Agrupamento em miniatura para legendas. */
export function ClusterMiniIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="-2.6 -2.6 5.2 5.2" style={{ flexShrink: 0 }} aria-hidden="true">
      <DiscoGrupo
        contagem={[
          { n: 'MATERIAL_EDIFICADO', qtd: 2 },
          { n: 'IMATERIAL', qtd: 1 },
          { n: 'ARQUEOLOGICO', qtd: 1 },
        ]}
      />
    </svg>
  );
}

interface MapClusterProps {
  x: number;
  y: number;
  bens: BemCulturalPublicoDTO[];
  rotulo: string;
  /** Raio do selo isolado em pixels (o disco do grupo cresce a partir dele). */
  raioPx?: number;
  active?: boolean;
  onClick?: (e: MouseEvent<SVGGElement> | KeyboardEvent<SVGGElement>) => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

/** Agrupamento de bens próximos, centrado no ponto médio das âncoras. */
export function MapCluster({ x, y, bens, rotulo, raioPx = 11, active, onClick, onMouseEnter, onMouseLeave }: MapClusterProps) {
  const onKeyDown = (e: KeyboardEvent<SVGGElement>) => {
    if (!onClick || !['Enter', ' '].includes(e.key)) return;
    e.preventDefault();
    onClick(e);
  };
  const R = raioGrupo(bens.length);

  return (
    <g
      style={ancorar(x, y, raioPx / RAIO_SELO)}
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
        {active && <circle className="selo-pulso" r={R} fill="#C9A24B" />}
        <circle cy="0.24" r={R + 0.34} fill="rgba(36,26,10,0.3)" />
        <DiscoGrupo contagem={contar(bens)} />
      </g>
    </g>
  );
}
