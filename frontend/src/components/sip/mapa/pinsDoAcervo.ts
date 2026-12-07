import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { MA_CITIES, MA_LIMITES, projetar } from './maranhaoGeo';

export interface PinBem {
  bem: BemCulturalPublicoDTO;
  x: number;
  y: number;
}

const normalizar = (s?: string) =>
  (s || '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();

/** Folga (graus) em torno da caixa do estado: bens no litoral e nas ilhas. */
const FOLGA_GRAUS = 0.25;

const dentroDoEstado = (lat: number, lon: number) =>
  lat >= MA_LIMITES.minLat - FOLGA_GRAUS &&
  lat <= MA_LIMITES.maxLat + FOLGA_GRAUS &&
  lon >= MA_LIMITES.minLon - FOLGA_GRAUS &&
  lon <= MA_LIMITES.maxLon + FOLGA_GRAUS;

/**
 * Âncora de cada bem sobre a carta: a própria latitude/longitude do cadastro,
 * na mesma projeção do contorno IBGE. Coordenadas fora do Maranhão (erro de
 * digitação, sinal trocado) caem na sede do município, quando conhecida.
 */
export function ancorarBens(bens: BemCulturalPublicoDTO[]): PinBem[] {
  return bens.flatMap((bem) => {
    const { latitude: lat, longitude: lon } = bem;
    if (lat == null || lon == null) return [];
    if (dentroDoEstado(lat, lon)) return [{ bem, ...projetar(lon, lat) }];
    const sede = MA_CITIES.find((c) => normalizar(c.nome) === normalizar(bem.municipioNome));
    return sede ? [{ bem, x: sede.x, y: sede.y }] : [];
  });
}

/** Âncoras com bens coincidentes abertos em espiral (mapas pequenos e estáticos). */
export function posicionarPins(bens: BemCulturalPublicoDTO[]): PinBem[] {
  const grupos = new Map<string, { ax: number; ay: number; itens: BemCulturalPublicoDTO[] }>();
  ancorarBens(bens).forEach(({ bem, x, y }) => {
    const chave = `${x.toFixed(1)}:${y.toFixed(1)}`;
    const grupo = grupos.get(chave) ?? { ax: x, ay: y, itens: [] };
    grupo.itens.push(bem);
    grupos.set(chave, grupo);
  });

  const pins: PinBem[] = [];
  grupos.forEach(({ ax, ay, itens }) => {
    itens.forEach((bem, i) => {
      const r = i === 0 ? 0 : 1.9 * Math.sqrt(i);
      const ang = (i * 137.5 * Math.PI) / 180;
      pins.push({ bem, x: ax + r * Math.cos(ang), y: ay + r * Math.sin(ang) });
    });
  });
  // Pinos ao sul ficam por cima, como na leitura natural de um mapa.
  return pins.sort((a, b) => a.y - b.y);
}

/** Indicadores públicos derivados apenas do acervo publicado. */
export function indicadoresDoAcervo(bens: BemCulturalPublicoDTO[]) {
  const municipios = new Set(bens.map((b) => normalizar(b.municipioNome)).filter(Boolean));
  const porNatureza = {
    MATERIAL_EDIFICADO: bens.filter((b) => b.natureza === 'MATERIAL_EDIFICADO').length,
    IMATERIAL: bens.filter((b) => b.natureza === 'IMATERIAL').length,
    ARQUEOLOGICO: bens.filter((b) => b.natureza === 'ARQUEOLOGICO').length,
  };
  const protegidos = bens.filter((b) => b.esferaProtecao || b.instrumentoProtecao || b.status === 'TOMBADO').length;
  return { total: bens.length, municipios: municipios.size, porNatureza, protegidos };
}
