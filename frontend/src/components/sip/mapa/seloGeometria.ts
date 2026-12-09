/** Geometria comum dos selos (bem isolado), dos agrupamentos e dos rótulos do mapa. */

/** Raio do selo na sua própria geometria (o emblema cabe num disco de raio 1,7). */
export const RAIO_SELO = 1.7;

/** Raio do agrupamento na geometria do selo: cresce devagar com a quantidade. */
export const raioGrupo = (n: number) => Math.min(RAIO_SELO * 1.75, RAIO_SELO * (1.08 + 0.16 * Math.log2(n)));

/**
 * Estilo que prende um grupo de tamanho fixo em pixels ao ponto (x, y) do
 * viewBox: dentro dele, 1 unidade = `escala` px. A variável --upx (unidades
 * por pixel) é atualizada pela câmera a cada quadro, sem passar pelo React.
 */
export const ancorar = (x: number, y: number, escala = 1) => ({
  transform: `translate(${x.toFixed(3)}px, ${y.toFixed(3)}px) scale(${escala === 1 ? 'var(--upx)' : `calc(var(--upx) * ${escala.toFixed(4)})`})`,
});
