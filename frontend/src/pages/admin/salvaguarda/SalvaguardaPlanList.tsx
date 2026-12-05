import {
  IconEditar,
  IconEscudoOuvidoria,
  IconFiltro,
  IconLixeira,
  IconRelogioHistorico,
  IconSetaDireita,
} from '../../../components/icons/SipmaIcons';
import type { SalvaguardaDTO } from '../../../types/dtos';
import type { StatusCicloSalvaguarda } from './types';

interface SalvaguardaPlanListProps {
  planos: SalvaguardaDTO[];
  planosFiltrados: SalvaguardaDTO[];
  filtroStatus: string;
  onChangeFiltroStatus: (status: string) => void;
  carregando: boolean;
  isAdmin: boolean;
  onAlterarStatusRapido: (plano: SalvaguardaDTO, novoStatus: StatusCicloSalvaguarda) => void;
  onAbrirEdicao: (plano: SalvaguardaDTO) => void;
  onAbrirSoftDelete: (plano: SalvaguardaDTO, temSolicitacaoRemocao: boolean) => void;
  onAbrirSolicitacaoRemocao: (plano: SalvaguardaDTO) => void;
}

export function SalvaguardaPlanList({
  planos,
  planosFiltrados,
  filtroStatus,
  onChangeFiltroStatus,
  carregando,
  isAdmin,
  onAlterarStatusRapido,
  onAbrirEdicao,
  onAbrirSoftDelete,
  onAbrirSolicitacaoRemocao,
}: SalvaguardaPlanListProps) {
  return (
    <section className="space-y-4 lg:col-span-7">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div>
          <h2 className="font-serif text-lg font-bold text-slate-900">
            Planos de Salvaguarda Vinculados ({planosFiltrados.length})
          </h2>
          <p className="text-xs text-slate-500">
            Acompanhamento de metas, prazos de vigência e solicitações de auditoria
          </p>
        </div>

        <div className="flex items-center gap-2">
          <IconFiltro size={15} className="text-emerald-800" />
          <select
            aria-label="Filtrar planos por status"
            value={filtroStatus}
            onChange={(e) => onChangeFiltroStatus(e.target.value)}
            className="rounded-lg border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-800"
          >
            <option value="TODOS">Todos os Status ({planos.length})</option>
            <option value="PLANEJADO">PLANEJADO</option>
            <option value="ATIVO">ATIVO</option>
            <option value="CONCLUIDO">CONCLUIDO</option>
            <option value="CANCELADO">CANCELADO / Soft Delete</option>
          </select>
        </div>
      </div>

      {carregando && <p className="text-sm text-slate-500">Carregando planos...</p>}
      {!carregando && planosFiltrados.length === 0 && (
        <p className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-600">
          Nenhum plano de salvaguarda encontrado para este bem cultural.
        </p>
      )}

      <div className="space-y-3.5">
        {planosFiltrados.map((plano) => {
          const isSoftDeleted = Boolean(plano.excluidoLogicamente);
          const temSolicitacaoRemocao = Boolean(plano.solicitacaoRemocaoAdmin);

          return (
            <article
              key={plano.id}
              className={`rounded-2xl border bg-white p-5 shadow-sm space-y-3 transition ${
                isSoftDeleted
                  ? 'border-red-200 bg-red-50/20 opacity-85'
                  : temSolicitacaoRemocao
                    ? 'border-amber-300 bg-amber-50/20'
                    : 'border-slate-200'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-3 py-0.5 text-xs font-bold ${
                      plano.status === 'ATIVO' || plano.status === 'EM_EXECUCAO'
                        ? 'bg-emerald-100 text-emerald-900'
                        : plano.status === 'CONCLUIDO' || plano.status === 'CONCLUIDA'
                          ? 'bg-sky-100 text-sky-900'
                          : plano.status === 'CANCELADO' || plano.status === 'CANCELADA'
                            ? 'bg-red-100 text-red-900'
                            : 'bg-amber-100 text-amber-900'
                    }`}
                  >
                    {plano.status}
                  </span>

                  {isSoftDeleted && (
                    <span className="rounded-full border border-red-300 bg-red-100 px-2.5 py-0.5 text-[11px] font-bold text-red-900">
                      Excluído Administrativamente (Soft Delete ADMIN)
                    </span>
                  )}

                  {temSolicitacaoRemocao && !isSoftDeleted && (
                    <span className="rounded-full border border-amber-400 bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-950">
                      Solicitação de Remoção Técnica Pendente
                    </span>
                  )}
                </div>

                <span className="font-mono text-xs text-slate-400">{plano.id}</span>
              </div>

              <p className="text-sm font-bold text-slate-900 leading-relaxed">{plano.planoAcao}</p>

              {plano.objetivo && (
                <p className="rounded-xl border border-slate-100 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
                  <strong className="text-slate-900">Metas / Histórico Auditado:</strong>{' '}
                  {plano.objetivo}
                </p>
              )}

              {temSolicitacaoRemocao && plano.motivoSolicitacaoRemocao && !isSoftDeleted && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                  <strong>Solicitação do TECNICO para Remoção Lógica pelo ADMIN:</strong>{' '}
                  {plano.motivoSolicitacaoRemocao}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-2.5 text-xs text-slate-500">
                <span className="inline-flex items-center gap-1">
                  <IconRelogioHistorico size={13} />
                  <span>
                    Vigência: {plano.dataInicio ?? 'Não informado'} até{' '}
                    {plano.dataPrevisaoFim ?? 'Não informada'}
                  </span>
                </span>

                <div className="flex flex-wrap items-center gap-2">
                  {/* Transições Rápidas de Ciclo de Vida (TECNICO & ADMIN) */}
                  {!isSoftDeleted && plano.status === 'PLANEJADO' && (
                    <button
                      type="button"
                      onClick={() => onAlterarStatusRapido(plano, 'ATIVO')}
                      className="inline-flex items-center gap-1 rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                    >
                      <span>Iniciar Execução (ATIVO)</span>
                      <IconSetaDireita size={12} />
                    </button>
                  )}

                  {!isSoftDeleted &&
                    (plano.status === 'ATIVO' || plano.status === 'EM_EXECUCAO') && (
                      <button
                        type="button"
                        onClick={() => onAlterarStatusRapido(plano, 'CONCLUIDO')}
                        className="inline-flex items-center gap-1 rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-900 hover:bg-sky-100"
                      >
                        <span>Marcar CONCLUÍDO</span>
                        <IconSetaDireita size={12} />
                      </button>
                    )}

                  {/* Botão Editar Metas / Vigência / Status */}
                  {(!isSoftDeleted || isAdmin) && (
                    <button
                      type="button"
                      onClick={() => onAbrirEdicao(plano)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
                    >
                      <IconEditar size={13} />
                      <span>Editar Metas / Status</span>
                    </button>
                  )}

                  {/* Ação de Remoção: TECNICO (Solicitar Remoção ou Cancelar) vs ADMIN (Soft Delete Irrestrito) */}
                  {isAdmin ? (
                    !isSoftDeleted && (
                      <button
                        type="button"
                        onClick={() => onAbrirSoftDelete(plano, temSolicitacaoRemocao)}
                        className="inline-flex items-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-800 hover:bg-red-100"
                      >
                        <IconLixeira size={13} />
                        <span>Excluir (Soft Delete ADMIN)</span>
                      </button>
                    )
                  ) : (
                    !isSoftDeleted && (
                      <button
                        type="button"
                        onClick={() => onAbrirSolicitacaoRemocao(plano)}
                        className="inline-flex items-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-950 hover:bg-amber-100"
                      >
                        <IconEscudoOuvidoria size={13} />
                        <span>Solicitar Remoção ao ADMIN</span>
                      </button>
                    )
                  )}
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
