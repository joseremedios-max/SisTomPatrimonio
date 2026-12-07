/*
 * Geometria do mapa SVG do Maranhão, projetada a partir da malha oficial do
 * IBGE (malhaMaranhao.ts). Projeção equirretangular com paralelo padrão no
 * centro do estado (5,65° S): escala uniforme, distâncias fiéis a ±2 % em
 * todo o território. Todas as camadas — contorno, vizinhos, rios, cidades e
 * bens — passam pela mesma função `projetar`.
 */
import { MARANHAO, RIOS_DE_DIVISA, VIZINHOS } from './malhaMaranhao';

export const VB_W = 90;
export const VB_H = 95;

/** Centro geográfico do Maranhão (meio da caixa envolvente) e escala do viewBox. */
const LON_0 = -45.276;
const LAT_0 = -5.6515;
/** Unidades do viewBox por grau de latitude (o estado ocupa 82 das 95 unidades). */
const ESCALA = 8.914;
const COS_LAT_0 = Math.cos((LAT_0 * Math.PI) / 180);

/** Quilômetros representados por uma unidade do viewBox. */
export const KM_POR_UNIDADE = 111.32 / ESCALA;

/** Projeta longitude/latitude (graus, SIRGAS 2000) no viewBox 90×95. */
export function projetar(lon: number, lat: number) {
  return { x: VB_W / 2 + (lon - LON_0) * ESCALA * COS_LAT_0, y: VB_H / 2 - (lat - LAT_0) * ESCALA };
}

/** Compatível com a API anterior (latitude, longitude), limitado ao viewBox. */
export function projetarNoMaranhao(latitude?: number | null, longitude?: number | null) {
  if (latitude == null || longitude == null) return { x: VB_W / 2, y: VB_H / 2 };
  const { x, y } = projetar(longitude, latitude);
  return { x: Math.max(0, Math.min(VB_W, x)), y: Math.max(0, Math.min(VB_H, y)) };
}

/** Caixa envolvente do estado (graus), para validar coordenadas de bens. */
export const MA_LIMITES = { minLon: -48.76, maxLon: -41.79, minLat: -10.26, maxLat: -1.04 };

/** Decodifica um anel de malhaMaranhao.ts (milésimos de grau, deltas) em pares [lon, lat]. */
export function decodificarAnel(codificado: number[]): [number, number][] {
  const pontos: [number, number][] = [];
  let lon = 0;
  let lat = 0;
  for (let i = 0; i + 1 < codificado.length; i += 2) {
    lon += codificado[i];
    lat += codificado[i + 1];
    pontos.push([lon / 1000, lat / 1000]);
  }
  return pontos;
}

function linha(pontos: [number, number][]) {
  return pontos
    .map(([lon, lat], i) => {
      const { x, y } = projetar(lon, lat);
      return `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
    })
    .join(' ');
}
const caminho = (aneis: number[][]) => aneis.map((a) => `${linha(decodificarAnel(a))} Z`).join(' ');

/** Contorno oficial do Maranhão (continente e ilhas; usar fill-rule evenodd). */
export const MA_OUTLINE = caminho(MARANHAO);

/** Demais UFs visíveis ao redor do estado. */
export const UF_VIZINHAS = VIZINHOS.map(({ uf, aneis }) => ({ uf, d: caminho(aneis) }));

/**
 * Curva suave (Catmull-Rom → Bézier) por pontos equidistantes do rio: serve de
 * guia para o rótulo (textPath), que nas sinuosidades reais ficaria ilegível.
 */
function curvaDoRotulo(pontos: [number, number][]) {
  const pts = pontos.map(([lon, lat]) => projetar(lon, lat));
  const acum = [0];
  for (let i = 1; i < pts.length; i++) acum.push(acum[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
  const total = acum[acum.length - 1];
  const n = Math.max(4, Math.min(10, Math.round(total / 8)));
  const amostra = Array.from({ length: n }, (_, i) => {
    const alvo = (total * i) / (n - 1);
    const j = Math.max(1, acum.findIndex((v) => v >= alvo));
    const t = (alvo - acum[j - 1]) / (acum[j] - acum[j - 1] || 1);
    return { x: pts[j - 1].x + t * (pts[j].x - pts[j - 1].x), y: pts[j - 1].y + t * (pts[j].y - pts[j - 1].y) };
  });
  const f = (p: { x: number; y: number }) => `${p.x.toFixed(2)},${p.y.toFixed(2)}`;
  let d = `M${f(amostra[0])}`;
  for (let i = 0; i < n - 1; i++) {
    const [p0, p1, p2, p3] = [amostra[i - 1] ?? amostra[i], amostra[i], amostra[i + 1], amostra[i + 2] ?? amostra[i + 1]];
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${f(c1)} ${f(c2)} ${f(p2)}`;
  }
  return d;
}

/** Rios que formam a divisa estadual, desenhados sobre o contorno. */
export const RIOS = RIOS_DE_DIVISA.map(({ nome, pontos }) => {
  const pts = decodificarAnel(pontos);
  const id = `rio-${nome.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z]+/g, '-')}`;
  return { id, nome, d: linha(pts), dRotulo: curvaDoRotulo(pts) };
});

/** Posição do rótulo em relação ao ponto: direita, esquerda, acima ou abaixo. */
export type AncoraRotulo = 'd' | 'e' | 'a' | 'b';

export interface CidadeMapa {
  nome: string;
  x: number;
  y: number;
  capital: boolean;
  ancora: AncoraRotulo;
  /** 1: sempre visível · 2: a partir de 1,8× · 3: a partir de 3,2× */
  nivel: 1 | 2 | 3;
}

/** Sedes municipais de referência: [nome, latitude, longitude, rótulo, nível]. */
const SEDES: [string, number, number, AncoraRotulo, 1 | 2 | 3][] = [
  ['São Luís', -2.5297, -44.3028, 'b', 1],
  ['Alcântara', -2.4094, -44.4153, 'a', 1],
  ['Pinheiro', -2.5211, -45.0828, 'e', 1],
  ['Barreirinhas', -2.7586, -42.8264, 'b', 1],
  ['Tutóia', -2.7617, -42.2744, 'd', 1],
  ['Santa Inês', -3.6667, -45.38, 'e', 1],
  ['Chapadinha', -3.7417, -43.36, 'd', 1],
  ['Bacabal', -4.225, -44.78, 'e', 1],
  ['Codó', -4.455, -43.8856, 'd', 1],
  ['Caxias', -4.8589, -43.3561, 'e', 1],
  ['Timon', -5.0942, -42.8367, 'e', 1],
  ['Presidente Dutra', -5.29, -44.49, 'a', 1],
  ['Barra do Corda', -5.5058, -45.2433, 'd', 1],
  ['Açailândia', -4.9469, -47.5047, 'd', 1],
  ['Imperatriz', -5.5264, -47.4917, 'd', 1],
  ['Balsas', -7.5325, -46.0356, 'd', 1],
  ['Carolina', -7.3322, -47.4697, 'e', 1],
  ['Alto Parnaíba', -9.1083, -45.9303, 'd', 1],
  ['Rosário', -2.9383, -44.2347, 'd', 2],
  ['Itapecuru-Mirim', -3.3928, -44.3586, 'd', 2],
  ['Cururupu', -1.828, -44.8681, 'e', 2],
  ['Viana', -3.22, -44.9911, 'd', 2],
  ['Zé Doca', -3.2706, -45.6553, 'e', 2],
  ['Pedreiras', -4.565, -44.6, 'd', 2],
  ['Grajaú', -5.8194, -46.1386, 'd', 2],
  ['Estreito', -6.5608, -47.4508, 'd', 2],
  ['Riachão', -7.3617, -46.6175, 'd', 2],
  ['São José de Ribamar', -2.5617, -44.0542, 'd', 3],
  ['Raposa', -2.4253, -44.0972, 'a', 3],
];

export const MA_CITIES: CidadeMapa[] = SEDES.map(([nome, lat, lon, ancora, nivel]) => ({
  nome,
  ...projetar(lon, lat),
  capital: nome === 'São Luís',
  ancora,
  nivel,
}));

/** Rótulos de contexto: [texto, x, y, oceano?] já projetados. */
export const ROTULOS_CONTEXTO: [string, number, number, boolean][] = (
  [
    ['PARÁ', -49.5, -3.0, false],
    ['TOCANTINS', -48.9, -8.7, false],
    ['PIAUÍ', -41.8, -6.9, false],
    ['CEARÁ', -39.6, -4.6, false],
    ['BAHIA', -44.2, -11.4, false],
    ['OCEANO ATLÂNTICO', -43.6, -1.35, true],
  ] as const
).map(([t, lon, lat, mar]) => {
  const { x, y } = projetar(lon, lat);
  return [t, x, y, mar];
});

/** Parque Nacional dos Lençóis Maranhenses (faixa de dunas no litoral leste). */
export const LENCOIS = (() => {
  const c = projetar(-43.08, -2.51);
  return { cx: c.x, cy: c.y, rx: 0.33 * ESCALA * COS_LAT_0, ry: 0.13 * ESCALA };
})();

/** Meridianos e paralelos de grau em grau, já projetados (x de cada longitude, y de cada latitude). */
export const GRATICULA = {
  meridianos: Array.from({ length: 18 }, (_, i) => -54 + i).map((lon) => ({ lon, x: projetar(lon, LAT_0).x })),
  paralelos: Array.from({ length: 15 }, (_, i) => 2 - i).map((lat) => ({ lat, y: projetar(LON_0, lat).y })),
};
