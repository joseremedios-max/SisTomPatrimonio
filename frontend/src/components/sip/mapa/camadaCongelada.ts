/*
 * Camada SVG da carta que não é repintada a cada quadro. Rasterizar a carta
 * (faixas d'água, aquarela, divisas) leva de 30 a 110 ms numa GPU integrada;
 * durante um gesto, então, o viewBox fica congelado e a camada inteira é
 * movida e escalada por CSS transform — trabalho do compositor. Quando o
 * movimento assenta (ou a ampliação passa de ESCALA_LIMITE), ela é
 * redesenhada nítida na vista atual. A camada interativa sobra `margem` do
 * mapa por lado, para um arrasto curto não revelar bordas; além disso, a
 * visão geral (uma camada fixa na vista inicial) cobre o que faltar.
 *
 * Traços com espessura fixa na tela usam --upx da própria camada, nunca
 * vector-effect: non-scaling-stroke — com ele, o Chrome repinta a camada
 * inteira a cada mudança de escala do transform (o zoom caía a 10 quadros/s).
 */
import { VISTA_INICIAL, caixaDaVista, caixaVisivel, unidadesPorPixel, type Tamanho, type VistaMapa } from './vistaMapa';

/** Como a câmera está se movendo. */
export type ModoCamera = 'repouso' | 'gesto' | 'voo';

/**
 * Ampliação que força um redesenho no meio de um gesto. Redesenhar com o mapa
 * em movimento trava os quadros seguintes enquanto a GPU rasteriza a camada
 * (150–250 ms numa GPU integrada), então só vale quando o borrão seria grosseiro;
 * no resto, o traço amacia durante o gesto e fica nítido quando ele assenta.
 */
const ESCALA_LIMITE = 6;
/** Intervalo mínimo entre redesenhos no meio de um gesto (ms). */
const INTERVALO_REDESENHO = 600;

export class CamadaCongelada {
  private el: SVGSVGElement | null = null;
  private desenhada: VistaMapa | null = null;
  private tamanhoDesenho: Tamanho | null = null;
  private ultimoDesenho = 0;
  private readonly margem: number;
  private readonly fixa: VistaMapa | null;

  /** `margem`: sobra por lado em frações do mapa (o CSS usa a mesma). `fixa`: vista única (visão geral). */
  constructor(margem: number, fixa: VistaMapa | null = null) {
    this.margem = margem;
    this.fixa = fixa;
  }

  anexar(el: SVGSVGElement | null) {
    this.el = el;
    this.desenhada = null;
  }

  private desenhar(el: SVGSVGElement, v: VistaMapa, t: Tamanho | null) {
    this.desenhada = v;
    this.tamanhoDesenho = t;
    this.ultimoDesenho = performance.now();
    const { vx, vy, vw, vh } = caixaDaVista(v);
    const f = 1 + 2 * this.margem;
    const [w, h] = [vw * f, vh * f];
    el.setAttribute('viewBox', `${(vx + vw / 2 - w / 2).toFixed(4)} ${(vy + vh / 2 - h / 2).toFixed(4)} ${w.toFixed(4)} ${h.toFixed(4)}`);
    el.style.transform = '';
    // A escala da própria camada (traços, aquarela, divisas municipais) só muda quando ela é redesenhada.
    el.style.setProperty('--upx', unidadesPorPixel(v.zoom, t).toFixed(6));
    el.style.setProperty('--zoom', v.zoom.toFixed(4));
    if (v.zoom >= 1.4) el.dataset.municipal = '';
    else delete el.dataset.municipal;
  }

  /** Posiciona a camada para a vista `v`. */
  aplicar(v: VistaMapa, t: Tamanho | null, modo: ModoCamera) {
    const el = this.el;
    if (!el) return;
    const r = this.desenhada;
    const mudouTamanho = t?.w !== this.tamanhoDesenho?.w || t?.h !== this.tamanhoDesenho?.h;
    if (!r || !t || mudouTamanho) return this.desenhar(el, this.fixa ?? v, t);
    if (this.fixa) return this.transformar(el, r, v, t);
    if (modo === 'repouso') {
      if (r.zoom !== v.zoom || r.x !== v.x || r.y !== v.y) this.desenhar(el, v, t);
      return;
    }
    // Num gesto, redesenha só quando o que está na tela ficaria ampliado além de
    // ESCALA_LIMITE: a própria carta, ou a visão geral (vista inicial) que cobre o que
    // sai da área desenhada. Nos voos, curtos e previsíveis, nunca.
    const borrada = v.zoom / r.zoom > ESCALA_LIMITE || (v.zoom / VISTA_INICIAL.zoom > ESCALA_LIMITE && !this.cobre(r, v, t));
    if (modo === 'gesto' && borrada && performance.now() - this.ultimoDesenho > INTERVALO_REDESENHO) return this.desenhar(el, v, t);
    this.transformar(el, r, v, t);
  }

  /** O desenho feito na vista r (com a margem) ainda cobre a tela na vista v? */
  private cobre(r: VistaMapa, v: VistaMapa, t: Tamanho) {
    const d = caixaVisivel(r, t, this.margem);
    const c = caixaVisivel(v, t);
    return c.x0 >= d.x0 && c.y0 >= d.y0 && c.x1 <= d.x1 && c.y1 <= d.y1;
  }

  /** Leva o desenho feito na vista r até a vista v (origem no canto da camada). */
  private transformar(el: SVGSVGElement, r: VistaMapa, v: VistaMapa, t: Tamanho) {
    const s = v.zoom / r.zoom;
    const ppu = 1 / unidadesPorPixel(v.zoom, t);
    const f = 1 + 2 * this.margem;
    const tx = ((t.w * f) / 2) * (1 - s) + (r.x - v.x) * ppu;
    const ty = ((t.h * f) / 2) * (1 - s) + (r.y - v.y) * ppu;
    el.style.transform = s === 1 && tx === 0 && ty === 0 ? '' : `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${s.toFixed(5)})`;
  }
}
