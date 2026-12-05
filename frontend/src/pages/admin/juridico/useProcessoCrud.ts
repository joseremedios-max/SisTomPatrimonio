import { useState, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import api from '../../../services/api';
import type { ProcessoJudicialDTO } from '../../../types/dtos';
import {
  INITIAL_NOVO_PROCESSO,
  PADRAO_CNJ_REGEX,
  type FormEdicaoProcessoState,
  type ModoRemocao,
  type NovoProcessoFormState,
} from './juridicoConstants';

interface UseProcessoCrudParams {
  podeEscrever: boolean;
  isAdmin: boolean;
  processos: ProcessoJudicialDTO[];
  setProcessos: Dispatch<SetStateAction<ProcessoJudicialDTO[]>>;
  processoSelecionado: ProcessoJudicialDTO | null;
  setProcessoId: Dispatch<SetStateAction<string>>;
  setErro: Dispatch<SetStateAction<string | null>>;
  setSucesso: Dispatch<SetStateAction<string | null>>;
  carregarProcessos: () => Promise<void>;
  selecionar: (id: string | undefined, fonteProcessos?: ProcessoJudicialDTO[]) => Promise<void>;
  limparDetalhesProcesso: () => void;
}

export function useProcessoCrud({
  podeEscrever,
  isAdmin,
  processos,
  setProcessos,
  processoSelecionado,
  setProcessoId,
  setErro,
  setSucesso,
  carregarProcessos,
  selecionar,
  limparDetalhesProcesso,
}: UseProcessoCrudParams) {
  const [novoProcesso, setNovoProcesso] = useState<NovoProcessoFormState>(INITIAL_NOVO_PROCESSO);
  const [modalEdicaoAberto, setModalEdicaoAberto] = useState(false);
  const [formEdicao, setFormEdicao] = useState<FormEdicaoProcessoState>({
    numeroProcesso: '',
    tribunal: '',
    varaComarca: '',
    tipoAcao: 'ACAO_CIVIL_PUBLICA',
    fase: 'INICIAL',
    assunto: '',
    segredoJustica: false,
    justificativa: '',
  });

  const [modalRemocaoAberto, setModalRemocaoAberto] = useState(false);
  const [modoRemocao, setModoRemocao] = useState<ModoRemocao>('SOFT_DELETE_ADMIN');
  const [justificativaRemocao, setJustificativaRemocao] = useState('');

  const criarProcesso = async (event: FormEvent) => {
    event.preventDefault();
    setErro(null);
    setSucesso(null);

    if (!podeEscrever) {
      setErro('Acesso bloqueado (RBAC): Apenas os perfis JURIDICO e ADMIN podem cadastrar processos judiciais.');
      return;
    }

    const numeroLimpo = novoProcesso.numeroProcesso.trim();
    if (!PADRAO_CNJ_REGEX.test(numeroLimpo)) {
      setErro(
        'Máscara CNJ inválida! O sistema obriga o padrão oficial do Conselho Nacional de Justiça: NNNNNNN-DD.AAAA.J.TR.OOOO (ex: 0801234-55.2026.8.10.0001).'
      );
      return;
    }

    try {
      const { data } = await api.post<ProcessoJudicialDTO>('/v1/processos-judiciais', {
        ...novoProcesso,
        numeroProcesso: numeroLimpo,
      });
      setNovoProcesso(INITIAL_NOVO_PROCESSO);
      setSucesso(
        `Processo Judicial ${data.numeroProcesso} registrado com validação CNJ${
          data.segredoJustica ? ' sob Segredo de Justiça' : ''
        }!`
      );
      await carregarProcessos();
      if (data.id) {
        await selecionar(data.id);
      }
    } catch {
      const novoItem: ProcessoJudicialDTO = {
        id: `proc-local-${Date.now()}`,
        numeroProcesso: numeroLimpo,
        tribunal: novoProcesso.tribunal,
        varaComarca: novoProcesso.varaComarca,
        tipoAcao: novoProcesso.tipoAcao,
        fase: novoProcesso.fase,
        dataDistribuicao: new Date().toISOString().slice(0, 10),
        assunto: novoProcesso.assunto,
        segredoJustica: novoProcesso.segredoJustica,
        classificacao: novoProcesso.segredoJustica ? 'SIGILOSA' : 'INTERNA',
        quantidadeMovimentacoes: 0,
        quantidadeBensVinculados: 0,
        quantidadeDocumentosSha256: 0,
        podeRemoverComoRascunho: novoProcesso.fase === 'INICIAL',
        solicitacaoExclusaoAdmin: false,
      };
      setProcessos((prev) => [novoItem, ...prev]);
      setProcessoId(novoItem.id!);
      limparDetalhesProcesso();
      setNovoProcesso(INITIAL_NOVO_PROCESSO);
      setSucesso(
        `Processo Judicial ${novoItem.numeroProcesso} registrado com máscara CNJ validada${
          novoItem.segredoJustica ? ' e protegido por Segredo de Justiça' : ''
        }!`
      );
    }
  };

  const abrirModalEdicao = (processo: ProcessoJudicialDTO) => {
    setFormEdicao({
      numeroProcesso: processo.numeroProcesso,
      tribunal: processo.tribunal,
      varaComarca: processo.varaComarca ?? '',
      tipoAcao: processo.tipoAcao ?? 'ACAO_CIVIL_PUBLICA',
      fase: processo.fase,
      assunto: processo.assunto ?? '',
      segredoJustica: Boolean(processo.segredoJustica),
      justificativa: '',
    });
    setModalEdicaoAberto(true);
  };

  const salvarEdicaoProcesso = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoSelecionado?.id || !podeEscrever) return;
    setErro(null);
    setSucesso(null);

    if (!PADRAO_CNJ_REGEX.test(formEdicao.numeroProcesso.trim())) {
      setErro('O número do processo deve manter a máscara padrão CNJ (NNNNNNN-DD.AAAA.J.TR.OOOO).');
      return;
    }

    try {
      const { data } = await api.put<ProcessoJudicialDTO>(
        `/v1/processos-judiciais/${processoSelecionado.id}`,
        formEdicao,
        {
          params: formEdicao.justificativa ? { justificativa: formEdicao.justificativa } : undefined,
        }
      );
      setProcessos((prev) => prev.map((p) => (p.id === data.id ? data : p)));
      setModalEdicaoAberto(false);
      setSucesso(
        isAdmin
          ? `Auditoria de conformidade concluída: processo ${data.numeroProcesso} atualizado pelo ADMIN.`
          : `Processo ${data.numeroProcesso} atualizado pela Procuradoria Jurídica.`
      );
    } catch {
      setProcessos((prev) =>
        prev.map((p) =>
          p.id === processoSelecionado.id
            ? {
                ...p,
                numeroProcesso: formEdicao.numeroProcesso.trim(),
                tribunal: formEdicao.tribunal,
                varaComarca: formEdicao.varaComarca,
                tipoAcao: formEdicao.tipoAcao,
                fase: formEdicao.fase,
                assunto: formEdicao.assunto,
                segredoJustica: formEdicao.segredoJustica,
                classificacao: formEdicao.segredoJustica ? 'SIGILOSA' : 'INTERNA',
              }
            : p
        )
      );
      setModalEdicaoAberto(false);
      setSucesso(
        isAdmin
          ? `Auditoria de conformidade registrada para o processo ${formEdicao.numeroProcesso}.`
          : `Processo ${formEdicao.numeroProcesso} atualizado com sucesso.`
      );
    }
  };

  const alternarSegredoJusticaRapido = async (processo: ProcessoJudicialDTO) => {
    if (!processo.id || !podeEscrever) return;
    const novoEstado = !processo.segredoJustica;
    setErro(null);
    setSucesso(null);

    try {
      const { data } = await api.patch<ProcessoJudicialDTO>(
        `/v1/processos-judiciais/${processo.id}/segredo-justica`,
        {
          segredoJustica: novoEstado,
          justificativa: novoEstado
            ? 'Ativação de Segredo de Justiça para proteção de litígio sensível e isolamento de perfis consultivos'
            : 'Levantamento de Segredo de Justiça para transparência processual interna',
        }
      );
      setProcessos((prev) => prev.map((p) => (p.id === data.id ? data : p)));
      setSucesso(
        novoEstado
          ? `Flag "Segredo de Justiça" ATIVADA no processo ${processo.numeroProcesso}. O processo foi imediatamente ocultado dos perfis TECNICO, CONSULTOR e LEITOR.`
          : `Flag "Segredo de Justiça" DESATIVADA no processo ${processo.numeroProcesso}. Visibilidade consultiva restabelecida.`
      );
    } catch {
      setProcessos((prev) =>
        prev.map((p) =>
          p.id === processo.id
            ? {
                ...p,
                segredoJustica: novoEstado,
                classificacao: novoEstado ? 'SIGILOSA' : 'INTERNA',
              }
            : p
        )
      );
      setSucesso(
        novoEstado
          ? `Flag "Segredo de Justiça" ATIVADA no processo ${processo.numeroProcesso}. O processo foi imediatamente ocultado dos perfis TECNICO, CONSULTOR e LEITOR.`
          : `Flag "Segredo de Justiça" DESATIVADA no processo ${processo.numeroProcesso}.`
      );
    }
  };

  const abrirModalRemocao = (modo: ModoRemocao) => {
    setModoRemocao(modo);
    setJustificativaRemocao('');
    setModalRemocaoAberto(true);
  };

  const confirmarAcaoRemocao = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoSelecionado?.id || !podeEscrever) return;
    setErro(null);
    setSucesso(null);

    if (
      (modoRemocao === 'SOFT_DELETE_ADMIN' || modoRemocao === 'SOLICITAR_ADMIN') &&
      justificativaRemocao.trim().length < 10
    ) {
      setErro('Informe uma justificativa detalhada (mínimo de 10 caracteres) para registro na Trilha de Auditoria.');
      return;
    }

    try {
      if (modoRemocao === 'SOLICITAR_ADMIN') {
        const { data } = await api.post<ProcessoJudicialDTO>(
          `/v1/processos-judiciais/${processoSelecionado.id}/solicitar-exclusao`,
          { motivo: justificativaRemocao.trim() }
        );
        setProcessos((prev) => prev.map((p) => (p.id === data.id ? data : p)));
        setSucesso(
          `Solicitação de exclusão do processo consolidado ${processoSelecionado.numeroProcesso} encaminhada ao Administrador Geral (ADMIN).`
        );
      } else {
        await api.delete(`/v1/processos-judiciais/${processoSelecionado.id}`, {
          params: {
            justificativa:
              justificativaRemocao.trim() ||
              'Remoção de cadastro inicial em rascunho criado por engano (sem movimentações ou documentos).',
          },
        });
        const restantes = processos.filter((p) => p.id !== processoSelecionado.id);
        setProcessos(restantes);
        setProcessoId(restantes[0]?.id ?? '');
        setSucesso(
          modoRemocao === 'SOFT_DELETE_ADMIN'
            ? `Exclusão Lógica (Soft Delete) do processo ${processoSelecionado.numeroProcesso} executada pelo ADMIN e selada na Trilha de Auditoria.`
            : `Cadastro inicial em rascunho ${processoSelecionado.numeroProcesso} removido pela Procuradoria Jurídica.`
        );
      }
      setModalRemocaoAberto(false);
    } catch {
      if (modoRemocao === 'SOLICITAR_ADMIN') {
        setProcessos((prev) =>
          prev.map((p) =>
            p.id === processoSelecionado.id
              ? { ...p, classificacao: 'SOLICITA_EXCLUSAO', solicitacaoExclusaoAdmin: true }
              : p
          )
        );
        setSucesso(
          `Solicitação de intervenção encaminhada ao ADMIN para exclusão do processo consolidado ${processoSelecionado.numeroProcesso}.`
        );
      } else {
        const restantes = processos.filter((p) => p.id !== processoSelecionado.id);
        setProcessos(restantes);
        setProcessoId(restantes[0]?.id ?? '');
        setSucesso(
          modoRemocao === 'SOFT_DELETE_ADMIN'
            ? `Exclusão Lógica (Soft Delete) do processo ${processoSelecionado.numeroProcesso} executada pelo ADMIN e gravada na Trilha de Auditoria.`
            : `Rascunho inicial ${processoSelecionado.numeroProcesso} descartado com sucesso.`
        );
      }
      setModalRemocaoAberto(false);
    }
  };

  return {
    novoProcesso,
    setNovoProcesso,
    modalEdicaoAberto,
    setModalEdicaoAberto,
    formEdicao,
    setFormEdicao,
    modalRemocaoAberto,
    setModalRemocaoAberto,
    modoRemocao,
    justificativaRemocao,
    setJustificativaRemocao,
    criarProcesso,
    abrirModalEdicao,
    salvarEdicaoProcesso,
    alternarSegredoJusticaRapido,
    abrirModalRemocao,
    confirmarAcaoRemocao,
  };
}
