import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import type { PinBem } from './pinsDoAcervo';

/** Conjunto de bens próximos o bastante para se sobrepor na escala atual. */
export interface GrupoPins {
  id: string;
  x: number;
  y: number;
  bens: BemCulturalPublicoDTO[];
}

/** Posição de um bem depois de aberto o agrupamento (com a âncora real). */
export interface PinAberto {
  bem: BemCulturalPublicoDTO;
  x: number;
  y: number;
  ax: number;
  ay: number;
}

/**
 * Agrupa âncoras a menos de `raio` unidades do viewBox (agrupamento guloso,
 * suficiente para dezenas de bens). O centro do grupo é a média das âncoras.
 */
export function agruparPorProximidade(ancoras: PinBem[], raio: number): GrupoPins[] {
  const grupos: { sx: number; sy: number; itens: PinBem[] }[] = [];
  [...ancoras]
    .sort((a, b) => a.y - b.y || a.x - b.x)
    .forEach((p) => {
      const alvo = grupos.find((g) => Math.hypot(g.sx / g.itens.length - p.x, g.sy / g.itens.length - p.y) <= raio);
      if (alvo) {
        alvo.itens.push(p);
        alvo.sx += p.x;
        alvo.sy += p.y;
      } else {
        grupos.push({ sx: p.x, sy: p.y, itens: [p] });
      }
    });
  return grupos.map((g) => ({
    id: g.itens.map((i) => i.bem.id).sort().join('|'),
    x: g.sx / g.itens.length,
    y: g.sy / g.itens.length,
    bens: g.itens.map((i) => i.bem),
  }));
}

/**
 * Abre um agrupamento em anel ao redor do centro (estilo "spider"), com raio
 * proporcional ao fator de escala `k` para que os medalhões não se toquem.
 */
export function abrirGrupo(grupo: GrupoPins, ancoras: Map<string, PinBem>, k: number): PinAberto[] {
  const n = grupo.bens.length;
  if (n === 1) {
    const bem = grupo.bens[0];
    const a = ancoras.get(bem.id);
    return [{ bem, x: a?.x ?? grupo.x, y: a?.y ?? grupo.y, ax: a?.x ?? grupo.x, ay: a?.y ?? grupo.y }];
  }
  const raio = Math.max(4.8, n * 1.25) * k;
  return grupo.bens.map((bem, i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { bem, x: grupo.x + raio * Math.cos(ang), y: grupo.y + raio * Math.sin(ang), ax: grupo.x, ay: grupo.y };
  });
}

/** A partir deste zoom os agrupamentos se abrem em anel. */
export const ZOOM_ABRIR_GRUPOS = 2.8;
/** Distância de agrupamento em unidades do viewBox, multiplicada por k. */
export const RAIO_AGRUPAMENTO = 3.6;
