/** Nome de um bem posicionado ao lado do seu selo. */
export interface RotuloBem {
  id: string;
  texto: string;
  /** Âncora: o centro do selo (unidades do viewBox). */
  x: number;
  y: number;
  /** Canto esquerdo da etiqueta em relação à âncora (px). */
  dx: number;
  /** Tamanho da etiqueta (px). */
  largura: number;
  altura: number;
}

interface Candidato {
  id: string;
  texto: string;
  x: number;
  y: number;
}

interface Caixa {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

const ALTURA_PX = 20;
const MAX_CARACTERES = 34;
/** Largura média de um caractere a 12 px (IBM Plex Sans 500). */
const PX_POR_CARACTERE = 6.4;

const abreviar = (s: string) => (s.length > MAX_CARACTERES ? `${s.slice(0, MAX_CARACTERES - 1).trimEnd()}…` : s);
const cruza = (a: Caixa, b: Caixa) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/**
 * Posiciona etiquetas com o nome dos bens à direita (ou, sem espaço, à
 * esquerda) de cada selo, sem sobrepor outras etiquetas nem outros selos.
 * Guloso em pixels de tela; a ordem dos candidatos é a prioridade.
 */
export function posicionarRotulos(candidatos: Candidato[], obstaculos: { x: number; y: number; r: number }[], upx: number, raioPx: number): RotuloBem[] {
  const ocupadas: Caixa[] = obstaculos.map((o) => ({ x0: o.x / upx - o.r, y0: o.y / upx - o.r, x1: o.x / upx + o.r, y1: o.y / upx + o.r }));
  const saida: RotuloBem[] = [];

  for (const c of candidatos) {
    const texto = abreviar(c.texto);
    const largura = texto.length * PX_POR_CARACTERE + 18;
    const [cx, cy] = [c.x / upx, c.y / upx];
    const lados = [cx + raioPx + 5, cx - raioPx - 5 - largura];
    const proprio = (o: Caixa) => Math.abs((o.x0 + o.x1) / 2 - cx) < 0.5 && Math.abs((o.y0 + o.y1) / 2 - cy) < 0.5;
    for (const x0 of lados) {
      const caixa = { x0, y0: cy - ALTURA_PX / 2, x1: x0 + largura, y1: cy + ALTURA_PX / 2 };
      if (ocupadas.some((o) => !proprio(o) && cruza(o, caixa))) continue;
      ocupadas.push(caixa);
      saida.push({ id: c.id, texto, x: c.x, y: c.y, dx: x0 - cx, largura, altura: ALTURA_PX });
      break;
    }
  }
  return saida;
}
