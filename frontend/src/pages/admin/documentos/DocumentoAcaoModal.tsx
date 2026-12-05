import type { FormEvent } from 'react';
import { IconEscudoOuvidoria, IconLixeira } from '../../../components/icons/SipmaIcons';
import type { DocumentoDTO } from '../../../types/dtos';
import type { TipoAcaoModal } from './documentosConstants';

interface DocumentoAcaoModalProps {
  docAcao: DocumentoDTO | null;
  tipoAcaoModal: TipoAcaoModal;
  justificativaModal: string;
  setJustificativaModal: (value: string) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export function DocumentoAcaoModal({
  docAcao,
  tipoAcaoModal,
  justificativaModal,
  setJustificativaModal,
  onClose,
  onSubmit,
}: DocumentoAcaoModalProps) {
  if (!docAcao) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
            {tipoAcaoModal === 'CLAMAV_ADMIN' ? (
              <IconEscudoOuvidoria size={17} className="text-amber-700" />
            ) : (
              <IconLixeira size={17} className="text-red-700" />
            )}
            <span>
              {tipoAcaoModal === 'CLAMAV_ADMIN' && 'Sobrepor Quarentena ClamAV (ADMIN)'}
              {tipoAcaoModal === 'SOFT_DELETE_ADMIN' && 'Soft Delete Auditado (Preserva SHA-256)'}
              {tipoAcaoModal === 'SOLICITAR_ADMIN' && 'Solicitar Remoção ao ADMIN'}
              {tipoAcaoModal === 'REMOVER_CONDICIONAL' && 'Confirmar Remoção de Documento'}
            </span>
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="text-xs font-bold text-slate-500 hover:text-slate-800"
          >
            Fechar
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-700">
            <p className="font-bold text-slate-900">{docAcao.titulo}</p>
            {docAcao.sha256 && (
              <p className="mt-1 font-mono text-[11px] text-slate-500">
                SHA-256: {docAcao.sha256}
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block font-bold text-slate-800">
              Justificativa {tipoAcaoModal !== 'REMOVER_CONDICIONAL' ? '(Obrigatória — mín. 10 caracteres) *' : '(Opcional)'}
            </label>
            <textarea
              rows={3}
              value={justificativaModal}
              onChange={(e) => setJustificativaModal(e.target.value)}
              placeholder={
                tipoAcaoModal === 'CLAMAV_ADMIN'
                  ? 'Ex.: Falso-positivo confirmado após análise técnica da assinatura do PDF histórico.'
                  : 'Ex.: Arquivo anexado em duplicidade no acervo homologado.'
              }
              required={tipoAcaoModal !== 'REMOVER_CONDICIONAL'}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-bold text-white ${
                tipoAcaoModal === 'CLAMAV_ADMIN'
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-red-700 hover:bg-red-800'
              }`}
            >
              <span>Confirmar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
