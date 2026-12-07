import { GRATICULA, LENCOIS, MA_OUTLINE, RIOS, UF_VIZINHAS } from './maranhaoGeo';

/** Extensão das camadas de fundo: cobre as faixas laterais do letterbox em telas largas ou altas. */
const FUNDO = { x: -130, y: -70, w: 350, h: 235 };

/**
 * Camadas fixas da carta do Maranhão: oceano, UFs vizinhas, território (malha
 * IBGE), dunas dos Lençóis, rios de divisa e retícula geográfica. Rótulos e
 * pinos ficam por cima, no MapaMaranhao.
 */
export function CartaMaranhao({
  bare,
  escuro = false,
  vizinhos = true,
  graticula = false,
}: {
  bare: boolean;
  escuro?: boolean;
  vizinhos?: boolean;
  graticula?: boolean;
}) {
  const terraVizinha = escuro ? '#34372E' : '#E4DAB9';
  const divisaVizinha = escuro ? 'rgba(232,224,198,0.26)' : 'rgba(120,106,70,0.42)';
  const corRio = escuro ? '#7FB3B4' : '#3B6A6F';
  const corReticula = escuro ? 'rgba(150,172,160,0.2)' : 'rgba(58,48,28,0.1)';

  return (
    <>
      <defs>
        <pattern id="sip-ocean-fine" patternUnits="userSpaceOnUse" width="1.4" height="1.4">
          <rect width="1.4" height="1.4" fill="rgba(31,74,78,0.022)" />
          <circle cx="0.7" cy="0.7" r="0.08" fill="rgba(31,74,78,0.11)" />
        </pattern>
        <radialGradient id="sip-ocean-deep" cx="0.5" cy="0.3" r="0.7">
          <stop offset="0%" stopColor="#CCD7D1" />
          <stop offset="60%" stopColor="#B4C4BE" />
          <stop offset="100%" stopColor="#9DB0AA" />
        </radialGradient>
        <pattern id="sip-land-tex" patternUnits="userSpaceOnUse" width="2.2" height="2.2">
          <circle cx="1.1" cy="1.1" r="0.16" fill="rgba(109,104,80,0.08)" />
        </pattern>
        <pattern id="sip-dunas" patternUnits="userSpaceOnUse" width="0.7" height="0.42">
          <path d="M 0,0.3 Q 0.175,0.14 0.35,0.3 T 0.7,0.3" fill="none" stroke="rgba(168,128,52,0.38)" strokeWidth="0.05" />
        </pattern>
        <linearGradient id="sip-land-fill" x1="0.15" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#FCF5E0" />
          <stop offset="46%" stopColor="#F3E8C4" />
          <stop offset="100%" stopColor="#E7DAAF" />
        </linearGradient>
        <radialGradient id="sip-land-glow" cx="0.5" cy="0.30" r="0.9">
          <stop offset="0%" stopColor="rgba(255,251,236,0.72)" />
          <stop offset="100%" stopColor="rgba(255,251,236,0)" />
        </radialGradient>
        <radialGradient id="sip-land-relief" cx="0.40" cy="0.30" r="0.98">
          <stop offset="52%" stopColor="rgba(96,74,32,0)" />
          <stop offset="100%" stopColor="rgba(96,74,32,0.16)" />
        </radialGradient>
        <filter id="sip-ma-shadow" x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0.15" dy="0.95" stdDeviation="0.95" floodColor="#241B0C" floodOpacity={escuro ? 0.6 : 0.3} />
        </filter>
        <clipPath id="sip-ma-clip">
          <path d={MA_OUTLINE} clipRule="evenodd" />
        </clipPath>
        {RIOS.map((r) => (
          <path key={r.id} id={r.id} d={r.dRotulo} />
        ))}
      </defs>

      {!bare && <rect {...FUNDO} fill="url(#sip-ocean-deep)" />}
      {!bare && <rect {...FUNDO} fill="url(#sip-ocean-fine)" />}

      {vizinhos && (
        <g>
          {/* O traço da cor da terra fecha as frestas entre a malha simplificada dos vizinhos e a do MA. */}
          <g fill={terraVizinha} stroke={terraVizinha} strokeWidth="0.25" strokeLinejoin="round">
            {UF_VIZINHAS.map((v) => (
              <path key={v.uf} d={v.d} fillRule="evenodd" />
            ))}
          </g>
          <g fill="none" stroke={divisaVizinha} strokeWidth="0.8" strokeDasharray="4 3" vectorEffect="non-scaling-stroke">
            {UF_VIZINHAS.map((v) => (
              <path key={v.uf} d={v.d} vectorEffect="non-scaling-stroke" />
            ))}
          </g>
        </g>
      )}

      {/* Sombra só no estado recortado; com os vizinhos desenhados ela viraria uma faixa escura na divisa. */}
      <path d={MA_OUTLINE} fillRule="evenodd" fill="url(#sip-land-fill)" filter={vizinhos ? undefined : 'url(#sip-ma-shadow)'} />
      <g clipPath="url(#sip-ma-clip)">
        <rect {...FUNDO} fill="url(#sip-land-tex)" />
        <rect x="0" y="0" width="90" height="95" fill="url(#sip-land-glow)" />
        <rect x="0" y="0" width="90" height="95" fill="url(#sip-land-relief)" />
        <ellipse
          cx={LENCOIS.cx}
          cy={LENCOIS.cy}
          rx={LENCOIS.rx}
          ry={LENCOIS.ry}
          transform={`rotate(-6 ${LENCOIS.cx} ${LENCOIS.cy})`}
          fill="rgba(226,202,140,0.4)"
        />
        <ellipse
          cx={LENCOIS.cx}
          cy={LENCOIS.cy}
          rx={LENCOIS.rx}
          ry={LENCOIS.ry}
          transform={`rotate(-6 ${LENCOIS.cx} ${LENCOIS.cy})`}
          fill="url(#sip-dunas)"
        />
      </g>
      <path
        d={MA_OUTLINE}
        fillRule="evenodd"
        fill="none"
        stroke={escuro ? '#E9DDB6' : '#564E32'}
        strokeOpacity={escuro ? 0.9 : 1}
        strokeWidth="1.3"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />

      <g fill="none" stroke={corRio} strokeLinecap="round" strokeLinejoin="round">
        {RIOS.map((r) => (
          <path key={r.id} d={r.d} strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
        ))}
      </g>

      {graticula && (
        <g stroke={corReticula} strokeWidth="0.8" vectorEffect="non-scaling-stroke" style={{ pointerEvents: 'none' }}>
          {GRATICULA.meridianos.map(({ lon, x }) => (
            <line key={lon} x1={x} x2={x} y1={FUNDO.y} y2={FUNDO.y + FUNDO.h} vectorEffect="non-scaling-stroke" />
          ))}
          {GRATICULA.paralelos.map(({ lat, y }) => (
            <line key={lat} x1={FUNDO.x} x2={FUNDO.x + FUNDO.w} y1={y} y2={y} vectorEffect="non-scaling-stroke" />
          ))}
        </g>
      )}
    </>
  );
}
