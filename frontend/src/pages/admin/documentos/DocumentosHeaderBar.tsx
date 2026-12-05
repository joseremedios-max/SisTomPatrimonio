import {
  IconAdminDocumentos,
  IconAdminRisco,
  IconEscudoOuvidoria,
} from '../../../components/icons/SipmaIcons';
import type { AbaCofre } from './documentosConstants';

interface DocumentosHeaderBarProps {
  perfil: string;
  isAdmin: boolean;
  isJuridico: boolean;
  isTecnico: boolean;
  isConsultor: boolean;
  isLeitor: boolean;
  abaAtiva: AbaCofre;
  onChangeAba: (aba: AbaCofre) => void;
  totalCofre: number;
  totalQuarentena: number;
}

export function DocumentosHeaderBar({
  perfil,
  isAdmin,
  isJuridico,
  isTecnico,
  isConsultor,
  isLeitor,
  abaAtiva,
  onChangeAba,
  totalCofre,
  totalQuarentena,
}: DocumentosHeaderBarProps) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
          <IconAdminDocumentos size={18} />
        </span>
        <div className="text-xs">
          <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-slate-700">
            <IconEscudoOuvidoria size={12} />
            <span>Perfil: {perfil}</span>
          </span>
          <p className="mt-1 text-slate-500">
            {isAdmin && 'Upload irrestrito · Quarentena ClamAV · Soft Delete auditado (preserva SHA-256)'}
            {isJuridico && 'Upload probatório CNJ · Flag Segredo de Justiça · Remoção apenas de rascunho'}
            {isTecnico && 'Upload de acervo · Edição de metadados · Remoção bloqueada em bens homologados'}
            {isConsultor && 'Upload exclusivo em Vistoria Técnica · Edição e remoção bloqueadas pós-envio'}
            {isLeitor && 'Consulta e download apenas de arquivos públicos/internos · Sigilosos ocultos'}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs">
        <button
          type="button"
          onClick={() => onChangeAba('COFRE')}
          className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-bold transition ${
            abaAtiva === 'COFRE'
              ? 'bg-slate-900 text-white'
              : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
          }`}
        >
          <IconAdminDocumentos size={14} />
          <span>Cofre ({totalCofre})</span>
        </button>

        {isAdmin && (
          <button
            type="button"
            onClick={() => onChangeAba('QUARENTENA')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-bold transition ${
              abaAtiva === 'QUARENTENA'
                ? 'bg-red-700 text-white'
                : 'border border-red-200 bg-red-50 text-red-800 hover:bg-red-100'
            }`}
          >
            <IconAdminRisco size={14} />
            <span>Quarentena ClamAV ({totalQuarentena})</span>
          </button>
        )}
      </div>
    </div>
  );
}
