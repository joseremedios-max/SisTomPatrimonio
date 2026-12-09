/*
 * Divisas e rótulos dos 217 municípios, projetados na carta. Módulo pesado
 * (~50 KB): o atlas o carrega sob demanda com `useMunicipios`.
 */
import { fatiar, projetarLinha } from './geometriaCarta';
import { projetar } from './maranhaoGeo';
import { DIVISAS_MUNICIPAIS, MUNICIPIOS } from './municipiosMaranhao';

export interface MunicipioCarta {
  nome: string;
  x: number;
  y: number;
  /** Área em km² (prioridade do rótulo: municípios maiores aparecem antes). */
  area: number;
}

export interface MalhaMunicipal {
  /** Divisas municipais em fatias da grade (ver geometriaCarta.ts). */
  divisas: string[];
  municipios: MunicipioCarta[];
}

export const MALHA_MUNICIPAL: MalhaMunicipal = {
  divisas: fatiar(DIVISAS_MUNICIPAIS.map((l) => projetarLinha(l))),
  municipios: MUNICIPIOS.map(([nome, lon, lat, area]) => ({ nome, area, ...projetar(lon / 1000, lat / 1000) })),
};
