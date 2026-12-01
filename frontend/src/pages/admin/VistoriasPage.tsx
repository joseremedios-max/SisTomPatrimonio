import React, { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useVistoria, type Patologia } from '../../hooks/useVistoria';
import { useAuth } from '../../hooks/useAuth';
import { FileUploadZone } from '../../components/forms/FileUploadZone';
import api from '../../services/api';
import type { BemCulturalDTO, DocumentoDTO, PageDTO, VistoriaDTO } from '../../types/dtos';
import {
  enfileirarLaudoOffline,
  listarLaudosOfflinePendentes,
  removerLaudoOffline,
  type OfflineLaudoRecord,
} from '../../utils/offlineDb';
import {
  IconAdminDocumentos,
  IconAdminRisco,
  IconAdminVistorias,
  IconCadeado,
  IconEditar,
  IconEscudoOuvidoria,
  IconImprimir,
  IconLixeira,
  IconSalvarLocal,
  IconSetaEsquerda,
  IconSincronizarPwa,
} from '../../components/icons/SipmaIcons';

type NivelRisco = 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
type FiltroNivelRisco = 'TODOS' | NivelRisco;
type FiltroStatusVistoria = 'TODOS' | 'PLANEJADA' | 'EM_ANALISE' | 'REALIZADA';

const OPCOES_SUBTITULO_DESCARTE = [
  {
    valor: 'DUPLICIDADE_SINCRONIZACAO_PWA',
    rotulo: 'Remoção de Laudo Duplicado (Reenvio em rede 3G/Offline PWA oscilante)',
  },
  {
    valor: 'LOCAL_INCORRETO_INVALIDO',
    rotulo: 'Exclusão de Vistoria Inválida (Inspeção realizada no casarão/local incorreto)',
  },
  {
    valor: 'ERRO_OPERACIONAL_CAMPO',
    rotulo: 'Descarte por Falha Operacional / Ordem de Serviço Cancelada',
  },
] as const;

function extrairPatologiasDaVistoria(vistoria?: VistoriaDTO | null): Patologia[] {
  if (!vistoria?.patologias) return [];
  const rawItens = (vistoria.patologias as { itens?: unknown }).itens;
  if (Array.isArray(rawItens)) {
    return rawItens
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === 'object')
      .map((item) => ({
        tipo: String(item.tipo ?? 'Anomalia'),
        severidade: (['BAIXA', 'MEDIA', 'ALTA', 'CRITICA'].includes(String(item.severidade))
          ? String(item.severidade)
          : 'MEDIA') as Patologia['severidade'],
        descricao: String(item.descricao ?? ''),
      }));
  }
  return Object.entries(vistoria.patologias)
    .filter(
      ([k]) =>
        ![
          'itens',
          'sincronizadoPwa',
          'statusSincronizacaoPwa',
          'sincronizadoEm',
          'duplicidadeDetectada',
          'revisadoQaAdminEm',
          'revisadoQaPor',
        ].includes(k),
    )
    .map(([chave, valor]) => ({
      tipo: chave,
      severidade: 'MEDIA' as const,
      descricao: typeof valor === 'string' ? valor : JSON.stringify(valor),
    }));
}

function badgeRiscoClasses(risco?: string): string {
  switch (risco) {
    case 'BAIXO':
      return 'bg-emerald-100 text-emerald-800 border border-emerald-200';
    case 'MEDIO':
      return 'bg-amber-100 text-amber-800 border border-amber-200';
    case 'ALTO':
      return 'bg-orange-100 text-orange-800 border border-orange-200';
    case 'CRITICO':
      return 'bg-red-100 text-red-800 border border-red-200';
    default:
      return 'bg-gray-100 text-gray-700 border border-gray-200';
  }
}

function veioDeSincronizacaoPwa(vistoria: VistoriaDTO): boolean {
  if (vistoria.status === 'EM_ANALISE') return true;
  if (!vistoria.patologias) return false;
  return Boolean((vistoria.patologias as Record<string, unknown>).sincronizadoPwa);
}

export const VistoriasPage: React.FC = () => {
  const { usuario } = useAuth();
  const isAdmin = usuario?.perfil === 'ADMIN';
  const isTecnico = usuario?.perfil === 'TECNICO';
  const isConsultor = usuario?.perfil === 'CONSULTOR';
  const podeRevisarOuHomologar = isAdmin || isTecnico;
  const podeRemoverNoServidor = isAdmin || isTecnico;

  const {
    vistorias,
    responsaveis,
    loading,
    error,
    listarVistorias,
    listarResponsaveis,
    agendarVistoria,
    registrarLaudo,
    revisarLaudoAdmin,
    excluirVistoriaAuditada,
    homologarVistoria,
  } = useVistoria();

  const [selectedVistoriaId, setSelectedVistoriaId] = useState<string | null>(null);
  const [modoPainel, setModoPainel] = useState<'preencher' | 'visualizar'>('preencher');
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);

  // Filtros da lista de Vistorias Agendadas / Realizadas
  const [filtroNivelRisco, setFiltroNivelRisco] = useState<FiltroNivelRisco>('TODOS');
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatusVistoria>('TODOS');

  // 1. Estados para CRIAR (Ordem de Serviço com Delegação OU Laudo de Emergência do ADMIN)
  const [modoCriacaoAdmin, setModoCriacaoAdmin] = useState<'ORDEM_SERVICO' | 'LAUDO_EMERGENCIA'>(
    'ORDEM_SERVICO',
  );
  const [novoCodigo, setNovoCodigo] = useState('');
  const [novoBemId, setNovoBemId] = useState('');
  const [novoNivelRisco, setNovoNivelRisco] = useState<NivelRisco>('MEDIO');
  const [novoResponsavelId, setNovoResponsavelId] = useState('');
  const [resumoEmergencia, setResumoEmergencia] = useState('');
  const [recomendacaoEmergencia, setRecomendacaoEmergencia] = useState('');
  const [patologiaEmergenciaTipo, setPatologiaEmergenciaTipo] = useState('');

  // 2. Estados para PREENCHIMENTO / EDIÇÃO QA DE LAUDO E MATRIZ DE PATOLOGIAS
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
  const [documentosVistoriaSelecionada, setDocumentosVistoriaSelecionada] = useState<
    DocumentoDTO[]
  >([]);

  // 3. Estados para REMOVER COM AUDITORIA APPEND-ONLY (Duplicidades PWA e Vistorias Inválidas)
  const [vistoriaParaExcluir, setVistoriaParaExcluir] = useState<VistoriaDTO | null>(null);
  const [motivoExclusao, setMotivoExclusao] = useState<string>('DUPLICIDADE_SINCRONIZACAO_PWA');
  const [justificativaExclusao, setJustificativaExclusao] = useState<string>('');

  const [online, setOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true,
  );
  const [laudosOffline, setLaudosOffline] = useState<OfflineLaudoRecord[]>([]);
  const [laudoOfflineEmEdicaoId, setLaudoOfflineEmEdicaoId] = useState<string | null>(null);
  const [mensagemOperacao, setMensagemOperacao] = useState<string | null>(null);
  const [erroValidacaoLaudo, setErroValidacaoLaudo] = useState<string | null>(null);

  const vistoriaSelecionada = useMemo(
    () => vistorias.find((v) => v.id === selectedVistoriaId) ?? null,
    [vistorias, selectedVistoriaId],
  );

  // Detecta laudos sincronizados via Offline PWA aguardando revisão de QA do ADMIN
  const laudosPwaEmRevisao = useMemo(
    () =>
      vistorias.filter(
        (v) =>
          v.status === 'EM_ANALISE' ||
          (veioDeSincronizacaoPwa(v) && !v.homologada),
      ),
    [vistorias],
  );

  // Detecta possíveis duplicidades (ex: múltiplos laudos para o mesmo Bem Cultural ou flag explícita)
  const codigosComPossivelDuplicidade = useMemo(() => {
    const contagemPorBem = new Map<string, number>();
    for (const v of vistorias) {
      if (v.status === 'REALIZADA' || v.status === 'EM_ANALISE') {
        contagemPorBem.set(v.bemId, (contagemPorBem.get(v.bemId) ?? 0) + 1);
      }
    }
    const suspeitos = new Set<string>();
    for (const v of vistorias) {
      const flagExplicita = Boolean(
        v.patologias && (v.patologias as Record<string, unknown>).duplicidadeDetectada,
      );
      if (
        flagExplicita ||
        v.codigo.toUpperCase().includes('DUP') ||
        ((contagemPorBem.get(v.bemId) ?? 0) > 1 && v.status === 'EM_ANALISE')
      ) {
        suspeitos.add(v.codigo);
      }
    }
    return suspeitos;
  }, [vistorias]);

  // Vistorias filtradas pelo Nível de Risco Preliminar e Status selecionados
  const vistoriasFiltradas = useMemo(() => {
    return vistorias.filter((v) => {
      const passaRisco =
        filtroNivelRisco === 'TODOS' ||
        String(v.nivelRisco ?? '').toUpperCase() === filtroNivelRisco;
      const passaStatus =
        filtroStatus === 'TODOS' ||
        (filtroStatus === 'REALIZADA'
          ? v.status === 'REALIZADA' || Boolean(v.resumo)
          : filtroStatus === 'EM_ANALISE'
            ? v.status === 'EM_ANALISE' || (veioDeSincronizacaoPwa(v) && !v.homologada)
            : v.status === 'PLANEJADA');
      return passaRisco && passaStatus;
    });
  }, [vistorias, filtroNivelRisco, filtroStatus]);

  const obterNomeBem = useCallback(
    (vistoria: VistoriaDTO): string => {
      if (vistoria.bemNome) return vistoria.bemNome;
      const bemEncontrado = bens.find((b) => b.id === vistoria.bemId);
      return bemEncontrado
        ? `${bemEncontrado.codigo} — ${bemEncontrado.nome}`
        : 'Bem Cultural Vinculado';
    },
    [bens],
  );

  const atualizarFilaOffline = useCallback(async () => {
    const pendentes = await listarLaudosOfflinePendentes();
    setLaudosOffline(pendentes);
  }, []);

  const sincronizarLaudosPendentes = useCallback(async () => {
    const pendentes = await listarLaudosOfflinePendentes();
    if (pendentes.length === 0) return;

    let sincronizados = 0;
    for (const item of pendentes) {
      try {
        await registrarLaudo(
          item.vistoriaId,
          item.patologias,
          item.resumo,
          item.recomendacao,
          undefined,
          undefined,
          'PWA_OFFLINE',
        );
        await removerLaudoOffline(item.id);
        sincronizados += 1;
      } catch {
        // Permanece na fila para próxima tentativa
      }
    }

    await atualizarFilaOffline();
    if (sincronizados > 0) {
      setMensagemOperacao(
        `${sincronizados} laudo(s) do IndexedDB (offline_laudos) sincronizado(s) com o servidor central para revisão do ADMIN!`,
      );
    }
  }, [atualizarFilaOffline, registrarLaudo]);

  useEffect(() => {
    void listarVistorias();
    void listarResponsaveis();
    void atualizarFilaOffline();
    api
      .get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais', { params: { size: 100 } })
      .then((res) => {
        setBens(res.data.content);
        if (res.data.content.length > 0 && res.data.content[0].id) {
          setNovoBemId(res.data.content[0].id);
        }
      })
      .catch(() => undefined);
  }, [listarVistorias, listarResponsaveis, atualizarFilaOffline]);

  useEffect(() => {
    if (!selectedVistoriaId) {
      setDocumentosVistoriaSelecionada([]);
      return;
    }
    api
      .get<DocumentoDTO[]>(`/v1/documentos/vistoria/${selectedVistoriaId}`)
      .then((res) => setDocumentosVistoriaSelecionada(Array.isArray(res.data) ? res.data : []))
      .catch(() => setDocumentosVistoriaSelecionada([]));
  }, [selectedVistoriaId]);

  useEffect(() => {
    const aoFicarOnline = () => {
      setOnline(true);
      void sincronizarLaudosPendentes();
    };
    const aoFicarOffline = () => setOnline(false);

    window.addEventListener('online', aoFicarOnline);
    window.addEventListener('offline', aoFicarOffline);
    return () => {
      window.removeEventListener('online', aoFicarOnline);
      window.removeEventListener('offline', aoFicarOffline);
    };
  }, [sincronizarLaudosPendentes]);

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

  // Permite ao CONSULTOR descartar laudo não finalizado que ainda reside apenas no seu dispositivo móvel (IndexedDB)
  const handleDescartarRascunhoLocalDispositivo = async (itemOffline: OfflineLaudoRecord) => {
    await removerLaudoOffline(itemOffline.id);
    await atualizarFilaOffline();
    if (laudoOfflineEmEdicaoId === itemOffline.id) {
      setLaudoOfflineEmEdicaoId(null);
    }
    setMensagemOperacao(
      'Rascunho local descartado do dispositivo móvel (IndexedDB) com sucesso, sem afetar o banco de dados central da SECMA.',
    );
  };

  const abrirVisualizacaoLaudo = (vistoria: VistoriaDTO) => {
    setSelectedVistoriaId(vistoria.id ?? null);
    setModoPainel('visualizar');
    setErroValidacaoLaudo(null);
  };

  const handleMudarNivelRiscoPreliminar = (valor: string) => {
    if (valor === 'TODOS') {
      setFiltroNivelRisco('TODOS');
      return;
    }
    const nivel = valor as NivelRisco;
    setNovoNivelRisco(nivel);
    setFiltroNivelRisco(nivel);
  };

  // 1. CRIAR: Agendamento com Delegação (Ordem de Serviço) OU Laudo de Emergência Direto pelo ADMIN
  const handleCriarVistoriaOuEmergencia = async (event: FormEvent) => {
    event.preventDefault();
    setErroValidacaoLaudo(null);
    if (!novoCodigo.trim() || !novoBemId) {
      setErroValidacaoLaudo('Informe o Código da Vistoria e selecione o Bem Cultural.');
      return;
    }

    const ehEmergencia = isAdmin && modoCriacaoAdmin === 'LAUDO_EMERGENCIA';
    if (ehEmergencia && (!resumoEmergencia.trim() || !recomendacaoEmergencia.trim())) {
      setErroValidacaoLaudo(
        'Para emitir um Laudo de Emergência diretamente no painel, preencha o Resumo da Ocorrência e a Recomendação Técnica Imediata.',
      );
      return;
    }

    try {
      const criada = await agendarVistoria({
        codigo: novoCodigo.trim(),
        bemId: novoBemId,
        responsavelId: novoResponsavelId || usuario?.id,
        nivelRisco: novoNivelRisco,
        situacaoConservacao: ehEmergencia ? 'PRECARIO' : 'REGULAR',
        agendadaEm: new Date().toISOString(),
        emergencia: ehEmergencia,
        resumo: ehEmergencia ? resumoEmergencia.trim() : undefined,
        recomendacao: ehEmergencia ? recomendacaoEmergencia.trim() : undefined,
        patologias:
          ehEmergencia && patologiaEmergenciaTipo.trim()
            ? {
                emergenciaOuvidoria: true,
                itens: [
                  {
                    tipo: patologiaEmergenciaTipo.trim(),
                    severidade: 'CRITICA',
                    descricao: resumoEmergencia.trim(),
                  },
                ],
              }
            : undefined,
      });

      setNovoCodigo('');
      setResumoEmergencia('');
      setRecomendacaoEmergencia('');
      setPatologiaEmergenciaTipo('');

      if (ehEmergencia && criada?.id) {
        setSelectedVistoriaId(criada.id);
        setModoPainel('visualizar');
        setMensagemOperacao(
          `Laudo de Emergência "${criada.codigo}" emitido e registrado diretamente pelo ADMIN com sucesso!`,
        );
      } else {
        setMensagemOperacao(
          `Ordem de Serviço / Vistoria "${criada.codigo}" agendada e delegada com sucesso!`,
        );
      }
    } catch (err) {
      setErroValidacaoLaudo((err as Error).message);
    }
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

  // 2. SALVAR LAUDO DE CAMPO OU REVISÃO QA DO ADMIN (Matriz de Patologias + Status PWA)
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
      await enfileirarLaudoOffline({
        id: laudoOfflineEmEdicaoId ?? undefined,
        vistoriaId: selectedVistoriaId,
        patologias: patologiasFinais,
        resumo: resumoLimpo,
        recomendacao: recomendacaoLimpa,
      });
      await atualizarFilaOffline();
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
            ? `Revisão de QA concluída (${usuario?.perfil}): Matriz de Patologias atualizada e Laudo APROVADO / CONSOLIDADO no histórico oficial do Bem Cultural!`
            : `Matriz de Patologias e Laudo Técnico revisados e complementados (${usuario?.perfil}) com sucesso!`,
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
    } catch (err: any) {
      const msg = (err as Error)?.message ?? 'Erro ao registrar laudo técnico.';
      if (msg.includes('Network Error') || msg.includes('Failed to fetch')) {
        await enfileirarLaudoOffline({
          vistoriaId: selectedVistoriaId,
          patologias: patologiasFinais,
          resumo: resumoLimpo,
          recomendacao: recomendacaoLimpa,
        });
        await atualizarFilaOffline();
        setMensagemOperacao(
          'Sem conexão com o servidor: Laudo salvo localmente (IndexedDB — offline_laudos) para envio posterior.',
        );
      } else {
        setErroValidacaoLaudo(msg);
      }
    }
  };

  const handleHomologarLaudo = async (vistoriaId?: string) => {
    if (!vistoriaId) return;
    setErroValidacaoLaudo(null);
    try {
      await homologarVistoria(vistoriaId);
      setMensagemOperacao(
        'Laudo Técnico aprovado/consolidado oficialmente e registrado na Trilha de Auditoria!',
      );
    } catch (err) {
      setErroValidacaoLaudo((err as Error).message);
    }
  };

  // 3. REMOVER: Exclusão Auditada pelo ADMIN (Duplicidade PWA ou Vistoria Inválida)
  const handleConfirmarExclusaoAuditada = async (event: FormEvent) => {
    event.preventDefault();
    if (!vistoriaParaExcluir?.id) return;
    setErroValidacaoLaudo(null);

    try {
      const codigoRemovido = vistoriaParaExcluir.codigo;
      await excluirVistoriaAuditada(
        vistoriaParaExcluir.id,
        motivoExclusao,
        justificativaExclusao,
      );
      if (selectedVistoriaId === vistoriaParaExcluir.id) {
        setSelectedVistoriaId(null);
      }
      setVistoriaParaExcluir(null);
      setJustificativaExclusao('');
      setMensagemOperacao(
        `Vistoria/Laudo "${codigoRemovido}" removido com sucesso. O descarte foi cravado na Trilha de Auditoria (append-only) com data/hora, IP do ADMIN e justificativa formal.`,
      );
    } catch (err) {
      setErroValidacaoLaudo((err as Error).message);
    }
  };

  const patologiasVisualizacao = useMemo(
    () => extrairPatologiasDaVistoria(vistoriaSelecionada),
    [vistoriaSelecionada],
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-wrap justify-between items-center gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Módulo de Vistorias Técnicas e Fiscalização
          </h1>
          <p className="text-sm text-gray-600">
            Coordenação de Ordens de Serviço, delegação para Técnicos/Consultores, revisão QA da
            Matriz de Patologias e monitoramento de sincronização Offline PWA
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setOnline((prev) => !prev)}
            title="Simular alternância entre Modo Online e Modo Campo Offline (PWA IndexedDB)"
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border transition ${
              online
                ? 'bg-emerald-100 text-emerald-800 border-emerald-200 hover:bg-emerald-200'
                : 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
            }`}
          >
            <IconSincronizarPwa size={14} />
            <span>{online ? 'Online (Conectado)' : 'Modo Campo Offline (PWA IndexedDB)'}</span>
          </button>
          {laudosOffline.length > 0 && (
            <button
              type="button"
              onClick={() => void sincronizarLaudosPendentes()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-amber-600 text-white text-xs font-semibold rounded hover:bg-amber-700 shadow-sm"
            >
              <IconSincronizarPwa size={14} />
              <span>Sincronizar ({laudosOffline.length}) de offline_laudos</span>
            </button>
          )}
        </div>
      </div>

      {mensagemOperacao && (
        <div
          role="status"
          className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg text-sm flex justify-between items-center"
        >
          <span className="inline-flex items-center gap-2">
            <IconEscudoOuvidoria size={16} />
            <span>{mensagemOperacao}</span>
          </span>
          <button
            type="button"
            onClick={() => setMensagemOperacao(null)}
            className="text-xs font-semibold text-emerald-900 underline ml-4"
          >
            Fechar
          </button>
        </div>
      )}

      {erroValidacaoLaudo && (
        <div
          role="alert"
          data-testid="alerta-erro-laudo"
          className="p-4 bg-red-50 border border-red-300 text-red-800 rounded-lg text-sm font-medium flex justify-between items-center"
        >
          <span className="inline-flex items-center gap-2">
            <IconAdminRisco size={16} />
            <span>{erroValidacaoLaudo}</span>
          </span>
          <button
            type="button"
            onClick={() => setErroValidacaoLaudo(null)}
            className="text-xs font-semibold text-red-900 underline ml-4"
          >
            Fechar
          </button>
        </div>
      )}

      {/* MATRIZ DE GOVERNANÇA RBAC DO PERFIL ATIVO (CONSULTOR / TECNICO / ADMIN) */}
      <div
        data-testid="banner-rbac-vistorias"
        className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-700 flex flex-wrap items-center justify-between gap-2"
      >
        <div className="flex flex-wrap items-center gap-1.5">
          <IconCadeado size={15} className="text-[#0F2C3D]" />
          <span className="font-bold uppercase tracking-wider text-[#0F2C3D]">
            Controle de Acesso RBAC ({usuario?.perfil || 'OPERACIONAL'}):
          </span>{' '}
          {isConsultor ? (
            <span>
              <strong>Criar:</strong> Permitido (laudos de campo e Matriz de Patologias online/PWA) ·{' '}
              <strong>Editar:</strong> Restrito a rascunhos e fila local (IndexedDB) — bloqueado após
              consolidação no servidor (anti-fraude) · <strong>Remover:</strong> Bloqueado no
              servidor (permitido apenas descartar rascunhos locais no dispositivo).
            </span>
          ) : isTecnico ? (
            <span>
              <strong>Criar:</strong> Permitido (agendamentos e laudos próprios) ·{' '}
              <strong>Editar (Amplo):</strong> Edita próprios laudos e revisa/complementa laudos de
              Consultores · <strong>Remover (Restrito):</strong> Remove laudos por erro/duplicidade
              com responsabilização técnica na Trilha de Auditoria.
            </span>
          ) : (
            <span>
              <strong>Criar (Irrestrito):</strong> Ordens de Serviço, delegação e Laudos de
              Emergência · <strong>Editar (Irrestrito):</strong> Revisão QA de qualquer laudo e
              status PWA · <strong>Remover (Irrestrito):</strong> Exclusão Lógica (Soft Delete)
              selada na Trilha de Auditoria.
            </span>
          )}
        </div>
        <span className="rounded bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-800">
          JURIDICO e LEITOR: Bloqueados nesta rota (acesso consultivo via Dashboard/Acervo/Risco)
        </span>
      </div>

      {/* FILA DE RASCUNHOS LOCAIS NO DISPOSITIVO MÓVEL (IndexedDB — Editável e Descartável pelo CONSULTOR antes de sincronizar) */}
      {laudosOffline.length > 0 && (
        <div
          data-testid="painel-fila-local-dispositivo"
          className="rounded-xl border border-cyan-300 bg-cyan-50/80 p-4 shadow-sm space-y-2.5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-900">
                <IconSalvarLocal size={14} />
                <span>Fila Local do Dispositivo Móvel (IndexedDB — store offline_laudos)</span>
              </span>
              <h2 className="text-sm font-bold text-slate-900">
                {laudosOffline.length} laudo(s) não sincronizado(s) residindo localmente neste
                dispositivo
              </h2>
              <p className="text-xs text-slate-600">
                Enquanto o laudo está na fila local do dispositivo (antes de consolidar no servidor
                da SECMA), o <strong>Consultor</strong> ou <strong>Técnico</strong> pode editá-lo
                livremente ou descartá-lo do aparelho.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void sincronizarLaudosPendentes()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-800 text-white text-xs font-semibold rounded hover:bg-cyan-900"
            >
              <IconSincronizarPwa size={14} />
              <span>Sincronizar Agora com Servidor SECMA</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
            {laudosOffline.map((item) => {
              const vistoriaRef = vistorias.find((v) => v.id === item.vistoriaId);
              return (
                <div
                  key={item.id}
                  className="bg-white p-3 rounded-lg border border-cyan-200 flex flex-wrap justify-between items-center gap-2"
                >
                  <div>
                    <span className="font-mono font-bold text-slate-900">
                      {vistoriaRef?.codigo || item.vistoriaId}
                    </span>{' '}
                    <span className="px-2 py-0.5 rounded bg-cyan-100 text-cyan-900 font-semibold text-[10px]">
                      Rascunho Local (IndexedDB)
                    </span>
                    <p className="text-slate-600 mt-0.5 line-clamp-1">{item.resumo}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => abrirEdicaoRascunhoLocalDispositivo(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700"
                    >
                      <IconEditar size={13} />
                      <span>Editar no Dispositivo</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDescartarRascunhoLocalDispositivo(item)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 font-semibold rounded hover:bg-red-100"
                    >
                      <IconLixeira size={13} />
                      <span>Descartar Local</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PAINEL DE MONITORAMENTO DE SINCRONIZAÇÃO OFFLINE (PWA) E CONTROLE DE DUPLICIDADES DO ADMIN */}
      {isAdmin && (laudosPwaEmRevisao.length > 0 || laudosOffline.length > 0) && (
        <div
          data-testid="painel-monitoramento-pwa-admin"
          className="bg-amber-50/90 border border-amber-300 rounded-xl p-4 shadow-sm space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
                📡 Monitoramento de Sincronização Offline PWA (IndexedDB → Servidor Central)
              </span>
              <h2 className="text-sm font-bold text-slate-900">
                {laudosPwaEmRevisao.length} laudo(s) recebido(s) de campo aguardando Revisão de QA /
                Consolidação pelo ADMIN
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setFiltroStatus('EM_ANALISE')}
              className="px-3 py-1 bg-amber-800 text-white text-xs font-semibold rounded hover:bg-amber-900"
            >
              Filtrar Laudos PWA em Revisão ({laudosPwaEmRevisao.length})
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
            {laudosPwaEmRevisao.map((vp) => {
              const ehDuplicado = codigosComPossivelDuplicidade.has(vp.codigo);
              return (
                <div
                  key={vp.id}
                  className="bg-white p-3 rounded-lg border border-amber-200 flex flex-wrap justify-between items-center gap-2"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-mono font-bold text-slate-900">{vp.codigo}</span>
                      <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold text-[11px]">
                        Em Revisão (PWA)
                      </span>
                      {ehDuplicado && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 text-red-800 font-bold text-[11px]">
                          <IconAdminRisco size={12} />
                          <span>Possível Duplicidade 3G</span>
                        </span>
                      )}
                    </div>
                    <p className="text-slate-600 mt-0.5">
                      {obterNomeBem(vp)} · Enviado por:{' '}
                      <strong>{vp.responsavelNome || 'Equipe de Campo'}</strong>
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => abrirPreenchimentoOuRevisaoQa(vp)}
                      className="px-2.5 py-1 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700"
                    >
                      Revisar Matriz / Aprovar
                    </button>
                    {ehDuplicado && (
                      <button
                        type="button"
                        onClick={() => {
                          setVistoriaParaExcluir(vp);
                          setMotivoExclusao('DUPLICIDADE_SINCRONIZACAO_PWA');
                          setJustificativaExclusao(
                            `Descarte de laudo duplicado (${vp.codigo}) enviado em reconexão de rede móvel 3G oscilante.`,
                          );
                        }}
                        className="px-2.5 py-1 bg-red-600 text-white font-semibold rounded hover:bg-red-700"
                      >
                        Remover Duplicata
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODAL / PAINEL DE REMOÇÃO AUDITADA PELO ADMIN OU TÉCNICO (Soft Delete + Trilha de Auditoria Append-Only) */}
      {podeRemoverNoServidor && vistoriaParaExcluir && (
        <form
          onSubmit={handleConfirmarExclusaoAuditada}
          data-testid="modal-exclusao-auditada-vistoria"
          className="bg-red-50 border-2 border-red-400 rounded-xl p-5 shadow-md space-y-4"
        >
          <div className="flex flex-wrap justify-between items-start gap-2 border-b border-red-200 pb-3">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-red-800">
                🛡️{' '}
                {isAdmin
                  ? 'Exclusão Lógica (Soft Delete) e Rastreabilidade Append-Only (Autoridade ADMIN)'
                  : 'Remoção de Laudo por Erro/Duplicidade com Responsabilização Técnica (Perfil TECNICO)'}
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Remover / Invalidar Vistoria: {vistoriaParaExcluir.codigo} —{' '}
                {obterNomeBem(vistoriaParaExcluir)}
              </h2>
              <p className="text-xs text-red-900 mt-0.5">
                A exclusão de um laudo técnico nunca é silenciosa: o registro sofre{' '}
                <strong>Exclusão Lógica (Soft Delete)</strong> e o ato fica selado para sempre na{' '}
                <strong>Trilha de Auditoria (append-only)</strong> responsabilizando{' '}
                <strong>
                  {usuario?.nome} ({usuario?.perfil})
                </strong>{' '}
                com data/hora, endereço IP e a justificativa formal abaixo.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setVistoriaParaExcluir(null)}
              className="text-xs font-bold text-slate-700 underline"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Classificação do Motivo de Remoção *
              </label>
              <select
                value={motivoExclusao}
                onChange={(e) => setMotivoExclusao(e.target.value)}
                className="w-full p-2 border border-red-300 rounded text-xs bg-white font-medium"
              >
                {OPCOES_SUBTITULO_DESCARTE.map((op) => (
                  <option key={op.valor} value={op.valor}>
                    {op.rotulo}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-800 mb-1">
                Justificativa Formal para a Trilha de Auditoria *
              </label>
              <input
                type="text"
                required
                placeholder="Descreva o motivo formal (ex: duplicidade de sincronização 3G ou imóvel vizinho inspecionado por engano)..."
                value={justificativaExclusao}
                onChange={(e) => setJustificativaExclusao(e.target.value)}
                className="w-full p-2 border border-red-300 rounded text-xs bg-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setVistoriaParaExcluir(null)}
              className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold text-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              data-testid="btn-confirmar-exclusao-auditada"
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-red-700 text-white rounded text-xs font-bold hover:bg-red-800"
            >
              <IconLixeira size={13} />
              <span>Confirmar Remoção e Registrar na Auditoria</span>
            </button>
          </div>
        </form>
      )}

      {loading && <div className="text-center py-4 text-gray-500">Carregando vistorias...</div>}
      {error && <div className="p-4 bg-red-100 text-red-700 rounded-lg">{error}</div>}

      {/* 1. PAINEL DE CRIAÇÃO: AGENDAMENTO + DELEGAÇÃO (ORDEM DE SERVIÇO) OU LAUDO DE EMERGÊNCIA DO ADMIN */}
      <form
        onSubmit={handleCriarVistoriaOuEmergencia}
        className="bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-gray-700">
              1. Criar Ordem de Serviço (Agendamento e Delegação) / Laudo de Emergência
            </h2>
            {filtroNivelRisco !== 'TODOS' && (
              <span className="text-xs text-blue-700 font-medium">
                Filtro ativo na listagem abaixo: Risco <strong>{filtroNivelRisco}</strong>
              </span>
            )}
          </div>

          {isAdmin && (
            <div className="flex rounded-lg border border-slate-200 bg-slate-100 p-0.5 text-xs">
              <button
                type="button"
                onClick={() => setModoCriacaoAdmin('ORDEM_SERVICO')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition ${
                  modoCriacaoAdmin === 'ORDEM_SERVICO'
                    ? 'bg-[#0F2C3D] text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <IconAdminVistorias size={14} />
                <span>Agendar e Delegar Equipe</span>
              </button>
              <button
                type="button"
                data-testid="btn-modo-laudo-emergencia"
                onClick={() => setModoCriacaoAdmin('LAUDO_EMERGENCIA')}
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition ${
                  modoCriacaoAdmin === 'LAUDO_EMERGENCIA'
                    ? 'bg-red-700 text-white'
                    : 'text-slate-700 hover:text-slate-900'
                }`}
              >
                <IconAdminRisco size={14} />
                <span>Emitir Laudo de Emergência (Ouvidoria / ADMIN)</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">
              Código da Vistoria / O.S.
            </label>
            <input
              type="text"
              required
              placeholder={
                modoCriacaoAdmin === 'LAUDO_EMERGENCIA' ? 'Ex: EMG-2026-009' : 'Ex: VIS-2026-005'
              }
              value={novoCodigo}
              onChange={(e) => setNovoCodigo(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1">Bem Cultural</label>
            <select
              required
              value={novoBemId}
              onChange={(e) => setNovoBemId(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm bg-white"
            >
              {bens.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.codigo} — {b.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="select-responsavel-delegado"
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              Delegar Responsável (Técnico / Consultor)
            </label>
            <select
              id="select-responsavel-delegado"
              value={novoResponsavelId}
              onChange={(e) => setNovoResponsavelId(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm bg-white"
            >
              <option value="">
                {modoCriacaoAdmin === 'LAUDO_EMERGENCIA'
                  ? 'Próprio Coordenador ADMIN (Emergência)'
                  : 'Selecionar Perito ou Consultor...'}
              </option>
              {responsaveis.map((r) => (
                <option key={r.id} value={r.id}>
                  [{r.perfil}] {r.nome}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor="select-nivel-risco-preliminar"
              className="block text-xs font-semibold text-gray-700 mb-1"
            >
              Nível de Risco Preliminar
            </label>
            <select
              id="select-nivel-risco-preliminar"
              data-testid="select-nivel-risco-preliminar"
              value={filtroNivelRisco === 'TODOS' ? novoNivelRisco : filtroNivelRisco}
              onChange={(e) => handleMudarNivelRiscoPreliminar(e.target.value)}
              className="w-full p-2 border border-gray-300 rounded text-sm bg-white font-medium"
            >
              <option value="BAIXO">BAIXO</option>
              <option value="MEDIO">MÉDIO</option>
              <option value="ALTO">ALTO</option>
              <option value="CRITICO">CRÍTICO</option>
            </select>
          </div>
          <button
            type="submit"
            className={`px-4 py-2 text-white text-xs font-bold rounded transition ${
              modoCriacaoAdmin === 'LAUDO_EMERGENCIA'
                ? 'bg-red-700 hover:bg-red-800'
                : 'bg-emerald-800 hover:bg-emerald-900'
            }`}
          >
            {modoCriacaoAdmin === 'LAUDO_EMERGENCIA'
              ? '🚨 Emitir Laudo de Emergência'
              : '+ Agendar e Delegar Vistoria'}
          </button>
        </div>

        {/* Campos extras quando o ADMIN seleciona "Emitir Laudo de Emergência (Ouvidoria)" */}
        {isAdmin && modoCriacaoAdmin === 'LAUDO_EMERGENCIA' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-red-100 bg-red-50/40 p-3 rounded-lg">
            <div>
              <label className="block text-xs font-bold text-red-900 mb-1">
                Patologia / Ocorrência Grave Constatada
              </label>
              <input
                type="text"
                placeholder="Ex: Risco iminente de desabamento de beiral"
                value={patologiaEmergenciaTipo}
                onChange={(e) => setPatologiaEmergenciaTipo(e.target.value)}
                className="w-full p-2 border border-red-300 rounded text-xs bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-red-900 mb-1">
                Resumo da Denúncia / Evidências Recebidas *
              </label>
              <input
                type="text"
                required
                placeholder="Descreva a denúncia grave recebida da Ouvidoria Cidadã..."
                value={resumoEmergencia}
                onChange={(e) => setResumoEmergencia(e.target.value)}
                className="w-full p-2 border border-red-300 rounded text-xs bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-red-900 mb-1">
                Medida Emergencial Determinada pelo ADMIN *
              </label>
              <input
                type="text"
                required
                placeholder="Ex: Isolamento imediato da calçada e escoramento..."
                value={recomendacaoEmergencia}
                onChange={(e) => setRecomendacaoEmergencia(e.target.value)}
                className="w-full p-2 border border-red-300 rounded text-xs bg-white"
              />
            </div>
          </div>
        )}
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Coluna Esquerda (5 cols): Lista de Vistorias com Filtros por Nível de Risco e Status */}
        <div className="lg:col-span-5 bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-4">
          <div className="flex flex-wrap justify-between items-center gap-2">
            <div>
              <h2 className="text-lg font-semibold text-gray-800">
                Vistorias Agendadas / Realizadas
              </h2>
              <p className="text-xs text-gray-500">
                Exibindo <strong>{vistoriasFiltradas.length}</strong> de{' '}
                <strong>{vistorias.length}</strong> vistoria(s)
              </p>
            </div>
            {(filtroNivelRisco !== 'TODOS' || filtroStatus !== 'TODOS') && (
              <button
                type="button"
                onClick={() => {
                  setFiltroNivelRisco('TODOS');
                  setFiltroStatus('TODOS');
                }}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline"
              >
                Mostrar todas ({vistorias.length})
              </button>
            )}
          </div>

          {/* Barra de Filtros da Lista de Vistorias (Nível de Risco e Status / Sincronização PWA) */}
          <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2.5">
            <div>
              <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                Filtrar por Nível de Risco Preliminar:
              </span>
              <div
                className="flex flex-wrap gap-1.5"
                role="group"
                aria-label="Filtro de Nível de Risco"
              >
                {(
                  [
                    { valor: 'TODOS', rotulo: 'Todos' },
                    { valor: 'BAIXO', rotulo: 'Baixo' },
                    { valor: 'MEDIO', rotulo: 'Médio' },
                    { valor: 'ALTO', rotulo: 'Alto' },
                    { valor: 'CRITICO', rotulo: 'Crítico' },
                  ] as const
                ).map((item) => {
                  const ativo = filtroNivelRisco === item.valor;
                  return (
                    <button
                      key={item.valor}
                      type="button"
                      data-testid={`filtro-risco-${item.valor.toLowerCase()}`}
                      onClick={() => setFiltroNivelRisco(item.valor)}
                      className={`px-2.5 py-1 rounded text-xs font-semibold transition ${
                        ativo
                          ? 'bg-slate-900 text-white shadow-sm'
                          : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {item.rotulo}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
                Status / Sincronização PWA:
              </span>
              <select
                aria-label="Filtrar por situação do laudo"
                value={filtroStatus}
                onChange={(e) => setFiltroStatus(e.target.value as FiltroStatusVistoria)}
                className="p-1 border border-slate-300 rounded text-xs bg-white font-medium text-slate-700"
              >
                <option value="TODOS">Todas as Vistorias</option>
                <option value="PLANEJADA">Agendadas / Ordens de Serviço (Sem Laudo)</option>
                <option value="EM_ANALISE">Sincronizadas Offline PWA (Em Revisão)</option>
                <option value="REALIZADA">Realizadas / Consolidadas (Com Laudo)</option>
              </select>
            </div>
          </div>

          {/* Itens da Lista de Vistorias */}
          <div className="divide-y divide-gray-100 max-h-[580px] overflow-y-auto pr-1">
            {vistoriasFiltradas.map((v) => {
              const possuiLaudo =
                v.status === 'REALIZADA' || v.status === 'EM_ANALISE' || Boolean(v.resumo);
              const selecionada = v.id === selectedVistoriaId;
              const pwaOffline = veioDeSincronizacaoPwa(v);
              const suspeitaDuplicata = codigosComPossivelDuplicidade.has(v.codigo);

              return (
                <div
                  key={v.id}
                  data-testid={`card-vistoria-${v.codigo}`}
                  className={`py-3.5 px-3 rounded-lg transition flex flex-col gap-2 ${
                    selecionada ? 'bg-blue-50/70 border border-blue-200' : 'hover:bg-gray-50'
                  }`}
                >
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-blue-100 text-blue-800">
                          {v.codigo}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded ${
                            v.status === 'EM_ANALISE'
                              ? 'bg-amber-100 text-amber-900 border border-amber-300'
                              : possuiLaudo
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {v.status === 'EM_ANALISE' ? 'EM REVISÃO (PWA)' : v.status}
                        </span>
                        {v.nivelRisco && (
                          <span
                            className={`text-xs px-2 py-0.5 rounded font-semibold ${badgeRiscoClasses(
                              v.nivelRisco,
                            )}`}
                          >
                            Risco: {v.nivelRisco}
                          </span>
                        )}
                        {v.homologada && (
                          <span className="text-[11px] px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold">
                            ✓ Aprovado/Consolidado
                          </span>
                        )}
                        {pwaOffline && !v.homologada && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-cyan-100 text-cyan-900 font-bold">
                            <IconSincronizarPwa size={11} />
                            <span>Sync Offline PWA</span>
                          </span>
                        )}
                        {suspeitaDuplicata && (
                          <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-red-100 text-red-800 font-bold">
                            <IconAdminRisco size={11} />
                            <span>Duplicidade 3G</span>
                          </span>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-gray-800 mt-1.5">
                        {obterNomeBem(v)}
                      </p>

                      <p className="text-xs text-gray-500 mt-0.5">
                        Responsável:{' '}
                        <strong className="text-gray-700">
                          {v.responsavelNome || 'Equipe Técnica SECMA'}
                        </strong>
                        {v.responsavelPerfil && (
                          <span className="ml-1 text-[10px] text-slate-500">
                            ({v.responsavelPerfil})
                          </span>
                        )}
                      </p>

                      <p className="text-xs text-gray-500 mt-0.5">
                        Agendada:{' '}
                        {v.agendadaEm
                          ? new Date(v.agendadaEm).toLocaleDateString('pt-BR')
                          : 'A definir'}
                        {v.realizadaEm && (
                          <span className="ml-2 text-emerald-700 font-medium">
                            · Realizada: {new Date(v.realizadaEm).toLocaleDateString('pt-BR')}
                          </span>
                        )}
                      </p>

                      {v.resumo && (
                        <p className="text-xs text-gray-600 mt-1 line-clamp-2 italic bg-gray-50 p-1.5 rounded border border-gray-100">
                          “{v.resumo}”
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Botões de Ação da Vistoria: Respeitando rigorosamente a Matriz RBAC (CONSULTOR / TECNICO / ADMIN) */}
                  <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                    {possuiLaudo && (
                      <button
                        type="button"
                        data-testid={`btn-visualizar-laudo-${v.codigo}`}
                        onClick={() => abrirVisualizacaoLaudo(v)}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-700 text-white text-xs font-semibold rounded hover:bg-emerald-800 transition"
                      >
                        <IconAdminDocumentos size={13} />
                        <span>Visualizar Laudo</span>
                      </button>
                    )}

                    {/* CONSULTOR: após consolidar no servidor, perde o direito de alterar livremente (anti-fraude) */}
                    {isConsultor && possuiLaudo ? (
                      <span
                        data-testid={`badge-bloqueio-consultor-${v.codigo}`}
                        title="Após sincronizado e consolidado no servidor central, o Consultor não pode alterar nem excluir o laudo (prevenção de fraudes em perícias)."
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-600 border border-slate-300 text-[11px] font-semibold rounded"
                      >
                        <IconCadeado size={13} />
                        <span>Consolidado no Servidor (Edição Bloqueada)</span>
                      </span>
                    ) : (
                      (!v.homologada || isAdmin) && (
                        <button
                          type="button"
                          data-testid={`btn-preencher-laudo-${v.codigo}`}
                          onClick={() => abrirPreenchimentoOuRevisaoQa(v)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded transition ${
                            possuiLaudo
                              ? 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-50'
                              : 'bg-blue-600 text-white hover:bg-blue-700'
                          }`}
                        >
                          <IconEditar size={13} />
                          <span>
                            {possuiLaudo
                              ? isAdmin
                                ? 'Revisar Matriz QA (ADMIN)'
                                : isTecnico
                                  ? 'Revisar / Complementar (TECNICO)'
                                  : 'Editar Laudo'
                              : 'Preencher Laudo'}
                          </span>
                        </button>
                      )
                    )}

                    {/* REMOVER: ADMIN (Irrestrito Soft Delete) e TECNICO (Permitido para erro/duplicidade não homologada com Auditoria); CONSULTOR bloqueado */}
                    {(isAdmin || (isTecnico && !v.homologada)) && (
                      <button
                        type="button"
                        data-testid={`btn-remover-vistoria-${v.codigo}`}
                        onClick={() => {
                          setVistoriaParaExcluir(v);
                          setMotivoExclusao(
                            suspeitaDuplicata
                              ? 'DUPLICIDADE_SINCRONIZACAO_PWA'
                              : 'LOCAL_INCORRETO_INVALIDO',
                          );
                          setJustificativaExclusao('');
                        }}
                        title="Remover laudo duplicado ou vistoria inválida (com registro imutável na Trilha de Auditoria)"
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 text-xs font-semibold rounded hover:bg-red-100 transition"
                      >
                        <IconLixeira size={13} />
                        <span>Remover</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}

            {vistoriasFiltradas.length === 0 && (
              <div className="text-center py-8 px-4 space-y-2">
                <p className="text-sm font-medium text-gray-600">
                  Nenhuma vistoria encontrada para o filtro selecionado (
                  {filtroNivelRisco !== 'TODOS' ? `Nível de Risco: ${filtroNivelRisco}` : 'Todos'}).
                </p>
                {(filtroNivelRisco !== 'TODOS' || filtroStatus !== 'TODOS') && (
                  <button
                    type="button"
                    onClick={() => {
                      setFiltroNivelRisco('TODOS');
                      setFiltroStatus('TODOS');
                    }}
                    className="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded hover:bg-slate-900"
                  >
                    Limpar Filtro e Ver Todas as Vistorias
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Coluna Direita (7 cols): Visualizador Oficial do Laudo Técnico OU Formulário de Preenchimento / Revisão QA */}
        <div className="lg:col-span-7">
          {vistoriaSelecionada && modoPainel === 'visualizar' ? (
            /* PAINEL DE VISUALIZAÇÃO COMPLETA DO LAUDO TÉCNICO */
            <div
              data-testid="painel-visualizar-laudo"
              className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-5"
            >
              <div className="flex flex-wrap justify-between items-start gap-3 border-b border-gray-200 pb-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                    Documento Técnico Oficial · SIP-MA
                  </span>
                  <h2 className="text-xl font-bold text-gray-900 mt-0.5">
                    Laudo Técnico de Vistoria — {vistoriaSelecionada.codigo}
                  </h2>
                  <p className="text-sm text-gray-600 font-medium">
                    Bem Cultural: <strong>{obterNomeBem(vistoriaSelecionada)}</strong>
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Responsável designado:{' '}
                    <strong>
                      {vistoriaSelecionada.responsavelNome || 'Corpo Técnico SECMA'}
                    </strong>
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {vistoriaSelecionada.homologada ? (
                    <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-900 text-xs font-bold border border-purple-200">
                      ✓ APROVADO / CONSOLIDADO NO HISTÓRICO
                    </span>
                  ) : vistoriaSelecionada.status === 'EM_ANALISE' ? (
                    <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold border border-amber-300">
                      📡 SINCRONIZADO DO PWA (EM REVISÃO QA)
                    </span>
                  ) : (
                    <span className="px-3 py-1 rounded-full bg-blue-100 text-blue-900 text-xs font-semibold border border-blue-200">
                      Aguardando Homologação / Consolidação
                    </span>
                  )}
                </div>
              </div>

              {/* Metadados Técnicos da Inspeção */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50 p-3.5 rounded-lg border border-slate-200 text-xs">
                <div>
                  <span className="text-gray-500 block">Status da Vistoria</span>
                  <strong className="text-gray-900 font-semibold">
                    {vistoriaSelecionada.status}
                  </strong>
                </div>
                <div>
                  <span className="text-gray-500 block">Nível de Risco</span>
                  <strong className="text-gray-900 font-semibold">
                    {vistoriaSelecionada.nivelRisco ?? 'Não informado'}
                  </strong>
                </div>
                <div>
                  <span className="text-gray-500 block">Situação de Conservação</span>
                  <strong className="text-gray-900 font-semibold">
                    {vistoriaSelecionada.situacaoConservacao ?? 'REGULAR'}
                  </strong>
                </div>
                <div>
                  <span className="text-gray-500 block">Data de Realização</span>
                  <strong className="text-gray-900 font-semibold">
                    {vistoriaSelecionada.realizadaEm
                      ? new Date(vistoriaSelecionada.realizadaEm).toLocaleString('pt-BR')
                      : 'Pendente'}
                  </strong>
                </div>
              </div>

              {/* Resumo da Inspeção */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  1. Resumo da Inspeção Predial / Patrimonial
                </h3>
                <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200 text-sm text-gray-800 whitespace-pre-wrap">
                  {vistoriaSelecionada.resumo ? (
                    vistoriaSelecionada.resumo
                  ) : (
                    <span className="italic text-gray-400">
                      Nenhum resumo registrado para esta vistoria.
                    </span>
                  )}
                </div>
              </div>

              {/* Recomendação Técnica */}
              <div className="space-y-1.5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  2. Recomendação Técnica de Preservação / Intervenção
                </h3>
                <div className="p-3.5 bg-emerald-50/60 rounded-lg border border-emerald-200 text-sm text-gray-800 whitespace-pre-wrap">
                  {vistoriaSelecionada.recomendacao ? (
                    vistoriaSelecionada.recomendacao
                  ) : (
                    <span className="italic text-gray-400">
                      Nenhuma recomendação técnica registrada.
                    </span>
                  )}
                </div>
              </div>

              {/* Matriz de Patologias Constatadas */}
              <div className="space-y-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                  3. Matriz de Patologias Constatadas ({patologiasVisualizacao.length})
                </h3>
                {patologiasVisualizacao.length > 0 ? (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-100 text-gray-700 uppercase">
                        <tr>
                          <th className="py-2 px-3">Tipo de Patologia</th>
                          <th className="py-2 px-3">Severidade</th>
                          <th className="py-2 px-3">Descrição Técnica</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {patologiasVisualizacao.map((pat, idx) => (
                          <tr key={idx} className="bg-white">
                            <td className="py-2 px-3 font-semibold text-gray-900">{pat.tipo}</td>
                            <td className="py-2 px-3">
                              <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-800 font-semibold">
                                {pat.severidade}
                              </span>
                            </td>
                            <td className="py-2 px-3 text-gray-700">{pat.descricao}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-xs text-gray-500 italic p-3 bg-gray-50 rounded border border-gray-200">
                    Nenhuma patologia estrutural específica anexada a este laudo.
                  </p>
                )}
              </div>

              {/* Documentos e Fotografias Anexadas */}
              {documentosVistoriaSelecionada.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-gray-700">
                    4. Fotografias e Anexos do Laudo ({documentosVistoriaSelecionada.length})
                  </h3>
                  <ul className="divide-y divide-gray-200 border border-gray-200 rounded-lg text-xs">
                    {documentosVistoriaSelecionada.map((doc) => (
                      <li key={doc.id ?? doc.nomeArquivo} className="p-2.5 flex justify-between">
                        <span className="font-medium text-gray-800">{doc.titulo}</span>
                        <span className="text-gray-500">{doc.nomeArquivo}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Rodapé de Ações do Visualizador de Laudo */}
              <div className="flex flex-wrap justify-between items-center gap-3 pt-4 border-t border-gray-200">
                <button
                  type="button"
                  onClick={() => setSelectedVistoriaId(null)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-900"
                >
                  <IconSetaEsquerda size={14} />
                  <span>Fechar Visualização</span>
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {!isConsultor && (!vistoriaSelecionada.homologada || isAdmin) && (
                    <button
                      type="button"
                      onClick={() => abrirPreenchimentoOuRevisaoQa(vistoriaSelecionada)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded hover:bg-blue-700"
                    >
                      <IconEditar size={14} />
                      <span>
                        {isAdmin
                          ? 'Editar Matriz de Patologias / QA (ADMIN)'
                          : 'Revisar / Complementar Laudo (TECNICO)'}
                      </span>
                    </button>
                  )}

                  {podeRevisarOuHomologar &&
                    !vistoriaSelecionada.homologada &&
                    (vistoriaSelecionada.status === 'REALIZADA' ||
                      vistoriaSelecionada.status === 'EM_ANALISE') && (
                      <button
                        type="button"
                        onClick={() => void handleHomologarLaudo(vistoriaSelecionada.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-purple-700 text-white text-xs font-semibold rounded hover:bg-purple-800"
                      >
                        <IconEscudoOuvidoria size={14} />
                        <span>Aprovar / Consolidar no Histórico do Bem</span>
                      </button>
                    )}

                  {(isAdmin || (isTecnico && !vistoriaSelecionada.homologada)) && (
                    <button
                      type="button"
                      onClick={() => {
                        setVistoriaParaExcluir(vistoriaSelecionada);
                        setJustificativaExclusao('');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-50 text-red-700 border border-red-200 text-xs font-semibold rounded hover:bg-red-100"
                    >
                      <IconLixeira size={14} />
                      <span>Remover Laudo (Auditoria)</span>
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 bg-white text-gray-700 text-xs font-semibold rounded hover:bg-gray-50"
                  >
                    <IconImprimir size={14} />
                    <span>Imprimir</span>
                  </button>
                </div>
              </div>
            </div>
          ) : vistoriaSelecionada && modoPainel === 'preencher' ? (
            /* FORMULÁRIO DE PREENCHIMENTO DE CAMPO E REVISÃO QA DA MATRIZ DE PATOLOGIAS (ADMIN) */
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 space-y-4">
              <div className="flex flex-wrap justify-between items-center gap-2 border-b border-gray-100 pb-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                    Vistoria Selecionada: {vistoriaSelecionada.codigo}
                  </span>
                  <h2 className="text-lg font-semibold text-gray-800">
                    {isAdmin && (vistoriaSelecionada.resumo || vistoriaSelecionada.status === 'EM_ANALISE')
                      ? 'Revisão de QA do Laudo e Edição da Matriz de Patologias (ADMIN)'
                      : 'Preenchimento de Laudo Técnico'}
                  </h2>
                  <p className="text-xs text-gray-500">
                    Bem Cultural: <strong>{obterNomeBem(vistoriaSelecionada)}</strong>
                  </p>
                </div>
                {(vistoriaSelecionada.status === 'REALIZADA' ||
                  vistoriaSelecionada.status === 'EM_ANALISE' ||
                  vistoriaSelecionada.resumo) && (
                  <button
                    type="button"
                    onClick={() => setModoPainel('visualizar')}
                    className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-xs font-semibold hover:bg-emerald-100"
                  >
                    <IconAdminDocumentos size={13} />
                    <span>Ver Laudo Formatado</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Situação de Conservação Constatada
                  </label>
                  <select
                    value={situacaoConservacaoLaudo}
                    onChange={(e) => setSituacaoConservacaoLaudo(e.target.value)}
                    className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
                  >
                    <option value="BOM">BOM</option>
                    <option value="REGULAR">REGULAR</option>
                    <option value="RUIM">RUIM</option>
                    <option value="PRECARIO">PRECÁRIO</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-gray-700 mb-1">
                    Nível de Risco Constatado no Laudo
                  </label>
                  <select
                    value={nivelRiscoLaudo}
                    onChange={(e) => setNivelRiscoLaudo(e.target.value as NivelRisco)}
                    className="w-full p-2 border border-gray-300 rounded text-xs bg-white"
                  >
                    <option value="BAIXO">BAIXO</option>
                    <option value="MEDIO">MÉDIO</option>
                    <option value="ALTO">ALTO</option>
                    <option value="CRITICO">CRÍTICO</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Resumo da Inspeção <span className="text-red-600">* (Obrigatório)</span>
                </label>
                <textarea
                  required
                  value={resumo}
                  onChange={(e) => {
                    setResumo(e.target.value);
                    if (erroValidacaoLaudo) setErroValidacaoLaudo(null);
                  }}
                  className={`w-full mt-1 p-2.5 border rounded text-sm focus:ring-blue-500 ${
                    erroValidacaoLaudo && !resumo.trim()
                      ? 'border-red-500 bg-red-50/30'
                      : 'border-gray-300'
                  }`}
                  rows={3}
                  placeholder="Descreva obrigatoriamente o estado geral da estrutura, alvenaria, cobertura e elementos artísticos inspecionados..."
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-700">
                  Recomendação Técnica <span className="text-red-600">* (Obrigatório)</span>
                </label>
                <textarea
                  required
                  value={recomendacao}
                  onChange={(e) => {
                    setRecomendacao(e.target.value);
                    if (erroValidacaoLaudo) setErroValidacaoLaudo(null);
                  }}
                  className={`w-full mt-1 p-2.5 border rounded text-sm focus:ring-blue-500 ${
                    erroValidacaoLaudo && !recomendacao.trim()
                      ? 'border-red-500 bg-red-50/30'
                      : 'border-gray-300'
                  }`}
                  rows={3}
                  placeholder="Informe obrigatoriamente as medidas de escoramento, conservação preventiva ou restauro recomendadas..."
                />
              </div>

              {/* 2. MATRIZ DE PATOLOGIAS (Com edição inline de classificações técnicas pelo ADMIN) */}
              <div className="p-3.5 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-bold text-gray-700 uppercase">
                    Matriz de Anomalias / Patologias (JSON)
                  </h3>
                  {isAdmin && patologias.length > 0 && (
                    <span className="text-[11px] font-semibold text-blue-800">
                      💡 QA ADMIN: Você pode editar diretamente os apontamentos abaixo (ex: alterar
                      severidade ou classificação).
                    </span>
                  )}
                </div>

                {/* Lista editável da Matriz de Patologias já registradas */}
                {patologias.length > 0 && (
                  <div className="space-y-2">
                    {patologias.map((p, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 bg-white rounded-lg border border-gray-200 grid grid-cols-1 sm:grid-cols-12 gap-2 items-center text-xs"
                      >
                        <div className="sm:col-span-4">
                          <label className="block text-[10px] font-bold text-gray-500 uppercase">
                            Classificação / Tipo
                          </label>
                          <input
                            type="text"
                            value={p.tipo}
                            onChange={(e) =>
                              handleEditarItemPatologia(idx, 'tipo', e.target.value)
                            }
                            className="w-full p-1.5 border border-gray-300 rounded text-xs font-semibold text-gray-900"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[10px] font-bold text-gray-500 uppercase">
                            Severidade
                          </label>
                          <select
                            value={p.severidade}
                            onChange={(e) =>
                              handleEditarItemPatologia(idx, 'severidade', e.target.value)
                            }
                            className="w-full p-1.5 border border-gray-300 rounded text-xs bg-white font-semibold"
                          >
                            <option value="BAIXA">BAIXA</option>
                            <option value="MEDIA">MÉDIA</option>
                            <option value="ALTA">ALTA</option>
                            <option value="CRITICA">CRÍTICA</option>
                          </select>
                        </div>
                        <div className="sm:col-span-4">
                          <label className="block text-[10px] font-bold text-gray-500 uppercase">
                            Descrição Técnica
                          </label>
                          <input
                            type="text"
                            value={p.descricao}
                            onChange={(e) =>
                              handleEditarItemPatologia(idx, 'descricao', e.target.value)
                            }
                            className="w-full p-1.5 border border-gray-300 rounded text-xs text-gray-800"
                          />
                        </div>
                        <div className="sm:col-span-1 flex justify-end pt-3">
                          <button
                            type="button"
                            onClick={() => handleRemoverPatologia(idx)}
                            className="text-red-600 hover:text-red-800 font-bold text-xs"
                            title="Remover apontamento da matriz"
                          >
                            ✕
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Inclusão de nova linha na Matriz de Patologias */}
                <div className="pt-2 border-t border-gray-200 space-y-2">
                  <span className="block text-[11px] font-semibold text-gray-600">
                    Adicionar novo apontamento à Matriz de Patologias:
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      placeholder="Tipo (ex: Fissura estrutural grave, Desprendimento de azulejos)"
                      value={novaPatologia.tipo}
                      onChange={(e) =>
                        setNovaPatologia({ ...novaPatologia, tipo: e.target.value })
                      }
                      className="p-1.5 border border-gray-300 rounded text-xs bg-white"
                    />
                    <select
                      value={novaPatologia.severidade}
                      onChange={(e) =>
                        setNovaPatologia({
                          ...novaPatologia,
                          severidade: e.target.value as Patologia['severidade'],
                        })
                      }
                      className="p-1.5 border border-gray-300 rounded text-xs bg-white"
                    >
                      <option value="BAIXA">Baixa</option>
                      <option value="MEDIA">Média</option>
                      <option value="ALTA">Alta</option>
                      <option value="CRITICA">Crítica</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    placeholder="Descrição detalhada da patologia constatada"
                    value={novaPatologia.descricao}
                    onChange={(e) =>
                      setNovaPatologia({ ...novaPatologia, descricao: e.target.value })
                    }
                    className="w-full p-1.5 border border-gray-300 rounded text-xs bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleAddPatologia}
                    className="w-full py-1.5 bg-gray-800 text-white text-xs font-semibold rounded hover:bg-gray-900"
                  >
                    + Adicionar Patologia à Matriz
                  </button>
                </div>
              </div>

              {/* Controle de Status de Sincronização Offline PWA (Exclusivo ADMIN) */}
              {isAdmin && (
                <div className="p-3.5 bg-amber-50/80 border border-amber-300 rounded-lg space-y-2">
                  <div className="flex items-start gap-2.5">
                    <input
                      id="chk-consolidar-laudo-pwa"
                      type="checkbox"
                      checked={consolidarNoHistorico}
                      onChange={(e) => setConsolidarNoHistorico(e.target.checked)}
                      className="mt-0.5 h-4 w-4 rounded border-amber-400 text-emerald-800"
                    />
                    <label
                      htmlFor="chk-consolidar-laudo-pwa"
                      className="text-xs text-amber-950 cursor-pointer"
                    >
                      <span className="font-bold block">
                        ✓ Alterar status de “Em Revisão” para “Aprovado / Consolidado” (ADMIN QA)
                      </span>
                      Integra oficialmente este laudo (e as correções na Matriz de Patologias) ao
                      histórico definitivo do Bem Cultural.
                    </label>
                  </div>
                </div>
              )}

              {/* Upload de Fotos e Relatórios (Zero Bytea) */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">
                  Anexo de Fotos / Laudo Assinado
                </label>
                <FileUploadZone
                  vistoriaId={selectedVistoriaId ?? undefined}
                  categoria="RELATORIO_VISTORIA"
                  onUploadSuccess={(doc) => {
                    setDocumentosAnexados([...documentosAnexados, doc]);
                    setDocumentosVistoriaSelecionada((prev) => [...prev, doc]);
                  }}
                />
                {documentosAnexados.length > 0 && (
                  <div className="mt-2 text-xs text-green-700 font-medium">
                    {documentosAnexados.length} documento(s) anexado(s) com sucesso.
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => {
                    setErroValidacaoLaudo(null);
                    setSelectedVistoriaId(null);
                  }}
                  className="px-3 py-1.5 text-xs font-semibold text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  data-testid="btn-registrar-laudo"
                  onClick={() => void handleSalvarLaudoOuRevisaoQa()}
                  className="px-4 py-2 bg-green-600 text-white text-xs font-semibold rounded hover:bg-green-700 shadow-sm"
                >
                  {!online
                    ? 'Salvar Laudo Offline (IndexedDB)'
                    : isAdmin && consolidarNoHistorico
                      ? 'Salvar Matriz QA e Aprovar/Consolidar (ADMIN)'
                      : 'Registrar Laudo Técnico'}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-gray-50 border border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center text-center text-gray-500 text-sm h-full min-h-[280px]">
              <span className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-sm">
                <IconAdminVistorias size={22} />
              </span>
              <p className="font-semibold text-gray-700">
                Nenhuma vistoria selecionada no momento
              </p>
              <p className="text-xs text-gray-500 mt-1.5 max-w-md leading-relaxed">
                Clique em{' '}
                <strong className="inline-flex items-center gap-1 align-middle text-gray-700">
                  “<IconAdminDocumentos size={13} className="text-emerald-700" />
                  <span>Visualizar Laudo</span>”
                </strong>{' '}
                para ler o parecer completo,{' '}
                <strong className="inline-flex items-center gap-1 align-middle text-gray-700">
                  “<IconEditar size={13} className="text-amber-700" />
                  <span>Revisar Matriz QA (ADMIN)</span>”
                </strong>{' '}
                para corrigir classificações de patologias e consolidar laudos vindos do modo
                offline PWA, ou{' '}
                <strong className="inline-flex items-center gap-1 align-middle text-gray-700">
                  “<IconLixeira size={13} className="text-red-700" />
                  <span>Remover</span>”
                </strong>{' '}
                para descartar duplicidades com auditoria.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
