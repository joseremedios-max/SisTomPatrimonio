#!/usr/bin/env node
/**
 * Gera as divisões internas do Maranhão a partir da malha municipal do IBGE:
 *  - frontend/src/components/sip/mapa/regioesMaranhao.ts — mesorregiões
 *    (anéis, ponto de rótulo) e as divisas entre elas;
 *  - frontend/src/components/sip/mapa/municipiosMaranhao.ts — divisas e rótulos
 *    dos 217 municípios (o atlas carrega este módulo sob demanda).
 *
 * O script não baixa nada: recebe arquivos já obtidos em
 *   https://servicodados.ibge.gov.br/api/v3/malhas/estados/21?intrarregiao=municipio&qualidade=intermediaria&formato=application/vnd.geo+json
 *   https://servicodados.ibge.gov.br/api/v1/localidades/estados/21/municipios
 *
 * Uso: node scripts/gerar-divisoes-maranhao.mjs <municipios.geojson> <municipios.json> [AAAA-MM-DD da obtenção]
 *
 * As divisas viram arcos topológicos (trechos entre junções), simplificados uma
 * única vez: municípios e mesorregiões vizinhos compartilham o mesmo traçado,
 * sem linhas duplicadas nem frestas.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { achatar, simplificar } from './malha-util.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DESTINO = path.join(ROOT, 'frontend/src/components/sip/mapa');
const TOL = 0.0035; // ≈ 390 m, no plano com longitude corrigida pelo cosseno
const COS = Math.cos((5.65 * Math.PI) / 180);

const [, , arqMalha, arqNomes, dataObtencao = new Date().toISOString().slice(0, 10)] = process.argv;
if (!arqMalha || !arqNomes) {
  console.error('Uso: node scripts/gerar-divisoes-maranhao.mjs <municipios.geojson> <municipios.json> [AAAA-MM-DD]');
  process.exit(1);
}

const malha = JSON.parse(fs.readFileSync(arqMalha, 'utf8'));
const nomes = new Map(
  JSON.parse(fs.readFileSync(arqNomes, 'utf8')).map((m) => [
    String(m.id),
    { nome: m.nome, meso: m.microrregiao.mesorregiao.id, mesoNome: m.microrregiao.mesorregiao.nome },
  ])
);

// ── Topologia: pontos, anéis e junções ──────────────────────────────────────
const chave = ([lon, lat]) => `${Math.round(lon * 1e4)},${Math.round(lat * 1e4)}`;
const coord = new Map();
const vizinhosDoPonto = new Map();
const aneis = []; // { mun, pts: chave[] }

const municipios = malha.features.map((f) => {
  const id = String(f.properties.codarea);
  const info = nomes.get(id);
  if (!info) throw new Error(`Município ${id} sem nome no arquivo de localidades`);
  const polys = f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates;
  for (const poly of polys) {
    for (const anel of poly) {
      const pts = [];
      for (const p of anel) {
        const c = chave(p);
        if (!coord.has(c)) coord.set(c, [Math.round(p[0] * 1e4) / 1e4, Math.round(p[1] * 1e4) / 1e4]);
        if (pts[pts.length - 1] !== c) pts.push(c);
      }
      if (pts[0] === pts[pts.length - 1]) pts.pop();
      if (pts.length >= 3) aneis.push({ mun: id, pts });
    }
  }
  return { id, ...info, polys };
});

for (const { pts } of aneis) {
  pts.forEach((c, i) => {
    const viz = vizinhosDoPonto.get(c) ?? new Set();
    viz.add(pts[(i + pts.length - 1) % pts.length]);
    viz.add(pts[(i + 1) % pts.length]);
    vizinhosDoPonto.set(c, viz);
  });
}
const juncao = (c) => vizinhosDoPonto.get(c).size !== 2;

// ── Arcos: trechos de anel entre junções, sem repetição ─────────────────────
const arcos = new Map(); // chaveCanonica → { pts: chave[], donos: Set<mun> }
function registrar(pts, mun) {
  let seq = pts;
  if (seq[0] === seq[seq.length - 1] && !juncao(seq[0])) {
    // Anel sem junções (ilha, enclave): começa no menor ponto, sentido canônico.
    const corpo = seq.slice(0, -1);
    const i0 = corpo.indexOf([...corpo].sort()[0]);
    const rot = [...corpo.slice(i0), ...corpo.slice(0, i0)];
    const inv = [rot[0], ...rot.slice(1).reverse()];
    seq = (rot[1] < inv[1] ? rot : inv).concat(rot[0]);
  }
  const ida = seq.join(';');
  const volta = [...seq].reverse().join(';');
  const k = ida < volta ? ida : volta;
  const arco = arcos.get(k) ?? { pts: ida < volta ? seq : [...seq].reverse(), donos: new Set() };
  arco.donos.add(mun);
  arcos.set(k, arco);
}

for (const { mun, pts } of aneis) {
  const inicio = pts.findIndex(juncao);
  if (inicio < 0) {
    registrar([...pts, pts[0]], mun);
    continue;
  }
  const rot = [...pts.slice(inicio), ...pts.slice(0, inicio), pts[inicio]];
  let atual = [rot[0]];
  for (let i = 1; i < rot.length; i++) {
    atual.push(rot[i]);
    if (juncao(rot[i])) {
      registrar(atual, mun);
      atual = [rot[i]];
    }
  }
}

// Simplificação por arco no plano corrigido (longitude × cos φ), extremos fixos.
const plano = ([lon, lat]) => [lon * COS, lat];
const doPlano = ([x, y]) => [x / COS, y];
for (const arco of arcos.values()) {
  const pts = arco.pts.map((c) => plano(coord.get(c)));
  const fechado = arco.pts[0] === arco.pts[arco.pts.length - 1];
  let simp;
  if (fechado) {
    // Anel isolado: divide no ponto mais distante do início para o DP manter a forma.
    let longe = 1;
    pts.forEach((p, i) => {
      if (Math.hypot(p[0] - pts[0][0], p[1] - pts[0][1]) > Math.hypot(pts[longe][0] - pts[0][0], pts[longe][1] - pts[0][1])) longe = i;
    });
    simp = [...simplificar(pts.slice(0, longe + 1), TOL), ...simplificar(pts.slice(longe), TOL).slice(1)];
  } else simp = simplificar(pts, TOL);
  arco.geo = simp.map(doPlano);
  arco.fechado = fechado;
}

// ── Classificação das divisas ───────────────────────────────────────────────
const mesoDe = new Map(municipios.map((m) => [m.id, m.meso]));
const lista = [...arcos.values()];
const divisasMunicipais = [];
const divisasRegionais = [];
for (const a of lista) {
  const donos = [...a.donos];
  if (donos.length !== 2) continue;
  const [m1, m2] = donos.map((d) => mesoDe.get(d));
  (m1 === m2 ? divisasMunicipais : divisasRegionais).push(a.geo);
}

// ── Mesorregiões: anéis montados com os arcos da sua fronteira ──────────────
const iguais = (p, q) => Math.abs(p[0] - q[0]) < 1e-9 && Math.abs(p[1] - q[1]) < 1e-9;
function montarAneis(arcosDaRegiao) {
  const livres = arcosDaRegiao.map((a) => a.geo);
  const resultado = [];
  while (livres.length) {
    let anel = [...livres.shift()];
    let guarda = 0;
    while (!iguais(anel[0], anel[anel.length - 1]) && guarda++ < 5000) {
      const fim = anel[anel.length - 1];
      const i = livres.findIndex((g) => iguais(g[0], fim) || iguais(g[g.length - 1], fim));
      if (i < 0) break;
      const [g] = livres.splice(i, 1);
      anel = anel.concat((iguais(g[0], fim) ? g : [...g].reverse()).slice(1));
    }
    if (anel.length >= 4) resultado.push(anel);
  }
  return resultado;
}

/** Polo de inacessibilidade aproximado (busca em grade com refinamento). */
function pontoDeRotulo(aneisGeo) {
  const aneisP = aneisGeo.map((a) => a.map(plano));
  const dentro = ([x, y]) => {
    let d = false;
    for (const anel of aneisP)
      for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
        const [xi, yi] = anel[i];
        const [xj, yj] = anel[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) d = !d;
      }
    return d;
  };
  const distBorda = ([x, y]) => {
    let min = Infinity;
    for (const anel of aneisP)
      for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
        const [ax, ay] = anel[j];
        const [bx, by] = anel[i];
        const dx = bx - ax;
        const dy = by - ay;
        const t = dx || dy ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy))) : 0;
        min = Math.min(min, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)));
      }
    return min;
  };
  const xs = aneisP.flat().map((p) => p[0]);
  const ys = aneisP.flat().map((p) => p[1]);
  let [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let melhor = null;
  for (let passo = 0; passo < 5; passo++) {
    const n = 24;
    for (let i = 0; i <= n; i++)
      for (let j = 0; j <= n; j++) {
        const p = [x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * j) / n];
        if (!dentro(p)) continue;
        const d = distBorda(p);
        if (!melhor || d > melhor.d) melhor = { p, d };
      }
    if (!melhor) break;
    const [w, h] = [(x1 - x0) / 6, (y1 - y0) / 6];
    [x0, x1, y0, y1] = [melhor.p[0] - w, melhor.p[0] + w, melhor.p[1] - h, melhor.p[1] + h];
  }
  return melhor ? doPlano(melhor.p) : doPlano([(x0 + x1) / 2, (y0 + y1) / 2]);
}

const areaKm2 = (anel) => {
  let s = 0;
  const p = anel.map(plano);
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) s += (p[j][0] + p[i][0]) * (p[j][1] - p[i][1]);
  return Math.abs(s / 2) * 111.32 * 111.32;
};

const mesos = [...new Map(municipios.map((m) => [m.meso, m.mesoNome])).entries()].sort((a, b) => a[0] - b[0]);
const regioes = mesos.map(([id, nome]) => {
  const daRegiao = lista.filter((a) => [...a.donos].filter((d) => mesoDe.get(d) === id).length === 1);
  const aneisRegiao = montarAneis(daRegiao);
  const principal = [...aneisRegiao].sort((a, b) => areaKm2(b) - areaKm2(a))[0];
  return { id, nome, aneis: aneisRegiao, rotulo: pontoDeRotulo([principal]) };
});

// ── Municípios: ponto de rótulo no maior polígono e área total ──────────────
const rotulosMunicipais = municipios
  .map((m) => {
    const externos = m.polys.map((p) => p[0]);
    const maior = [...externos].sort((a, b) => areaKm2(b) - areaKm2(a))[0];
    const area = externos.reduce((s, a) => s + areaKm2(a), 0);
    return { ...m, area: Math.round(area), rotulo: pontoDeRotulo([maior]) };
  })
  .sort((a, b) => b.area - a.area);

// ── Saída ───────────────────────────────────────────────────────────────────
const mil = (v) => Math.round(v * 1000);
const emLinhas = (itens, porLinha) =>
  Array.from({ length: Math.ceil(itens.length / porLinha) }, (_, i) => `  ${itens.slice(i * porLinha, (i + 1) * porLinha).join(', ')},`);
const cabecalho = (fonte) => [
  '/* Arquivo gerado por scripts/gerar-divisoes-maranhao.mjs — não edite à mão.',
  ' *',
  ` * Fonte: IBGE — ${fonte}, obtida em ${dataObtencao}.`,
  ' * Coordenadas SIRGAS 2000 em milésimos de grau, pares [lon, lat] achatados:',
  ' * o primeiro par é absoluto e os demais são deltas do anterior (decodificarAnel). */',
  '',
];

const regioesTs = [
  ...cabecalho('Malha municipal do Maranhão (API de malhas v3) e mesorregiões geográficas (API de localidades v1)'),
  'export interface MesorregiaoMalha {',
  '  id: number;',
  '  nome: string;',
  '  /** Ponto de rótulo [lon, lat] em milésimos de grau. */',
  '  rotulo: [number, number];',
  '  aneis: number[][];',
  '}',
  '',
  '/** Mesorregiões geográficas do Maranhão (IBGE), com fronteiras comuns à malha municipal. */',
  'export const MESORREGIOES: MesorregiaoMalha[] = [',
  ...regioes.map(
    (r) =>
      `  { id: ${r.id}, nome: '${r.nome}', rotulo: [${mil(r.rotulo[0])}, ${mil(r.rotulo[1])}], aneis: [${r.aneis.map((a) => `[${achatar(a)}]`).join(', ')}] },`
  ),
  '];',
  '',
  '/** Divisas entre mesorregiões (linhas abertas). */',
  'export const DIVISAS_REGIONAIS: number[][] = [',
  ...emLinhas(divisasRegionais.map((g) => `[${achatar(g)}]`), 8),
  '];',
  '',
];

const municipiosTs = [
  ...cabecalho('Malha municipal do Maranhão (API de malhas v3) e nomes dos municípios (API de localidades v1)'),
  '/** Divisas entre municípios da mesma mesorregião (linhas abertas). */',
  'export const DIVISAS_MUNICIPAIS: number[][] = [',
  ...emLinhas(divisasMunicipais.map((g) => `[${achatar(g)}]`), 12),
  '];',
  '',
  '/** Municípios por área decrescente: [nome, lon, lat (milésimos de grau, ponto de rótulo), área em km², mesorregião]. */',
  'export const MUNICIPIOS: [string, number, number, number, number][] = [',
  ...emLinhas(
    rotulosMunicipais.map((m) => `['${m.nome.replace(/'/g, "\\'")}', ${mil(m.rotulo[0])}, ${mil(m.rotulo[1])}, ${m.area}, ${m.meso}]`),
    6
  ),
  '];',
  '',
];

fs.writeFileSync(path.join(DESTINO, 'regioesMaranhao.ts'), regioesTs.join('\n'));
fs.writeFileSync(path.join(DESTINO, 'municipiosMaranhao.ts'), municipiosTs.join('\n'));

const pts = (gs) => gs.reduce((s, g) => s + g.length, 0);
const tamanho = (f) => `${(fs.statSync(path.join(DESTINO, f)).size / 1024).toFixed(1)} KB`;
console.log(`Municípios: ${municipios.length} · arcos: ${lista.length} (municipais ${divisasMunicipais.length}, regionais ${divisasRegionais.length})`);
regioes.forEach((r) => console.log(`  ${r.id} ${r.nome}: ${r.aneis.length} anéis / ${pts(r.aneis)} pts · rótulo ${r.rotulo.map((v) => v.toFixed(3))}`));
console.log(`Gerado: regioesMaranhao.ts (${tamanho('regioesMaranhao.ts')}), municipiosMaranhao.ts (${tamanho('municipiosMaranhao.ts')})`);
