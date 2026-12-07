import { useEffect, useState } from 'react';
import api from '../../../services/api';
import { bemCulturalService } from '../../../services/bemCulturalService';
import { vistoriaService } from '../../../services/vistoriaService';
import type {
  AlertaDTO,
  BemCulturalDTO,
  BemCulturalPublicoDTO,
  DashboardDTO,
  VistoriaDTO,
} from '../../../types/dtos';

export interface DadosDashboard {
  carregado: boolean;
  erro: string | null;
  resumo: DashboardDTO;
  alertas: AlertaDTO[];
  bens: BemCulturalDTO[];
  publicos: BemCulturalPublicoDTO[];
  vistorias: VistoriaDTO[] | null;
}

const RESUMO_VAZIO: DashboardDTO = {
  totalBens: 0,
  bensPublicados: 0,
  bensEmRevisao: 0,
  vistoriasPendentes: 0,
  bensAltoRisco: 0,
  processosAbertos: 0,
};

/**
 * Indicadores do painel: resumo e alertas da API de dashboard, lista
 * administrativa de bens, acervo público (municípios) e vistorias — esta
 * última só para perfis autorizados (falha silenciosa nos demais).
 */
export function useDashboardDados(podeVerVistorias: boolean): DadosDashboard {
  const [dados, setDados] = useState<DadosDashboard>({
    carregado: false,
    erro: null,
    resumo: RESUMO_VAZIO,
    alertas: [],
    bens: [],
    publicos: [],
    vistorias: null,
  });

  useEffect(() => {
    let ativo = true;
    Promise.all([
      api.get<DashboardDTO>('/v1/dashboard'),
      api.get<AlertaDTO[]>('/v1/dashboard/alertas'),
      bemCulturalService.listar(500).catch(() => null),
      bemCulturalService.listarPublicos(undefined, undefined, 500).catch(() => null),
      podeVerVistorias ? vistoriaService.listar().catch(() => null) : Promise.resolve(null),
    ])
      .then(([resumo, alertas, bens, publicos, vistorias]) => {
        if (!ativo) return;
        setDados({
          carregado: true,
          erro: null,
          resumo: resumo.data,
          alertas: alertas.data ?? [],
          bens: bens?.content ?? [],
          publicos: publicos?.content ?? [],
          vistorias,
        });
      })
      .catch((error: Error) => ativo && setDados((d) => ({ ...d, carregado: true, erro: error.message })));
    return () => {
      ativo = false;
    };
  }, [podeVerVistorias]);

  return dados;
}
