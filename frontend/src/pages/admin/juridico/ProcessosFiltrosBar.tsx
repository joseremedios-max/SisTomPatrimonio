import {
  IconCadeado,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLupa,
} from '../../../components/icons/SipmaIcons';
import type { FiltroSigilo } from './juridicoConstants';

interface ProcessosFiltrosBarProps {
  buscaTexto: string;
  onBuscaTextoChange: (valor: string) => void;
  filtroFase: string;
  onFiltroFaseChange: (valor: string) => void;
  filtroSigilo: FiltroSigilo;
  onFiltroSigiloChange: (valor: FiltroSigilo) => void;
  podeVerSegredoJustica: boolean;
}

export function ProcessosFiltrosBar({
  buscaTexto,
  onBuscaTextoChange,
  filtroFase,
  onFiltroFaseChange,
  filtroSigilo,
  onFiltroSigiloChange,
  podeVerSegredoJustica,
}: ProcessosFiltrosBarProps) {
  return (
    <div className="mb-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:grid-cols-4">
      <div className="relative md:col-span-2">
        <IconLupa
          size={17}
          className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          value={buscaTexto}
          onChange={(e) => onBuscaTextoChange(e.target.value)}
          placeholder="Pesquisar por número CNJ, assunto, embargo, tribunal ou vara..."
          className="w-full rounded-xl border border-slate-300 py-2 pl-10 pr-3 text-sm focus:border-emerald-600 focus:outline-none"
        />
      </div>

      <div className="flex items-center gap-2">
        <IconFiltro size={16} className="shrink-0 text-slate-500" />
        <select
          value={filtroFase}
          onChange={(e) => onFiltroFaseChange(e.target.value)}
          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
        >
          <option value="TODAS">Todas as Fases Processuais</option>
          <option value="INICIAL">Fase Inicial</option>
          <option value="INSTRUCAO">Em Instrução</option>
          <option value="RECURSO">Grau de Recurso</option>
          <option value="TRANSITO_EM_JULGADO">Trânsito em Julgado</option>
          <option value="EXECUCAO">Em Execução</option>
        </select>
      </div>

      {podeVerSegredoJustica ? (
        <div className="flex items-center gap-2">
          <IconCadeado size={16} className="shrink-0 text-amber-700" />
          <select
            value={filtroSigilo}
            onChange={(e) => onFiltroSigiloChange(e.target.value as FiltroSigilo)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="TODOS">Todos os Níveis de Sigilo</option>
            <option value="PUBLICOS">Apenas Processos Públicos/Internos</option>
            <option value="SEGREDO_JUSTICA">Apenas em Segredo de Justiça</option>
          </select>
        </div>
      ) : (
        <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-600">
          <IconEscudoOuvidoria size={15} className="text-emerald-700" />
          <span>Filtro de Sigilo: Apenas Autos Públicos</span>
        </div>
      )}
    </div>
  );
}
