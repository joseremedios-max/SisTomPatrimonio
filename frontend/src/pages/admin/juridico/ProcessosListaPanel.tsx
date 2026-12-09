import {
  IconAdminJuridico,
  IconCadeado,
  IconSetaDireita,
} from '../../../components/icons/SipmaIcons';
import type { ProcessoJudicialDTO } from '../../../types/dtos';
import { TIPOS_ACAO_LABELS } from './juridicoConstants';

interface ProcessosListaPanelProps {
  processosFiltrados: ProcessoJudicialDTO[];
  processoId: string;
  onSelecionar: (id: string | undefined) => void;
}

export function ProcessosListaPanel({
  processosFiltrados,
  processoId,
  onSelecionar,
}: ProcessosListaPanelProps) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-5">
      <div className="mb-3 flex items-center justify-between border-b border-slate-100 pb-3">
        <h2 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
          <IconAdminJuridico size={18} className="text-[#154348]" />
          <span>Autos Processuais ({processosFiltrados.length})</span>
        </h2>
      </div>

      <ul className="space-y-3">
        {processosFiltrados.map((processo) => {
          const ativo = processo.id === processoId;
          return (
            <li key={processo.id ?? processo.numeroProcesso}>
              <div
                className={`rounded-xl border p-3.5 transition ${
                  ativo
                    ? 'border-emerald-700 bg-emerald-50/70 shadow-sm'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <button
                  type="button"
                  className="w-full text-left"
                  onClick={() => onSelecionar(processo.id)}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="font-mono text-sm font-bold text-slate-900">
                      {processo.numeroProcesso}
                    </strong>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {processo.segredoJustica ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-amber-900">
                          <IconCadeado size={11} />
                          <span>Segredo de Justiça</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-800">
                          <span>Público / Interno</span>
                        </span>
                      )}
                      <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-[10px] font-bold text-blue-800">
                        {processo.fase}
                      </span>
                    </div>
                  </div>

                  <p className="mt-1.5 text-xs font-semibold text-slate-800">
                    {TIPOS_ACAO_LABELS[processo.tipoAcao ?? ''] ??
                      processo.tipoAcao ??
                      'Ação Judicial'}
                  </p>
                  <p className="mt-1 line-clamp-2 text-xs text-slate-600">
                    {processo.assunto ?? processo.tribunal}
                  </p>

                  <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500">
                    <span>
                      {processo.tribunal} · {processo.varaComarca ?? 'Vara Cível'}
                    </span>
                    <span className="inline-flex items-center gap-1 font-semibold text-emerald-800">
                      <span>Abrir Autos</span>
                      <IconSetaDireita size={12} />
                    </span>
                  </div>

                  {(processo.solicitacaoExclusaoAdmin ||
                    processo.classificacao === 'SOLICITA_EXCLUSAO') && (
                    <div className="mt-2 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-800">
                      Solicitação de Exclusão pendente de análise pelo ADMIN
                    </div>
                  )}
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      {processosFiltrados.length === 0 && (
        <p className="py-8 text-center text-sm text-slate-500">
          Nenhum processo judicial encontrado para os filtros atuais.
        </p>
      )}
    </section>
  );
}
