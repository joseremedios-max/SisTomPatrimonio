import type { Dispatch, FormEvent, SetStateAction } from 'react';
import { Input } from '../../../components/ui/Input';
import { IconAdminWizard, IconCadeado } from '../../../components/icons/SipmaIcons';
import {
  TIPOS_ACAO_LABELS,
  formatarMascaraCnj,
  type NovoProcessoFormState,
} from './juridicoConstants';

interface NovoProcessoFormProps {
  novoProcesso: NovoProcessoFormState;
  setNovoProcesso: Dispatch<SetStateAction<NovoProcessoFormState>>;
  onSubmit: (event: FormEvent) => Promise<void> | void;
}

export function NovoProcessoForm({
  novoProcesso,
  setNovoProcesso,
  onSubmit,
}: NovoProcessoFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <IconAdminWizard size={18} className="text-[#154348]" />
          <h2 className="font-serif text-base font-bold text-slate-900">
            Registrar Nova Ação Judicial, Embargo ou Liminar (Padrão CNJ)
          </h2>
        </div>
        <span className="text-[11px] font-semibold text-slate-500">
          Máscara CNJ obrigatória: <code>NNNNNNN-DD.AAAA.J.TR.OOOO</code>
        </span>
      </div>

      <div className="grid gap-3 md:grid-cols-6">
        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Número do Processo (Padrão CNJ) *
          </label>
          <Input
            value={novoProcesso.numeroProcesso}
            onChange={(e) =>
              setNovoProcesso({
                ...novoProcesso,
                numeroProcesso: formatarMascaraCnj(e.target.value),
              })
            }
            placeholder="0801234-55.2026.8.10.0001"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Tipo de Ação / Medida *
          </label>
          <select
            value={novoProcesso.tipoAcao}
            onChange={(e) => setNovoProcesso({ ...novoProcesso, tipoAcao: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            {Object.entries(TIPOS_ACAO_LABELS).map(([chave, label]) => (
              <option key={chave} value={chave}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Tribunal *</label>
          <Input
            value={novoProcesso.tribunal}
            onChange={(e) => setNovoProcesso({ ...novoProcesso, tribunal: e.target.value })}
            placeholder="TJMA / TRF1 / STJ"
            required
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Fase Processual *
          </label>
          <select
            value={novoProcesso.fase}
            onChange={(e) => setNovoProcesso({ ...novoProcesso, fase: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="INICIAL">INICIAL (Rascunho/Protocolo)</option>
            <option value="INSTRUCAO">INSTRUÇÃO</option>
            <option value="RECURSO">RECURSO</option>
            <option value="TRANSITO_EM_JULGADO">TRÂNSITO EM JULGADO</option>
            <option value="EXECUCAO">EXECUÇÃO / CUMPRIMENTO</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Vara / Comarca
          </label>
          <Input
            value={novoProcesso.varaComarca}
            onChange={(e) => setNovoProcesso({ ...novoProcesso, varaComarca: e.target.value })}
            placeholder="Vara de Interesses Difusos"
          />
        </div>

        <div className="md:col-span-3">
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Objeto da Ação / Litígio / Embargo *
          </label>
          <Input
            value={novoProcesso.assunto}
            onChange={(e) => setNovoProcesso({ ...novoProcesso, assunto: e.target.value })}
            placeholder="Ex.: Embargo judicial de reforma clandestina em casarão colonial tombado..."
            required
          />
        </div>

        <div className="md:col-span-2 flex items-center">
          <label className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-bold text-amber-950">
            <input
              type="checkbox"
              checked={novoProcesso.segredoJustica}
              onChange={(e) =>
                setNovoProcesso({ ...novoProcesso, segredoJustica: e.target.checked })
              }
              className="h-4 w-4 rounded border-amber-400 text-amber-700 focus:ring-amber-500"
            />
            <IconCadeado size={14} className="text-amber-800" />
            <span>Ativar Segredo de Justiça (Ocultar de Perfis Consultivos)</span>
          </label>
        </div>

        <div className="flex items-end">
          <button
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow transition hover:bg-emerald-900"
            type="submit"
          >
            <IconAdminWizard size={15} />
            <span>Autuar Processo</span>
          </button>
        </div>
      </div>
    </form>
  );
}
