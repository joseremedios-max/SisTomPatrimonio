import type { BemCulturalPublicoDTO } from '../../../types/dtos';

/**
 * Primeiro trecho de campos compostos ("A · B (C · D)"), cortando só fora de
 * parênteses. Com `virgula`, também corta na primeira vírgula de nível zero.
 */
export function primeiroTrecho(valor?: string | null, virgula = false): string {
  const v = valor?.trim();
  if (!v) return '—';
  let nivel = 0;
  for (let i = 0; i < v.length; i++) {
    const c = v[i];
    if (c === '(') nivel++;
    else if (c === ')') nivel = Math.max(0, nivel - 1);
    else if (nivel === 0 && (v.startsWith(' · ', i) || (virgula && c === ','))) return v.slice(0, i).trim();
  }
  return v;
}

export function tipologiaCurta(bem: BemCulturalPublicoDTO): string {
  return primeiroTrecho(bem.tipologia, true);
}

export function rotaFicha(bem: BemCulturalPublicoDTO): string {
  return `/ficha/${bem.codigo || bem.id}`;
}
