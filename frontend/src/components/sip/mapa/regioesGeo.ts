/*
 * Mesorregiões do Maranhão (IBGE) projetadas no viewBox da carta: aquarela
 * e ponto de rótulo de cada região (as divisas ficam em geometriaCarta.ts).
 */
import { fatiar, projetarLinha } from './geometriaCarta';
import { decodificarAnel, projetar } from './maranhaoGeo';
import { MESORREGIOES } from './regioesMaranhao';

/** Converte linhas/anéis codificados num único atributo `d` (anéis fechados com Z). */
function caminhoSvg(linhas: number[][], fechar: boolean) {
  return linhas
    .map((codificado) => {
      const d = decodificarAnel(codificado)
        .map(([lon, lat], i) => {
          const { x, y } = projetar(lon, lat);
          return `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
        })
        .join('');
      return fechar ? `${d}Z` : d;
    })
    .join('');
}

/**
 * Aquarela de cada mesorregião (tinta e tom da orla) e o ponto do rótulo
 * [lon, lat], escolhido à mão longe das sedes municipais de referência.
 */
const ESTILO: Record<number, { tinta: string; orla: string; curto: string; rotulo: [number, number] }> = {
  2101: { tinta: '#EBD49A', orla: '#C99B45', curto: 'Norte', rotulo: [-44.45, -3.42] },
  2102: { tinta: '#CFDAA9', orla: '#8FA060', curto: 'Oeste', rotulo: [-46.45, -4.15] },
  2103: { tinta: '#EDC6AC', orla: '#C98763', curto: 'Centro', rotulo: [-45.45, -6.02] },
  2104: { tinta: '#C5D8D3', orla: '#7FA39C', curto: 'Leste', rotulo: [-43.72, -6.05] },
  2105: { tinta: '#DED0E0', orla: '#A88DAE', curto: 'Sul', rotulo: [-46.2, -8.35] },
};

export interface RegiaoCarta {
  id: number;
  nome: string;
  /** Nome curto, para legendas. */
  curto: string;
  d: string;
  /**
   * Contorno da região fatiado pela grade, para a orla: um traço largo e
   * translúcido num contorno inteiro era o que mais pesava ao redesenhar a carta.
   */
  orlaFatias: string[];
  tinta: string;
  orla: string;
  rotulo: { x: number; y: number };
}

export const REGIOES: RegiaoCarta[] = MESORREGIOES.map(({ id, nome, rotulo, aneis }) => {
  const estilo = ESTILO[id];
  const [lon, lat] = estilo?.rotulo ?? [rotulo[0] / 1000, rotulo[1] / 1000];
  return {
    id,
    nome,
    d: caminhoSvg(aneis, true),
    orlaFatias: fatiar(aneis.map((a) => projetarLinha(a, true))),
    rotulo: projetar(lon, lat),
    tinta: estilo?.tinta ?? '#E8DDBE',
    orla: estilo?.orla ?? '#B49B6A',
    curto: estilo?.curto ?? nome,
  };
});

