import React from 'react';
import {
  IconEditar,
  IconLixeira,
  IconSalvarLocal,
  IconSincronizarPwa,
} from '../../../components/icons/SipmaIcons';
import type { VistoriaDTO } from '../../../types/dtos';
import type { OfflineLaudoRecord } from '../../../utils/offlineDb';

interface PainelFilaLocalDispositivoProps {
  laudosOffline: OfflineLaudoRecord[];
  vistorias: VistoriaDTO[];
  onSincronizarAgora: () => void;
  onEditarRascunho: (item: OfflineLaudoRecord) => void;
  onDescartarRascunho: (item: OfflineLaudoRecord) => void;
}

export const PainelFilaLocalDispositivo: React.FC<PainelFilaLocalDispositivoProps> = ({
  laudosOffline,
  vistorias,
  onSincronizarAgora,
  onEditarRascunho,
  onDescartarRascunho,
}) => {
  if (laudosOffline.length === 0) return null;

  return (
    <div
      data-testid="painel-fila-local-dispositivo"
      className="rounded-xl border border-cyan-300 bg-cyan-50/80 p-4 shadow-sm space-y-2.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-cyan-900">
            <IconSalvarLocal size={14} />
            <span>Fila Local do Dispositivo Móvel (IndexedDB — store offline_laudos)</span>
          </span>
          <h2 className="text-sm font-bold text-slate-900">
            {laudosOffline.length} laudo(s) não sincronizado(s) residindo localmente neste
            dispositivo
          </h2>
          <p className="text-xs text-slate-600">
            Enquanto o laudo está na fila local do dispositivo (antes de consolidar no servidor
            da SECMA), o <strong>Consultor</strong> ou <strong>Técnico</strong> pode editá-lo
            livremente ou descartá-lo do aparelho.
          </p>
        </div>
        <button
          type="button"
          onClick={onSincronizarAgora}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-cyan-800 text-white text-xs font-semibold rounded hover:bg-cyan-900"
        >
          <IconSincronizarPwa size={14} />
          <span>Sincronizar Agora com Servidor SECMA</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
        {laudosOffline.map((item) => {
          const vistoriaRef = vistorias.find((v) => v.id === item.vistoriaId);
          return (
            <div
              key={item.id}
              className="bg-white p-3 rounded-lg border border-cyan-200 flex flex-wrap justify-between items-center gap-2"
            >
              <div>
                <span className="font-mono font-bold text-slate-900">
                  {vistoriaRef?.codigo || item.vistoriaId}
                </span>{' '}
                <span className="px-2 py-0.5 rounded bg-cyan-100 text-cyan-900 font-semibold text-[10px]">
                  Rascunho Local (IndexedDB)
                </span>
                <p className="text-slate-600 mt-0.5 line-clamp-1">{item.resumo}</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onEditarRascunho(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-blue-600 text-white font-semibold rounded hover:bg-blue-700"
                >
                  <IconEditar size={13} />
                  <span>Editar no Dispositivo</span>
                </button>
                <button
                  type="button"
                  onClick={() => onDescartarRascunho(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 bg-red-50 text-red-700 border border-red-200 font-semibold rounded hover:bg-red-100"
                >
                  <IconLixeira size={13} />
                  <span>Descartar Local</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
