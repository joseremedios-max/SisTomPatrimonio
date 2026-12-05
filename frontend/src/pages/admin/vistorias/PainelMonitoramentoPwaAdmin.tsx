import React from 'react';
import { IconAdminRisco } from '../../../components/icons/SipmaIcons';
import type { VistoriaDTO } from '../../../types/dtos';

interface PainelMonitoramentoPwaAdminProps {
  laudosPwaEmRevisao: VistoriaDTO[];
  codigosComPossivelDuplicidade: Set<string>;
  obterNomeBem: (vistoria: VistoriaDTO) => string;
  onFiltrarEmAnalise: () => void;
  onRevisarMatriz: (vistoria: VistoriaDTO) => void;
  onSolicitarRemoverDuplicata: (vistoria: VistoriaDTO) => void;
}

export const PainelMonitoramentoPwaAdmin: React.FC<PainelMonitoramentoPwaAdminProps> = ({
  laudosPwaEmRevisao,
  codigosComPossivelDuplicidade,
  obterNomeBem,
  onFiltrarEmAnalise,
  onRevisarMatriz,
  onSolicitarRemoverDuplicata,
}) => {
  return (
    <div
      data-testid="painel-monitoramento-pwa-admin"
      className="bg-amber-50/90 border border-amber-300 rounded-xl p-4 shadow-sm space-y-3"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-amber-900">
            📡 Monitoramento de Sincronização Offline PWA (IndexedDB → Servidor Central)
          </span>
          <h2 className="text-sm font-bold text-slate-900">
            {laudosPwaEmRevisao.length} laudo(s) recebido(s) de campo aguardando Revisão de QA /
            Consolidação pelo ADMIN
          </h2>
        </div>
        <button
          type="button"
          onClick={onFiltrarEmAnalise}
          className="px-3 py-1 bg-amber-800 text-white text-xs font-semibold rounded hover:bg-amber-900"
        >
          Filtrar Laudos PWA em Revisão ({laudosPwaEmRevisao.length})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
        {laudosPwaEmRevisao.map((vp) => {
          const ehDuplicado = codigosComPossivelDuplicidade.has(vp.codigo);
          return (
            <div
              key={vp.id}
              className="bg-white p-3 rounded-lg border border-amber-200 flex flex-wrap justify-between items-center gap-2"
            >
              <div>
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-mono font-bold text-slate-900">{vp.codigo}</span>
                  <span className="px-2 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold text-[11px]">
                    Em Revisão (PWA)
                  </span>
                  {ehDuplicado && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-100 text-red-800 font-bold text-[11px]">
                      <IconAdminRisco size={12} />
                      <span>Possível Duplicidade 3G</span>
                    </span>
                  )}
                </div>
                <p className="text-slate-600 mt-0.5">
                  {obterNomeBem(vp)} · Enviado por:{' '}
                  <strong>{vp.responsavelNome || 'Equipe de Campo'}</strong>
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onRevisarMatriz(vp)}
                  className="px-2.5 py-1 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700"
                >
                  Revisar Matriz / Aprovar
                </button>
                {ehDuplicado && (
                  <button
                    type="button"
                    onClick={() => onSolicitarRemoverDuplicata(vp)}
                    className="px-2.5 py-1 bg-red-600 text-white font-semibold rounded hover:bg-red-700"
                  >
                    Remover Duplicata
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
