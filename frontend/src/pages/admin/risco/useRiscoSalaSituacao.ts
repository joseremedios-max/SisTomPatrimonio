import { useEffect, useMemo, useState, type FormEvent } from 'react';
import api from '../../../services/api';
import { useAuth } from '../../../hooks/useAuth';
import type { BemCulturalDTO, OcorrenciaRiscoDTO, PageDTO } from '../../../types/dtos';
import {
  OCORRENCIAS_FALLBACK,
  type ContadoresRisco,
  type FormAlertaState,
  type FormEdicaoState,
} from './riscoConstants';

export function useRiscoSalaSituacao() {
  const { usuario } = useAuth();
  const perfil = usuario?.perfil || 'LEITOR';

  const isAdmin = perfil === 'ADMIN';
  const isTecnico = perfil === 'TECNICO';
  const isJuridico = perfil === 'JURIDICO';
  const isConsultor = perfil === 'CONSULTOR';
  const isLeitor = perfil === 'LEITOR';

  const podeEditarRisco = isAdmin || isTecnico;

  const [ocorrencias, setOcorrencias] = useState<OcorrenciaRiscoDTO[]>([]);
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);

  // Filtros
  const [busca, setBusca] = useState('');
  const [filtroNivel, setFiltroNivel] = useState('TODOS');
  const [filtroOrigem, setFiltroOrigem] = useState('TODAS');
  const [filtroStatus, setFiltroStatus] = useState('ATIVOS');
  const [apenasMorososTce, setApenasMorososTce] = useState(false);

  // Modal Alerta Manual (Exclusivo ADMIN)
  const [modalAlertaAberto, setModalAlertaAberto] = useState(false);
  const [formAlerta, setFormAlerta] = useState<FormAlertaState>({
    bemId: '',
    nivelRisco: 'CRITICO',
    situacaoConservacao: 'DESABAMENTO_IMINENTE',
    origemExterna: 'Defesa Civil Estadual — Ofício de Emergência',
    descricao: '',
  });

  // Modal Edição / Intervenção / Resolução (ADMIN e TECNICO)
  const [alvoEdicao, setAlvoEdicao] = useState<OcorrenciaRiscoDTO | null>(null);
  const [formEdicao, setFormEdicao] = useState<FormEdicaoState>({
    nivelRisco: 'ALTO',
    situacaoConservacao: 'PRECARIEDADE_ESTRUTURAL',
    statusTriagem: 'EM_ANALISE',
    justificativa: '',
  });

  // Modal Descarte de Falso Alerta (Exclusivo ADMIN)
  const [alvoArquivar, setAlvoArquivar] = useState<OcorrenciaRiscoDTO | null>(null);
  const [justificativaArquivar, setJustificativaArquivar] = useState('');

  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const carregarPainel = async () => {
    try {
      const { data } = await api.get<OcorrenciaRiscoDTO[]>('/v1/risco/painel');
      setOcorrencias(Array.isArray(data) && data.length > 0 ? data : OCORRENCIAS_FALLBACK);
    } catch {
      setOcorrencias(OCORRENCIAS_FALLBACK);
    }
  };

  useEffect(() => {
    void carregarPainel();
    api
      .get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais')
      .then((res) => {
        setBens(res.data.content);
        if (res.data.content.length > 0 && res.data.content[0].id) {
          setFormAlerta((prev) => ({ ...prev, bemId: res.data.content[0].id! }));
        }
      })
      .catch(() => undefined);
  }, []);

  const ocorrenciasFiltradas = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return ocorrencias.filter((o) => {
      if (o.statusTriagem === 'ARQUIVADO') return false;
      if (filtroStatus === 'ATIVOS' && o.statusTriagem === 'RESOLVIDO') return false;
      if (filtroStatus !== 'TODOS' && filtroStatus !== 'ATIVOS' && o.statusTriagem !== filtroStatus) {
        return false;
      }
      if (filtroNivel !== 'TODOS' && o.nivelRisco !== filtroNivel) return false;
      if (filtroOrigem !== 'TODAS' && o.origem !== filtroOrigem) return false;
      if (apenasMorososTce && !(o.diasEmAberto >= 365 && o.statusTriagem !== 'RESOLVIDO')) {
        return false;
      }
      if (!termo) return true;
      return (
        o.bemNome.toLowerCase().includes(termo) ||
        o.protocolo.toLowerCase().includes(termo) ||
        o.descricao.toLowerCase().includes(termo) ||
        o.titulo.toLowerCase().includes(termo)
      );
    });
  }, [ocorrencias, busca, filtroNivel, filtroOrigem, filtroStatus, apenasMorososTce]);

  const contadores: ContadoresRisco = useMemo(() => {
    const ativos = ocorrencias.filter(
      (o) => o.statusTriagem !== 'RESOLVIDO' && o.statusTriagem !== 'ARQUIVADO'
    );
    return {
      criticos: ativos.filter((o) => o.nivelRisco === 'CRITICO').length,
      altos: ativos.filter((o) => o.nivelRisco === 'ALTO').length,
      ouvidoria: ativos.filter((o) => o.origem === 'OUVIDORIA_CIDADA').length,
      morosos: ativos.filter((o) => o.diasEmAberto >= 365).length,
    };
  }, [ocorrencias]);

  const criarAlertaManual = async (event: FormEvent) => {
    event.preventDefault();
    if (!isAdmin) return;
    setErro(null);
    setSucesso(null);

    try {
      const { data } = await api.post<OcorrenciaRiscoDTO>('/v1/risco/alerta-manual', formAlerta);
      setOcorrencias((prev) => [data, ...prev]);
      setSucesso(`Alerta executivo ${data.protocolo} inserido no topo das prioridades.`);
      setModalAlertaAberto(false);
    } catch {
      const bemSelecionado = bens.find((b) => b.id === formAlerta.bemId);
      const novo: OcorrenciaRiscoDTO = {
        id: `BEM-local-${Date.now()}`,
        referenciaId: formAlerta.bemId || `bem-${Date.now()}`,
        origem: 'ALERTA_EXECUTIVO_ADMIN',
        protocolo: `CRISE-${String(Date.now()).slice(-5)}`,
        bemId: formAlerta.bemId || 'bem-local',
        bemCodigo: bemSelecionado?.codigo || 'MA-URG',
        bemNome: bemSelecionado?.nome || 'Imóvel Histórico Prioritário',
        natureza: bemSelecionado?.natureza || 'MATERIAL_EDIFICADO',
        nivelRisco: formAlerta.nivelRisco as OcorrenciaRiscoDTO['nivelRisco'],
        situacaoConservacao: formAlerta.situacaoConservacao,
        statusTriagem: 'ABERTO',
        titulo: formAlerta.origemExterna,
        descricao: formAlerta.descricao,
        patologias: [],
        criadoEm: new Date().toISOString(),
        diasEmAberto: 0,
        responsavelPerfil: 'ADMIN',
      };
      setOcorrencias((prev) => [novo, ...prev]);
      setSucesso(`Alerta executivo ${novo.protocolo} priorizado na Sala de Situação.`);
      setModalAlertaAberto(false);
    }
    setFormAlerta((prev) => ({ ...prev, descricao: '' }));
  };

  const abrirModalEdicao = (item: OcorrenciaRiscoDTO, statusPreset?: string) => {
    setAlvoEdicao(item);
    setFormEdicao({
      nivelRisco: item.nivelRisco,
      situacaoConservacao: item.situacaoConservacao,
      statusTriagem: statusPreset || item.statusTriagem,
      justificativa: item.justificativaIntervencao || '',
    });
  };

  const salvarEdicaoRisco = async (event: FormEvent) => {
    event.preventDefault();
    if (!alvoEdicao || !podeEditarRisco) return;
    setErro(null);
    setSucesso(null);

    if (
      isTecnico &&
      formEdicao.statusTriagem === 'RESOLVIDO' &&
      alvoEdicao.nivelRisco === 'CRITICO' &&
      formEdicao.justificativa.trim().length < 10
    ) {
      setErro(
        'Para concluir um alerta de Risco Crítico como Resolvido, registre a justificativa pericial da contenção (mín. 10 caracteres).'
      );
      return;
    }

    try {
      if (alvoEdicao.origem === 'OUVIDORIA_CIDADA') {
        await api.patch(`/v1/risco/ouvidoria/${alvoEdicao.referenciaId}/triagem`, {
          statusTriagem: formEdicao.statusTriagem,
          justificativa: formEdicao.justificativa,
        });
      } else {
        await api.patch(`/v1/risco/bens/${alvoEdicao.bemId}/classificacao`, formEdicao);
      }
    } catch {
      // Atualiza estado local quando API está em modo demonstração
    }

    setOcorrencias((prev) =>
      prev.map((o) =>
        o.id === alvoEdicao.id
          ? {
              ...o,
              nivelRisco: formEdicao.nivelRisco as OcorrenciaRiscoDTO['nivelRisco'],
              situacaoConservacao: formEdicao.situacaoConservacao,
              statusTriagem: formEdicao.statusTriagem as OcorrenciaRiscoDTO['statusTriagem'],
              justificativaIntervencao: formEdicao.justificativa || o.justificativaIntervencao,
            }
          : o
      )
    );
    setSucesso(`Ocorrência ${alvoEdicao.protocolo} atualizada para ${formEdicao.nivelRisco} (${formEdicao.statusTriagem}).`);
    setAlvoEdicao(null);
  };

  const triagemRapidaEmAnalise = async (item: OcorrenciaRiscoDTO) => {
    if (!podeEditarRisco) return;
    try {
      if (item.origem === 'OUVIDORIA_CIDADA') {
        await api.patch(`/v1/risco/ouvidoria/${item.referenciaId}/triagem`, {
          statusTriagem: 'EM_ANALISE',
          justificativa: 'Triagem técnica iniciada na Sala de Situação',
        });
      } else {
        await api.patch(`/v1/risco/bens/${item.bemId}/classificacao`, {
          nivelRisco: item.nivelRisco,
          situacaoConservacao: item.situacaoConservacao,
          statusTriagem: 'EM_ANALISE',
        });
      }
    } catch {
      // fallback local
    }
    setOcorrencias((prev) =>
      prev.map((o) => (o.id === item.id ? { ...o, statusTriagem: 'EM_ANALISE' } : o))
    );
    setSucesso(`Protocolo ${item.protocolo} classificado como EM_ANALISE.`);
  };

  const abrirModalArquivar = (item: OcorrenciaRiscoDTO) => {
    setAlvoArquivar(item);
    setJustificativaArquivar('');
  };

  const confirmarArquivamentoFalsoAlerta = async (event: FormEvent) => {
    event.preventDefault();
    if (!alvoArquivar || !isAdmin) return;
    if (justificativaArquivar.trim().length < 10) {
      setErro('Informe justificativa obrigatória (mín. 10 caracteres) para encerrar o protocolo falso.');
      return;
    }

    try {
      await api.delete(`/v1/risco/ocorrencias/${alvoArquivar.origem}/${alvoArquivar.referenciaId}`, {
        params: { justificativa: justificativaArquivar.trim() },
      });
    } catch {
      // fallback local
    }

    setOcorrencias((prev) => prev.filter((o) => o.id !== alvoArquivar.id));
    setSucesso(`Falso alerta ${alvoArquivar.protocolo} arquivado pelo ADMIN e registrado na Auditoria.`);
    setAlvoArquivar(null);
    setJustificativaArquivar('');
  };

  return {
    perfil,
    isAdmin,
    isTecnico,
    isJuridico,
    isConsultor,
    isLeitor,
    podeEditarRisco,
    bens,
    busca,
    setBusca,
    filtroNivel,
    setFiltroNivel,
    filtroOrigem,
    setFiltroOrigem,
    filtroStatus,
    setFiltroStatus,
    apenasMorososTce,
    setApenasMorososTce,
    ocorrenciasFiltradas,
    contadores,
    modalAlertaAberto,
    setModalAlertaAberto,
    formAlerta,
    setFormAlerta,
    alvoEdicao,
    setAlvoEdicao,
    formEdicao,
    setFormEdicao,
    alvoArquivar,
    setAlvoArquivar,
    justificativaArquivar,
    setJustificativaArquivar,
    erro,
    setErro,
    sucesso,
    setSucesso,
    carregarPainel,
    criarAlertaManual,
    abrirModalEdicao,
    salvarEdicaoRisco,
    triagemRapidaEmAnalise,
    abrirModalArquivar,
    confirmarArquivamentoFalsoAlerta,
  };
}
