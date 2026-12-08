/*
 * Medição de fluidez do atlas do Maranhão (/mapa), para rodar NO NAVEGADOR.
 *
 * Como usar: abra /mapa (de preferência no build de produção, `vite preview`),
 * deixe a aba visível e cole este arquivo inteiro no console do DevTools.
 * Abas em segundo plano limitam a 1 quadro/s e invalidam a medição.
 *
 * Cenários:
 *   ocioso       — mapa parado (teto do monitor);
 *   zoom         — 39 passos de roda até 12× sobre São Luís, num relógio
 *                  próprio de 16 ms (como um mouse de verdade: a roda não
 *                  espera o quadro);
 *   arrastePerto — arrastar em 12×;
 *   afastar      — 39 passos de roda para fora, a partir de 12×;
 *   arrasteMedio — arrastar em ~2,4× (malha municipal visível);
 *   voo          — clique no primeiro bem da lista (animação de voo).
 *
 * Resultado: quadros/s médios, p90 e maior intervalo entre quadros (ms),
 * quadros longos (Long Animation Frames) e o maior intervalo nos 600 ms
 * depois do gesto — o "tranco" do redesenho nítido quando o mapa assenta.
 */
(async () => {
  const esperar = (ms) => new Promise((r) => setTimeout(r, ms));
  const quadro = () => new Promise((r) => requestAnimationFrame(r));
  const wrap = document.querySelector('.atlas-map .map-wrap');
  if (!wrap) throw new Error('Abra /mapa antes de medir.');
  // Camada de rótulos e marcadores: recebe os cliques e tem o tamanho da tela do mapa.
  const sobre = wrap.querySelector('.carta-sobre') ?? wrap.querySelector('svg');

  const enquadrar = async () => {
    document.querySelector('button[aria-label="Enquadrar o estado"]')?.click();
    await esperar(1200);
  };

  /** Ponto de tela de uma coordenada do viewBox 90×95 na vista inicial. */
  const pontoInicial = (x, y) => {
    const r = sobre.getBoundingClientRect();
    const p = Math.min(r.width / 90, r.height / 95);
    return { cx: r.left + (r.width - 90 * p) / 2 + x * p, cy: r.top + (r.height - 95 * p) / 2 + y * p };
  };

  /** Mede os quadros enquanto `acao` roda; `acao` resolve quando o gesto termina. */
  async function medir(acao) {
    const longos = [];
    const obs = new PerformanceObserver((l) => longos.push(...l.getEntries()));
    obs.observe({ type: 'long-animation-frame' });
    let fim = false;
    const gesto = acao().then(() => (fim = true));
    const intervalos = [];
    let ultimo = performance.now();
    while (!fim) {
      await quadro();
      const t = performance.now();
      intervalos.push(t - ultimo);
      ultimo = t;
    }
    await gesto;
    const parou = performance.now();
    let tranco = 0;
    while (performance.now() - parou < 600) {
      await quadro();
      const t = performance.now();
      tranco = Math.max(tranco, t - ultimo);
      ultimo = t;
    }
    obs.disconnect();
    const ord = [...intervalos].sort((a, b) => a - b);
    const n = ord.length;
    return {
      qps: +(1000 / (intervalos.reduce((a, b) => a + b, 0) / n)).toFixed(1),
      p90ms: +ord[Math.floor(n * 0.9)].toFixed(1),
      maxMs: +ord[n - 1].toFixed(0),
      longos: longos.length,
      trancoMs: +tranco.toFixed(0),
    };
  }

  const roda = (cx, cy, deltaY) => wrap.dispatchEvent(new WheelEvent('wheel', { deltaY, clientX: cx, clientY: cy, bubbles: true, cancelable: true }));
  /** `passos` ticks de roda a cada 16 ms, independentes dos quadros. */
  const girar = async (passos, cx, cy, deltaY = -40) => {
    for (let i = 0; i < passos; i++) {
      roda(cx, cy, deltaY);
      await esperar(16);
    }
  };
  const ocioso = () => esperar(500);
  async function arrastar() {
    const r = sobre.getBoundingClientRect();
    const [cx, cy] = [r.left + r.width / 2, r.top + r.height / 2];
    const base = { isPrimary: true, pointerId: 1, bubbles: true };
    sobre.dispatchEvent(new PointerEvent('pointerdown', { ...base, clientX: cx, clientY: cy, button: 0 }));
    for (let i = 0; i < 60; i++) {
      window.dispatchEvent(new PointerEvent('pointermove', { ...base, clientX: cx + Math.sin(i / 8) * 140, clientY: cy + Math.cos(i / 8) * 80 }));
      await esperar(16);
    }
    window.dispatchEvent(new PointerEvent('pointerup', { ...base, clientX: cx, clientY: cy }));
  }

  const SAO_LUIS = [53.6, 19.7];
  const CENTRO = [45, 40];
  const resultado = { viewport: `${innerWidth}×${innerHeight} @${devicePixelRatio}x` };

  await enquadrar();
  resultado.ocioso = await medir(ocioso);

  const alvo = pontoInicial(...SAO_LUIS);
  resultado.zoom = await medir(() => girar(39, alvo.cx, alvo.cy));
  await esperar(700);
  resultado.arrastePerto = await medir(arrastar);
  await esperar(700);
  const r = sobre.getBoundingClientRect();
  resultado.afastar = await medir(() => girar(39, r.left + r.width / 2, r.top + r.height / 2, 40));

  await enquadrar();
  const centro = pontoInicial(...CENTRO);
  await girar(14, centro.cx, centro.cy);
  await esperar(800);
  resultado.arrasteMedio = await medir(arrastar);

  await enquadrar();
  const linha = document.querySelector('.atlas-row');
  resultado.voo = linha ? await medir(() => (linha.click(), esperar(750))) : 'sem bens na lista';
  await esperar(400);
  await enquadrar();

  console.table(resultado);
  return resultado;
})();
