import { describe, expect, it } from 'vitest';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { MARANHAO } from './malhaMaranhao';
import { MA_CITIES, MA_LIMITES, decodificarAnel, projetar } from './maranhaoGeo';
import { ancorarBens } from './pinsDoAcervo';

const aneis = MARANHAO.map(decodificarAnel);

/** Ponto dentro do Maranhão (regra par-ímpar sobre todos os anéis da malha IBGE). */
function noMaranhao(lon: number, lat: number) {
  let dentro = false;
  for (const anel of aneis) {
    for (let i = 0, j = anel.length - 1; i < anel.length; j = i++) {
      const [xi, yi] = anel[i];
      const [xj, yj] = anel[j];
      if (yi > lat !== yj > lat && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) dentro = !dentro;
    }
  }
  return dentro;
}

const bem = (parcial: Partial<BemCulturalPublicoDTO>) => ({ id: 'x', nome: 'Bem', ...parcial }) as BemCulturalPublicoDTO;

describe('malha do Maranhão (IBGE)', () => {
  it('decodifica anéis em milésimos de grau com deltas', () => {
    expect(decodificarAnel([-44000, -2500, 10, -5])).toEqual([
      [-44, -2.5],
      [-43.99, -2.505],
    ]);
  });

  it('cobre a caixa envolvente oficial do estado', () => {
    const pts = aneis.flat();
    expect(Math.min(...pts.map((p) => p[0]))).toBeCloseTo(MA_LIMITES.minLon, 1);
    expect(Math.max(...pts.map((p) => p[0]))).toBeCloseTo(MA_LIMITES.maxLon, 1);
    expect(Math.min(...pts.map((p) => p[1]))).toBeCloseTo(MA_LIMITES.minLat, 1);
    expect(Math.max(...pts.map((p) => p[1]))).toBeCloseTo(MA_LIMITES.maxLat, 1);
  });

  it('contém sedes do interior e exclui capitais vizinhas', () => {
    expect(noMaranhao(-44.3028, -2.5297)).toBe(true); // São Luís (ilha)
    expect(noMaranhao(-44.78, -4.225)).toBe(true); // Bacabal
    expect(noMaranhao(-46.0356, -7.5325)).toBe(true); // Balsas
    expect(noMaranhao(-48.5044, -1.4558)).toBe(false); // Belém
    expect(noMaranhao(-38.5267, -3.7319)).toBe(false); // Fortaleza
    expect(noMaranhao(-48.3336, -10.1844)).toBe(false); // Palmas
  });

  it('projeta o estado dentro do viewBox com escala uniforme', () => {
    const no = projetar(MA_LIMITES.minLon, MA_LIMITES.maxLat);
    const se = projetar(MA_LIMITES.maxLon, MA_LIMITES.minLat);
    expect(no.x).toBeGreaterThan(10);
    expect(se.x).toBeLessThan(80);
    expect(no.y).toBeGreaterThan(5);
    expect(se.y).toBeLessThan(90);
    // 1° de latitude e 1° de longitude no paralelo central medem quase o mesmo.
    const dLat = projetar(-45, -6).y - projetar(-45, -5).y;
    const dLon = projetar(-44, -5.65).x - projetar(-45, -5.65).x;
    expect(dLon / dLat).toBeCloseTo(Math.cos((5.65 * Math.PI) / 180), 3);
  });
});

describe('ancorarBens', () => {
  it('usa a coordenada do cadastro', () => {
    const [pin] = ancorarBens([bem({ latitude: -2.53, longitude: -44.3, municipioNome: 'São Luís' })]);
    expect(pin.x).toBeCloseTo(projetar(-44.3, -2.53).x, 5);
    expect(pin.y).toBeCloseTo(projetar(-44.3, -2.53).y, 5);
  });

  it('cai na sede do município quando a coordenada está fora do estado', () => {
    const caxias = MA_CITIES.find((c) => c.nome === 'Caxias');
    const [pin] = ancorarBens([bem({ latitude: 4.86, longitude: 43.36, municipioNome: 'caxias' })]);
    expect(pin).toMatchObject({ x: caxias?.x, y: caxias?.y });
    expect(ancorarBens([bem({ latitude: 0, longitude: 0, municipioNome: 'Desconhecido' })])).toHaveLength(0);
  });
});
