import { Link } from 'react-router-dom';
import type { BemCulturalDTO } from '../../../types/dtos';
import {
  IconAdminUsuarios,
  IconEditar,
  IconEscudoOuvidoria,
} from '../../../components/icons/SipmaIcons';

interface PainelSupervisaoAdminProps {
  bemSupervisao: BemCulturalDTO | null;
  perfilUsuario?: string;
  isAdmin: boolean;
  motivoSupervisao: string;
  processandoAcao: boolean;
  onChangeMotivo: (val: string) => void;
  onFechar: () => void;
  onAssumirRascunho: (bem: BemCulturalDTO) => void;
  onPublicar: (bem: BemCulturalDTO, contornarSegregacao: boolean) => void;
}

export function PainelSupervisaoAdmin({
  bemSupervisao,
  perfilUsuario,
  isAdmin,
  motivoSupervisao,
  processandoAcao,
  onChangeMotivo,
  onFechar,
  onAssumirRascunho,
  onPublicar,
}: PainelSupervisaoAdminProps) {
  if (!bemSupervisao) return null;

  return (
    <div
      data-testid="painel-supervisao-admin"
      className="space-y-4 rounded-2xl border-2 border-amber-400 bg-amber-50/90 p-5 shadow-md"
    >
      <div className="flex flex-wrap items-start justify-between gap-2 border-b border-amber-200 pb-3">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900">
            <IconEscudoOuvidoria size={15} />
            <span>
              Supervisão Completa do Inventário · Privilégio Institucional ({perfilUsuario})
            </span>
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-slate-900">
            {bemSupervisao.codigo} — {bemSupervisao.nome}
          </h2>
          <p className="text-xs text-slate-700">
            Status atual: <strong>{bemSupervisao.status}</strong>
            {bemSupervisao.criadoPorNome && (
              <span>
                {' '}
                · Cadastro iniciado por: <strong>{bemSupervisao.criadoPorNome}</strong>
              </span>
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={onFechar}
          className="text-xs font-bold text-slate-600 underline hover:text-slate-900"
        >
          Fechar painel
        </button>
      </div>

      <p className="text-xs leading-relaxed text-slate-700">
        Se um <strong>Técnico (Perito)</strong> iniciou este cadastro e entrou em{' '}
        <strong>licença médica</strong> ou afastamento, o <strong>ADMIN</strong> pode assumir a
        titularidade do rascunho, editá-lo no <strong>Wizard de 10 Etapas</strong>, contornar o
        bloqueio de segregação de funções para garantir a continuidade do serviço público e
        publicar o bem cultural.
      </p>

      <div>
        <label className="mb-1 block text-xs font-bold text-slate-800">
          Justificativa de Supervisão / Continuidade do Serviço Público (registrada na Auditoria):
        </label>
        <input
          type="text"
          value={motivoSupervisao}
          onChange={(e) => onChangeMotivo(e.target.value)}
          className="w-full rounded-lg border border-amber-300 bg-white px-3 py-2 text-xs text-slate-900"
        />
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
        <Link
          to={`/admin/bens/${bemSupervisao.id}/editar`}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-100"
        >
          <IconEditar size={14} />
          <span>Abrir e Editar no Wizard de 10 Etapas</span>
        </Link>

        {isAdmin && (
          <button
            type="button"
            disabled={processandoAcao}
            onClick={() => onAssumirRascunho(bemSupervisao)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-amber-700 disabled:opacity-50"
          >
            <IconAdminUsuarios size={14} />
            <span>Assumir Rascunho (Avocar Cadastro)</span>
          </button>
        )}

        <button
          type="button"
          disabled={processandoAcao}
          onClick={() => onPublicar(bemSupervisao, isAdmin)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-800 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-900 disabled:opacity-50"
        >
          <IconEscudoOuvidoria size={14} />
          <span>
            {isAdmin
              ? 'Contornar Segregação e Publicar Bem Cultural'
              : 'Homologar e Publicar Bem Cultural'}
          </span>
        </button>
      </div>
    </div>
  );
}

