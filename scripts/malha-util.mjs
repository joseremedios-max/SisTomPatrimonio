/**
 * Utilitários comuns aos geradores de malha do Maranhão
 * (gerar-malha-maranhao.mjs e gerar-divisoes-maranhao.mjs).
 */

/** Distância de um ponto a um segmento, no plano [lon, lat]. */
export function distSegmento([px, py], [ax, ay], [bx, by]) {
  const dx = bx - ax;
  const dy = by - ay;
  const t = dx || dy ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy))) : 0;
  return Math.hypot(px - (ax + t * dx), py - (ay + t * dy));
}

/** Douglas–Peucker: mantém o primeiro e o último ponto. */
export function simplificar(pts, tol) {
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

/** Milésimos de grau: o 1º par é absoluto, os seguintes são deltas do anterior (arquivo enxuto). */
export function achatar(pts) {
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
