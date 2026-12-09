import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import type { PinBem } from './pinsDoAcervo';

/** Conjunto de bens próximos o bastante para se sobrepor na escala atual. */
export interface GrupoPins {
  id: string;
  x: number;
  y: number;
  bens: BemCulturalPublicoDTO[];
  /** Caixa envolvente das âncoras (unidades do viewBox), para enquadrar o grupo. */
  caixa: { x0: number; y0: number; x1: number; y1: number };
}

/** Posição de um bem depois de aberto o agrupamento (com a âncora real). */
export interface PinAberto {
  bem: BemCulturalPublicoDTO;
  x: number;
  y: number;
  ax: number;
  ay: number;
}

const caixaDe = (itens: PinBem[]) => ({
  x0: Math.min(...itens.map((i) => i.x)),
  y0: Math.min(...itens.map((i) => i.y)),
  x1: Math.max(...itens.map((i) => i.x)),
  y1: Math.max(...itens.map((i) => i.y)),
});

/**
 * Agrupa âncoras a menos de `raio` unidades do viewBox (agrupamento guloso,
 * suficiente para centenas de bens). O centro do grupo é a média das âncoras.
 * Com `raioDe` (raio desenhado de um grupo de n bens), grupos cujos discos
 * ainda se tocariam são fundidos até não haver sobreposição.
 */
export function agruparPorProximidade(ancoras: PinBem[], raio: number, raioDe?: (n: number) => number): GrupoPins[] {
  let grupos: { sx: number; sy: number; itens: PinBem[] }[] = [];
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

  for (let fundiu = Boolean(raioDe); fundiu; ) {
    fundiu = false;
    busca: for (let i = 0; i < grupos.length; i++) {
      for (let j = i + 1; j < grupos.length; j++) {
        const [a, b] = [grupos[i], grupos[j]];
        const dist = Math.hypot(a.sx / a.itens.length - b.sx / b.itens.length, a.sy / a.itens.length - b.sy / b.itens.length);
        if (dist < raioDe!(a.itens.length) + raioDe!(b.itens.length)) {
          grupos[i] = { sx: a.sx + b.sx, sy: a.sy + b.sy, itens: [...a.itens, ...b.itens] };
          grupos = grupos.filter((_, k) => k !== j);
          fundiu = true;
          break busca;
        }
      }
    }
  }

  return grupos.map((g) => ({
    id: g.itens.map((i) => i.bem.id).sort().join('|'),
    x: g.sx / g.itens.length,
    y: g.sy / g.itens.length,
    bens: g.itens.map((i) => i.bem),
    caixa: caixaDe(g.itens),
  }));
}

/**
 * Abre um agrupamento em anel ao redor do centro, para bens que nenhum zoom
 * separa (mesma coordenada). `diametro` é o espaço de cada selo, em unidades.
 */
export function abrirGrupo(grupo: GrupoPins, diametro: number): PinAberto[] {
  const n = grupo.bens.length;
  const raio = Math.max(1.6 * diametro, (n * diametro * 1.15) / (2 * Math.PI));
  return grupo.bens.map((bem, i) => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return { bem, x: grupo.x + raio * Math.cos(ang), y: grupo.y + raio * Math.sin(ang), ax: grupo.x, ay: grupo.y };
  });
}
