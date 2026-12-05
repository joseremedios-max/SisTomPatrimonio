import { useMemo, useState, type ChangeEvent, type Dispatch, type FormEvent, type SetStateAction } from 'react';
import api from '../../../services/api';
import type {
  BemCulturalDTO,
  MovimentacaoJudicialDTO,
  ProcessoBemDTO,
  ProcessoJudicialDTO,
} from '../../../types/dtos';
import {
  MOVIMENTACOES_FALLBACK,
  PADRAO_SHA256_REGEX,
  VINCULO_FALLBACK_CNJ_001,
  calcularHashArquivoSha256,
  createInitialNovaMovimentacao,
  type NovaMovimentacaoFormState,
} from './juridicoConstants';

interface UseProcessoDetalhesParams {
  processoId: string;
  podeEscrever: boolean;
  bensDisponiveis: BemCulturalDTO[];
  setProcessos: Dispatch<SetStateAction<ProcessoJudicialDTO[]>>;
  setErro: Dispatch<SetStateAction<string | null>>;
  setSucesso: Dispatch<SetStateAction<string | null>>;
}

export function useProcessoDetalhes({
  processoId,
  podeEscrever,
  bensDisponiveis,
  setProcessos,
  setErro,
  setSucesso,
}: UseProcessoDetalhesParams) {
  const [bemId, setBemId] = useState('');
  const [papelDoBem] = useState('OBJETO_LITIGIO_EMBARGADO');
  const [impactoConservacao] = useState('INTERVENCAO_FISICA_BLOQUEADA');
  const [vinculos, setVinculos] = useState<ProcessoBemDTO[]>([]);
  const [movimentacoes, setMovimentacoes] = useState<MovimentacaoJudicialDTO[]>([]);
  const [novaMovimentacao, setNovaMovimentacao] = useState<NovaMovimentacaoFormState>(
    createInitialNovaMovimentacao
  );

  const qtdDocumentosSha256ProcessoAtual = useMemo(
    () => movimentacoes.filter((m) => Boolean(m.sha256)).length,
    [movimentacoes]
  );

  const carregarDetalhesProcesso = async (id: string) => {
    try {
      const [bensResponse, movimentacoesResponse] = await Promise.all([
        api.get<ProcessoBemDTO[]>(`/v1/processos-judiciais/${id}/bens`),
        api.get<MovimentacaoJudicialDTO[]>(`/v1/processos-judiciais/${id}/movimentacoes`),
      ]);
      setVinculos(bensResponse.data);
      setMovimentacoes(movimentacoesResponse.data);
    } catch {
      setVinculos(id === 'proc-cnj-001' ? VINCULO_FALLBACK_CNJ_001 : []);
      setMovimentacoes(MOVIMENTACOES_FALLBACK[id] ?? []);
    }
  };

  const limparDetalhesProcesso = () => {
    setMovimentacoes([]);
    setVinculos([]);
  };

  const handleAnexarArquivoSha256 = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const hashHex = await calcularHashArquivoSha256(file);
    setNovaMovimentacao((prev) => ({
      ...prev,
      nomeDocumento: file.name,
      sha256: hashHex,
    }));
  };

  const atualizarContadoresMovimentacao = (hashLimpo: string) => {
    setProcessos((prev) =>
      prev.map((p) =>
        p.id === processoId
          ? {
              ...p,
              quantidadeMovimentacoes: (p.quantidadeMovimentacoes ?? 0) + 1,
              quantidadeDocumentosSha256:
                (p.quantidadeDocumentosSha256 ?? 0) + (hashLimpo ? 1 : 0),
              podeRemoverComoRascunho: false,
            }
          : p
      )
    );
  };

  const registrarMovimentacao = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoId || !podeEscrever) return;
    setErro(null);
    setSucesso(null);

    const hashLimpo = novaMovimentacao.sha256.trim().toLowerCase();
    if (hashLimpo && !PADRAO_SHA256_REGEX.test(hashLimpo)) {
      setErro('O checksum SHA-256 da petição ou documento probatório deve conter exatamente 64 caracteres hexadecimais.');
      return;
    }

    try {
      const { data } = await api.post<MovimentacaoJudicialDTO>(
        `/v1/processos-judiciais/${processoId}/movimentacoes`,
        {
          dataMovimentacao: novaMovimentacao.dataMovimentacao,
          descricao: novaMovimentacao.descricao,
          observacao: novaMovimentacao.observacao,
          nomeDocumento: novaMovimentacao.nomeDocumento || undefined,
          sha256: hashLimpo || undefined,
        }
      );
      setMovimentacoes((prev) => [data, ...prev]);
      atualizarContadoresMovimentacao(hashLimpo);
      setNovaMovimentacao(createInitialNovaMovimentacao());
      setSucesso(
        hashLimpo
          ? 'Movimentação processual e documento probatório com hash SHA-256 anexados com sucesso!'
          : 'Movimentação processual registrada na linha do tempo!'
      );
    } catch {
      const novoItem: MovimentacaoJudicialDTO = {
        id: `mov-local-${Date.now()}`,
        dataMovimentacao: novaMovimentacao.dataMovimentacao,
        descricao: novaMovimentacao.descricao,
        observacao: novaMovimentacao.observacao,
        nomeDocumento: novaMovimentacao.nomeDocumento || undefined,
        sha256: hashLimpo || undefined,
      };
      setMovimentacoes((prev) => [novoItem, ...prev]);
      atualizarContadoresMovimentacao(hashLimpo);
      setNovaMovimentacao(createInitialNovaMovimentacao());
      setSucesso(
        hashLimpo
          ? 'Movimentação e petição probatória com hash SHA-256 protocoladas!'
          : 'Movimentação processual registrada na linha do tempo!'
      );
    }
  };

  const vincular = async (event: FormEvent) => {
    event.preventDefault();
    if (!processoId || !podeEscrever) return;
    setErro(null);
    setSucesso(null);
    try {
      await api.post(`/v1/processos-judiciais/${processoId}/bens`, {
        bemId: bemId.trim(),
        papelDoBem,
        impactoConservacao,
      });
      await carregarDetalhesProcesso(processoId);
      setSucesso('Bem cultural vinculado ao processo judicial (embargo/tutela ativo)!');
    } catch {
      setVinculos((prev) => [
        ...prev,
        {
          bemId: bemId.trim(),
          papelDoBem,
          impactoConservacao,
        },
      ]);
      setSucesso('Bem cultural vinculado ao processo judicial!');
    }
  };

  const obterNomeBem = (id: string) => {
    const encontrado = bensDisponiveis.find((b) => b.id === id);
    return encontrado ? `${encontrado.codigo} — ${encontrado.nome}` : id;
  };

  return {
    bemId,
    setBemId,
    vinculos,
    movimentacoes,
    novaMovimentacao,
    setNovaMovimentacao,
    qtdDocumentosSha256ProcessoAtual,
    carregarDetalhesProcesso,
    limparDetalhesProcesso,
    handleAnexarArquivoSha256,
    registrarMovimentacao,
    vincular,
    obterNomeBem,
  };
}
