import type { ResultadoRelatorioDTO } from '../../../types/dtos';
import {
  IconAdminJuridico,
  IconAdminRelatorios,
  IconAdminVistorias,
  IconCadeado,
  IconDownloadArquivo,
  IconImprimir,
} from '../../../components/icons/SipmaIcons';

interface RelatorioResultTableProps {
  resultado: ResultadoRelatorioDTO;
  isTecnico: boolean;
  isConsultor: boolean;
  onExportarCsv: () => void;
}

export function RelatorioResultTable({
  resultado,
  isTecnico,
  isConsultor,
  onExportarCsv,
}: RelatorioResultTableProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="inline-flex items-center gap-1.5 font-serif text-base font-bold text-slate-900">
              {resultado.tipoConsulta === 'SEGREDO_JUSTICA_MOVIMENTACOES' ? (
                <IconAdminJuridico size={16} className="text-amber-800" />
              ) : resultado.tipoConsulta === 'PRODUCAO_INDIVIDUAL_CONSULTOR' ? (
                <IconAdminVistorias size={16} className="text-emerald-800" />
              ) : (
                <IconAdminRelatorios size={16} className="text-[#154348]" />
              )}
              <span>{resultado.titulo}</span>
            </h3>
            {!resultado.sanitizado && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold text-amber-950">
                <IconCadeado size={10} />
                <span>Sigilo Mapeado</span>
              </span>
            )}
          </div>
          <p className="mt-0.5 text-[11px] text-slate-500">
            {resultado.totalRegistros} registro(s) · Perfil: {resultado.perfilExecutor}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExportarCsv}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-800 hover:bg-slate-50"
          >
            <IconDownloadArquivo size={13} />
            <span>{isTecnico ? 'CSV / Excel' : 'Exportar CSV'}</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#154348] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1F5A60]"
          >
            <IconImprimir size={13} />
            <span>{isConsultor ? 'PDF (Fatura)' : 'Imprimir / PDF'}</span>
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] uppercase text-slate-600">
            <tr>
              {resultado.colunas.map((col) => (
                <th key={col} className="px-3 py-2 font-bold">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {resultado.linhas.map((linha, idx) => (
              <tr key={idx} className="hover:bg-slate-50">
                {resultado.colunas.map((col) => (
                  <td key={col} className="px-3 py-2.5 text-slate-800">
                    {String(linha[col] ?? '—')}
                  </td>
                ))}
              </tr>
            ))}
            {resultado.linhas.length === 0 && (
              <tr>
                <td colSpan={resultado.colunas.length} className="py-6 text-center text-slate-500">
                  Nenhum registro encontrado para os parâmetros informados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

