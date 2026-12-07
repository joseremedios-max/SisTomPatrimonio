import type { Dispatch, FormEvent, SetStateAction } from 'react';
import { Input } from '../../../components/ui/Input';
import { IconCadeado, IconEditar, IconSalvarLocal } from '../../../components/icons/SipmaIcons';
import type { ProcessoJudicialDTO } from '../../../types/dtos';
import { formatarMascaraCnj, type FormEdicaoProcessoState } from './juridicoConstants';

interface EditarProcessoModalProps {
  aberto: boolean;
  processoSelecionado: ProcessoJudicialDTO | null;
  isAdmin: boolean;
  formEdicao: FormEdicaoProcessoState;
  setFormEdicao: Dispatch<SetStateAction<FormEdicaoProcessoState>>;
  onFechar: () => void;
  onSalvar: (event: FormEvent) => Promise<void>;
}

export function EditarProcessoModal({
  aberto,
  processoSelecionado,
  isAdmin,
  formEdicao,
  setFormEdicao,
  onFechar,
  onSalvar,
}: EditarProcessoModalProps) {
  if (!aberto || !processoSelecionado) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-xl rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <IconEditar size={18} className="text-[#154348]" />
            <h3 className="font-serif text-base font-bold text-slate-900">
              {isAdmin
                ? 'Auditoria de Conformidade e Edição Processual (ADMIN)'
                : 'Editar Processo Judicial e Controle de Sigilo (JURIDICO)'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="rounded px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            Fechar
          </button>
        </div>

        <form onSubmit={onSalvar} className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-slate-700">Número CNJ *</label>
              <Input
                value={formEdicao.numeroProcesso}
                onChange={(e) =>
                  setFormEdicao({
                    ...formEdicao,
                    numeroProcesso: formatarMascaraCnj(e.target.value),
                  })
                }
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-slate-700">Fase Processual *</label>
              <select
                value={formEdicao.fase}
                onChange={(e) => setFormEdicao({ ...formEdicao, fase: e.target.value })}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
              >
                <option value="INICIAL">INICIAL</option>
                <option value="INSTRUCAO">INSTRUÇÃO</option>
                <option value="RECURSO">RECURSO</option>
                <option value="TRANSITO_EM_JULGADO">TRÂNSITO EM JULGADO</option>
                <option value="EXECUCAO">EXECUÇÃO</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-slate-700">Tribunal *</label>
              <Input
                value={formEdicao.tribunal}
                onChange={(e) => setFormEdicao({ ...formEdicao, tribunal: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-slate-700">Vara / Comarca</label>
              <Input
                value={formEdicao.varaComarca}
                onChange={(e) => setFormEdicao({ ...formEdicao, varaComarca: e.target.value })}
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-bold text-slate-700">Objeto / Assunto *</label>
            <Input
              value={formEdicao.assunto}
              onChange={(e) => setFormEdicao({ ...formEdicao, assunto: e.target.value })}
              required
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 font-bold text-amber-950">
            <input
              type="checkbox"
              checked={formEdicao.segredoJustica}
              onChange={(e) =>
                setFormEdicao({ ...formEdicao, segredoJustica: e.target.checked })
              }
              className="h-4 w-4 rounded border-amber-400"
            />
            <IconCadeado size={14} className="text-amber-800" />
            <span>
              Processo em Segredo de Justiça (Oculta imediatamente de TECNICO, CONSULTOR e LEITOR)
            </span>
          </label>

          {isAdmin && (
            <div>
              <label className="mb-1 block font-bold text-slate-700">
                Nota de Auditoria de Conformidade (Opcional)
              </label>
              <Input
                value={formEdicao.justificativa}
                onChange={(e) =>
                  setFormEdicao({ ...formEdicao, justificativa: e.target.value })
                }
                placeholder="Ex.: Verificada conformidade de sigilo pela Auditoria Interna SECMA"
              />
            </div>
          )}

          <div className="mt-4 flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onFechar}
              className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white hover:bg-emerald-900"
            >
              <IconSalvarLocal size={14} />
              <span>Salvar Alterações</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
