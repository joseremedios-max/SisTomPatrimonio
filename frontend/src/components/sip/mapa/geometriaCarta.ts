/*
 * Linhas longas da carta divididas em fatias por uma grade do viewBox. Cada
 * fatia é um <path> próprio: com o mapa aproximado, o navegador só pinta as
 * que cruzam a tela — sem isso, tracejados e linhas d'água eram recalculados
 * no estado inteiro a cada quadro.
 */
import { COSTA } from './costaMaranhao';
import { VIZINHOS } from './malhaMaranhao';
import { decodificarAnel, projetar } from './maranhaoGeo';
import { DIVISAS_REGIONAIS } from './regioesMaranhao';

type Ponto = [number, number];

/** Lado da célula da grade, em unidades do viewBox (~70 km). */
const CELULA = 6;

/** Janela de recorte dos vizinhos (scripts/gerar-malha-maranhao.mjs): suas bordas não são divisas. */
const JANELA = { minLon: -54, maxLon: -36.5, minLat: -12.5, maxLat: 2 };

const f = (v: number) => v.toFixed(2);

/** Anel ou linha codificada (malhas do IBGE) projetada no viewBox. */
export function projetarLinha(codificado: number[], fechar = false): Ponto[] {
  const pts = decodificarAnel(codificado).map(([lon, lat]): Ponto => {
    const p = projetar(lon, lat);
    return [p.x, p.y];
  });
  return fechar && pts.length ? [...pts, pts[0]] : pts;
}

/**
 * Divide polilinhas pela grade: cada segmento vai para a célula do seu ponto
 * médio, e os segmentos de uma mesma célula formam um único `d`.
 */
export function fatiar(linhas: Ponto[][], celula = CELULA): string[] {
  const porCelula = new Map<string, string[]>();
  const guardar = (chave: string, d: string) => {
    const lista = porCelula.get(chave);
    if (lista) lista.push(d);
    else porCelula.set(chave, [d]);
  };
  for (const pts of linhas) {
    let chave = '';
    let atual = '';
    for (let i = 1; i < pts.length; i++) {
      const [ax, ay] = pts[i - 1];
      const [bx, by] = pts[i];
      const k = `${Math.floor((ax + bx) / 2 / celula)}:${Math.floor((ay + by) / 2 / celula)}`;
      if (k !== chave) {
        if (atual) guardar(chave, atual);
        chave = k;
        atual = `M${f(ax)},${f(ay)}`;
      }
      atual += `L${f(bx)},${f(by)}`;
    }
    if (atual) guardar(chave, atual);
  }
  return [...porCelula.values()].map((partes) => partes.join(''));
}

const naBordaDaJanela = (a: [number, number], b: [number, number]) =>
  (a[0] === b[0] && (a[0] === JANELA.minLon || a[0] === JANELA.maxLon)) ||
  (a[1] === b[1] && (a[1] === JANELA.minLat || a[1] === JANELA.maxLat));

/** Divisas das UFs vizinhas, sem as bordas artificiais da janela de recorte. */
function divisasVizinhas(): Ponto[][] {
  const linhas: Ponto[][] = [];
  for (const { aneis } of VIZINHOS) {
    for (const codificado of aneis) {
      const geo = decodificarAnel(codificado);
      const anel = [...geo, geo[0]];
      let atual: Ponto[] = [];
      for (let i = 1; i < anel.length; i++) {
        if (naBordaDaJanela(anel[i - 1], anel[i])) {
          if (atual.length > 1) linhas.push(atual);
          atual = [];
          continue;
        }
        if (!atual.length) atual.push(ponto(anel[i - 1]));
        atual.push(ponto(anel[i]));
      }
      if (atual.length > 1) linhas.push(atual);
    }
  }
  return linhas;
}

function ponto([lon, lat]: [number, number]): Ponto {
  const p = projetar(lon, lat);
  return [p.x, p.y];
}

/** Litoral do MA e dos vizinhos: base das linhas d'água. */
export const FATIAS_COSTA = fatiar(COSTA.map((c) => projetarLinha(c)));
/** Divisas pontilhadas das UFs vizinhas. */
export const FATIAS_VIZINHAS = fatiar(divisasVizinhas());
/** Divisas tracejadas entre mesorregiões. */
export const FATIAS_REGIONAIS = fatiar(DIVISAS_REGIONAIS.map((l) => projetarLinha(l)));
