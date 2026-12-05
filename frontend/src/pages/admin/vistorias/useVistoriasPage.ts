import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { useAuth } from '../../../hooks/useAuth';
import { useVistoria } from '../../../hooks/useVistoria';
import api from '../../../services/api';
import type { BemCulturalDTO, DocumentoDTO, PageDTO, VistoriaDTO } from '../../../types/dtos';
import { useLaudoForm } from './useLaudoForm';
import { useOfflineLaudosQueue } from './useOfflineLaudosQueue';
import {
  extrairPatologiasDaVistoria,
  veioDeSincronizacaoPwa,
  type FiltroNivelRisco,
  type FiltroStatusVistoria,
  type ModoPainelVistoria,
} from './vistoriasTypes';

export function useVistoriasPage() {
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
  const [modoPainel, setModoPainel] = useState<ModoPainelVistoria>('preencher');
  const [bens, setBens] = useState<BemCulturalDTO[]>([]);

  // Filtros da lista de Vistorias Agendadas / Realizadas
  const [filtroNivelRisco, setFiltroNivelRisco] = useState<FiltroNivelRisco>('TODOS');
  const [filtroStatus, setFiltroStatus] = useState<FiltroStatusVistoria>('TODOS');

  const [documentosVistoriaSelecionada, setDocumentosVistoriaSelecionada] = useState<
    DocumentoDTO[]
  >([]);

  // Estados para REMOVER COM AUDITORIA APPEND-ONLY (Duplicidades PWA e Vistorias Inválidas)
  const [vistoriaParaExcluir, setVistoriaParaExcluir] = useState<VistoriaDTO | null>(null);
  const [motivoExclusao, setMotivoExclusao] = useState<string>('DUPLICIDADE_SINCRONIZACAO_PWA');
  const [justificativaExclusao, setJustificativaExclusao] = useState<string>('');

  const [mensagemOperacao, setMensagemOperacao] = useState<string | null>(null);
  const [erroValidacaoLaudo, setErroValidacaoLaudo] = useState<string | null>(null);

  const offlineQueue = useOfflineLaudosQueue({
    registrarLaudo,
    onMensagemOperacao: setMensagemOperacao,
  });

  const { atualizarFilaOffline } = offlineQueue;

  const vistoriaSelecionada = useMemo(
    () => vistorias.find((v) => v.id === selectedVistoriaId) ?? null,
    [vistorias, selectedVistoriaId],
  );

  // Detecta laudos sincronizados via Offline PWA aguardando revisão de QA do ADMIN
  const laudosPwaEmRevisao = useMemo(
    () =>
      vistorias.filter(
        (v) => v.status === 'EM_ANALISE' || (veioDeSincronizacaoPwa(v) && !v.homologada),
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

  useEffect(() => {
    void listarVistorias();
    void listarResponsaveis();
    void atualizarFilaOffline();
    api
      .get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais', { params: { size: 100 } })
      .then((res) => {
        setBens(res.data.content);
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

  const laudoForm = useLaudoForm({
    isConsultor,
    podeRevisarOuHomologar,
    perfilUsuario: usuario?.perfil,
    online: offlineQueue.online,
    selectedVistoriaId,
    vistoriaSelecionada,
    laudoOfflineEmEdicaoId: offlineQueue.laudoOfflineEmEdicaoId,
    setSelectedVistoriaId,
    setModoPainel,
    setLaudoOfflineEmEdicaoId: offlineQueue.setLaudoOfflineEmEdicaoId,
    setMensagemOperacao,
    setErroValidacaoLaudo,
    salvarNaFilaOffline: offlineQueue.salvarNaFilaOffline,
    registrarLaudo,
    revisarLaudoAdmin,
  });

  const abrirVisualizacaoLaudo = (vistoria: VistoriaDTO) => {
    setSelectedVistoriaId(vistoria.id ?? null);
    setModoPainel('visualizar');
    setErroValidacaoLaudo(null);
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

  return {
    usuario,
    isAdmin,
    isTecnico,
    isConsultor,
    podeRevisarOuHomologar,
    podeRemoverNoServidor,
    vistorias,
    responsaveis,
    loading,
    error,
    agendarVistoria,
    bens,
    selectedVistoriaId,
    setSelectedVistoriaId,
    modoPainel,
    setModoPainel,
    filtroNivelRisco,
    setFiltroNivelRisco,
    filtroStatus,
    setFiltroStatus,
    documentosVistoriaSelecionada,
    setDocumentosVistoriaSelecionada,
    vistoriaParaExcluir,
    setVistoriaParaExcluir,
    motivoExclusao,
    setMotivoExclusao,
    justificativaExclusao,
    setJustificativaExclusao,
    mensagemOperacao,
    setMensagemOperacao,
    erroValidacaoLaudo,
    setErroValidacaoLaudo,
    vistoriaSelecionada,
    laudosPwaEmRevisao,
    codigosComPossivelDuplicidade,
    vistoriasFiltradas,
    obterNomeBem,
    patologiasVisualizacao,
    abrirVisualizacaoLaudo,
    handleHomologarLaudo,
    handleConfirmarExclusaoAuditada,
    ...offlineQueue,
    ...laudoForm,
  };
}
