#!/usr/bin/env node
/**
 * Gera frontend/src/components/sip/mapa/costaMaranhao.ts: só os trechos de
 * litoral (terra encostada no mar) do Maranhão e das UFs vizinhas, extraídos
 * de malhaMaranhao.ts. As linhas d'água da carta seguem esses trechos em vez
 * de todo o contorno das UFs, o que corta pela metade o traço mais caro do mapa.
 *
 * Uso: node scripts/gerar-costa-maranhao.mjs
 *
 * Um lado de aresta é "mar" quando um ponto deslocado ~2 km para fora não cai
 * em nenhuma UF nem fora da janela recortada (bordas da janela não são litoral).
 * Canais mais estreitos que isso (ex.: Estreito dos Mosquitos) ficam de fora.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { achatar, simplificar } from './malha-util.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ENTRADA = path.join(ROOT, 'frontend/src/components/sip/mapa/malhaMaranhao.ts');
const SAIDA = path.join(ROOT, 'frontend/src/components/sip/mapa/costaMaranhao.ts');

/** Mesma janela de recorte de gerar-malha-maranhao.mjs. */
const JANELA = { minLon: -54, maxLon: -36.5, minLat: -12.5, maxLat: 2 };
const EPS = 0.02; // ≈ 2,2 km: maior que as frestas entre a malha do MA e a dos vizinhos
const TOL = 0.003; // ≈ 330 m: as linhas d'água ficam a 5–25 px da costa
const COS = Math.cos((5.65 * Math.PI) / 180);

/** Lê um `export const NOME ... = <literal>;` do arquivo gerado (dados nossos, sem código). */
function literal(fonte, nome) {
  const inicio = fonte.indexOf(`export const ${nome}`);
  const igual = fonte.indexOf('=', inicio);
  const fim = fonte.indexOf('\n];', igual);
  return new Function(`return ${fonte.slice(igual + 1, fim + 2)}`)();
}

function decodificar(codificado) {
  const pts = [];
  let [lon, lat] = [0, 0];
  for (let i = 0; i + 1 < codificado.length; i += 2) {
    lon += codificado[i];
    lat += codificado[i + 1];
    pts.push([lon / 1000, lat / 1000]);
  }
  return pts;
}

const fonte = fs.readFileSync(ENTRADA, 'utf8');
const ufs = [{ uf: 'MA', aneis: literal(fonte, 'MARANHAO') }, ...literal(fonte, 'VIZINHOS')].map((u) => ({
  uf: u.uf,
  aneis: u.aneis.map(decodificar),
}));

/** Regra par-ímpar por UF; terra = dentro de qualquer UF. */
function emTerra([x, y]) {
  return ufs.some(({ aneis }) => {
    let dentro = false;
    for (const anel of aneis) {
      for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
        const [xi, yi] = anel[i];
        const [xj, yj] = anel[j];
        if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) dentro = !dentro;
      }
    }
    return dentro;
  });
}

const naJanela = ([x, y]) => x > JANELA.minLon && x < JANELA.maxLon && y > JANELA.minLat && y < JANELA.maxLat;
const mar = (p) => naJanela(p) && !emTerra(p);

function arestaDeCosta(a, b) {
  const dx = (b[0] - a[0]) * COS;
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (!len) return false;
  const [nx, ny] = [-dy / len / COS, dx / len];
  const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  return mar([m[0] + nx * EPS, m[1] + ny * EPS]) || mar([m[0] - nx * EPS, m[1] - ny * EPS]);
}

const trechos = [];
for (const { aneis } of ufs) {
  for (const anel of aneis) {
    const pts = anel[0][0] === anel.at(-1)[0] && anel[0][1] === anel.at(-1)[1] ? anel.slice(0, -1) : anel;
    const n = pts.length;
    const costa = pts.map((p, i) => arestaDeCosta(p, pts[(i + 1) % n]));
    if (costa.every(Boolean)) {
      trechos.push([...pts, pts[0]]);
      continue;
    }
    const inicio = costa.findIndex((c) => !c);
    let atual = [];
    for (let s = 1; s <= n; s++) {
      const i = (inicio + s) % n;
      if (costa[i]) {
        if (!atual.length) atual.push(pts[i]);
        atual.push(pts[(i + 1) % n]);
      } else if (atual.length) {
        trechos.push(atual);
        atual = [];
      }
    }
    if (atual.length) trechos.push(atual);
  }
}

const costa = trechos.map((t) => simplificar(t, TOL)).filter((t) => t.length >= 2);
const linhas = [
  '/* Arquivo gerado por scripts/gerar-costa-maranhao.mjs — não edite à mão.',
  ' *',
  ' * Trechos de litoral do Maranhão e das UFs vizinhas, extraídos de',
  ' * malhaMaranhao.ts (IBGE). Milésimos de grau, pares [lon, lat] achatados:',
  ' * o primeiro par é absoluto e os demais são deltas do anterior. */',
  '',
  '/** Linhas de costa abertas (ilhas inteiras repetem o primeiro ponto no fim). */',
  'export const COSTA: number[][] = [',
  ...costa.map((t) => `  [${achatar(t)}],`),
  '];',
  '',
];
fs.writeFileSync(SAIDA, linhas.join('\n'));
const total = (ls) => ls.reduce((s, l) => s + l.length, 0);
console.log(`Contornos: ${total(ufs.flatMap((u) => u.aneis))} pts · costa: ${costa.length} trechos / ${total(costa)} pts`);
console.log(`Gerado: ${path.relative(ROOT, SAIDA)} (${(fs.statSync(SAIDA).size / 1024).toFixed(1)} KB)`);
