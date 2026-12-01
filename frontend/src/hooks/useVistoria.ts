import { useState, useCallback } from 'react';
import api from '../services/api';
import { StatusVistoria } from '../types/dtos';
import type { ResponsavelVistoriaDTO, VistoriaDTO } from '../types/dtos';

export interface Patologia {
  tipo: string;
  severidade: 'BAIXA' | 'MEDIA' | 'ALTA' | 'CRITICA';
  descricao: string;
}

export interface RevisaoQaPayload {
  patologias: Patologia[];
  resumo: string;
  recomendacao: string;
  situacaoConservacao?: string;
  nivelRisco?: string;
  responsavelId?: string;
  novoStatus?: string;
  consolidarHomologacao?: boolean;
}

export function useVistoria() {
  const [vistorias, setVistorias] = useState<VistoriaDTO[]>([]);
  const [responsaveis, setResponsaveis] = useState<ResponsavelVistoriaDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const listarVistorias = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<VistoriaDTO[]>('/v1/vistorias');
      setVistorias(response.data);
    } catch (err: any) {
      setError(err.message || 'Erro ao carregar vistorias.');
    } finally {
      setLoading(false);
    }
  }, []);

  const listarResponsaveis = useCallback(async () => {
    try {
      const response = await api.get<ResponsavelVistoriaDTO[]>('/v1/vistorias/responsaveis');
      setResponsaveis(Array.isArray(response.data) ? response.data : []);
    } catch {
      setResponsaveis([]);
    }
  }, []);

  const buscarPorBem = useCallback(async (bemId: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.get<VistoriaDTO[]>(`/v1/vistorias/bem/${bemId}`);
      return response.data;
    } catch (err: any) {
      setError(err.message || 'Erro ao buscar vistorias do bem.');
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const agendarVistoria = async (dados: Partial<VistoriaDTO>) => {
    setLoading(true);
    try {
      const response = await api.post<VistoriaDTO>('/v1/vistorias', {
        ...dados,
        status: dados.emergencia ? StatusVistoria.REALIZADA : StatusVistoria.PLANEJADA,
        homologada: false
      });
      await listarVistorias();
      return response.data;
    } catch (err: any) {
      throw new Error(err?.response?.data?.message || err.message || 'Erro ao agendar vistoria.');
    } finally {
      setLoading(false);
    }
  };

  const registrarLaudo = async (
    id: string,
    patologias: Patologia[],
    resumo: string,
    recomendacao: string,
    situacaoConservacao?: string,
    nivelRisco?: string,
    origemSincronizacao?: 'PWA_OFFLINE' | 'ONLINE',
  ) => {
    if (!resumo.trim() || !recomendacao.trim()) {
      throw new Error('Preencha obrigatoriamente o Resumo da Inspeção e a Recomendação Técnica do laudo.');
    }
    setLoading(true);
    try {
      const response = await api.post<VistoriaDTO>(`/v1/vistorias/${id}/laudo`, {
        patologias: {
          itens: patologias,
          ...(origemSincronizacao === 'PWA_OFFLINE' ? { sincronizadoPwa: true } : {}),
        },
        resumo: resumo.trim(),
        recomendacao: recomendacao.trim(),
        situacaoConservacao,
        nivelRisco,
        origemSincronizacao,
        realizadaEm: new Date().toISOString()
      });
      await listarVistorias();
      return response.data;
    } catch (err: any) {
      throw new Error(err?.response?.data?.message || err.message || 'Erro ao registrar laudo técnico.');
    } finally {
      setLoading(false);
    }
  };

  const revisarLaudoAdmin = async (id: string, payload: RevisaoQaPayload) => {
    if (!payload.resumo.trim() || !payload.recomendacao.trim()) {
      throw new Error('O Resumo da Inspeção e a Recomendação Técnica não podem ficar em branco na revisão de QA.');
    }
    setLoading(true);
    try {
      const response = await api.put<VistoriaDTO>(`/v1/vistorias/${id}/revisao-qa`, {
        patologias: { itens: payload.patologias },
        resumo: payload.resumo.trim(),
        recomendacao: payload.recomendacao.trim(),
        situacaoConservacao: payload.situacaoConservacao,
        nivelRisco: payload.nivelRisco,
        responsavelId: payload.responsavelId || undefined,
        novoStatus: payload.novoStatus,
        consolidarHomologacao: payload.consolidarHomologacao,
      });
      await listarVistorias();
      return response.data;
    } catch (err: any) {
      throw new Error(err?.response?.data?.message || err.message || 'Erro ao revisar laudo pelo ADMIN.');
    } finally {
      setLoading(false);
    }
  };

  const excluirVistoriaAuditada = async (id: string, motivo: string, justificativa: string) => {
    if (!justificativa.trim() || justificativa.trim().length < 5) {
      throw new Error('Informe obrigatoriamente a justificativa formal detalhada para registrar na Trilha de Auditoria.');
    }
    setLoading(true);
    try {
      await api.delete(`/v1/vistorias/${id}`, {
        params: {
          motivo,
          justificativa: justificativa.trim(),
        },
      });
      await listarVistorias();
    } catch (err: any) {
      throw new Error(err?.response?.data?.message || err.message || 'Erro ao remover laudo de vistoria.');
    } finally {
      setLoading(false);
    }
  };

  const homologarVistoria = async (id: string) => {
    setLoading(true);
    try {
      const response = await api.post<VistoriaDTO>(`/v1/vistorias/${id}/homologar`);
      await listarVistorias();
      return response.data;
    } catch (err: any) {
      throw new Error(err?.response?.data?.message || err.message || 'Erro ao homologar laudo de vistoria.');
    } finally {
      setLoading(false);
    }
  };

  return {
    vistorias,
    responsaveis,
    loading,
    error,
    listarVistorias,
    listarResponsaveis,
    buscarPorBem,
    agendarVistoria,
    registrarLaudo,
    revisarLaudoAdmin,
    excluirVistoriaAuditada,
    homologarVistoria
  };
}
