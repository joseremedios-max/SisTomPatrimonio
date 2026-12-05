import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import api from '../../../services/api';
import type { BemCulturalDTO, PageDTO, SalvaguardaDTO } from '../../../types/dtos';
import { STATUS_CICLO_VALIDOS, type StatusCicloSalvaguarda } from './types';

export function useSalvaguardaManager() {
  const { usuario } = useAuth();
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);
  const [bemId, setBemId] = useState('');
  const [apenasImateriaisNoSeletor, setApenasImateriaisNoSeletor] = useState(false);
  const [planos, setPlanos] = useState<SalvaguardaDTO[]>([]);
  const [filtroStatus, setFiltroStatus] = useState<string>('TODOS');
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(false);
  const [salvando, setSalvando] = useState(false);

  // Estado do formulário de Criação
  const [planoAcao, setPlanoAcao] = useState('');
  const [objetivoMetas, setObjetivoMetas] = useState('');
  const [statusCriacao, setStatusCriacao] = useState<StatusCicloSalvaguarda>('PLANEJADO');
  const [dataInicio, setDataInicio] = useState('2026-10-21');
  const [dataPrevisaoFim, setDataPrevisaoFim] = useState('2027-12-31');

  // Estado do Modal de Edição de Metas, Vigência e Ciclo de Vida (TECNICO & ADMIN)
  const [planoEmEdicao, setPlanoEmEdicao] = useState<SalvaguardaDTO | null>(null);
  const [editPlanoAcao, setEditPlanoAcao] = useState('');
  const [editObjetivoMetas, setEditObjetivoMetas] = useState('');
  const [editStatus, setEditStatus] = useState<StatusCicloSalvaguarda>('ATIVO');
  const [editDataInicio, setEditDataInicio] = useState('');
  const [editDataPrevisaoFim, setEditDataPrevisaoFim] = useState('');
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  // Estado do Modal de Solicitação de Remoção Lógica pelo TECNICO
  const [planoSolicitarRemocao, setPlanoSolicitarRemocao] = useState<SalvaguardaDTO | null>(null);
  const [motivoSolicitacaoTecnico, setMotivoSolicitacaoTecnico] = useState('');
  const [enviandoSolicitacao, setEnviandoSolicitacao] = useState(false);

  // Estado do Modal de Exclusão Administrativa (Soft Delete — Exclusivo ADMIN)
  const [planoParaSoftDelete, setPlanoParaSoftDelete] = useState<SalvaguardaDTO | null>(null);
  const [motivoExclusaoAdmin, setMotivoExclusaoAdmin] = useState('DUPLICIDADE_OU_TESTE');
  const [justificativaExclusaoAdmin, setJustificativaExclusaoAdmin] = useState('');
  const [executandoSoftDelete, setExecutandoSoftDelete] = useState(false);

  const perfilAtivo = usuario?.perfil || 'TECNICO';
  const isAdmin = perfilAtivo === 'ADMIN';
  const isTecnico = perfilAtivo === 'TECNICO';

  const carregarPlanos = async (idAlvo: string) => {
    if (!idAlvo) return;
    setCarregando(true);
    setErro(null);
    try {
      const response = await api.get<SalvaguardaDTO[]>(`/v1/salvaguardas/bem/${idAlvo.trim()}`);
      setPlanos(response.data);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setCarregando(false);
    }
  };

  useEffect(() => {
    api
      .get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais', { params: { size: 100 } })
      .then((r) => {
        setBens(r.data.content);
        const bemImaterial = r.data.content.find((b) => b.natureza === 'IMATERIAL');
        const idInicial = bemImaterial?.id || r.data.content[0]?.id || '';
        if (idInicial) {
          setBemId(idInicial);
        }
      })
      .catch((e: Error) => setErro(e.message));
  }, []);

  useEffect(() => {
    if (bemId) {
      void carregarPlanos(bemId);
    }
  }, [bemId]);

  const consultar = async (event: FormEvent) => {
    event.preventDefault();
    await carregarPlanos(bemId);
  };

  const criarPlano = async (event: FormEvent) => {
    event.preventDefault();
    if (!bemId) return;

    if (isTecnico && statusCriacao !== 'PLANEJADO' && statusCriacao !== 'ATIVO') {
      setErro(
        'Regra Operacional (RBAC): Ao criar um novo Plano de Salvaguarda, o perfil TECNICO deve iniciar o registro com Status PLANEJADO ou ATIVO.',
      );
      return;
    }

    setSalvando(true);
    setErro(null);
    setSucesso(null);
    try {
      await api.post('/v1/salvaguardas', {
        bemCulturalId: bemId.trim(),
        planoAcao: planoAcao.trim(),
        objetivo: objetivoMetas.trim() || undefined,
        status: statusCriacao,
        dataInicio: dataInicio || undefined,
        dataPrevisaoFim: dataPrevisaoFim || undefined,
        responsavelId: usuario?.id || '00000000-0000-0000-0000-000000000001',
      });
      setSucesso(
        'Plano de salvaguarda cadastrado com sucesso (RN02 validada) e vinculado à Trilha de Auditoria.',
      );
      setPlanoAcao('');
      setObjetivoMetas('');
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setSalvando(false);
    }
  };

  const abrirModalEdicao = (plano: SalvaguardaDTO) => {
    setErro(null);
    setSucesso(null);
    setPlanoEmEdicao(plano);
    setEditPlanoAcao(plano.planoAcao || '');
    setEditObjetivoMetas(plano.objetivo || '');
    const st = (plano.status || 'ATIVO') as StatusCicloSalvaguarda;
    setEditStatus(STATUS_CICLO_VALIDOS.includes(st) ? st : 'ATIVO');
    setEditDataInicio(plano.dataInicio || '2026-10-21');
    setEditDataPrevisaoFim(plano.dataPrevisaoFim || '2027-12-31');
  };

  const salvarEdicaoPlano = async (event: FormEvent) => {
    event.preventDefault();
    if (!planoEmEdicao) return;
    setSalvandoEdicao(true);
    setErro(null);
    try {
      await api.put(`/v1/salvaguardas/${planoEmEdicao.id}`, {
        bemCulturalId: planoEmEdicao.bemCulturalId || bemId,
        planoAcao: editPlanoAcao.trim(),
        objetivo: editObjetivoMetas.trim() || undefined,
        status: editStatus,
        dataInicio: editDataInicio || undefined,
        dataPrevisaoFim: editDataPrevisaoFim || undefined,
        responsavelId: planoEmEdicao.responsavelId || usuario?.id,
      });
      setSucesso(
        `Plano de salvaguarda atualizado com sucesso! Novo status do ciclo de vida: ${editStatus}.`,
      );
      setPlanoEmEdicao(null);
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const alterarStatusRapido = async (
    plano: SalvaguardaDTO,
    novoStatus: StatusCicloSalvaguarda,
  ) => {
    setErro(null);
    setSucesso(null);
    try {
      await api.put(`/v1/salvaguardas/${plano.id}`, {
        bemCulturalId: plano.bemCulturalId || bemId,
        planoAcao: plano.planoAcao,
        objetivo: plano.objetivo,
        status: novoStatus,
        dataInicio: plano.dataInicio,
        dataPrevisaoFim: plano.dataPrevisaoFim,
        responsavelId: plano.responsavelId || usuario?.id,
      });
      setSucesso(`Ciclo de vida do plano alterado para ${novoStatus} com sucesso.`);
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    }
  };

  const abrirModalSolicitacaoRemocao = (plano: SalvaguardaDTO) => {
    setErro(null);
    setSucesso(null);
    setPlanoSolicitarRemocao(plano);
    setMotivoSolicitacaoTecnico('');
  };

  const enviarSolicitacaoRemocaoTecnico = async (event: FormEvent) => {
    event.preventDefault();
    if (!planoSolicitarRemocao) return;
    if (motivoSolicitacaoTecnico.trim().length < 10) {
      setErro(
        'Descreva o erro grosseiro de cadastro ou duplicidade com no mínimo 10 caracteres para solicitar a remoção lógica ao ADMIN.',
      );
      return;
    }

    setEnviandoSolicitacao(true);
    setErro(null);
    try {
      await api.post(`/v1/salvaguardas/${planoSolicitarRemocao.id}/solicitar-remocao`, {
        motivo: motivoSolicitacaoTecnico.trim(),
      });
      setSucesso(
        'Solicitação de remoção lógica enviada ao ADMIN e registrada na Trilha de Auditoria.',
      );
      setPlanoSolicitarRemocao(null);
      setMotivoSolicitacaoTecnico('');
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setEnviandoSolicitacao(false);
    }
  };

  const abrirModalSoftDelete = (plano: SalvaguardaDTO, temSolicitacaoRemocao: boolean) => {
    setErro(null);
    setSucesso(null);
    setPlanoParaSoftDelete(plano);
    setMotivoExclusaoAdmin(
      temSolicitacaoRemocao ? 'SOLICITACAO_TECNICA_ERRO_CADASTRO' : 'DUPLICIDADE_OU_TESTE',
    );
    setJustificativaExclusaoAdmin(plano.motivoSolicitacaoRemocao || '');
  };

  const confirmarSoftDeleteAdmin = async (event: FormEvent) => {
    event.preventDefault();
    if (!planoParaSoftDelete || !isAdmin) return;
    if (justificativaExclusaoAdmin.trim().length < 10) {
      setErro(
        'Informe a justificativa administrativa (mínimo de 10 caracteres) para gravação na Trilha de Auditoria.',
      );
      return;
    }

    setExecutandoSoftDelete(true);
    setErro(null);
    try {
      await api.delete(`/v1/salvaguardas/${planoParaSoftDelete.id}`, {
        params: {
          motivo: motivoExclusaoAdmin,
          justificativa: justificativaExclusaoAdmin.trim(),
        },
        data: {
          motivo: motivoExclusaoAdmin,
          justificativa: justificativaExclusaoAdmin.trim(),
        },
      });
      setSucesso(
        'Plano de salvaguarda excluído administrativamente (Soft Delete) pelo ADMIN e registrado na Trilha de Auditoria.',
      );
      setPlanoParaSoftDelete(null);
      setJustificativaExclusaoAdmin('');
      await carregarPlanos(bemId);
    } catch (error) {
      setErro((error as Error).message);
    } finally {
      setExecutandoSoftDelete(false);
    }
  };

  const bensExibidosNoSeletor = apenasImateriaisNoSeletor
    ? bens.filter((b) => b.natureza === 'IMATERIAL')
    : bens;
  const bemSelecionado = bens.find((b) => b.id === bemId);
  const isBemImaterial = bemSelecionado?.natureza === 'IMATERIAL';

  const planosFiltrados = planos.filter((p) => {
    if (filtroStatus === 'TODOS') return true;
    return p.status === filtroStatus;
  });

  return {
    usuario,
    bemId,
    setBemId,
    apenasImateriaisNoSeletor,
    setApenasImateriaisNoSeletor,
    planos,
    filtroStatus,
    setFiltroStatus,
    erro,
    sucesso,
    carregando,
    salvando,
    planoAcao,
    setPlanoAcao,
    objetivoMetas,
    setObjetivoMetas,
    statusCriacao,
    setStatusCriacao,
    dataInicio,
    setDataInicio,
    dataPrevisaoFim,
    setDataPrevisaoFim,
    planoEmEdicao,
    setPlanoEmEdicao,
    editPlanoAcao,
    setEditPlanoAcao,
    editObjetivoMetas,
    setEditObjetivoMetas,
    editStatus,
    setEditStatus,
    editDataInicio,
    setEditDataInicio,
    editDataPrevisaoFim,
    setEditDataPrevisaoFim,
    salvandoEdicao,
    planoSolicitarRemocao,
    setPlanoSolicitarRemocao,
    motivoSolicitacaoTecnico,
    setMotivoSolicitacaoTecnico,
    enviandoSolicitacao,
    planoParaSoftDelete,
    setPlanoParaSoftDelete,
    motivoExclusaoAdmin,
    setMotivoExclusaoAdmin,
    justificativaExclusaoAdmin,
    setJustificativaExclusaoAdmin,
    executandoSoftDelete,
    perfilAtivo,
    isAdmin,
    isTecnico,
    bensExibidosNoSeletor,
    bemSelecionado,
    isBemImaterial,
    planosFiltrados,
    consultar,
    criarPlano,
    abrirModalEdicao,
    salvarEdicaoPlano,
    alterarStatusRapido,
    abrirModalSolicitacaoRemocao,
    enviarSolicitacaoRemocaoTecnico,
    abrirModalSoftDelete,
    confirmarSoftDeleteAdmin,
  };
}
