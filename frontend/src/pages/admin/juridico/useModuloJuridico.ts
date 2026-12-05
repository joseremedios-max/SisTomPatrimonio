import { useContext, useEffect, useMemo, useState } from 'react';
import api from '../../../services/api';
import { AuthContext } from '../../../context/AuthContext';
import type { BemCulturalDTO, PageDTO, ProcessoJudicialDTO } from '../../../types/dtos';
import { PROCESSOS_FALLBACK, type FiltroSigilo } from './juridicoConstants';
import { useProcessoCrud } from './useProcessoCrud';
import { useProcessoDetalhes } from './useProcessoDetalhes';

export function useModuloJuridico() {
  const { usuario } = useContext(AuthContext);
  const perfil = usuario?.perfil || 'TECNICO';

  // Matriz RBAC do Módulo de Processos Judiciais
  const isJuridico = perfil === 'JURIDICO';
  const isAdmin = perfil === 'ADMIN';
  const podeEscrever = isJuridico || isAdmin;
  const podeVerSegredoJustica = isJuridico || isAdmin;
  const isConsultivo = !podeEscrever; // TECNICO, CONSULTOR e LEITOR

  const [processos, setProcessos] = useState<ProcessoJudicialDTO[]>([]);
  const [bensDisponiveis, setBensDisponiveis] = useState<BemCulturalDTO[]>([]);
  const [processoId, setProcessoId] = useState('');

  // Filtros de pesquisa e governança
  const [buscaTexto, setBuscaTexto] = useState('');
  const [filtroFase, setFiltroFase] = useState('TODAS');
  const [filtroSigilo, setFiltroSigilo] = useState<FiltroSigilo>('TODOS');

  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  const detalhes = useProcessoDetalhes({
    processoId,
    podeEscrever,
    bensDisponiveis,
    setProcessos,
    setErro,
    setSucesso,
  });

  const selecionar = async (id: string | undefined, fonteProcessos?: ProcessoJudicialDTO[]) => {
    if (!id) return;
    const base = fonteProcessos ?? processos;
    const alvo = base.find((p) => p.id === id);
    if (alvo?.segredoJustica && !podeVerSegredoJustica) {
      setErro('Sigilo Legal (Segredo de Justiça): Processo oculto para perfis consultivos.');
      return;
    }

    setProcessoId(id);
    setErro(null);
    await detalhes.carregarDetalhesProcesso(id);
  };

  const carregarProcessos = async () => {
    try {
      const response = await api.get<ProcessoJudicialDTO[]>('/v1/processos-judiciais');
      const listaApi =
        Array.isArray(response.data) && response.data.length > 0 ? response.data : PROCESSOS_FALLBACK;
      setProcessos(listaApi);
      const visiveis = listaApi.filter((p) => podeVerSegredoJustica || !p.segredoJustica);
      if (visiveis.length > 0 && !processoId && visiveis[0].id) {
        await selecionar(visiveis[0].id, listaApi);
      }
    } catch {
      setProcessos(PROCESSOS_FALLBACK);
      const visiveis = PROCESSOS_FALLBACK.filter((p) => podeVerSegredoJustica || !p.segredoJustica);
      if (visiveis.length > 0 && !processoId && visiveis[0].id) {
        await selecionar(visiveis[0].id, PROCESSOS_FALLBACK);
      }
    }
  };

  useEffect(() => {
    void carregarProcessos();
    api
      .get<PageDTO<BemCulturalDTO>>('/v1/bens-culturais')
      .then((res) => {
        setBensDisponiveis(res.data.content);
        if (res.data.content.length > 0 && res.data.content[0].id) {
          detalhes.setBemId(res.data.content[0].id);
        }
      })
      .catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [podeVerSegredoJustica]);

  // Isolamento rigoroso de Segredo de Justiça para TECNICO, CONSULTOR e LEITOR
  const processosVisiveisPorPerfil = useMemo(() => {
    return processos.filter((p) => {
      if (p.classificacao === 'EXCLUIDO_ADMIN' || p.classificacao === 'EXCLUIDO_RASCUNHO') {
        return false;
      }
      if (!podeVerSegredoJustica && p.segredoJustica) {
        return false;
      }
      return true;
    });
  }, [processos, podeVerSegredoJustica]);

  const processosFiltrados = useMemo(() => {
    return processosVisiveisPorPerfil.filter((p) => {
      const termo = buscaTexto.trim().toLowerCase();
      const matchTexto =
        !termo ||
        p.numeroProcesso.toLowerCase().includes(termo) ||
        (p.assunto ?? '').toLowerCase().includes(termo) ||
        p.tribunal.toLowerCase().includes(termo) ||
        (p.varaComarca ?? '').toLowerCase().includes(termo);

      const matchFase = filtroFase === 'TODAS' || p.fase === filtroFase;
      const matchSigilo =
        filtroSigilo === 'TODOS' ||
        (filtroSigilo === 'SEGREDO_JUSTICA' && Boolean(p.segredoJustica)) ||
        (filtroSigilo === 'PUBLICOS' && !p.segredoJustica);

      return matchTexto && matchFase && matchSigilo;
    });
  }, [processosVisiveisPorPerfil, buscaTexto, filtroFase, filtroSigilo]);

  const processoSelecionado = useMemo(
    () => processosVisiveisPorPerfil.find((p) => p.id === processoId) ?? null,
    [processosVisiveisPorPerfil, processoId]
  );

  const processoAtualEhRascunhoRemovivel = useMemo(() => {
    if (!processoSelecionado) return false;
    return (
      processoSelecionado.fase === 'INICIAL' &&
      detalhes.movimentacoes.length === 0 &&
      detalhes.qtdDocumentosSha256ProcessoAtual === 0
    );
  }, [processoSelecionado, detalhes.movimentacoes, detalhes.qtdDocumentosSha256ProcessoAtual]);

  const totalSigilosos = useMemo(
    () => processosVisiveisPorPerfil.filter((p) => Boolean(p.segredoJustica)).length,
    [processosVisiveisPorPerfil]
  );

  const totalSolicitacoesExclusao = useMemo(
    () =>
      processosVisiveisPorPerfil.filter(
        (p) => p.solicitacaoExclusaoAdmin || p.classificacao === 'SOLICITA_EXCLUSAO'
      ).length,
    [processosVisiveisPorPerfil]
  );

  const crud = useProcessoCrud({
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
    limparDetalhesProcesso: detalhes.limparDetalhesProcesso,
  });

  return {
    perfil,
    isJuridico,
    isAdmin,
    podeEscrever,
    podeVerSegredoJustica,
    isConsultivo,
    bensDisponiveis,
    processoId,
    buscaTexto,
    setBuscaTexto,
    filtroFase,
    setFiltroFase,
    filtroSigilo,
    setFiltroSigilo,
    erro,
    setErro,
    sucesso,
    setSucesso,
    processosVisiveisPorPerfil,
    processosFiltrados,
    processoSelecionado,
    processoAtualEhRascunhoRemovivel,
    totalSigilosos,
    totalSolicitacoesExclusao,
    selecionar,
    ...crud,
    ...detalhes,
  };
}
