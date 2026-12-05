import React from 'react';
import {
  IconAdminDocumentos,
  IconAdminRisco,
  IconCadeado,
  IconEditar,
  IconLixeira,
  IconSincronizarPwa,
} from '../../../components/icons/SipmaIcons';
import type { VistoriaDTO } from '../../../types/dtos';
import {
  badgeRiscoClasses,
  OPCOES_FILTRO_RISCO,
  veioDeSincronizacaoPwa,
  vistoriaPossuiLaudo,
  type FiltroNivelRisco,
  type FiltroStatusVistoria,
} from './vistoriasTypes';

interface VistoriasListaProps {
  totalVistorias: number;
  vistoriasFiltradas: VistoriaDTO[];
  selectedVistoriaId: string | null;
  filtroNivelRisco: FiltroNivelRisco;
  filtroStatus: FiltroStatusVistoria;
  codigosComPossivelDuplicidade: Set<string>;
  isAdmin: boolean;
  isTecnico: boolean;
  isConsultor: boolean;
  obterNomeBem: (vistoria: VistoriaDTO) => string;
  onChangeFiltroNivelRisco: (nivel: FiltroNivelRisco) => void;
  onChangeFiltroStatus: (status: FiltroStatusVistoria) => void;
  onLimparFiltros: () => void;
  onVisualizarLaudo: (vistoria: VistoriaDTO) => void;
  onAbrirPreenchimentoOuRevisao: (vistoria: VistoriaDTO) => void;
  onSolicitarExclusao: (vistoria: VistoriaDTO, suspeitaDuplicata: boolean) => void;
}

export const VistoriasLista: React.FC<VistoriasListaProps> = ({
  totalVistorias,
  vistoriasFiltradas,
  selectedVistoriaId,
  filtroNivelRisco,
  filtroStatus,
  codigosComPossivelDuplicidade,
  isAdmin,
  isTecnico,
  isConsultor,
  obterNomeBem,
  onChangeFiltroNivelRisco,
  onChangeFiltroStatus,
  onLimparFiltros,
  onVisualizarLaudo,
  onAbrirPreenchimentoOuRevisao,
  onSolicitarExclusao,
}) => {
  return (
    <div className="lg:col-span-5 bg-white p-5 rounded-xl shadow-sm border border-gray-200 space-y-4">
      <div className="flex flex-wrap justify-between items-center gap-2">
        <div>
          <h2 className="text-lg font-semibold text-gray-800">
            Vistorias Agendadas / Realizadas
          </h2>
          <p className="text-xs text-gray-500">
            Exibindo <strong>{vistoriasFiltradas.length}</strong> de{' '}
            <strong>{totalVistorias}</strong> vistoria(s)
          </p>
        </div>
        {(filtroNivelRisco !== 'TODOS' || filtroStatus !== 'TODOS') && (
          <button
            type="button"
            onClick={onLimparFiltros}
            className="text-xs font-semibold text-blue-700 hover:text-blue-900 underline"
          >
            Mostrar todas ({totalVistorias})
          </button>
        )}
      </div>

      {/* Barra de Filtros da Lista de Vistorias (Nível de Risco e Status / Sincronização PWA) */}
      <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-2.5">
        <div>
          <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Filtrar por Nível de Risco Preliminar:
          </span>
          <div
            className="flex flex-wrap gap-1.5"
            role="group"
            aria-label="Filtro de Nível de Risco"
          >
            {OPCOES_FILTRO_RISCO.map((item) => {
              const ativo = filtroNivelRisco === item.valor;
              return (
                <button
                  key={item.valor}
                  type="button"
                  data-testid={`filtro-risco-${item.valor.toLowerCase()}`}
                  onClick={() => onChangeFiltroNivelRisco(item.valor)}
                  className={`px-2.5 py-1 rounded text-xs font-semibold transition ${
                    ativo
                      ? 'bg-slate-900 text-white shadow-sm'
                      : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                  }`}
                >
                  {item.rotulo}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-200">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-600">
            Status / Sincronização PWA:
          </span>
          <select
            aria-label="Filtrar por situação do laudo"
            value={filtroStatus}
            onChange={(e) => onChangeFiltroStatus(e.target.value as FiltroStatusVistoria)}
            className="p-1 border border-slate-300 rounded text-xs bg-white font-medium text-slate-700"
          >
            <option value="TODOS">Todas as Vistorias</option>
            <option value="PLANEJADA">Agendadas / Ordens de Serviço (Sem Laudo)</option>
            <option value="EM_ANALISE">Sincronizadas Offline PWA (Em Revisão)</option>
            <option value="REALIZADA">Realizadas / Consolidadas (Com Laudo)</option>
          </select>
        </div>
      </div>

      {/* Itens da Lista de Vistorias */}
      <div className="divide-y divide-gray-100 max-h-[580px] overflow-y-auto pr-1">
        {vistoriasFiltradas.map((v) => {
          const possuiLaudo = vistoriaPossuiLaudo(v);
          const selecionada = v.id === selectedVistoriaId;
          const pwaOffline = veioDeSincronizacaoPwa(v);
          const suspeitaDuplicata = codigosComPossivelDuplicidade.has(v.codigo);

          return (
            <div
              key={v.id}
              data-testid={`card-vistoria-${v.codigo}`}
              className={`py-3.5 px-3 rounded-lg transition flex flex-col gap-2 ${
                selecionada ? 'bg-blue-50/70 border border-blue-200' : 'hover:bg-gray-50'
              }`}
            >
              <div className="flex flex-wrap justify-between items-start gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-blue-100 text-blue-800">
                      {v.codigo}
                    </span>
                    <span
                      className={`text-xs font-semibold px-2 py-0.5 rounded ${
                        v.status === 'EM_ANALISE'
                          ? 'bg-amber-100 text-amber-900 border border-amber-300'
                          : possuiLaudo
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-700'
                      }`}
                    >
                      {v.status === 'EM_ANALISE' ? 'EM REVISÃO (PWA)' : v.status}
                    </span>
                    {v.nivelRisco && (
                      <span
                        className={`text-xs px-2 py-0.5 rounded font-semibold ${badgeRiscoClasses(
                          v.nivelRisco,
                        )}`}
                      >
                        Risco: {v.nivelRisco}
                      </span>
                    )}
                    {v.homologada && (
                      <span className="text-[11px] px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-semibold">
                        ✓ Aprovado/Consolidado
                      </span>
                    )}
                    {pwaOffline && !v.homologada && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-cyan-100 text-cyan-900 font-bold">
                        <IconSincronizarPwa size={11} />
                        <span>Sync Offline PWA</span>
                      </span>
                    )}
                    {suspeitaDuplicata && (
                      <span className="inline-flex items-center gap-1 text-[10px] px-2 py-0.5 rounded bg-red-100 text-red-800 font-bold">
                        <IconAdminRisco size={11} />
                        <span>Duplicidade 3G</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs font-semibold text-gray-800 mt-1.5">
                    {obterNomeBem(v)}
                  </p>

                  <p className="text-xs text-gray-500 mt-0.5">
                    Responsável:{' '}
                    <strong className="text-gray-700">
                      {v.responsavelNome || 'Equipe Técnica SECMA'}
                    </strong>
                    {v.responsavelPerfil && (
                      <span className="ml-1 text-[10px] text-slate-500">
                        ({v.responsavelPerfil})
                      </span>
                    )}
                  </p>

                  <p className="text-xs text-gray-500 mt-0.5">
                    Agendada:{' '}
                    {v.agendadaEm
                      ? new Date(v.agendadaEm).toLocaleDateString('pt-BR')
                      : 'A definir'}
                    {v.realizadaEm && (
                      <span className="ml-2 text-emerald-700 font-medium">
                        · Realizada: {new Date(v.realizadaEm).toLocaleDateString('pt-BR')}
                      </span>
                    )}
                  </p>

                  {v.resumo && (
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2 italic bg-gray-50 p-1.5 rounded border border-gray-100">
                      “{v.resumo}”
                    </p>
                  )}
                </div>
              </div>

              {/* Botões de Ação da Vistoria: Respeitando rigorosamente a Matriz RBAC (CONSULTOR / TECNICO / ADMIN) */}
              <div className="flex flex-wrap items-center justify-end gap-1.5 pt-1">
                {possuiLaudo && (
                  <button
                    type="button"
                    data-testid={`btn-visualizar-laudo-${v.codigo}`}
                    onClick={() => onVisualizarLaudo(v)}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-700 text-white text-xs font-semibold rounded hover:bg-emerald-800 transition"
                  >
                    <IconAdminDocumentos size={13} />
                    <span>Visualizar Laudo</span>
                  </button>
                )}

                {/* CONSULTOR: após consolidar no servidor, perde o direito de alterar livremente (anti-fraude) */}
                {isConsultor && possuiLaudo ? (
                  <span
                    data-testid={`badge-bloqueio-consultor-${v.codigo}`}
                    title="Após sincronizado e consolidado no servidor central, o Consultor não pode alterar nem excluir o laudo (prevenção de fraudes em perícias)."
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-100 text-slate-600 border border-slate-300 text-[11px] font-semibold rounded"
                  >
                    <IconCadeado size={13} />
                    <span>Consolidado no Servidor (Edição Bloqueada)</span>
                  </span>
                ) : (
                  (!v.homologada || isAdmin) && (
                    <button
                      type="button"
                      data-testid={`btn-preencher-laudo-${v.codigo}`}
                      onClick={() => onAbrirPreenchimentoOuRevisao(v)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-semibold rounded transition ${
                        possuiLaudo
                          ? 'bg-white text-blue-700 border border-blue-300 hover:bg-blue-50'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}
                    >
                      <IconEditar size={13} />
                      <span>
                        {possuiLaudo
                          ? isAdmin
                            ? 'Revisar Matriz QA (ADMIN)'
                            : isTecnico
                              ? 'Revisar / Complementar (TECNICO)'
                              : 'Editar Laudo'
                          : 'Preencher Laudo'}
                      </span>
                    </button>
                  )
                )}

                {/* REMOVER: ADMIN (Irrestrito Soft Delete) e TECNICO (Permitido para erro/duplicidade não homologada com Auditoria); CONSULTOR bloqueado */}
                {(isAdmin || (isTecnico && !v.homologada)) && (
                  <button
                    type="button"
                    data-testid={`btn-remover-vistoria-${v.codigo}`}
                    onClick={() => onSolicitarExclusao(v, suspeitaDuplicata)}
                    title="Remover laudo duplicado ou vistoria inválida (com registro imutável na Trilha de Auditoria)"
                    className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 text-xs font-semibold rounded hover:bg-red-100 transition"
                  >
                    <IconLixeira size={13} />
                    <span>Remover</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {vistoriasFiltradas.length === 0 && (
          <div className="text-center py-8 px-4 space-y-2">
            <p className="text-sm font-medium text-gray-600">
              Nenhuma vistoria encontrada para o filtro selecionado (
              {filtroNivelRisco !== 'TODOS' ? `Nível de Risco: ${filtroNivelRisco}` : 'Todos'}).
            </p>
            {(filtroNivelRisco !== 'TODOS' || filtroStatus !== 'TODOS') && (
              <button
                type="button"
                onClick={onLimparFiltros}
                className="px-3 py-1.5 bg-slate-800 text-white text-xs font-semibold rounded hover:bg-slate-900"
              >
                Limpar Filtro e Ver Todas as Vistorias
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
