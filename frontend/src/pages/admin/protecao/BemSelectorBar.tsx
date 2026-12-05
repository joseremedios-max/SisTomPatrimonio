import type { BemCulturalDTO } from '../../../types/dtos';
import { IconAzulejoColonial, IconSincronizarPwa } from '../../../components/icons/SipmaIcons';
import { formatarNatureza, formatarStatusBem } from '../../../utils/formatters';

type BemSelectorBarProps = {
  bens: BemCulturalDTO[];
  bemId: string;
  bemSelecionado?: BemCulturalDTO;
  onChangeBemId: (id: string) => void;
  onRefresh: () => void;
};

export function BemSelectorBar({
  bens,
  bemId,
  bemSelecionado,
  onChangeBemId,
  onRefresh,
}: BemSelectorBarProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <label
          htmlFor="seletor-bem-protecao"
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-900"
        >
          <IconAzulejoColonial size={17} className="text-[#0F2C3D]" />
          <span>Selecionar Bem Cultural para Instrução ou Consulta de Tombamento</span>
        </label>
        {bemSelecionado && (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-slate-100 px-3 py-1 font-mono font-bold text-slate-800">
              Código: {bemSelecionado.codigo}
            </span>
            <span
              className={`rounded-full px-3 py-1 font-bold uppercase ${
                bemSelecionado.status === 'TOMBADO' || bemSelecionado.status === 'PUBLICADO'
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-amber-100 text-amber-900'
              }`}
            >
              Status do Bem: {formatarStatusBem(bemSelecionado.status)}
            </span>
          </div>
        )}
      </div>

      <div className="mt-2 flex flex-wrap gap-2">
        <select
          id="seletor-bem-protecao"
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#0F2C3D] focus:bg-white focus:outline-none"
          value={bemId}
          onChange={(e) => onChangeBemId(e.target.value)}
        >
          {bens.map((bem) => (
            <option key={bem.id} value={bem.id}>
              {bem.codigo} — {bem.nome} ({formatarNatureza(bem.natureza)} · {formatarStatusBem(bem.status)})
            </option>
          ))}
        </select>
        <button
          type="button"
          onClick={onRefresh}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50"
        >
          <IconSincronizarPwa size={14} />
          <span>Atualizar Processos</span>
        </button>
      </div>
    </div>
  );
}
