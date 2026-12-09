import { memo } from 'react';
import { FATIAS_COSTA, FATIAS_REGIONAIS, FATIAS_VIZINHAS } from './geometriaCarta';
import { GRATICULA, LENCOIS, MA_OUTLINE, RIOS, UF_VIZINHAS } from './maranhaoGeo';
import { REGIOES } from './regioesGeo';

/** Extensão da retícula: cobre as faixas laterais do letterbox em telas largas ou altas. */
const FUNDO = { x: -130, y: -70, width: 350, height: 235 };

/** Cor lisa do mar (fundo CSS do .map-wrap): as linhas d'água são "apagadas" com ela por dentro. */
const MAR = '#C3D6D2';
/** Linhas d'água ao longo da costa: distância (px) e opacidade de cada uma. */
const ONDAS: [number, number][] = [
  [25, 0.16],
  [18, 0.24],
  [11.5, 0.34],
  [5.5, 0.46],
];

interface CartaProps {
  /** Prefixo único dos ids de <defs> desta instância. */
  uid: string;
  bare: boolean;
  vizinhos: boolean;
  graticula: boolean;
  /** Aquarela das mesorregiões e divisas regionais. */
  regioes: boolean;
  /** Divisas municipais (atlas), já projetadas e fatiadas. */
  divisasMunicipais?: string[] | null;
}

/**
 * Espessura em pixels de tela na escala em que a camada foi desenhada (--upx da
 * própria camada, ver camadaCongelada.ts). Faz o papel de vector-effect:
 * non-scaling-stroke sem obrigar o navegador a repintar a camada a cada quadro
 * em que o compositor a escala.
 */
const px = (n: number) => `calc(var(--upx, 0.1) * ${n}px)`;
const tracos = (...ns: number[]) => ns.map(px).join(' ');

/** Desenha as fatias de uma linha longa (ver geometriaCarta.ts) com o estilo herdado do grupo. */
const fatias = (lista: string[]) => lista.map((d, i) => <path key={i} d={d} />);

/** Linhas d'água ao longo do litoral: faixa na cor da tinta, apagada por dentro com a cor do mar. */
function OndasCosta() {
  return (
    <g className="carta-ondas" fill="none" strokeLinecap="round" strokeLinejoin="round">
      {ONDAS.map(([dist, opac]) => (
        <g key={dist}>
          <g stroke="#2F6469" strokeOpacity={opac} style={{ strokeWidth: px(dist * 2 + 1) }}>
            {fatias(FATIAS_COSTA)}
          </g>
          <g stroke={MAR} style={{ strokeWidth: px(dist * 2 - 1) }}>
            {fatias(FATIAS_COSTA)}
          </g>
        </g>
      ))}
    </g>
  );
}

/**
 * Camadas fixas da carta do Maranhão, em estilo de atlas antigo: linhas
 * d'água, UFs vizinhas, território (malha IBGE) aquarelado por mesorregião,
 * dunas dos Lençóis, divisas, rios e retícula. O mar, a vinheta e o grão do
 * papel são CSS (map.css); rótulos e marcadores ficam em outra camada SVG.
 * Nada aqui depende da vista: a câmera (cameraMapa.ts) só a redesenha quando
 * o movimento assenta, sem refazer este React.
 */
function CartaMaranhaoBase({ uid, bare, vizinhos, graticula, regioes, divisasMunicipais }: CartaProps) {
  const id = (nome: string) => `${uid}-${nome}`;
  const url = (nome: string) => `url(#${id(nome)})`;

  return (
    <>
      <defs>
        <linearGradient id={id('terra')} x1="0.15" y1="0" x2="0.6" y2="1">
          <stop offset="0%" stopColor="#FBF4DE" />
          <stop offset="100%" stopColor="#F1E5C3" />
        </linearGradient>
        <radialGradient id={id('relevo')} gradientUnits="userSpaceOnUse" cx="37.8" cy="30.4" r="88">
          <stop offset="55%" stopColor="rgba(96,74,32,0)" />
          <stop offset="100%" stopColor="rgba(96,74,32,0.12)" />
        </radialGradient>
        {bare && (
          <pattern id={id('papel')} patternUnits="userSpaceOnUse" width="2.2" height="2.2">
            <circle cx="1.1" cy="1.1" r="0.14" fill="rgba(109,94,60,0.07)" />
          </pattern>
        )}
        <pattern id={id('dunas')} patternUnits="userSpaceOnUse" width="0.7" height="0.42">
          <path d="M 0,0.3 Q 0.175,0.14 0.35,0.3 T 0.7,0.3" fill="none" stroke="rgba(168,128,52,0.42)" strokeWidth="0.05" />
        </pattern>
        <filter id={id('sombra')} x="-15%" y="-15%" width="130%" height="130%">
          <feDropShadow dx="0.15" dy="0.9" stdDeviation="0.9" floodColor="#241B0C" floodOpacity="0.28" />
        </filter>
        <clipPath id={id('ma')}>
          <path d={MA_OUTLINE} clipRule="evenodd" />
        </clipPath>
        {regioes &&
          REGIOES.map((r) => (
            <clipPath key={r.id} id={id(`reg-${r.id}`)}>
              <path d={r.d} clipRule="evenodd" />
            </clipPath>
          ))}
        {RIOS.map((r) => (
          <path key={r.id} id={id(r.id)} d={r.dRotulo} />
        ))}
      </defs>

      {!bare && <OndasCosta />}

      {vizinhos && (
        <g>
          {/* O traço da cor da terra fecha as frestas entre a malha simplificada dos vizinhos e a do MA. */}
          <g fill="#E6DEC6" stroke="#E6DEC6" strokeWidth="0.25" strokeLinejoin="round">
            {UF_VIZINHAS.map((v) => (
              <path key={v.uf} d={v.d} fillRule="evenodd" />
            ))}
          </g>
          <g fill="none" stroke="rgba(112,94,58,0.55)" strokeLinecap="round" style={{ strokeWidth: px(1), strokeDasharray: tracos(1, 3) }}>
            {fatias(FATIAS_VIZINHAS)}
          </g>
        </g>
      )}

      {/* Sombra só no estado recortado; com os vizinhos desenhados ela viraria uma faixa escura na divisa. */}
      <path d={MA_OUTLINE} fillRule="evenodd" fill={url('terra')} filter={vizinhos ? undefined : url('sombra')} />
      <path d={MA_OUTLINE} fillRule="evenodd" fill={url('relevo')} />
      {bare && <path d={MA_OUTLINE} fillRule="evenodd" fill={url('papel')} />}
      <g clipPath={url('ma')}>
        {regioes &&
          REGIOES.map((r) => (
            <g key={r.id}>
              <path className="carta-tinta" d={r.d} fillRule="evenodd" fill={r.tinta} />
              {/* Orla mais carregada junto às divisas, como nas cartas coloridas à mão. */}
              <g
                className="carta-orla"
                fill="none"
                stroke={r.orla}
                strokeOpacity="0.38"
                strokeLinejoin="round"
                style={{ strokeWidth: px(9) }}
                clipPath={url(`reg-${r.id}`)}
              >
                {fatias(r.orlaFatias)}
              </g>
            </g>
          ))}
        <ellipse
          cx={LENCOIS.cx}
          cy={LENCOIS.cy}
          rx={LENCOIS.rx}
          ry={LENCOIS.ry}
          transform={`rotate(-6 ${LENCOIS.cx} ${LENCOIS.cy})`}
          fill="rgba(244,228,180,0.8)"
        />
        <ellipse
          cx={LENCOIS.cx}
          cy={LENCOIS.cy}
          rx={LENCOIS.rx}
          ry={LENCOIS.ry}
          transform={`rotate(-6 ${LENCOIS.cx} ${LENCOIS.cy})`}
          fill={url('dunas')}
        />
      </g>

      {divisasMunicipais && (
        <g
          className="carta-municipios"
          fill="none"
          stroke="rgba(98,78,46,0.55)"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ strokeWidth: px(0.8), strokeDasharray: tracos(1.2, 2.4) }}
        >
          {fatias(divisasMunicipais)}
        </g>
      )}
      {regioes && (
        <g
          fill="none"
          stroke="rgba(108,74,36,0.62)"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ strokeWidth: px(1.05), strokeDasharray: tracos(7, 2.5, 1.5, 2.5) }}
        >
          {fatias(FATIAS_REGIONAIS)}
        </g>
      )}
      <path d={MA_OUTLINE} fillRule="evenodd" fill="none" stroke="#4E3F24" strokeLinejoin="round" style={{ strokeWidth: px(1.4) }} />

      <g fill="none" stroke="#4C7E86" strokeLinecap="round" strokeLinejoin="round" style={{ strokeWidth: px(2.1) }}>
        {RIOS.map((r) => (
          <path key={r.id} d={r.d} />
        ))}
      </g>

      {graticula && (
        <g stroke="rgba(88,66,34,0.14)" style={{ strokeWidth: px(0.75) }}>
          {GRATICULA.meridianos.map(({ lon, x }) => (
            <line key={lon} x1={x} x2={x} y1={FUNDO.y} y2={FUNDO.y + FUNDO.height} />
          ))}
          {GRATICULA.paralelos.map(({ lat, y }) => (
            <line key={lat} x1={FUNDO.x} x2={FUNDO.x + FUNDO.width} y1={y} y2={y} />
          ))}
        </g>
      )}
    </>
  );
}

export const CartaMaranhao = memo(CartaMaranhaoBase);
