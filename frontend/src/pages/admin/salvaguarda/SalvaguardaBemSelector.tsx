import type { FormEvent } from 'react';
import {
  IconFiltro,
  IconSincronizarPwa,
  IconTamborCrioula,
} from '../../../components/icons/SipmaIcons';
import type { BemCulturalDTO } from '../../../types/dtos';

interface SalvaguardaBemSelectorProps {
  bemId: string;
  onChangeBemId: (id: string) => void;
  bensExibidosNoSeletor: BemCulturalDTO[];
  bemSelecionado: BemCulturalDTO | undefined;
  isBemImaterial: boolean;
  apenasImateriaisNoSeletor: boolean;
  onToggleApenasImateriais: () => void;
  onConsultar: (event: FormEvent) => void;
}

export function SalvaguardaBemSelector({
  bemId,
  onChangeBemId,
  bensExibidosNoSeletor,
  bemSelecionado,
  isBemImaterial,
  apenasImateriaisNoSeletor,
  onToggleApenasImateriais,
  onConsultar,
}: SalvaguardaBemSelectorProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label
          htmlFor="seletor-bem-salvaguarda"
          className="inline-flex items-center gap-2 text-sm font-bold text-slate-900"
        >
          <IconTamborCrioula size={17} className="text-amber-700" />
          <span>
            Selecionar Bem Cultural (Regra RN02: Exclusivo para Bens de Natureza IMATERIAL)
          </span>
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onToggleApenasImateriais}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
          >
            <IconFiltro size={13} />
            <span>
              {apenasImateriaisNoSeletor
                ? 'Exibindo apenas Bens IMATERIAIS'
                : 'Filtrar apenas Bens IMATERIAIS'}
            </span>
          </button>
          {bemSelecionado && (
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${
                isBemImaterial
                  ? 'bg-emerald-100 text-emerald-900'
                  : 'bg-red-100 text-red-900'
              }`}
            >
              Natureza: {bemSelecionado.natureza}{' '}
              {isBemImaterial ? '✓ Elegível (RN02)' : '✕ Bloqueado pela RN02'}
            </span>
          )}
        </div>
      </div>

      <form onSubmit={onConsultar} className="flex flex-wrap gap-2">
        <select
          id="seletor-bem-salvaguarda"
          className="flex-1 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-900 focus:border-[#154348] focus:bg-white focus:outline-none"
          value={bemId}
          onChange={(e) => onChangeBemId(e.target.value)}
        >
          {bensExibidosNoSeletor.map((bem) => (
            <option key={bem.id} value={bem.id}>
              {bem.codigo} — {bem.nome} [{bem.natureza}]
            </option>
          ))}
        </select>
        <button
          className="inline-flex items-center gap-1.5 rounded-xl bg-slate-800 px-4 py-2.5 text-xs font-bold text-white hover:bg-slate-900"
          type="submit"
        >
          <IconSincronizarPwa size={14} />
          <span>Atualizar Consulta</span>
        </button>
      </form>

      {bemSelecionado && !isBemImaterial && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
          <strong>Aviso da Regra de Negócio RN02:</strong> O bem selecionado (
          <strong>{bemSelecionado.nome}</strong>) possui natureza{' '}
          <code className="font-mono font-bold">{bemSelecionado.natureza}</code>. Caso tente
          submeter um Plano de Salvaguarda para este bem, o backend Spring Boot rejeitará a
          operação com erro de regra de negócio, pois Planos de Salvaguarda destinam-se
          exclusivamente ao Patrimônio Imaterial.
        </div>
      )}
    </div>
  );
}
