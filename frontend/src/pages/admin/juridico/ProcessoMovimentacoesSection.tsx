import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from 'react';
import { Input } from '../../../components/ui/Input';
import {
  IconAdminDocumentos,
  IconEscudoOuvidoria,
  IconRelogioHistorico,
  IconUploadArquivo,
} from '../../../components/icons/SipmaIcons';
import type { MovimentacaoJudicialDTO } from '../../../types/dtos';
import type { NovaMovimentacaoFormState } from './juridicoConstants';

interface ProcessoMovimentacoesSectionProps {
  podeEscrever: boolean;
  movimentacoes: MovimentacaoJudicialDTO[];
  qtdDocumentosSha256ProcessoAtual: number;
  novaMovimentacao: NovaMovimentacaoFormState;
  setNovaMovimentacao: Dispatch<SetStateAction<NovaMovimentacaoFormState>>;
  onAnexarArquivoSha256: (event: ChangeEvent<HTMLInputElement>) => Promise<void>;
  onRegistrarMovimentacao: (event: FormEvent) => Promise<void>;
}

export function ProcessoMovimentacoesSection({
  podeEscrever,
  movimentacoes,
  qtdDocumentosSha256ProcessoAtual,
  novaMovimentacao,
  setNovaMovimentacao,
  onAnexarArquivoSha256,
  onRegistrarMovimentacao,
}: ProcessoMovimentacoesSectionProps) {
  return (
    <div className="border-t border-slate-200 pt-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h3 className="inline-flex items-center gap-2 font-serif text-sm font-bold text-slate-900">
          <IconRelogioHistorico size={16} className="text-[#0F2C3D]" />
          <span>
            Linha do Tempo de Movimentações e Petições Probatórias (SHA-256)
          </span>
        </h3>
        <span className="text-[11px] font-semibold text-slate-500">
          {movimentacoes.length} movimentação(ões) · {qtdDocumentosSha256ProcessoAtual} doc(s) com Hash SHA-256
        </span>
      </div>

      {podeEscrever && (
        <form
          onSubmit={onRegistrarMovimentacao}
          className="mb-5 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
        >
          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-700">
                <IconRelogioHistorico size={12} />
                <span>Data da Movimentação *</span>
              </label>
              <Input
                type="date"
                value={novaMovimentacao.dataMovimentacao}
                onChange={(event) =>
                  setNovaMovimentacao({
                    ...novaMovimentacao,
                    dataMovimentacao: event.target.value,
                  })
                }
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-[11px] font-bold text-slate-700">
                Descrição da Decisão / Despacho / Petição *
              </label>
              <Input
                value={novaMovimentacao.descricao}
                onChange={(event) =>
                  setNovaMovimentacao({
                    ...novaMovimentacao,
                    descricao: event.target.value,
                  })
                }
                placeholder="Ex.: Juntada de Petição de Embargo de Obra com Laudo Técnico SECMA"
                required
              />
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] font-bold text-slate-700">
                <IconUploadArquivo size={12} />
                <span>Anexar Petição / Prova (Gera SHA-256)</span>
              </label>
              <input
                type="file"
                onChange={(e) => void onAnexarArquivoSha256(e)}
                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-700">
                Nome do Documento Probatório
              </label>
              <Input
                value={novaMovimentacao.nomeDocumento}
                onChange={(e) =>
                  setNovaMovimentacao({
                    ...novaMovimentacao,
                    nomeDocumento: e.target.value,
                  })
                }
                placeholder="Peticao_Embargo_PGE.pdf"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold text-slate-700">
                Hash de Integridade SHA-256 (64 hex)
              </label>
              <Input
                value={novaMovimentacao.sha256}
                onChange={(e) =>
                  setNovaMovimentacao({ ...novaMovimentacao, sha256: e.target.value })
                }
                placeholder="e3b0c44298fc1c149afbf4c8996fb924..."
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex-1">
              <Input
                value={novaMovimentacao.observacao}
                onChange={(event) =>
                  setNovaMovimentacao({
                    ...novaMovimentacao,
                    observacao: event.target.value,
                  })
                }
                placeholder="Observação complementar do Procurador Jurídico (opcional)"
              />
            </div>
            <button
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900"
              type="submit"
            >
              <IconAdminDocumentos size={14} />
              <span>Protocolar Movimentação</span>
            </button>
          </div>
        </form>
      )}

      <ol className="space-y-3">
        {movimentacoes.map((movimentacao) => (
          <li
            key={movimentacao.id ?? `${movimentacao.dataMovimentacao}-${movimentacao.descricao}`}
            className="rounded-xl border border-slate-200 border-l-4 border-l-emerald-700 bg-slate-50/70 p-3.5 text-xs"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <strong className="inline-flex items-center gap-1.5 font-bold text-slate-900">
                <IconRelogioHistorico size={13} className="text-emerald-800" />
                <span>{movimentacao.dataMovimentacao}</span>
              </strong>
              {movimentacao.sha256 && (
                <span className="inline-flex items-center gap-1 rounded-md border border-emerald-300 bg-emerald-100 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-900">
                  <IconEscudoOuvidoria size={11} />
                  <span>
                    {movimentacao.nomeDocumento ?? 'Petição'} · SHA-256:{' '}
                    {movimentacao.sha256.slice(0, 12)}...
                  </span>
                </span>
              )}
            </div>
            <p className="mt-1.5 font-medium text-slate-800">{movimentacao.descricao}</p>
            {movimentacao.observacao && (
              <p className="mt-1 text-slate-600">{movimentacao.observacao}</p>
            )}
          </li>
        ))}
        {movimentacoes.length === 0 && (
          <li className="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500">
            Nenhuma movimentação ou documento probatório registrado neste processo.
          </li>
        )}
      </ol>
    </div>
  );
}
