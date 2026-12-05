import type { FormEvent } from 'react';
import { IconAdminWizard, IconTamborCrioula } from '../../../components/icons/SipmaIcons';
import { Input } from '../../../components/ui/Input';
import type { StatusCicloSalvaguarda } from './types';

interface SalvaguardaCreateFormProps {
  isAdmin: boolean;
  isTecnico: boolean;
  salvando: boolean;
  planoAcao: string;
  onChangePlanoAcao: (value: string) => void;
  objetivoMetas: string;
  onChangeObjetivoMetas: (value: string) => void;
  statusCriacao: StatusCicloSalvaguarda;
  onChangeStatusCriacao: (value: StatusCicloSalvaguarda) => void;
  dataInicio: string;
  onChangeDataInicio: (value: string) => void;
  dataPrevisaoFim: string;
  onChangeDataPrevisaoFim: (value: string) => void;
  onSubmit: (event: FormEvent) => void;
}

export function SalvaguardaCreateForm({
  isAdmin,
  isTecnico,
  salvando,
  planoAcao,
  onChangePlanoAcao,
  objetivoMetas,
  onChangeObjetivoMetas,
  statusCriacao,
  onChangeStatusCriacao,
  dataInicio,
  onChangeDataInicio,
  dataPrevisaoFim,
  onChangeDataPrevisaoFim,
  onSubmit,
}: SalvaguardaCreateFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-5"
    >
      <div className="border-b border-slate-100 pb-3">
        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
          {isAdmin
            ? 'Cadastro Estratégico / Suprimento de Vacância (ADMIN)'
            : 'Desenho e Execução de Política Cultural (TECNICO)'}
        </span>
        <h2 className="mt-0.5 inline-flex items-center gap-2 font-serif text-lg font-bold text-slate-900">
          <IconTamborCrioula size={19} className="text-amber-700" />
          <span>Cadastrar Novo Plano de Salvaguarda</span>
        </h2>
        <p className="mt-1 text-xs text-slate-600">
          Vincule ações concretas (oficinas de transmissão de saberes, fomento a mestres e
          inventários participativos) às comunidades detentoras.
        </p>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Título / Plano de Ação Principal *
        </label>
        <textarea
          value={planoAcao}
          onChange={(e) => onChangePlanoAcao(e.target.value)}
          required
          className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
          placeholder="Ex.: Programa de Transmissão Intergeracional dos Toques de Tambor de Crioula e Apoio aos Mestres Artesãos..."
        />
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">
          Metas Detalhadas, Oficinas e Indicadores de Execução
        </label>
        <textarea
          value={objetivoMetas}
          onChange={(e) => onChangeObjetivoMetas(e.target.value)}
          className="min-h-20 w-full rounded-xl border border-slate-300 p-3 text-sm"
          placeholder="Ex.: Meta 1: Realizar 12 oficinas de afinação e parelha; Meta 2: Documentar 30 mestres cantadores..."
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Status Inicial</label>
          <select
            value={statusCriacao}
            onChange={(e) => onChangeStatusCriacao(e.target.value as StatusCicloSalvaguarda)}
            className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-semibold"
          >
            <option value="PLANEJADO">PLANEJADO</option>
            <option value="ATIVO">ATIVO</option>
            {isAdmin && (
              <>
                <option value="CONCLUIDO">CONCLUIDO (ADMIN)</option>
                <option value="CANCELADO">CANCELADO (ADMIN)</option>
              </>
            )}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Início da Vigência
          </label>
          <Input
            type="date"
            value={dataInicio}
            onChange={(e) => onChangeDataInicio(e.target.value)}
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Previsão de Fim
          </label>
          <Input
            type="date"
            value={dataPrevisaoFim}
            onChange={(e) => onChangeDataPrevisaoFim(e.target.value)}
          />
        </div>
      </div>

      {isTecnico && (
        <p className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-3 py-2 text-[11px] text-emerald-900">
          <strong>Ciclo de Vida (TECNICO):</strong> Novos planos iniciam como{' '}
          <strong>PLANEJADO</strong> ou <strong>ATIVO</strong>. Após o cadastro, utilize a edição
          nos cartões ao lado para avançar o status para <strong>CONCLUIDO</strong> ou{' '}
          <strong>CANCELADO</strong>.
        </p>
      )}

      <button
        type="submit"
        disabled={salvando}
        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F2C3D] px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-900 disabled:opacity-50"
      >
        <IconAdminWizard size={16} />
        <span>{salvando ? 'Salvando...' : 'Registrar Plano de Salvaguarda'}</span>
      </button>
    </form>
  );
}
