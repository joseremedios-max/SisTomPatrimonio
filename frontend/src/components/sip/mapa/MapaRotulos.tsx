import { memo } from 'react';
import type { CaixaMapa } from './vistaMapa';
import { GRATICULA, KM_POR_UNIDADE, LENCOIS, MA_CITIES, RIOS, ROTULOS_CONTEXTO, type AncoraRotulo } from './maranhaoGeo';
import type { MalhaMunicipal, MunicipioCarta } from './municipiosGeo';
import { REGIOES } from './regioesGeo';
import { ancorar } from './seloGeometria';

const SERIFA = 'var(--font-display)';
const GARAMOND = '"Cormorant Garamond", "EB Garamond", Georgia, serif';
const MONO = 'var(--font-mono)';
const HALO = 'rgba(250,244,226,0.92)';

interface RotulosProps {
  uid: string;
  /** Unidades do viewBox por pixel de tela na vista assentada. */
  upx: number;
  visivel: CaixaMapa;
  rotulos: boolean;
  cidades: boolean;
  regioes: boolean;
  vizinhos: boolean;
  graticula: boolean;
  municipios?: MalhaMunicipal | null;
}

const grau = (v: number, pos: string, neg: string) => (v === 0 ? '0°' : `${Math.abs(v)}°${v > 0 ? pos : neg}`);
const normalizar = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Deslocamento (px) do nome de uma sede em relação ao ponto, conforme a âncora. */
function posicaoRotulo(ancora: AncoraRotulo, capital: boolean) {
  const folga = capital ? 11 : 6;
  switch (ancora) {
    case 'e':
      return { dx: -folga, dy: 4.5, anchor: 'end' as const };
    case 'a':
      return { dx: 0, dy: -7, anchor: 'middle' as const };
    case 'b':
      return { dx: 0, dy: capital ? 31 : 16, anchor: 'middle' as const };
    default:
      return { dx: folga, dy: 4.5, anchor: 'start' as const };
  }
}

type Caixa = [number, number, number, number];
const cruza = (a: Caixa, b: Caixa) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];

/** Caixa (px de tela) ocupada pelo nome de uma sede, conforme a âncora do rótulo. */
function caixaDaSede(nome: string, x: number, y: number, ancora: AncoraRotulo, capital: boolean, upx: number): Caixa {
  const r = posicaoRotulo(ancora, capital);
  const largura = nome.length * (capital ? 8.4 : 7);
  const [rx, ry] = [x / upx + r.dx, y / upx + r.dy];
  const x0 = r.anchor === 'start' ? rx : r.anchor === 'end' ? rx - largura : rx - largura / 2;
  return [x0 - 2, ry - (capital ? 14 : 12), x0 + largura + 2, ry + 4];
}

/**
 * Sedes visíveis na escala atual. Todas ganham o ponto; o nome só aparece se
 * não colidir com outro já posto (a ordem de MA_CITIES é a prioridade).
 */
function sedesRotuladas(pxPorUnidade: number, upx: number) {
  const nivel = pxPorUnidade >= 28 ? 3 : pxPorUnidade >= 15 ? 2 : pxPorUnidade >= 4.5 ? 1 : 0;
  const ocupadas: Caixa[] = [];
  return MA_CITIES.filter((c) => (c.capital ? pxPorUnidade >= 2 : c.nivel <= nivel)).map((c) => {
    const caixa = caixaDaSede(c.nome, c.x, c.y, c.ancora, c.capital, upx);
    const ponto: Caixa = [c.x / upx - 4, c.y / upx - 4, c.x / upx + 4, c.y / upx + 4];
    const livre = !ocupadas.some((o) => cruza(o, caixa));
    ocupadas.push(ponto);
    if (livre) ocupadas.push(caixa);
    return { ...c, caixa, comNome: livre };
  });
}

/**
 * Nomes de municípios grandes o bastante na escala atual (área ≥ ~5 000 px²),
 * por área decrescente, sem colidir entre si nem com as sedes rotuladas.
 */
function nomesMunicipais(malha: MalhaMunicipal, sedes: ReturnType<typeof sedesRotuladas>, upx: number, dentro: (x: number, y: number) => boolean) {
  const pxPorUnidade = 1 / upx;
  const nomesDeCidades = new Set(sedes.map((c) => normalizar(c.nome)));
  const ocupadas: Caixa[] = sedes.filter((c) => c.comNome).map((c) => c.caixa);
  const saida: MunicipioCarta[] = [];
  for (const m of malha.municipios) {
    if (saida.length >= 90) break;
    if ((m.area / (KM_POR_UNIDADE * KM_POR_UNIDADE)) * pxPorUnidade * pxPorUnidade < 5000) break;
    if (!dentro(m.x, m.y) || nomesDeCidades.has(normalizar(m.nome))) continue;
    const meia = (m.nome.length * 8.4) / 2;
    const caixa: Caixa = [m.x / upx - meia, m.y / upx - 10, m.x / upx + meia, m.y / upx + 4];
    if (ocupadas.some((o) => cruza(o, caixa))) continue;
    ocupadas.push(caixa);
    saida.push(m);
  }
  return saida;
}

/**
 * Rótulos da carta, em tipografia de atlas: retícula, mesorregiões, rios,
 * Lençóis, UFs vizinhas, oceano, sedes municipais e — no atlas — os nomes dos
 * 217 municípios. Cada rótulo é preso ao seu ponto com tamanho fixo em pixels
 * (ver `ancorar`): durante gestos só a câmera se move; quais nomes cabem é
 * decidido aqui, na escala em que o mapa assentou.
 */
function MapaRotulosBase({ uid, upx, visivel, rotulos, cidades, regioes, vizinhos, graticula, municipios }: RotulosProps) {
  const px = (v: number) => v * upx;
  const pxPorUnidade = 1 / upx;
  const sedes = cidades ? sedesRotuladas(pxPorUnidade, upx) : [];
  const tamRegiao = Math.max(11, Math.min(16, 1.6 * pxPorUnidade));
  const dentro = (x: number, y: number) => x > visivel.x0 && x < visivel.x1 && y > visivel.y0 && y < visivel.y1;
  const municipiosVisiveis = municipios && pxPorUnidade >= 16 ? nomesMunicipais(municipios, sedes, upx, dentro) : [];

  return (
    <g style={{ pointerEvents: 'none' }}>
      {graticula && (
        <g className="rot-graticula" fontFamily={MONO} fontSize="9.5" fill="#6E5B3A" fillOpacity="0.75">
          {GRATICULA.meridianos
            .filter(({ x }) => x > visivel.x0 + px(36) && x < visivel.x1 - px(18))
            .map(({ lon, x }) => (
              <text key={lon} style={ancorar(x, visivel.y1)} x="4" y="-10">
                {grau(lon, 'L', 'O')}
              </text>
            ))}
          {GRATICULA.paralelos
            .filter(({ y }) => y > visivel.y0 + px(28) && y < visivel.y1 - px(28))
            .map(({ lat, y }) => (
              <text key={lat} style={ancorar(visivel.x1, y)} x="-8" y="-4" textAnchor="end">
                {grau(lat, 'N', 'S')}
              </text>
            ))}
        </g>
      )}

      {regioes && pxPorUnidade >= 5 && (
        <g className="rot-regioes" textAnchor="middle" fill="#6B5230">
          {REGIOES.map((r) => (
            <g key={r.id} style={ancorar(r.rotulo.x, r.rotulo.y)}>
              <text fontFamily={SERIFA} fontSize={tamRegiao} letterSpacing={tamRegiao * 0.42} fillOpacity="0.62">
                {r.curto.toUpperCase()}
              </text>
              <text y={tamRegiao * 0.95} fontFamily={GARAMOND} fontStyle="italic" fontWeight="600" fontSize={tamRegiao * 0.72} letterSpacing="1" fillOpacity="0.55">
                maranhense
              </text>
            </g>
          ))}
        </g>
      )}

      {rotulos && pxPorUnidade >= 4.5 && (
        <g className="rot-rios" fontFamily={GARAMOND} fontStyle="italic" fontWeight="600" fill="#2F6168">
          {RIOS.map((r) => (
            <text key={r.id} dy="-0.43em" paintOrder="stroke" stroke={HALO} strokeLinejoin="round">
              <textPath href={`#${uid}-${r.id}`} startOffset="50%" textAnchor="middle">
                {r.nome}
              </textPath>
            </text>
          ))}
        </g>
      )}

      {rotulos && pxPorUnidade >= 14 && (
        <text
          style={ancorar(LENCOIS.cx, LENCOIS.cy)}
          y="4"
          textAnchor="middle"
          fontFamily={GARAMOND}
          fontStyle="italic"
          fontWeight="600"
          fontSize="13.5"
          letterSpacing="0.6"
          fill="#7E5A1E"
          paintOrder="stroke"
          stroke={HALO}
          strokeWidth="2.5"
        >
          Lençóis Maranhenses
        </text>
      )}

      {rotulos && vizinhos && (
        <g textAnchor="middle">
          {ROTULOS_CONTEXTO.map(([texto, x, y, mar]) =>
            mar && pxPorUnidade < 5 ? null : mar ? (
              <text key={texto} style={ancorar(x, y)} fontFamily={GARAMOND} fontStyle="italic" fontWeight="500" fontSize="19" letterSpacing="4" fill="#3C6A70" fillOpacity="0.8">
                Oceano Atlântico
              </text>
            ) : (
              <text key={texto} style={ancorar(x, y)} fontFamily={SERIFA} fontSize="14" letterSpacing="5" fill="#77684A" fillOpacity="0.62">
                {texto}
              </text>
            )
          )}
        </g>
      )}

      {municipiosVisiveis.length > 0 && (
        <g
          fontFamily={SERIFA}
          fontSize="10.5"
          letterSpacing="1.3"
          textAnchor="middle"
          fill="#5F4B2C"
          fillOpacity="0.62"
          paintOrder="stroke"
          stroke={HALO}
          strokeWidth="2"
          strokeOpacity="0.6"
        >
          {municipiosVisiveis.map((m) => (
            <text key={m.nome} style={ancorar(m.x, m.y)}>
              {m.nome.toUpperCase()}
            </text>
          ))}
        </g>
      )}

      {sedes.map(({ nome, x, y, capital, ancora, comNome }) => {
        const r = posicaoRotulo(ancora, capital);
        return (
          <g key={nome} style={ancorar(x, y)}>
            {capital ? (
              <g transform="scale(7.5)">
                <circle r="0.95" fill="#FBF7EC" stroke="#3A3325" strokeWidth="0.22" />
                <path d="M 0,-0.78 L 0.18,-0.25 L 0.74,-0.25 L 0.3,0.09 L 0.46,0.63 L 0,0.31 L -0.46,0.63 L -0.3,0.09 L -0.74,-0.25 L -0.18,-0.25 Z" fill="#3A3325" />
              </g>
            ) : (
              <circle r="2.6" fill="#4A3F2A" stroke="#FBF3DC" strokeWidth="1" />
            )}
            {comNome && (
              <text
                x={r.dx}
                y={r.dy}
                textAnchor={r.anchor}
                fontFamily={SERIFA}
                fontSize={capital ? 17 : 14}
                fill="#1F180C"
                fillOpacity={capital ? 0.92 : 0.8}
                letterSpacing="0.2"
                paintOrder="stroke"
                stroke={HALO}
                strokeWidth="3"
                strokeLinejoin="round"
              >
                {nome}
              </text>
            )}
          </g>
        );
      })}
    </g>
  );
}

export const MapaRotulos = memo(MapaRotulosBase);
