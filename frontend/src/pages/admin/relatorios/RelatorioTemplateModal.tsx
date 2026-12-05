import type { FormEvent } from 'react';
import { Input } from '../../../components/ui/Input';
import { IconSalvarLocal } from '../../../components/icons/SipmaIcons';
import { OPCOES_CONSULTA } from './relatoriosFallback';

export interface FormTemplateRelatorio {
  nome: string;
  descricao: string;
  tipoConsulta: string;
}

interface RelatorioTemplateModalProps {
  open: boolean;
  editandoTemplateId: string | null;
  formTemplate: FormTemplateRelatorio;
  onChangeForm: (next: FormTemplateRelatorio) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export function RelatorioTemplateModal({
  open,
  editandoTemplateId,
  formTemplate,
  onChangeForm,
  onClose,
  onSubmit,
}: RelatorioTemplateModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="font-serif text-base font-bold text-slate-900">
            {editandoTemplateId ? 'Editar Template Oficial' : 'Novo Template Oficial (ADMIN)'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-slate-500"
          >
            Fechar
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 block font-bold text-slate-700">Nome do Template *</label>
            <Input
              value={formTemplate.nome}
              onChange={(e) => onChangeForm({ ...formTemplate, nome: e.target.value })}
              placeholder="Ex.: Risco Crítico Centro Histórico — 2026"
              required
            />
          </div>
          <div>
            <label className="mb-1 block font-bold text-slate-700">Tipo de Cruzamento</label>
            <select
              value={formTemplate.tipoConsulta}
              onChange={(e) => onChangeForm({ ...formTemplate, tipoConsulta: e.target.value })}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs"
            >
              {OPCOES_CONSULTA.filter((o) => o.value !== 'SEGREDO_JUSTICA_MOVIMENTACOES').map(
                (op) => (
                  <option key={op.value} value={op.value}>
                    {op.label}
                  </option>
                )
              )}
            </select>
          </div>
          <div>
            <label className="mb-1 block font-bold text-slate-700">Descrição</label>
            <Input
              value={formTemplate.descricao}
              onChange={(e) => onChangeForm({ ...formTemplate, descricao: e.target.value })}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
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
  );
}

