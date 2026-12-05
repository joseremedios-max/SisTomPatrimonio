import { Link } from 'react-router-dom';
import {
  IconAdminJuridico,
  IconAdminRisco,
  IconAdminVistorias,
  IconAdminWizard,
  IconEscudoOuvidoria,
} from '../../../components/icons/SipmaIcons';
import type { ContadoresRisco } from './riscoConstants';

interface RiscoHeaderBarProps {
  perfil: string;
  isAdmin: boolean;
  isTecnico: boolean;
  isJuridico: boolean;
  isConsultor: boolean;
  isLeitor: boolean;
  contadores: ContadoresRisco;
  onAbrirModalAlerta: () => void;
}

export function RiscoHeaderBar({
  perfil,
  isAdmin,
  isTecnico,
  isJuridico,
  isConsultor,
  isLeitor,
  contadores,
  onAbrirModalAlerta,
}: RiscoHeaderBarProps) {
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-4 text-slate-700 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 text-slate-700">
          <IconAdminRisco size={18} />
        </span>
        <div className="text-xs">
          <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-0.5 font-bold uppercase tracking-wider text-slate-700">
            <IconEscudoOuvidoria size={12} />
            <span>Perfil: {perfil}</span>
          </span>
          <p className="mt-1 text-slate-500">
            {isAdmin && 'Gestão de crise · Alerta manual · Intervenção executiva · Arquivamento de falsos alertas'}
            {isTecnico && 'Triagem da Ouvidoria · Validação pericial · Resolução com histórico preservado'}
            {isJuridico && 'Leitura direcionada para ações preventivas/punitivas · Edição e remoção bloqueadas'}
            {isConsultor && 'Alimentação indireta via Vistorias PWA · Edição e remoção bloqueadas no painel'}
            {isLeitor && 'Auditoria externa (TCE) · Leitura estrita com monitoramento de morosidade'}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
          Crítico: <strong className="text-red-700">{contadores.criticos}</strong>
        </span>
        <span className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
          Alto: <strong className="text-orange-700">{contadores.altos}</strong>
        </span>
        <span className="rounded bg-slate-100 px-3 py-1.5 font-semibold text-slate-700">
          Ouvidoria: <strong>{contadores.ouvidoria}</strong>
        </span>

        {isAdmin && (
          <button
            type="button"
            onClick={onAbrirModalAlerta}
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800"
          >
            <IconAdminWizard size={14} />
            <span>Alerta Manual (Crise)</span>
          </button>
        )}

        {isTecnico && (
          <Link
            to="/reportar-inconsistencia"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800"
          >
            <IconEscudoOuvidoria size={14} />
            <span>Ouvidoria Cidadã</span>
          </Link>
        )}

        {isConsultor && (
          <Link
            to="/admin/vistorias"
            className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 font-bold text-white hover:bg-slate-800"
          >
            <IconAdminVistorias size={14} />
            <span>Enviar Patologia (Vistorias PWA)</span>
          </Link>
        )}

        {isJuridico && (
          <Link
            to="/admin/processos"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-3.5 py-2 font-bold text-slate-950 hover:bg-amber-300"
          >
            <IconAdminJuridico size={14} />
            <span>Módulo Jurídico (Ações/Multas)</span>
          </Link>
        )}
      </div>
    </div>
  );
}
