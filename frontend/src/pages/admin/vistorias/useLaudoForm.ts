import { useState } from 'react';
import type { Patologia, RevisaoQaPayload } from '../../../hooks/useVistoria';
import type { DocumentoDTO, VistoriaDTO } from '../../../types/dtos';
import type { OfflineLaudoRecord } from '../../../utils/offlineDb';
import {
  extrairPatologiasDaVistoria,
  type ModoPainelVistoria,
  type NivelRisco,
} from './vistoriasTypes';

interface UseLaudoFormParams {
  isConsultor: boolean;
  podeRevisarOuHomologar: boolean;
  perfilUsuario?: string;
  online: boolean;
  selectedVistoriaId: string | null;
  vistoriaSelecionada: VistoriaDTO | null;
  laudoOfflineEmEdicaoId: string | null;
  setSelectedVistoriaId: (id: string | null) => void;
  setModoPainel: (modo: ModoPainelVistoria) => void;
  setLaudoOfflineEmEdicaoId: (id: string | null) => void;
  setMensagemOperacao: (msg: string | null) => void;
  setErroValidacaoLaudo: (erro: string | null) => void;
  salvarNaFilaOffline: (registro: {
    id?: string;
    vistoriaId: string;
    patologias: Patologia[];
    resumo: string;
    recomendacao: string;
  }) => Promise<void>;
  registrarLaudo: (
    id: string,
    patologias: Patologia[],
    resumo: string,
    recomendacao: string,
    situacaoConservacao?: string,
    nivelRisco?: string,
    origemSincronizacao?: 'PWA_OFFLINE' | 'ONLINE',
  ) => Promise<VistoriaDTO>;
  revisarLaudoAdmin: (id: string, payload: RevisaoQaPayload) => Promise<VistoriaDTO>;
}

export function useLaudoForm({
  isConsultor,
  podeRevisarOuHomologar,
  perfilUsuario,
  online,
  selectedVistoriaId,
  vistoriaSelecionada,
  laudoOfflineEmEdicaoId,
  setSelectedVistoriaId,
  setModoPainel,
  setLaudoOfflineEmEdicaoId,
  setMensagemOperacao,
  setErroValidacaoLaudo,
  salvarNaFilaOffline,
  registrarLaudo,
  revisarLaudoAdmin,
}: UseLaudoFormParams) {
  const [resumo, setResumo] = useState('');
  const [recomendacao, setRecomendacao] = useState('');
  const [situacaoConservacaoLaudo, setSituacaoConservacaoLaudo] = useState('REGULAR');
  const [nivelRiscoLaudo, setNivelRiscoLaudo] = useState<NivelRisco>('MEDIO');
  const [statusRevisaoQa, setStatusRevisaoQa] = useState<'EM_ANALISE' | 'REALIZADA'>('REALIZADA');
  const [consolidarNoHistorico, setConsolidarNoHistorico] = useState(false);
  const [patologias, setPatologias] = useState<Patologia[]>([]);
  const [novaPatologia, setNovaPatologia] = useState<Patologia>({
    tipo: '',
    severidade: 'MEDIA',
    descricao: '',
  });
  const [documentosAnexados, setDocumentosAnexados] = useState<DocumentoDTO[]>([]);

  const abrirPreenchimentoOuRevisaoQa = (vistoria: VistoriaDTO) => {
    const possuiLaudoConsolidado =
      vistoria.status === 'REALIZADA' ||
      vistoria.status === 'EM_ANALISE' ||
      Boolean(vistoria.resumo);
    if (isConsultor && possuiLaudoConsolidado) {
      setErroValidacaoLaudo(
        'Bloqueio Anti-Fraude (RBAC Consultor): Após o laudo ser sincronizado e consolidado no servidor central, o Consultor perde o direito de o alterar livremente.',
      );
      return;
    }

    setSelectedVistoriaId(vistoria.id ?? null);
    setLaudoOfflineEmEdicaoId(null);
    setModoPainel('preencher');
    setErroValidacaoLaudo(null);
    setResumo(vistoria.resumo ?? '');
    setRecomendacao(vistoria.recomendacao ?? '');
    setSituacaoConservacaoLaudo(vistoria.situacaoConservacao ?? 'REGULAR');
    setNivelRiscoLaudo((vistoria.nivelRisco as NivelRisco) ?? 'MEDIO');
    setStatusRevisaoQa(vistoria.status === 'EM_ANALISE' ? 'EM_ANALISE' : 'REALIZADA');
    setConsolidarNoHistorico(vistoria.status === 'EM_ANALISE');
    setPatologias(extrairPatologiasDaVistoria(vistoria));
    setNovaPatologia({ tipo: '', severidade: 'MEDIA', descricao: '' });
    setDocumentosAnexados([]);
  };

  // Permite ao CONSULTOR (ou equipe de campo) editar o rascunho ainda na fila local do dispositivo (IndexedDB)
  const abrirEdicaoRascunhoLocalDispositivo = (itemOffline: OfflineLaudoRecord) => {
    setSelectedVistoriaId(itemOffline.vistoriaId);
    setLaudoOfflineEmEdicaoId(itemOffline.id);
    setModoPainel('preencher');
    setErroValidacaoLaudo(null);
    setResumo(itemOffline.resumo);
    setRecomendacao(itemOffline.recomendacao);
    setPatologias(itemOffline.patologias);
    setNovaPatologia({ tipo: '', severidade: 'MEDIA', descricao: '' });
  };

  // Edição inline de um item existente na Matriz de Patologias (QA do ADMIN)
  const handleEditarItemPatologia = (
    indice: number,
    campo: keyof Patologia,
    novoValor: string,
  ) => {
    setPatologias((atual) =>
      atual.map((item, idx) =>
        idx === indice
          ? {
              ...item,
              [campo]: novoValor,
            }
          : item,
      ),
    );
  };

  const handleAddPatologia = () => {
    if (!novaPatologia.tipo.trim() || !novaPatologia.descricao.trim()) {
      setErroValidacaoLaudo('Para adicionar uma patologia à matriz, informe o Tipo e a Descrição.');
      return;
    }
    setErroValidacaoLaudo(null);
    setPatologias([
      ...patologias,
      {
        tipo: novaPatologia.tipo.trim(),
        severidade: novaPatologia.severidade,
        descricao: novaPatologia.descricao.trim(),
      },
    ]);
    setNovaPatologia({ tipo: '', severidade: 'MEDIA', descricao: '' });
  };

  const handleRemoverPatologia = (indice: number) => {
    setPatologias(patologias.filter((_, idx) => idx !== indice));
  };

  // SALVAR LAUDO DE CAMPO OU REVISÃO QA DO ADMIN (Matriz de Patologias + Status PWA)
  const handleSalvarLaudoOuRevisaoQa = async () => {
    if (!selectedVistoriaId) return;

    const resumoLimpo = resumo.trim();
    const recomendacaoLimpa = recomendacao.trim();

    if (!resumoLimpo || !recomendacaoLimpa) {
      setMensagemOperacao(null);
      setErroValidacaoLaudo(
        'Não é permitido enviar o Laudo Técnico em branco. Preencha obrigatoriamente o "Resumo da Inspeção" e a "Recomendação Técnica" antes de registrar.',
      );
      return;
    }

    if (resumoLimpo.length < 5 || recomendacaoLimpa.length < 5) {
      setMensagemOperacao(null);
      setErroValidacaoLaudo(
        'O Resumo da Inspeção e a Recomendação Técnica devem conter uma descrição técnica válida (mínimo de 5 caracteres).',
      );
      return;
    }

    const patologiasFinais: Patologia[] = [...patologias];
    if (novaPatologia.tipo.trim() && novaPatologia.descricao.trim()) {
      patologiasFinais.push({
        tipo: novaPatologia.tipo.trim(),
        severidade: novaPatologia.severidade,
        descricao: novaPatologia.descricao.trim(),
      });
      setPatologias(patologiasFinais);
      setNovaPatologia({ tipo: '', severidade: 'MEDIA', descricao: '' });
    }

    setErroValidacaoLaudo(null);

    if (!online || laudoOfflineEmEdicaoId) {
      await salvarNaFilaOffline({
        id: laudoOfflineEmEdicaoId ?? undefined,
        vistoriaId: selectedVistoriaId,
        patologias: patologiasFinais,
        resumo: resumoLimpo,
        recomendacao: recomendacaoLimpa,
      });
      setLaudoOfflineEmEdicaoId(null);
      setMensagemOperacao(
        laudoOfflineEmEdicaoId
          ? 'Rascunho local atualizado na fila de sincronização do dispositivo (IndexedDB — offline_laudos).'
          : 'Modo Offline (PWA): Laudo armazenado no dispositivo (IndexedDB — store offline_laudos) para sincronização automática.',
      );
      setModoPainel('visualizar');
      return;
    }

    try {
      const jaTinhaLaudoOuPwa =
        vistoriaSelecionada &&
        (vistoriaSelecionada.status === 'REALIZADA' ||
          vistoriaSelecionada.status === 'EM_ANALISE' ||
          Boolean(vistoriaSelecionada.resumo));

      if (isConsultor && jaTinhaLaudoOuPwa) {
        setErroValidacaoLaudo(
          'Após o laudo ser sincronizado e consolidado no servidor central, o Consultor perde o direito de o alterar livremente para evitar fraudes em perícias.',
        );
        return;
      }

      if (podeRevisarOuHomologar && jaTinhaLaudoOuPwa) {
        await revisarLaudoAdmin(selectedVistoriaId, {
          patologias: patologiasFinais,
          resumo: resumoLimpo,
          recomendacao: recomendacaoLimpa,
          situacaoConservacao: situacaoConservacaoLaudo,
          nivelRisco: nivelRiscoLaudo,
          novoStatus: consolidarNoHistorico ? 'REALIZADA' : statusRevisaoQa,
          consolidarHomologacao: consolidarNoHistorico,
        });
        setMensagemOperacao(
          consolidarNoHistorico
            ? `Revisão de QA concluída (${perfilUsuario}): Matriz de Patologias atualizada e Laudo APROVADO / CONSOLIDADO no histórico oficial do Bem Cultural!`
            : `Matriz de Patologias e Laudo Técnico revisados e complementados (${perfilUsuario}) com sucesso!`,
        );
      } else {
        await registrarLaudo(
          selectedVistoriaId,
          patologiasFinais,
          resumoLimpo,
          recomendacaoLimpa,
          situacaoConservacaoLaudo,
          nivelRiscoLaudo,
        );
        setMensagemOperacao(
          'Laudo de vistoria registrado com sucesso! Veja abaixo os detalhes completos do Laudo Técnico.',
        );
      }
      setModoPainel('visualizar');
    } catch (err: unknown) {
      const msg = (err as Error)?.message ?? 'Erro ao registrar laudo técnico.';
      if (msg.includes('Network Error') || msg.includes('Failed to fetch')) {
        await salvarNaFilaOffline({
          vistoriaId: selectedVistoriaId,
          patologias: patologiasFinais,
          resumo: resumoLimpo,
          recomendacao: recomendacaoLimpa,
        });
        setMensagemOperacao(
          'Sem conexão com o servidor: Laudo salvo localmente (IndexedDB — offline_laudos) para envio posterior.',
        );
      } else {
        setErroValidacaoLaudo(msg);
      }
    }
  };

  return {
    resumo,
    setResumo,
    recomendacao,
    setRecomendacao,
    situacaoConservacaoLaudo,
    setSituacaoConservacaoLaudo,
    nivelRiscoLaudo,
    setNivelRiscoLaudo,
    consolidarNoHistorico,
    setConsolidarNoHistorico,
    patologias,
    novaPatologia,
    setNovaPatologia,
    documentosAnexados,
    setDocumentosAnexados,
    abrirPreenchimentoOuRevisaoQa,
    abrirEdicaoRascunhoLocalDispositivo,
    handleEditarItemPatologia,
    handleAddPatologia,
    handleRemoverPatologia,
    handleSalvarLaudoOuRevisaoQa,
  };
}
