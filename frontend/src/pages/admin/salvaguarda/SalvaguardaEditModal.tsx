import type { FormEvent } from 'react';
import { IconSalvarLocal } from '../../../components/icons/SipmaIcons';
import { Input } from '../../../components/ui/Input';
import type { SalvaguardaDTO } from '../../../types/dtos';
import type { StatusCicloSalvaguarda } from './types';

interface SalvaguardaEditModalProps {
  planoEmEdicao: SalvaguardaDTO | null;
  isAdmin: boolean;
  editPlanoAcao: string;
  onChangeEditPlanoAcao: (value: string) => void;
  editObjetivoMetas: string;
  onChangeEditObjetivoMetas: (value: string) => void;
  editStatus: StatusCicloSalvaguarda;
  onChangeEditStatus: (value: StatusCicloSalvaguarda) => void;
  editDataInicio: string;
  onChangeEditDataInicio: (value: string) => void;
  editDataPrevisaoFim: string;
  onChangeEditDataPrevisaoFim: (value: string) => void;
  salvandoEdicao: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export function SalvaguardaEditModal({
  planoEmEdicao,
  isAdmin,
  editPlanoAcao,
  onChangeEditPlanoAcao,
  editObjetivoMetas,
  onChangeEditObjetivoMetas,
  editStatus,
  onChangeEditStatus,
  editDataInicio,
  onChangeEditDataInicio,
  editDataPrevisaoFim,
  onChangeEditDataPrevisaoFim,
  salvandoEdicao,
  onClose,
  onSubmit,
}: SalvaguardaEditModalProps) {
  if (!planoEmEdicao) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-edicao-salvaguarda"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={onSubmit}
        className="w-full max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              {isAdmin
                ? 'Supervisão e Validação de Diretrizes (ADMIN)'
                : 'Atualização de Metas e Ciclo de Vida (TECNICO)'}
            </span>
            <h3
              id="titulo-modal-edicao-salvaguarda"
              className="font-serif text-xl font-bold text-slate-900"
            >
              Editar Plano de Salvaguarda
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

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Plano de Ação Principal *
          </label>
          <textarea
            value={editPlanoAcao}
            onChange={(e) => onChangeEditPlanoAcao(e.target.value)}
            required
            className="min-h-20 w-full rounded-xl border border-slate-300 p-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Metas Alcançadas, Oficinas Realizadas e Parecer de Acompanhamento
          </label>
          <textarea
            value={editObjetivoMetas}
            onChange={(e) => onChangeEditObjetivoMetas(e.target.value)}
            className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
            placeholder="Registre o avanço das oficinas, entregas de inventário participativo ou motivo de inviabilidade..."
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Status do Ciclo de Vida
            </label>
            <select
              value={editStatus}
              onChange={(e) => onChangeEditStatus(e.target.value as StatusCicloSalvaguarda)}
              className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-bold"
            >
              <option value="PLANEJADO">PLANEJADO</option>
              <option value="ATIVO">ATIVO (Em Execução)</option>
              <option value="CONCLUIDO">CONCLUIDO (Metas Entregues)</option>
              <option value="CANCELADO">CANCELADO (Plano Inviabilizado)</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Início da Vigência
            </label>
            <Input
              type="date"
              value={editDataInicio}
              onChange={(e) => onChangeEditDataInicio(e.target.value)}
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Previsão de Fim
            </label>
            <Input
              type="date"
              value={editDataPrevisaoFim}
              onChange={(e) => onChangeEditDataPrevisaoFim(e.target.value)}
            />
          </div>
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
            disabled={salvandoEdicao}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-900 disabled:opacity-50"
          >
            <IconSalvarLocal size={14} />
            <span>{salvandoEdicao ? 'Salvando...' : 'Salvar Metas e Ciclo de Vida'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
