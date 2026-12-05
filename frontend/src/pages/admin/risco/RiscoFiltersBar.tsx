import {
  IconFiltro,
  IconLupa,
  IconRelogioHistorico,
  IconSincronizarPwa,
} from '../../../components/icons/SipmaIcons';

interface RiscoFiltersBarProps {
  busca: string;
  onChangeBusca: (value: string) => void;
  filtroNivel: string;
  onChangeFiltroNivel: (value: string) => void;
  filtroOrigem: string;
  onChangeFiltroOrigem: (value: string) => void;
  filtroStatus: string;
  onChangeFiltroStatus: (value: string) => void;
  apenasMorososTce: boolean;
  onChangeApenasMorososTce: (value: boolean) => void;
  mostrarAuditoriaMorosos: boolean;
  morososCount: number;
  onSincronizar: () => void;
}

export function RiscoFiltersBar({
  busca,
  onChangeBusca,
  filtroNivel,
  onChangeFiltroNivel,
  filtroOrigem,
  onChangeFiltroOrigem,
  filtroStatus,
  onChangeFiltroStatus,
  apenasMorososTce,
  onChangeApenasMorososTce,
  mostrarAuditoriaMorosos,
  morososCount,
  onSincronizar,
}: RiscoFiltersBarProps) {
  return (
    <div className="mb-5 grid gap-2.5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-5">
      <div className="relative md:col-span-2">
        <IconLupa
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={busca}
          onChange={(e) => onChangeBusca(e.target.value)}
          placeholder="Buscar por bem cultural, protocolo, patologia ou relato..."
          className="w-full rounded-xl border border-slate-300 py-2 pl-9 pr-3 text-xs focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-1.5">
        <IconFiltro size={15} className="shrink-0 text-slate-500" />
        <select
          value={filtroNivel}
          onChange={(e) => onChangeFiltroNivel(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
        >
          <option value="TODOS">Todos os Riscos</option>
          <option value="CRITICO">Crítico</option>
          <option value="ALTO">Alto</option>
          <option value="MEDIO">Médio</option>
          <option value="BAIXO">Baixo</option>
        </select>
      </div>

      <select
        value={filtroOrigem}
        onChange={(e) => onChangeFiltroOrigem(e.target.value)}
        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
      >
        <option value="TODAS">Todas as Origens</option>
        <option value="ALERTA_EXECUTIVO_ADMIN">Alerta Executivo (ADMIN)</option>
        <option value="VISTORIA_CAMPO">Vistoria em Campo (PWA)</option>
        <option value="OUVIDORIA_CIDADA">Ouvidoria Cidadã</option>
      </select>

      <div className="flex items-center gap-2">
        <select
          value={filtroStatus}
          onChange={(e) => onChangeFiltroStatus(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs"
        >
          <option value="ATIVOS">Crises Ativas</option>
          <option value="ABERTO">Aberto</option>
          <option value="EM_ANALISE">Em Análise</option>
          <option value="RESOLVIDO">Resolvidos (Histórico)</option>
          <option value="TODOS">Todos</option>
        </select>
        <button
          type="button"
          onClick={onSincronizar}
          title="Sincronizar Sala de Situação"
          className="rounded-xl border border-slate-300 bg-slate-50 p-2 text-slate-700 hover:bg-slate-100"
        >
          <IconSincronizarPwa size={15} />
        </button>
      </div>

      {/* Filtro Rápido de Auditoria Externa (Morosidade > 1 ano) */}
      {mostrarAuditoriaMorosos && morososCount > 0 && (
        <div className="md:col-span-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2 text-xs text-red-900">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <IconRelogioHistorico size={14} className="text-red-700" />
            <span>
              Auditoria de Morosidade: <strong>{morososCount}</strong> ocorrência(s) sem resolução há mais de 1 ano.
            </span>
          </span>
          <label className="inline-flex cursor-pointer items-center gap-1.5 font-bold">
            <input
              type="checkbox"
              checked={apenasMorososTce}
              onChange={(e) => onChangeApenasMorososTce(e.target.checked)}
              className="h-3.5 w-3.5 rounded border-red-400"
            />
            <span>Filtrar apenas casos morosos</span>
          </label>
        </div>
      )}
    </div>
  );
}
