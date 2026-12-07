#!/usr/bin/env node
/**
 * Gera frontend/src/components/sip/mapa/malhaMaranhao.ts a partir da malha
 * territorial oficial do IBGE (GeoJSON do Brasil com divisão por UF).
 *
 * O script não baixa nada: recebe o caminho de um arquivo já obtido em
 *   https://servicodados.ibge.gov.br/api/v3/malhas/paises/BR?intrarregiao=UF&qualidade=intermediaria&formato=application/vnd.geo+json
 *
 * Uso: node scripts/gerar-malha-maranhao.mjs <br-uf.geojson> [AAAA-MM-DD da obtenção]
 *
 * Saída (milésimos de grau SIRGAS 2000, pares [lon, lat] delta-codificados):
 *  - MARANHAO: anéis do estado (continente e ilhas), simplificados;
 *  - VIZINHOS: anéis das demais UFs recortados à janela do mapa;
 *  - RIOS_DE_DIVISA: trechos da divisa que seguem rios (Parnaíba, Tocantins, Gurupi).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SAIDA = path.join(ROOT, 'frontend/src/components/sip/mapa/malhaMaranhao.ts');

const UF_MA = '21';
const UF_NOMES = {
  11: 'RO', 12: 'AC', 13: 'AM', 14: 'RR', 15: 'PA', 16: 'AP', 17: 'TO', 21: 'MA', 22: 'PI', 23: 'CE',
  24: 'RN', 25: 'PB', 26: 'PE', 27: 'AL', 28: 'SE', 29: 'BA', 31: 'MG', 32: 'ES', 33: 'RJ', 35: 'SP',
  41: 'PR', 42: 'SC', 43: 'RS', 50: 'MS', 51: 'MT', 52: 'GO', 53: 'DF',
};
/** Janela geográfica dos vizinhos: cobre o letterbox do mapa em telas largas ou altas. */
const JANELA = { minLon: -54, maxLon: -36.5, minLat: -12.5, maxLat: 2 };
const TOL_MA = 0.002; // ≈ 220 m
const TOL_VIZINHOS = 0.012; // ≈ 1,3 km — só contexto; o traço do MA cobre a diferença na divisa
const EPS_DIVISA = 0.003; // vértice do MA a esta distância da UF vizinha = divisa comum

/**
 * Rios que formam a divisa do Maranhão. O filtro de latitude limita o rótulo ao
 * trecho em que a divisa coincide com o rio (Tocantins: do Bico do Papagaio a
 * Carolina; Gurupi: do litoral até o médio curso).
 */
const RIOS = [
  { nome: 'Rio Parnaíba', uf: '22', filtro: () => true },
  { nome: 'Rio Tocantins', uf: '17', filtro: ([, lat]) => lat >= -7.3 },
  { nome: 'Rio Gurupi', uf: '15', filtro: ([, lat]) => lat >= -3.2 },
];

const [, , arquivo, dataObtencao = new Date().toISOString().slice(0, 10)] = process.argv;
if (!arquivo) {
  console.error('Uso: node scripts/gerar-malha-maranhao.mjs <br-uf.geojson> [AAAA-MM-DD]');
  process.exit(1);
}

const geo = JSON.parse(fs.readFileSync(arquivo, 'utf8'));
const poligonosDe = (f) => (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates);
const anelPrincipal = (polys) => polys.map((p) => p[0]).sort((a, b) => b.length - a.length)[0];

function distSegmento([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

function simplificar(pts, tol) {
  if (pts.length < 4) return pts;
  const manter = new Uint8Array(pts.length);
  manter[0] = manter[pts.length - 1] = 1;
  const pilha = [[0, pts.length - 1]];
  while (pilha.length) {
    const [i, j] = pilha.pop();
    let max = -1;
    let idx = -1;
    for (let k = i + 1; k < j; k++) {
      const d = distSegmento(pts[k], pts[i], pts[j]);
      if (d > max) [max, idx] = [d, k];
    }
    if (max > tol) {
      manter[idx] = 1;
      pilha.push([i, idx], [idx, j]);
    }
  }
  return pts.filter((_, i) => manter[i]);
}

/** Sutherland–Hodgman contra a janela retangular. */
function recortar(anel) {
  const bordas = [
    [(p) => p[0] >= JANELA.minLon, (a, b) => interp(a, b, 0, JANELA.minLon)],
    [(p) => p[0] <= JANELA.maxLon, (a, b) => interp(a, b, 0, JANELA.maxLon)],
    [(p) => p[1] >= JANELA.minLat, (a, b) => interp(a, b, 1, JANELA.minLat)],
    [(p) => p[1] <= JANELA.maxLat, (a, b) => interp(a, b, 1, JANELA.maxLat)],
  ];
  let saida = anel;
  for (const [dentro, corte] of bordas) {
    const entrada = saida;
    saida = [];
    for (let i = 0; i < entrada.length; i++) {
      const a = entrada[i];
      const b = entrada[(i + 1) % entrada.length];
      if (dentro(b)) {
        if (!dentro(a)) saida.push(corte(a, b));
        saida.push(b);
      } else if (dentro(a)) saida.push(corte(a, b));
    }
    if (!saida.length) return [];
  }
  return saida;
}
function interp(a, b, eixo, v) {
  const t = (v - a[eixo]) / (b[eixo] - a[eixo]);
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])];
}

/** Milésimos de grau: o 1º par é absoluto, os seguintes são deltas do anterior (arquivo enxuto). */
function achatar(pts) {
  let [px, py] = [0, 0];
  return pts
    .map(([lon, lat]) => {
      const [x, y] = [Math.round(lon * 1000), Math.round(lat * 1000)];
      const par = `${x - px},${y - py}`;
      [px, py] = [x, y];
      return par;
    })
    .join(',');
}

const ma = geo.features.find((f) => String(f.properties.codarea) === UF_MA);
const anelMa = anelPrincipal(poligonosDe(ma));

const aneisMa = poligonosDe(ma)
  .flat()
  .map((anel) => simplificar(anel, TOL_MA))
  .filter((anel) => anel.length >= 4);

const vizinhos = [];
for (const f of geo.features) {
  const uf = String(f.properties.codarea);
  if (uf === UF_MA) continue;
  const aneis = poligonosDe(f)
    .flat()
    .map((anel) => simplificar(recortar(anel), TOL_VIZINHOS))
    .filter((anel) => anel.length >= 4);
  if (aneis.length) vizinhos.push({ uf: UF_NOMES[uf] ?? uf, aneis });
}

/** Trechos consecutivos (anel cíclico) do contorno do MA colados a uma UF vizinha. */
function divisaCom(ufCodigo, filtro) {
  const f = geo.features.find((x) => String(x.properties.codarea) === ufCodigo);
  const segs = poligonosDe(f).flat();
  const n = anelMa.length - 1;
  const marca = Array.from({ length: n }, (_, i) => {
    const p = anelMa[i];
    if (!filtro(p)) return false;
    for (const anel of segs) for (let k = 0; k < anel.length - 1; k++) if (distSegmento(p, anel[k], anel[k + 1]) < EPS_DIVISA) return true;
    return false;
  });
  const inicio = marca.findIndex((m) => !m);
  if (inicio < 0) return [anelMa];
  const trechos = [];
  let atual = [];
  for (let s = 1; s <= n; s++) {
    const i = (inicio + s) % n;
    if (marca[i]) atual.push(anelMa[i]);
    else if (atual.length) {
      trechos.push(atual);
      atual = [];
    }
  }
  if (atual.length) trechos.push(atual);
  return trechos.sort((a, b) => b.length - a.length);
}

const rios = RIOS.map(({ nome, uf, filtro }) => {
  const [trecho = []] = divisaCom(uf, filtro);
  let pts = simplificar(trecho, TOL_MA);
  // Sentido oeste → leste, para o rótulo (textPath) nunca ficar de cabeça para baixo.
  if (pts.length && pts[pts.length - 1][0] < pts[0][0]) pts = pts.reverse();
  return { nome, pts };
}).filter((r) => r.pts.length >= 2);

const total = (aneis) => aneis.reduce((s, a) => s + a.length, 0);
const linhas = [
  '/* Arquivo gerado por scripts/gerar-malha-maranhao.mjs — não edite à mão.',
  ' *',
  ' * Fonte: IBGE — Malha territorial (API de malhas v3, Brasil por UF, qualidade',
  ` * intermediária), obtida em ${dataObtencao}. Coordenadas SIRGAS 2000 em`,
  ' * milésimos de grau (~110 m), pares [lon, lat] achatados: o primeiro par é',
  ' * absoluto e os demais são deltas do par anterior (ver decodificarAnel). */',
  '',
  '/** Anéis do Maranhão (continente e ilhas). */',
  'export const MARANHAO: number[][] = [',
  ...aneisMa.map((a) => `  [${achatar(a)}],`),
  '];',
  '',
  '/** Demais UFs recortadas à janela do mapa (contexto geográfico). */',
  'export const VIZINHOS: { uf: string; aneis: number[][] }[] = [',
  ...vizinhos.map((v) => `  { uf: '${v.uf}', aneis: [${v.aneis.map((a) => `[${achatar(a)}]`).join(', ')}] },`),
  '];',
  '',
  '/** Trechos da divisa estadual que seguem rios. */',
  'export const RIOS_DE_DIVISA: { nome: string; pontos: number[] }[] = [',
  ...rios.map((r) => `  { nome: '${r.nome}', pontos: [${achatar(r.pts)}] },`),
  '];',
  '',
];
fs.writeFileSync(SAIDA, linhas.join('\n'));
console.log(
  `MA: ${aneisMa.length} anéis / ${total(aneisMa)} pts · vizinhos: ${vizinhos.map((v) => `${v.uf}(${total(v.aneis)})`).join(' ')}`
);
console.log(`Rios: ${rios.map((r) => `${r.nome} ${r.pts.length} pts`).join(' · ')}`);
console.log(`Gerado: ${path.relative(ROOT, SAIDA)} (${(fs.statSync(SAIDA).size / 1024).toFixed(1)} KB)`);
