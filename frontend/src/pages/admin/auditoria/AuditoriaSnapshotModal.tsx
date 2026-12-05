import React from 'react';
import { IconEscudoOuvidoria } from '../../../components/icons/SipmaIcons';
import { formatarTimestampMilissegundos, type LogAuditoria } from './auditoriaTypes';

interface AuditoriaSnapshotModalProps {
  logSelecionado: LogAuditoria | null;
  onClose: () => void;
}

export const AuditoriaSnapshotModal: React.FC<AuditoriaSnapshotModalProps> = ({
  logSelecionado,
  onClose,
}) => {
  if (!logSelecionado) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-3xl rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <div>
            <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
              <IconEscudoOuvidoria size={17} className="text-[#0F2C3D]" />
              <span>Inspetor Forense de Snapshot (Registro #{logSelecionado.id})</span>
            </h3>
            <p className="mt-0.5 font-mono text-[11px] text-slate-500">
              {formatarTimestampMilissegundos(logSelecionado.ocorridoEm)} · {logSelecionado.usuarioEmail} · IP: {logSelecionado.origem} · Correlation: {logSelecionado.correlationId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-slate-500 hover:text-slate-900"
          >
            Fechar
          </button>
        </div>

        <div className="grid gap-4 md:grid-cols-2 text-xs">
          <div>
            <span className="mb-1.5 block font-bold uppercase text-slate-600">
              Snapshot Anterior (Antes)
            </span>
            <pre className="max-h-64 overflow-auto rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-[11px] text-slate-700">
              {logSelecionado.dadosAnteriores
                ? JSON.stringify(logSelecionado.dadosAnteriores, null, 2)
                : 'null (evento de criação ou leitura)'}
            </pre>
          </div>
          <div>
            <span className="mb-1.5 block font-bold uppercase text-emerald-800">
              Snapshot Novo (Depois / Payload)
            </span>
            <pre className="max-h-64 overflow-auto rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 font-mono text-[11px] text-slate-800">
              {logSelecionado.dadosNovos
                ? JSON.stringify(logSelecionado.dadosNovos, null, 2)
                : '{}'}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};

