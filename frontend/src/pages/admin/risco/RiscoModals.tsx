import type { FormEvent } from 'react';
import { Input } from '../../../components/ui/Input';
import type { BemCulturalDTO, OcorrenciaRiscoDTO } from '../../../types/dtos';
import {
  IconAdminRisco,
  IconEditar,
  IconLixeira,
  IconSalvarLocal,
} from '../../../components/icons/SipmaIcons';
import type { FormAlertaState, FormEdicaoState } from './riscoConstants';

interface RiscoModalsProps {
  isAdmin: boolean;
  isTecnico: boolean;
  podeEditarRisco: boolean;
  bens: BemCulturalDTO[];
  modalAlertaAberto: boolean;
  onFecharModalAlerta: () => void;
  formAlerta: FormAlertaState;
  onChangeFormAlerta: (next: FormAlertaState) => void;
  onSubmitAlerta: (event: FormEvent) => void;
  alvoEdicao: OcorrenciaRiscoDTO | null;
  onFecharModalEdicao: () => void;
  formEdicao: FormEdicaoState;
  onChangeFormEdicao: (next: FormEdicaoState) => void;
  onSubmitEdicao: (event: FormEvent) => void;
  alvoArquivar: OcorrenciaRiscoDTO | null;
  onFecharModalArquivar: () => void;
  justificativaArquivar: string;
  onChangeJustificativaArquivar: (value: string) => void;
  onSubmitArquivar: (event: FormEvent) => void;
}

export function RiscoModals({
  isAdmin,
  isTecnico,
  podeEditarRisco,
  bens,
  modalAlertaAberto,
  onFecharModalAlerta,
  formAlerta,
  onChangeFormAlerta,
  onSubmitAlerta,
  alvoEdicao,
  onFecharModalEdicao,
  formEdicao,
  onChangeFormEdicao,
  onSubmitEdicao,
  alvoArquivar,
  onFecharModalArquivar,
  justificativaArquivar,
  onChangeJustificativaArquivar,
  onSubmitArquivar,
}: RiscoModalsProps) {
  return (
    <>
      {/* Modal: Alerta Manual de Risco Extremo (Exclusivo ADMIN) */}
      {modalAlertaAberto && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                <IconAdminRisco size={18} className="text-red-700" />
                <span>Inserir Alerta Manual de Crise (ADMIN)</span>
              </h3>
              <button
                type="button"
                onClick={onFecharModalAlerta}
                className="text-xs font-bold text-slate-500"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={onSubmitAlerta} className="space-y-3 text-xs">
              <div>
                <label className="mb-1 block font-bold text-slate-700">Bem Cultural *</label>
                <select
                  value={formAlerta.bemId}
                  onChange={(e) => onChangeFormAlerta({ ...formAlerta, bemId: e.target.value })}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  required
                >
                  {bens.length > 0 ? (
                    bens.map((b) => (
                      <option key={b.id} value={b.id}>
                        {b.codigo} — {b.nome}
                      </option>
                    ))
                  ) : (
                    <option value="bem-slz-001">SLZ-MAT-001 — Casarão Colonial</option>
                  )}
                </select>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Nível de Risco *</label>
                  <select
                    value={formAlerta.nivelRisco}
                    onChange={(e) => onChangeFormAlerta({ ...formAlerta, nivelRisco: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="CRITICO">CRÍTICO (Prioridade Máxima)</option>
                    <option value="ALTO">ALTO</option>
                    <option value="MEDIO">MÉDIO</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Origem / Ofício *</label>
                  <Input
                    value={formAlerta.origemExterna}
                    onChange={(e) =>
                      onChangeFormAlerta({ ...formAlerta, origemExterna: e.target.value })
                    }
                    placeholder="Ex.: Vistoria Emergencial / Ofício Técnico nº 142"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Descrição da Emergência *
                </label>
                <textarea
                  rows={3}
                  value={formAlerta.descricao}
                  onChange={(e) => onChangeFormAlerta({ ...formAlerta, descricao: e.target.value })}
                  placeholder="Ex.: Risco estrutural ou infiltração severa identificada em fachada."
                  required
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onFecharModalAlerta}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800"
                >
                  Publicar Alerta Prioritário
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Intervenção Executiva (ADMIN) ou Validação Pericial (TECNICO) */}
      {alvoEdicao && podeEditarRisco && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                <IconEditar size={17} className="text-[#154348]" />
                <span>
                  {isAdmin ? 'Intervenção Executiva de Risco (ADMIN)' : 'Validação Pericial (TECNICO)'}
                </span>
              </h3>
              <button
                type="button"
                onClick={onFecharModalEdicao}
                className="text-xs font-bold text-slate-500"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={onSubmitEdicao} className="space-y-3 text-xs">
              <p className="rounded-xl bg-slate-50 p-3 font-bold text-slate-800">
                {alvoEdicao.protocolo} · {alvoEdicao.bemNome}
              </p>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block font-bold text-slate-700">Classificação de Risco</label>
                  <select
                    value={formEdicao.nivelRisco}
                    onChange={(e) => onChangeFormEdicao({ ...formEdicao, nivelRisco: e.target.value })}
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="BAIXO">BAIXO</option>
                    <option value="MEDIO">MÉDIO</option>
                    <option value="ALTO">ALTO</option>
                    <option value="CRITICO">CRÍTICO</option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block font-bold text-slate-700">Status da Ocorrência</label>
                  <select
                    value={formEdicao.statusTriagem}
                    onChange={(e) =>
                      onChangeFormEdicao({ ...formEdicao, statusTriagem: e.target.value })
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
                  >
                    <option value="ABERTO">ABERTO</option>
                    <option value="EM_ANALISE">EM ANÁLISE</option>
                    <option value="RESOLVIDO">RESOLVIDO (Mantém Histórico)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Situação de Conservação / Vulnerabilidade Física
                </label>
                <Input
                  value={formEdicao.situacaoConservacao}
                  onChange={(e) =>
                    onChangeFormEdicao({ ...formEdicao, situacaoConservacao: e.target.value })
                  }
                />
              </div>

              <div>
                <label className="mb-1 block font-bold text-slate-700">
                  Justificativa {isTecnico && formEdicao.statusTriagem === 'RESOLVIDO' && alvoEdicao.nivelRisco === 'CRITICO' ? '(Obrigatória — mín. 10 caracteres) *' : ''}
                </label>
                <textarea
                  rows={3}
                  value={formEdicao.justificativa}
                  onChange={(e) =>
                    onChangeFormEdicao({ ...formEdicao, justificativa: e.target.value })
                  }
                  placeholder={
                    isAdmin
                      ? 'Ex.: Elevado para Crítico devido à previsão de chuvas fortes na região.'
                      : 'Ex.: Escoramento emergencial e contenção da cobertura concluídos conforme laudo.'
                  }
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onFecharModalEdicao}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white hover:bg-emerald-900"
                >
                  <IconSalvarLocal size={14} />
                  <span>Salvar</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Descartar / Arquivar Falso Alerta (Exclusivo ADMIN) */}
      {alvoArquivar && isAdmin && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
              <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
                <IconLixeira size={17} className="text-red-700" />
                <span>Arquivar Falso Alerta e Encerrar Protocolo (ADMIN)</span>
              </h3>
              <button
                type="button"
                onClick={onFecharModalArquivar}
                className="text-xs font-bold text-slate-500"
              >
                Fechar
              </button>
            </div>

            <form onSubmit={onSubmitArquivar} className="space-y-3 text-xs">
              <p className="rounded-xl bg-slate-50 p-3 font-bold text-slate-800">
                {alvoArquivar.protocolo} · {alvoArquivar.bemNome}
              </p>
              <div>
                <label className="mb-1 block font-bold text-slate-800">
                  Justificativa do Arquivamento (Obrigatória — mín. 10 caracteres) *
                </label>
                <textarea
                  rows={3}
                  value={justificativaArquivar}
                  onChange={(e) => onChangeJustificativaArquivar(e.target.value)}
                  placeholder="Ex.: Confirmado em campo tratar-se de reforma devidamente autorizada pelo IPHAN."
                  required
                  className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={onFecharModalArquivar}
                  className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800"
                >
                  Confirmar Arquivamento
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
