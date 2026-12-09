import { VB_H, VB_W } from './maranhaoGeo';

/** Enquadramento do mapa SVG: nível de zoom e centro em unidades do viewBox. */
export interface VistaMapa {
  zoom: number;
  x: number;
  y: number;
}

/** Tamanho do mapa na tela (px). */
export interface Tamanho {
  w: number;
  h: number;
}

export interface CaixaMapa {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

export const ZOOM_MAX = 12;
export const VISTA_INICIAL: VistaMapa = { zoom: 1, x: VB_W / 2, y: VB_H / 2 };

const limitar = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Mantém o zoom no intervalo e o centro dentro dos limites do viewBox. */
export function limitarVista(v: VistaMapa): VistaMapa {
  const zoom = limitar(v.zoom, 1, ZOOM_MAX);
  const vw = VB_W / zoom;
  const vh = VB_H / zoom;
  return { zoom, x: limitar(v.x, vw / 2, VB_W - vw / 2), y: limitar(v.y, vh / 2, VB_H - vh / 2) };
}

/** Retângulo do viewBox correspondente à vista. */
export function caixaDaVista(v: VistaMapa) {
  const vw = VB_W / v.zoom;
  const vh = VB_H / v.zoom;
  return { vx: v.x - vw / 2, vy: v.y - vh / 2, vw, vh };
}

/**
 * Zoom ancorado num ponto da tela: o ponto sob o cursor (frações fx, fy do
 * retângulo do SVG) permanece no mesmo lugar depois da mudança de escala.
 */
export function zoomNoPonto(v: VistaMapa, novoZoom: number, fx: number, fy: number, aspecto: number): VistaMapa {
  const { vx, vy, vw, vh } = caixaDaVista(v);
  // Com preserveAspectRatio "meet", a área útil do SVG pode ter faixas vazias.
  const escalaX = Math.max(1, aspecto / (VB_W / VB_H));
  const escalaY = Math.max(1, VB_W / VB_H / aspecto);
  const px = vx + (0.5 + (fx - 0.5) * escalaX) * vw;
  const py = vy + (0.5 + (fy - 0.5) * escalaY) * vh;
  const zoom = limitar(novoZoom, 1, ZOOM_MAX);
  const nvw = VB_W / zoom;
  const nvh = VB_H / zoom;
  const nx = px - (0.5 + (fx - 0.5) * escalaX) * nvw + nvw / 2;
  const ny = py - (0.5 + (fy - 0.5) * escalaY) * nvh + nvh / 2;
  return limitarVista({ zoom, x: nx, y: ny });
}

/** Unidades do viewBox por pixel de tela; sem medida, estima um mapa de 600 px de altura. */
export const unidadesPorPixel = (zoom: number, t: Tamanho | null) =>
  t && t.w > 0 && t.h > 0 ? Math.max(VB_W / t.w, VB_H / t.h) / zoom : VB_H / 600 / zoom;

/**
 * Área realmente visível (o "meet" do preserveAspectRatio acrescenta faixas ao
 * viewBox), ampliada por `margem` vistas inteiras para cada lado.
 */
export function caixaVisivel(v: VistaMapa, t: Tamanho | null, margem = 0): CaixaMapa {
  const upx = unidadesPorPixel(v.zoom, t);
  const medido = t && t.w > 0 && t.h > 0;
  const meiaL = ((medido ? t.w * upx : VB_W / v.zoom) / 2) * (1 + 2 * margem);
  const meiaA = ((medido ? t.h * upx : VB_H / v.zoom) / 2) * (1 + 2 * margem);
  return { x0: v.x - meiaL, y0: v.y - meiaA, x1: v.x + meiaL, y1: v.y + meiaA };
}
