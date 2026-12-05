import type { ChangeEvent, Dispatch, FormEvent, SetStateAction } from 'react';
import { Input } from '../../../components/ui/Input';
import {
  IconAdminWizard,
  IconAzulejoColonial,
  IconCadeado,
  IconEditar,
  IconEscudoOuvidoria,
  IconLixeira,
} from '../../../components/icons/SipmaIcons';
import type {
  BemCulturalDTO,
  MovimentacaoJudicialDTO,
  ProcessoBemDTO,
  ProcessoJudicialDTO,
} from '../../../types/dtos';
import type { ModoRemocao, NovaMovimentacaoFormState } from './juridicoConstants';
import { ProcessoMovimentacoesSection } from './ProcessoMovimentacoesSection';

interface ProcessoDetalhePanelProps {
  processoSelecionado: ProcessoJudicialDTO | null;
  podeEscrever: boolean;
  isJuridico: boolean;
  isAdmin: boolean;
  processoAtualEhRascunhoRemovivel: boolean;
  bensDisponiveis: BemCulturalDTO[];
  bemId: string;
  setBemId: (id: string) => void;
  vinculos: ProcessoBemDTO[];
  obterNomeBem: (id: string) => string;
  movimentacoes: MovimentacaoJudicialDTO[];
  qtdDocumentosSha256ProcessoAtual: number;
  novaMovimentacao: NovaMovimentacaoFormState;
  setNovaMovimentacao: Dispatch<SetStateAction<NovaMovimentacaoFormState>>;
  onAlternarSegredoJustica: (processo: ProcessoJudicialDTO) => Promise<void>;
  onAbrirModalEdicao: (processo: ProcessoJudicialDTO) => void;
  onAbrirModalRemocao: (modo: ModoRemocao) => void;
  onVincularBem: (event: FormEvent) => Promise<void>;
  onAnexarArquivoSha256: (event: ChangeEvent<HTMLInputElement>) => Promise<void>;
  onRegistrarMovimentacao: (event: FormEvent) => Promise<void>;
}

export function ProcessoDetalhePanel({
  processoSelecionado,
  podeEscrever,
  isJuridico,
  isAdmin,
  processoAtualEhRascunhoRemovivel,
  bensDisponiveis,
  bemId,
  setBemId,
  vinculos,
  obterNomeBem,
  movimentacoes,
  qtdDocumentosSha256ProcessoAtual,
  novaMovimentacao,
  setNovaMovimentacao,
  onAlternarSegredoJustica,
  onAbrirModalEdicao,
  onAbrirModalRemocao,
  onVincularBem,
  onAnexarArquivoSha256,
  onRegistrarMovimentacao,
}: ProcessoDetalhePanelProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-7">
      {processoSelecionado ? (
        <div className="space-y-6">
          {/* Cabeçalho do Processo Selecionado + Botões de Governança RBAC */}
          <div className="border-b border-slate-200 pb-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-lg font-bold text-slate-900">
                    {processoSelecionado.numeroProcesso}
                  </span>
                  {processoSelecionado.segredoJustica && (
                    <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                      <IconCadeado size={12} />
                      <span>SEGREDO DE JUSTIÇA ATIVO</span>
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-semibold text-slate-600">
                  {processoSelecionado.tribunal} — {processoSelecionado.varaComarca ?? 'Vara Estadual'} · Fase:{' '}
                  <strong className="text-slate-900">{processoSelecionado.fase}</strong>
                </p>
                <p className="mt-2 text-sm text-slate-800">{processoSelecionado.assunto}</p>
              </div>

              {/* Ações de Escrita, Sigilo e Remoção (Apenas JURIDICO e ADMIN) */}
              {podeEscrever && (
                <div className="flex flex-wrap items-center gap-2">
                  {/* Botão rápido de Segredo de Justiça */}
                  <button
                    type="button"
                    onClick={() => void onAlternarSegredoJustica(processoSelecionado)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                      processoSelecionado.segredoJustica
                        ? 'border-amber-400 bg-amber-100 text-amber-950 hover:bg-amber-200'
                        : 'border-slate-300 bg-slate-100 text-slate-800 hover:bg-amber-50'
                    }`}
                  >
                    <IconCadeado size={13} />
                    <span>
                      {processoSelecionado.segredoJustica
                        ? 'Desativar Segredo de Justiça'
                        : 'Ativar Segredo de Justiça'}
                    </span>
                  </button>

                  {/* Botão de Editar / Auditar Processo */}
                  <button
                    type="button"
                    onClick={() => onAbrirModalEdicao(processoSelecionado)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
                  >
                    <IconEditar size={13} />
                    <span>{isAdmin ? 'Auditar / Editar' : 'Editar Processo'}</span>
                  </button>

                  {/* Regras de Remoção por Perfil RBAC */}
                  {isJuridico && processoAtualEhRascunhoRemovivel && (
                    <button
                      type="button"
                      onClick={() => onAbrirModalRemocao('RASCUNHO_JURIDICO')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-100"
                    >
                      <IconLixeira size={13} />
                      <span>Remover Rascunho Inicial</span>
                    </button>
                  )}

                  {isJuridico && !processoAtualEhRascunhoRemovivel && (
                    <button
                      type="button"
                      onClick={() => onAbrirModalRemocao('SOLICITAR_ADMIN')}
                      title="Processos consolidados com movimentações ou documentos SHA-256 exigem intervenção do ADMIN para exclusão"
                      className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-100"
                    >
                      <IconEscudoOuvidoria size={13} />
                      <span>Solicitar Exclusão ao ADMIN</span>
                    </button>
                  )}

                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => onAbrirModalRemocao('SOFT_DELETE_ADMIN')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-red-400 bg-red-700 px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-red-800"
                    >
                      <IconLixeira size={13} />
                      <span>Exclusão Lógica (Soft Delete ADMIN)</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Bens Culturais Vinculados ao Processo (Relação N:N / Embargos) */}
          <div>
            <h3 className="mb-3 inline-flex items-center gap-2 font-serif text-sm font-bold text-slate-900">
              <IconAzulejoColonial size={16} className="text-amber-700" />
              <span>Bens Culturais Vinculados ao Litígio / Embargo (Relação N:N)</span>
            </h3>

            {podeEscrever && (
              <form onSubmit={onVincularBem} className="mb-3 grid gap-2 sm:grid-cols-3">
                {bensDisponiveis.length > 0 ? (
                  <select
                    value={bemId}
                    onChange={(event) => setBemId(event.target.value)}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:col-span-2"
                  >
                    {bensDisponiveis.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.codigo} — {b.nome}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="sm:col-span-2">
                    <Input
                      value={bemId}
                      onChange={(event) => setBemId(event.target.value)}
                      placeholder="Código ou UUID do bem cultural"
                      required
                    />
                  </div>
                )}
                <button
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-emerald-800 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-900"
                  type="submit"
                >
                  <IconAdminWizard size={14} />
                  <span>Vincular Bem</span>
                </button>
              </form>
            )}

            <ul className="space-y-2">
              {vinculos.map((vinculo) => (
                <li
                  key={vinculo.bemId}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs font-medium text-slate-800"
                >
                  <div className="flex items-center gap-2">
                    <IconAzulejoColonial size={16} className="text-amber-700" />
                    <span>{obterNomeBem(vinculo.bemId)}</span>
                  </div>
                  <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-900">
                    {vinculo.impactoConservacao ?? 'EMBARGO / TUTELA JUDICIAL ATIVA'}
                  </span>
                </li>
              ))}
              {vinculos.length === 0 && (
                <li className="text-xs text-slate-500">
                  Nenhum bem cultural vinculado diretamente a este processo até o momento.
                </li>
              )}
            </ul>
          </div>

          <ProcessoMovimentacoesSection
            podeEscrever={podeEscrever}
            movimentacoes={movimentacoes}
            qtdDocumentosSha256ProcessoAtual={qtdDocumentosSha256ProcessoAtual}
            novaMovimentacao={novaMovimentacao}
            setNovaMovimentacao={setNovaMovimentacao}
            onAnexarArquivoSha256={onAnexarArquivoSha256}
            onRegistrarMovimentacao={onRegistrarMovimentacao}
          />
        </div>
      ) : (
        <p className="py-12 text-center text-sm text-slate-500">
          Selecione um processo judicial na coluna ao lado para inspecionar os autos, bens vinculados e linha do tempo.
        </p>
      )}
    </section>
  );
}
