import { useEffect } from 'react';

const SELETOR = '.revelar, .revelar-grupo';

/**
 * Revela com um esmaecer suave os elementos marcados com `.revelar`
 * (ou os filhos de `.revelar-grupo`) quando entram na tela. Novos
 * elementos — de outra rota ou carregados depois — são observados
 * automaticamente. Sem IntersectionObserver, ou com movimento reduzido,
 * nada é escondido.
 */
export function useRevelarAoRolar() {
  useEffect(() => {
    const raiz = document.documentElement;
    if (typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    const io = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (!e.isIntersecting) continue;
          e.target.classList.add('revelado');
          io.unobserve(e.target);
        }
      },
      { rootMargin: '0px 0px -6% 0px', threshold: 0.06 },
    );

    const observar = (no: ParentNode) => {
      no.querySelectorAll<HTMLElement>(SELETOR).forEach((el) => {
        if (!el.classList.contains('revelado')) io.observe(el);
      });
    };

    observar(document);
    raiz.classList.add('revelar-ativo');

    const mo = new MutationObserver((mudancas) => {
      for (const m of mudancas) {
        m.addedNodes.forEach((n) => {
          if (!(n instanceof HTMLElement)) return;
          if (n.matches(SELETOR) && !n.classList.contains('revelado')) io.observe(n);
          observar(n);
        });
      }
    });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      mo.disconnect();
      io.disconnect();
      raiz.classList.remove('revelar-ativo');
    };
  }, []);
}
