import type { FormEvent } from 'react';
import { IconEscudoOuvidoria, IconLixeira } from '../../../components/icons/SipmaIcons';
import type { SalvaguardaDTO } from '../../../types/dtos';

interface SalvaguardaSoftDeleteModalProps {
  planoParaSoftDelete: SalvaguardaDTO | null;
  usuarioEmail: string | undefined;
  motivoExclusaoAdmin: string;
  onChangeMotivoExclusaoAdmin: (value: string) => void;
  justificativaExclusaoAdmin: string;
  onChangeJustificativaExclusaoAdmin: (value: string) => void;
  executandoSoftDelete: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export function SalvaguardaSoftDeleteModal({
  planoParaSoftDelete,
  usuarioEmail,
  motivoExclusaoAdmin,
  onChangeMotivoExclusaoAdmin,
  justificativaExclusaoAdmin,
  onChangeJustificativaExclusaoAdmin,
  executandoSoftDelete,
  onClose,
  onSubmit,
}: SalvaguardaSoftDeleteModalProps) {
  if (!planoParaSoftDelete) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-soft-delete-salvaguarda"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={onSubmit}
        className="w-full max-w-xl space-y-4 rounded-2xl border border-red-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-red-100 pb-3">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-700">
              <IconEscudoOuvidoria size={14} />
              <span>Autoridade Exclusiva ADMIN · Soft Delete Auditado</span>
            </span>
            <h3
              id="titulo-modal-soft-delete-salvaguarda"
              className="mt-1 font-serif text-xl font-bold text-slate-900"
            >
              Excluir Administrativamente Plano de Salvaguarda
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            Fechar
          </button>
        </div>

        <div className="rounded-xl border border-red-200 bg-red-50/70 p-3.5 text-xs leading-relaxed text-red-950">
          <strong>Rastreabilidade Perpétua:</strong> O registro sofrerá{' '}
          <strong>Exclusão Lógica (Soft Delete)</strong> e ficará cravado na Trilha de Auditoria com
          seu e-mail (<code className="font-mono">{usuarioEmail}</code>), IP de origem e
          justificativa.
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Motivo da Exclusão Administrativa *
          </label>
          <select
            value={motivoExclusaoAdmin}
            onChange={(e) => onChangeMotivoExclusaoAdmin(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-semibold"
          >
            <option value="DUPLICIDADE_OU_TESTE">
              Cadastro Indevido (Registro de Teste ou Duplicidade)
            </option>
            <option value="SOLICITACAO_TECNICA_ERRO_CADASTRO">
              Atendimento à Solicitação de Erro Material do Técnico
            </option>
            <option value="DESCONFORMIDADE_DIRETRIZES_SECMA">
              Desconformidade com Diretrizes Estratégicas da SECMA
            </option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Justificativa Obrigatória para a Trilha de Auditoria (mín. 10 caracteres) *
          </label>
          <textarea
            value={justificativaExclusaoAdmin}
            onChange={(e) => onChangeJustificativaExclusaoAdmin(e.target.value)}
            required
            minLength={10}
            className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
            placeholder="Fundamente a exclusão administrativa para registro na Trilha de Auditoria..."
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={executandoSoftDelete}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-5 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50"
          >
            <IconLixeira size={14} />
            <span>
              {executandoSoftDelete
                ? 'Executando Soft Delete...'
                : 'Confirmar Exclusão Lógica Auditada'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
