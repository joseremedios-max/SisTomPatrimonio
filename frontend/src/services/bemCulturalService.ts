import { api } from './api';
import type {
  BemCulturalDTO,
  BemCulturalPublicoDTO,
  DiagnosticoExclusaoBemDTO,
  GeoJsonFeatureCollection,
  PageDTO,
  NaturezaBem,
} from '../types/dtos';
import type { DossiePublicoDTO } from '../types/publicDossier';

export const bemCulturalService = {
  async listar(size = 100, incluirExcluidos = false) {
    const response = await api.get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais', {
      params: { size, ...(incluirExcluidos ? { incluirExcluidos: true } : {}) },
    });
    return response.data;
  },
  async buscarPorId(id: string) {
    const response = await api.get<BemCulturalDTO>(`/v1/bens-culturais/${id}`);
    return response.data;
  },
  async salvar(bem: BemCulturalDTO) {
    const response = await api.post<BemCulturalDTO>('/v1/bens-culturais', bem);
    return response.data;
  },
  async sincronizarEtapa(bem: BemCulturalDTO, etapaAtual: number, idExistente?: string) {
    const response = await api.post<BemCulturalDTO>('/v1/bens-culturais/sincronizar-etapa', bem, {
      params: {
        etapaAtual,
        ...(idExistente ? { idExistente } : {}),
      },
    });
    return response.data;
  },
  async atualizar(id: string, bem: BemCulturalDTO) {
    const response = await api.put<BemCulturalDTO>(`/v1/bens-culturais/${id}`, bem);
    return response.data;
  },
  async verificarDependenciasExclusao(id: string) {
    const response = await api.get<DiagnosticoExclusaoBemDTO>(
      `/v1/bens-culturais/${id}/dependencias-exclusao`,
    );
    return response.data;
  },
  async excluir(id: string, justificativa?: string) {
    await api.delete(`/v1/bens-culturais/${id}`, {
      params: justificativa ? { justificativa } : undefined,
      data: justificativa ? { justificativa } : undefined,
    });
  },
  async assumirRascunho(id: string, motivo?: string) {
    const response = await api.patch<BemCulturalDTO>(`/v1/bens-culturais/${id}/assumir-rascunho`, {
      motivo,
    });
    return response.data;
  },
  async publicar(
    id: string,
    opcoes?: { contornarSegregacao?: boolean; justificativa?: string },
  ) {
    const response = await api.patch<BemCulturalDTO>(
      `/v1/bens-culturais/${id}/publicar`,
      opcoes ?? {},
    );
    return response.data;
  },
  async arquivar(id: string) {
    const response = await api.patch<BemCulturalDTO>(`/v1/bens-culturais/${id}/arquivar`);
    return response.data;
  },
  async listarPublicos(busca?: string, natureza?: NaturezaBem, size?: number) {
    const params = { ...(busca ? { busca } : {}), ...(natureza ? { natureza } : {}), ...(size ? { size } : {}) };
    const response = await api.get<PageDTO<BemCulturalPublicoDTO>>('/v1/bens-culturais/publicos', {
      params: Object.keys(params).length ? params : undefined,
    });
    return response.data;
  },
  async buscarPublico(codigo: string) {
    const response = await api.get<BemCulturalPublicoDTO>(`/v1/bens-culturais/publicos/${codigo}`);
    return response.data;
  },
  async buscarDossiePublico(codigo: string) {
    const response = await api.get<DossiePublicoDTO>(`/v1/bens-culturais/publicos/${codigo}/dossie`);
    return response.data;
  },
  async mapaPublico(busca?: string) {
    const response = await api.get<GeoJsonFeatureCollection>('/v1/public/mapa-bens', {
      params: busca ? { busca } : undefined,
    });
    return response.data;
  },
};
