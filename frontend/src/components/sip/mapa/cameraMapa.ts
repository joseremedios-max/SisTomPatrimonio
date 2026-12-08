/*
 * Câmera da carta do Maranhão, fora do ciclo do React. Gestos (roda, arrasto,
 * pinça) e voos mudam a vista direto no DOM, uma vez por quadro: o viewBox da
 * camada de rótulos (com as variáveis CSS --upx/--zoom, que mantêm selos e
 * rótulos com tamanho fixo em pixels) e o transform das cartas congeladas. O React só é avisado quando o movimento assenta,
 * para refazer agrupamentos e rótulos da nova escala.
 */
import { CamadaCongelada, type ModoCamera } from './camadaCongelada';
import { VB_H, VB_W } from './maranhaoGeo';
import {
  VISTA_INICIAL,
  caixaDaVista,
  caixaVisivel,
  limitarVista,
  unidadesPorPixel,
  zoomNoPonto,
  type CaixaMapa,
  type Tamanho,
  type VistaMapa,
} from './vistaMapa';

/** Controle da vista exposto pelo `ref` do MapaMaranhao. */
export interface CameraMapa {
  /** Anima a vista até `alvo` (o ponto alvo desliza até o centro da tela). */
  voarPara: (alvo: VistaMapa, duracao?: number) => void;
  /** Vista atual, inclusive no meio de gestos e voos. */
  vista: () => VistaMapa;
}

const contem = (fora: CaixaMapa, dentro: CaixaMapa) => dentro.x0 >= fora.x0 && dentro.y0 >= fora.y0 && dentro.x1 <= fora.x1 && dentro.y1 <= fora.y1;

/** Pausa (ms) que encerra um gesto; folgada para não assentar entre eventos num quadro lento. */
/** Sobra da carta interativa por lado, em frações do mapa (o CSS usa a mesma: 25 % → 150 %). */
const MARGEM_CARTA = 0.25;
const ASSENTAR_MS = 180;
const DURACAO_VOO = 620;
const LIMIAR_ARRASTO = 4;
const suave = (p: number) => 1 - Math.pow(1 - p, 3);

interface Gesto {
  origem: VistaMapa;
  cx: number;
  cy: number;
  dist: number;
  rect: DOMRect;
}

/**
 * `aoRedesenhar(v)`: o React refaz agrupamentos e rótulos — quando o movimento
 * assenta, ou quando a vista sai da área já desenhada no meio de um gesto.
 */
export class ControleCamera implements CameraMapa {
  private wrap: HTMLDivElement | null = null;
  /** Rótulos e marcadores: o viewBox acompanha cada quadro (pintá-los é barato). */
  private sobre: SVGSVGElement | null = null;
  private tamanho: Tamanho | null = null;
  private regiao: CaixaMapa | null = null;
  private atual: VistaMapa = VISTA_INICIAL;
  private quadro = 0;
  private animacao = 0;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private ponteiros = new Map<number, { x: number; y: number }>();
  private gesto: Gesto | null = null;
  /** A carta: redesenhada só quando o movimento assenta (ver camadaCongelada.ts). */
  private carta: CamadaCongelada;
  /** Visão geral fixa na vista inicial, por baixo: cobre as bordas durante gestos. */
  private visao = new CamadaCongelada(0, VISTA_INICIAL);
  private modo: ModoCamera = 'repouso';
  /** O último gesto arrastou o mapa: o clique que o encerra não vale. */
  arrastou = false;
  private aoRedesenhar: (v: VistaMapa) => void;
  /** Avisado só quando o movimento termina (onViewChange do MapaMaranhao). */
  private aoMudar: ((v: VistaMapa) => void) | undefined;

  /** `interativo`: a carta sobra MARGEM_CARTA por lado (ver .map-wrap.interativo no CSS). */
  constructor(aoRedesenhar: (v: VistaMapa) => void, interativo: boolean) {
    this.aoRedesenhar = aoRedesenhar;
    this.carta = new CamadaCongelada(interativo ? MARGEM_CARTA : 0);
  }

  vista = () => this.atual;

  anexarWrap = (el: HTMLDivElement | null) => {
    this.wrap = el;
    this.aplicar();
  };
  anexarCarta = (el: SVGSVGElement | null) => {
    this.carta.anexar(el);
    this.aplicar();
  };
  anexarVisao = (el: SVGSVGElement | null) => {
    this.visao.anexar(el);
    this.aplicar();
  };
  anexarSobre = (el: SVGSVGElement | null) => {
    this.sobre = el;
    this.aplicar();
  };

  /** Novo tamanho do mapa (ResizeObserver). */
  medir(t: Tamanho) {
    this.tamanho = t;
    this.aplicar();
  }

  avisarMudancas(aoMudar: ((v: VistaMapa) => void) | undefined) {
    this.aoMudar = aoMudar;
  }

  /** Área em que o React já desenhou os marcadores. */
  definirRegiao(caixa: CaixaMapa) {
    this.regiao = caixa;
  }

  private marcar(nome: string, ligado: boolean) {
    const ds = this.wrap?.dataset;
    if (!ds || nome in ds === ligado) return;
    if (ligado) ds[nome] = '';
    else delete ds[nome];
  }

  /** Escreve a vista atual no DOM. */
  aplicar = () => {
    cancelAnimationFrame(this.quadro);
    this.quadro = 0;
    const v = this.atual;
    const { vx, vy, vw, vh } = caixaDaVista(v);
    this.sobre?.setAttribute('viewBox', `${vx.toFixed(4)} ${vy.toFixed(4)} ${vw.toFixed(4)} ${vh.toFixed(4)}`);
    this.carta.aplicar(v, this.tamanho, this.modo);
    this.visao.aplicar(v, this.tamanho, this.modo);
    // Só a camada de rótulos e marcadores acompanha a escala a cada quadro (as cartas têm a sua).
    this.sobre?.style.setProperty('--upx', unidadesPorPixel(v.zoom, this.tamanho).toFixed(6));
    this.sobre?.style.setProperty('--zoom', v.zoom.toFixed(4));
    this.marcar('aproximado', v.zoom > 1.001);
  };

  private assentar = () => {
    clearTimeout(this.timer);
    this.modo = 'repouso';
    this.aplicar();
    this.marcar('movendo', false);
    this.aoRedesenhar(this.atual);
    this.aoMudar?.(this.atual);
  };

  /** Move a câmera; `direto` aplica já (dentro de um quadro de animação). */
  mover(v: VistaMapa, direto = false) {
    this.atual = limitarVista(v);
    this.modo = this.animacao ? 'voo' : 'gesto';
    if (direto) this.aplicar();
    else if (!this.quadro) this.quadro = requestAnimationFrame(this.aplicar);
    this.marcar('movendo', true);
    clearTimeout(this.timer);
    this.timer = setTimeout(this.assentar, ASSENTAR_MS);
    if (this.regiao && !contem(this.regiao, caixaVisivel(this.atual, this.tamanho))) {
      this.regiao = null;
      this.aoRedesenhar(this.atual);
    }
  }

  parar() {
    cancelAnimationFrame(this.animacao);
    this.animacao = 0;
  }

  /** Desmontagem: nada de quadros ou assentamentos pendentes. */
  encerrar() {
    this.parar();
    cancelAnimationFrame(this.quadro);
    this.quadro = 0;
    clearTimeout(this.timer);
    this.ponteiros.clear();
  }

  private animar(duracao: number, vistaEm: (e: number) => VistaMapa) {
    this.parar();
    const inicio = performance.now();
    const passo = (agora: number) => {
      const p = Math.min(1, (agora - inicio) / duracao);
      this.mover(vistaEm(suave(p)), true);
      if (p < 1) this.animacao = requestAnimationFrame(passo);
      else {
        this.animacao = 0;
        this.assentar();
      }
    };
    this.animacao = requestAnimationFrame(passo);
  }

  voarPara = (alvo: VistaMapa, duracao = DURACAO_VOO) => {
    const de = this.atual;
    const para = limitarVista(alvo);
    // Distância do alvo ao centro, em pixels de zoom 1: encolhe em linha reta enquanto o zoom muda.
    const sx = (para.x - de.x) * de.zoom;
    const sy = (para.y - de.y) * de.zoom;
    this.animar(duracao, (e) => {
      const zoom = de.zoom * Math.pow(para.zoom / de.zoom, e);
      return { zoom, x: para.x - (sx * (1 - e)) / zoom, y: para.y - (sy * (1 - e)) / zoom };
    });
  };

  /** Zoom animado mantendo fixo o ponto (fx, fy) da tela, em frações do mapa. */
  zoomAnimado(fator: number, fx = 0.5, fy = 0.5, duracao = 280) {
    const de = this.atual;
    const t = this.tamanho;
    const aspecto = t && t.h > 0 ? t.w / t.h : VB_W / VB_H;
    this.animar(duracao, (e) => zoomNoPonto(de, de.zoom * Math.pow(fator, e), fx, fy, aspecto));
  }

  /** Roda do mouse ou pinça do trackpad (ctrl + roda). */
  rodar = (e: WheelEvent) => {
    if (!this.wrap) return;
    e.preventDefault();
    this.parar();
    const r = this.wrap.getBoundingClientRect();
    const delta = e.deltaMode === 1 ? e.deltaY * 33 : e.deltaMode === 2 ? e.deltaY * r.height : e.deltaY;
    const v = this.atual;
    this.mover(zoomNoPonto(v, v.zoom * Math.exp(-delta * 0.0016), (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, r.width / r.height));
  };

  private iniciarGesto() {
    const pts = [...this.ponteiros.values()];
    if (!pts.length || !this.wrap) {
      this.gesto = null;
      return;
    }
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    const dist = pts.length > 1 ? Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y) : 0;
    this.gesto = { origem: this.atual, cx, cy, dist, rect: this.wrap.getBoundingClientRect() };
  }

  /** Início de arrasto ou pinça (pointerdown no mapa). */
  apontar(e: { pointerId: number; clientX: number; clientY: number }) {
    this.parar();
    if (!this.ponteiros.size) this.arrastou = false;
    this.ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    this.iniciarGesto();
    this.marcar('arrastando', true);
  }

  moverPonteiro = (e: PointerEvent) => {
    if (!this.ponteiros.has(e.pointerId)) return;
    this.ponteiros.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const g = this.gesto;
    if (!g) return;
    const pts = [...this.ponteiros.values()];
    const cx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
    const cy = pts.reduce((s, p) => s + p.y, 0) / pts.length;
    if (Math.hypot(cx - g.cx, cy - g.cy) > LIMIAR_ARRASTO || pts.length > 1) this.arrastou = true;
    if (!this.arrastou) return;
    const { rect } = g;
    let v = g.origem;
    if (pts.length > 1 && g.dist > 0) {
      const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      v = zoomNoPonto(v, (v.zoom * dist) / g.dist, (g.cx - rect.left) / rect.width, (g.cy - rect.top) / rect.height, rect.width / rect.height);
    }
    const upx = unidadesPorPixel(v.zoom, { w: rect.width, h: rect.height });
    this.mover({ ...v, x: v.x - (cx - g.cx) * upx, y: v.y - (cy - g.cy) * upx });
  };

  soltarPonteiro = (e: PointerEvent) => {
    if (!this.ponteiros.delete(e.pointerId)) return;
    // Com um dedo a menos, a pinça vira arrasto a partir da vista atual.
    this.iniciarGesto();
    if (!this.ponteiros.size) this.marcar('arrastando', false);
  };
}
