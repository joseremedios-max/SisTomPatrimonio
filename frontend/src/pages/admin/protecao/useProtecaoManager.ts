import { useEffect, useState, type FormEvent } from 'react';
import api from '../../../services/api';
import { useAuth } from '../../../hooks/useAuth';
import type { BemCulturalDTO, PageDTO } from '../../../types/dtos';
import type { Protecao } from './types';

export function useProtecaoManager() {
  const { usuario } = useAuth();
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);
  const [bemId, setBemId] = useState('');
  const [protecao, setProtecao] = useState<Protecao[]>([]);
  const [filtroFase, setFiltroFase] = useState<string>('TODAS');
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  // Estado do formulário de Criação
  const [numeroProcesso, setNumeroProcesso] = useState('');
  const [esfera, setEsfera] = useState('ESTADUAL');
  const [tipoProtecao, setTipoProtecao] = useState('TOMBAMENTO');
  const [fase, setFase] = useState('EM_ESTUDO');
  const [dataAbertura, setDataAbertura] = useState('2026-10-21');
  const [atoNormativo, setAtoNormativo] = useState('');
  const [livroTombo, setLivroTombo] = useState('');
  const [numeroInscricao, setNumeroInscricao] = useState('');
  const [folha, setFolha] = useState('');
  const [observacao, setObservacao] = useState('');

  // Estado do Modal de Edição / Homologação (TECNICO & ADMIN)
  const [processoEmEdicao, setProcessoEmEdicao] = useState<Protecao | null>(null);
  const [editNumeroProcesso, setEditNumeroProcesso] = useState('');
  const [editEsfera, setEditEsfera] = useState('ESTADUAL');
  const [editTipoProtecao, setEditTipoProtecao] = useState('TOMBAMENTO');
  const [editFase, setEditFase] = useState('EM_INSTRUCAO');
  const [editAtoNormativo, setEditAtoNormativo] = useState('');
  const [editLivroTombo, setEditLivroTombo] = useState('');
  const [editNumeroInscricao, setEditNumeroInscricao] = useState('');
  const [editFolha, setEditFolha] = useState('');
  const [editObservacao, setEditObservacao] = useState('');
  const [salvandoEdicao, setSalvandoEdicao] = useState(false);

  // Estado do Modal de Remoção Restrita (TECNICO) / Destombamento Auditado (ADMIN)
  const [processoParaRemover, setProcessoParaRemover] = useState<Protecao | null>(null);
  const [motivoRemocao, setMotivoRemocao] = useState<string>('INDEFERIMENTO_TECNICO');
  const [justificativaRemocao, setJsutificativaRemocao] = useState<string>('');
  const [removendo, setRemovendo] = useState(false);

  const perfilAtivo = usuario?.perfil || 'LEITOR';
  const isAdmin = perfilAtivo === 'ADMIN';
  const isTecnico = perfilAtivo === 'TECNICO';
  const podeAlterar = isAdmin || isTecnico;

  const carregarBens = async () => {
    try {
      const r = await api.get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais', {
        params: { size: 100 },
      });
      const listaOrdenada = [...r.data.content].sort((a, b) => {
        const prioridade = (status?: string) =>
          status === 'PUBLICADO' || status === 'TOMBADO' ? 0 : status === 'EM_REVISAO' ? 1 : 2;
        return prioridade(a.status) - prioridade(b.status);
      });
      setBens(listaOrdenada);
      if (!bemId && listaOrdenada[0]?.id) {
        setBemId(listaOrdenada[0].id);
      }
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const carregarProtecoes = async (idAlvo: string) => {
    if (!idAlvo) return;
    try {
      const r = await api.get<Protecao[]>(`/v1/protecoes/bem/${idAlvo}`);
      setProtecao(r.data);
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  useEffect(() => {
    void carregarBens();
  }, []);

  useEffect(() => {
    void carregarProtecoes(bemId);
  }, [bemId]);

  const cadastrarProtecao = async (event: FormEvent) => {
    event.preventDefault();
    if (!bemId || !podeAlterar) return;

    if (isTecnico && fase === 'HOMOLOGADO') {
      setErro(
        'Segregação de Funções (RBAC): O perfil TECNICO conduz a instrução até a fase PROVISORIO. A fase final HOMOLOGADO é exclusiva do perfil ADMIN.',
      );
      return;
    }

    if (
      fase === 'HOMOLOGADO' &&
      (!livroTombo.trim() || !numeroInscricao.trim() || !atoNormativo.trim())
    ) {
      setErro(
        'Para registrar diretamente na fase HOMOLOGADO, informe obrigatoriamente o Livro do Tombo, o Nº de Inscrição e o Ato Normativo definitivo.',
      );
      return;
    }

    setSalvando(true);
    setErro(null);
    setSucesso(null);
    try {
      await api.post('/v1/protecoes', {
        bemId,
        numeroProcesso: numeroProcesso.trim(),
        esfera,
        tipoProtecao,
        fase,
        dataAbertura: dataAbertura || undefined,
        atoNormativo: atoNormativo.trim() || undefined,
        livroTombo: livroTombo.trim() || undefined,
        numeroInscricao: numeroInscricao.trim() || undefined,
        folha: folha.trim() || undefined,
        observacao: observacao.trim() || undefined,
      });
      setSucesso(
        fase === 'HOMOLOGADO'
          ? 'Processo de tombamento HOMOLOGADO pelo ADMIN! O status do bem cultural foi atualizado automaticamente para TOMBADO.'
          : 'Processo de tombamento/proteção registrado com sucesso e vinculado à Trilha de Auditoria.',
      );
      setNumeroProcesso('');
      setAtoNormativo('');
      setLivroTombo('');
      setNumeroInscricao('');
      setFolha('');
      setObservacao('');
      await Promise.all([carregarProtecoes(bemId), carregarBens()]);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvando(false);
    }
  };

  const abrirModalEdicao = (item: Protecao, forcarFaseHomologado = false) => {
    setErro(null);
    setSucesso(null);
    setProcessoEmEdicao(item);
    setEditNumeroProcesso(item.numeroProcesso || '');
    setEditEsfera(item.esfera || 'ESTADUAL');
    setEditTipoProtecao(item.tipoProtecao || 'TOMBAMENTO');
    setEditFase(forcarFaseHomologado ? 'HOMOLOGADO' : item.fase || 'EM_INSTRUCAO');
    setEditAtoNormativo(item.atoNormativo || '');
    setEditLivroTombo(item.livroTombo || '');
    setEditNumeroInscricao(item.numeroInscricao || '');
    setEditFolha(item.folha || '');
    setEditObservacao(item.observacao || '');
  };

  const salvarEdicaoOuHomologacao = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoEmEdicao) return;

    if (isTecnico && editFase === 'HOMOLOGADO') {
      setErro(
        'Segregação de Funções (RBAC): O perfil TECNICO pode avançar o processo até a fase PROVISORIO. A homologação final é exclusiva do perfil ADMIN.',
      );
      return;
    }

    if (
      editFase === 'HOMOLOGADO' &&
      (!editLivroTombo.trim() || !editNumeroInscricao.trim() || !editAtoNormativo.trim())
    ) {
      setErro(
        'Homologação Oficial (RN01): Informe obrigatoriamente o Livro do Tombo, o Nº de Inscrição e o Ato Normativo definitivo.',
      );
      return;
    }

    setSalvandoEdicao(true);
    setErro(null);
    try {
      await api.put(`/v1/protecoes/${processoEmEdicao.id}`, {
        bemId: processoEmEdicao.bemId || bemId,
        numeroProcesso: editNumeroProcesso.trim(),
        esfera: editEsfera,
        tipoProtecao: editTipoProtecao,
        fase: editFase,
        atoNormativo: editAtoNormativo.trim() || undefined,
        livroTombo: editLivroTombo.trim() || undefined,
        numeroInscricao: editNumeroInscricao.trim() || undefined,
        folha: editFolha.trim() || undefined,
        observacao: editObservacao.trim() || undefined,
      });

      setSucesso(
        editFase === 'HOMOLOGADO'
          ? `Processo ${editNumeroProcesso} HOMOLOGADO pelo ADMIN no ${editLivroTombo} (Inscrição ${editNumeroInscricao}). Rotina automática disparada: Bem Cultural TOMBADO!`
          : `Processo ${editNumeroProcesso} atualizado para a fase ${editFase} com parecer registrado na Trilha de Auditoria.`,
      );
      setProcessoEmEdicao(null);
      await Promise.all([carregarProtecoes(bemId), carregarBens()]);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setSalvandoEdicao(false);
    }
  };

  const avancarFaseRapida = async (item: Protecao, proximaFase: string) => {
    setErro(null);
    setSucesso(null);
    try {
      await api.put(`/v1/protecoes/${item.id}`, {
        bemId: item.bemId || bemId,
        numeroProcesso: item.numeroProcesso,
        esfera: item.esfera || 'ESTADUAL',
        tipoProtecao: item.tipoProtecao || 'TOMBAMENTO',
        fase: proximaFase,
        atoNormativo: item.atoNormativo,
        livroTombo: item.livroTombo,
        numeroInscricao: item.numeroInscricao,
        folha: item.folha,
        observacao: item.observacao,
      });
      setSucesso(
        `Fase processual de ${item.numeroProcesso} avançada para ${proximaFase} com sucesso.`,
      );
      await carregarProtecoes(bemId);
    } catch (e) {
      setErro((e as Error).message);
    }
  };

  const abrirModalRemocao = (item: Protecao) => {
    setErro(null);
    setSucesso(null);
    setProcessoParaRemover(item);
    if (item.fase === 'HOMOLOGADO') {
      setMotivoRemocao('DESTOMBAMENTO_DECISAO_JUDICIAL_SUPERIOR');
    } else if (item.fase === 'EM_ESTUDO') {
      setMotivoRemocao('ERRO_DIGITACAO_INICIAL');
    } else {
      setMotivoRemocao('INDEFERIMENTO_TECNICO');
    }
    setJsutificativaRemocao('');
  };

  const confirmarRemocaoAuditada = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoParaRemover) return;

    if (justificativaRemocao.trim().length < 10) {
      setErro(
        'A justificativa técnica/legal deve conter no mínimo 10 caracteres para registro perpétuo na Trilha de Auditoria.',
      );
      return;
    }

    setRemovendo(true);
    setErro(null);
    try {
      await api.delete(`/v1/protecoes/${processoParaRemover.id}`, {
        params: {
          motivo: motivoRemocao,
          justificativa: justificativaRemocao.trim(),
        },
        data: {
          motivo: motivoRemocao,
          justificativa: justificativaRemocao.trim(),
        },
      });
      setSucesso(
        processoParaRemover.fase === 'HOMOLOGADO'
          ? `Destombamento administrativo (Soft Delete) do processo ${processoParaRemover.numeroProcesso} executado e cravado na Trilha de Auditoria com e-mail e IP do ADMIN.`
          : `Processo ${processoParaRemover.numeroProcesso} encerrado/removido (${motivoRemocao}) com registro na Trilha de Auditoria.`,
      );
      setProcessoParaRemover(null);
      await Promise.all([carregarProtecoes(bemId), carregarBens()]);
    } catch (e) {
      setErro((e as Error).message);
    } finally {
      setRemovendo(false);
    }
  };

  const bemSelecionado = bens.find((b) => b.id === bemId);
  const protecoesFiltradas = protecao.filter((item) => {
    if (filtroFase === 'TODAS') return true;
    return (item.fase || 'EM_ESTUDO') === filtroFase;
  });

  return {
    usuario,
    perfilAtivo,
    isAdmin,
    isTecnico,
    podeAlterar,
    bens,
    bemId,
    setBemId,
    bemSelecionado,
    protecao,
    protecoesFiltradas,
    filtroFase,
    setFiltroFase,
    erro,
    sucesso,
    salvando,
    carregarProtecoes,
    // Criação
    numeroProcesso,
    setNumeroProcesso,
    esfera,
    setEsfera,
    tipoProtecao,
    setTipoProtecao,
    fase,
    setFase,
    dataAbertura,
    setDataAbertura,
    atoNormativo,
    setAtoNormativo,
    livroTombo,
    setLivroTombo,
    numeroInscricao,
    setNumeroInscricao,
    folha,
    setFolha,
    observacao,
    setObservacao,
    cadastrarProtecao,
    // Edição / Homologação
    processoEmEdicao,
    setProcessoEmEdicao,
    editEsfera,
    setEditEsfera,
    editTipoProtecao,
    setEditTipoProtecao,
    editFase,
    setEditFase,
    editAtoNormativo,
    setEditAtoNormativo,
    editLivroTombo,
    setEditLivroTombo,
    editNumeroInscricao,
    setEditNumeroInscricao,
    editFolha,
    setEditFolha,
    editObservacao,
    setEditObservacao,
    salvandoEdicao,
    abrirModalEdicao,
    salvarEdicaoOuHomologacao,
    avancarFaseRapida,
    // Remoção / Destombamento
    processoParaRemover,
    setProcessoParaRemover,
    motivoRemocao,
    setMotivoRemocao,
    justificativaRemocao,
    setJsutificativaRemocao,
    removendo,
    abrirModalRemocao,
    confirmarRemocaoAuditada,
  };
}
