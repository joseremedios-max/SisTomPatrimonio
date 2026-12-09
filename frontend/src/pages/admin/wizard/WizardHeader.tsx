import { Link } from 'react-router-dom';
import type { StatusBemCultural } from '../../../types/dtos';
import {
  IconEscudoOuvidoria,
  IconLixeira,
  IconSalvarLocal,
  IconSetaEsquerda,
  IconSincronizarPwa,
} from '../../../components/icons/SipmaIcons';
import { ETAPAS_WIZARD } from './wizardHelpers';

interface WizardHeaderProps {
  modoEdicao: boolean;
  isAdmin: boolean;
  codigo: string;
  statusAtual: StatusBemCultural;
  etapa: number;
  autorOriginalNome: string | null;
  ultimoSyncServidor: string | null;
  ultimoSaveLocal: string | null;
  etapaResgatadaServidor: number | null;
  onSelectEtapa: (etapa: number) => void;
  onReiniciar: () => void;
  onExcluir: () => void;
}

export function WizardHeader({
  modoEdicao,
  isAdmin,
  codigo,
  statusAtual,
  etapa,
  autorOriginalNome,
  ultimoSyncServidor,
  ultimoSaveLocal,
  etapaResgatadaServidor,
  onSelectEtapa,
  onReiniciar,
  onExcluir,
}: WizardHeaderProps) {
  return (
    <div className="mb-6 border-b border-[var(--line)] pb-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <Link
              to="/admin/bens"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <IconSetaEsquerda size={14} />
              <span>Voltar a Bens culturais</span>
            </Link>
            {modoEdicao && (
              <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-bold text-amber-900">
                Edição / supervisão · {statusAtual}
              </span>
            )}
          </div>
          <h1 className="mt-2 font-[family-name:var(--font-display)] text-[30px] font-normal leading-tight text-[var(--ink)]">
            {modoEdicao ? `Editar bem cultural · ${codigo || 'carregando…'}` : 'Cadastrar bem cultural'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Etapa {etapa} de {ETAPAS_WIZARD.length} — <strong>{ETAPAS_WIZARD[etapa - 1]}</strong>
            {autorOriginalNome && (
              <span className="ml-2 text-xs text-slate-600">
                · Iniciado por: <strong>{autorOriginalNome}</strong>
              </span>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ultimoSyncServidor && (
            <div className="flex items-center gap-1.5 rounded border border-blue-200 bg-blue-50 px-2.5 py-1.5 text-xs font-semibold text-blue-800">
              <IconSincronizarPwa size={14} />
              <span>{ultimoSyncServidor}</span>
            </div>
          )}

          {ultimoSaveLocal && (
            <div className="flex items-center gap-2 rounded border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">
              <IconSalvarLocal size={14} />
              <span>Salvamento automático offline</span>
              <button
                type="button"
                onClick={onReiniciar}
                className="font-semibold underline hover:text-emerald-950"
              >
                Limpar rascunho
              </button>
            </div>
          )}

          {modoEdicao && isAdmin && (
            <button
              type="button"
              onClick={onExcluir}
              className="inline-flex items-center gap-1.5 rounded border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100"
            >
              <IconLixeira size={14} />
              <span>Excluir (exclusão lógica)</span>
            </button>
          )}
        </div>
      </div>

      {etapaResgatadaServidor && (
        <div className="mt-3 flex items-start gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
          <IconEscudoOuvidoria size={16} className="mt-0.5 shrink-0 text-amber-900" />
          <div>
            <strong>Resgate de Rascunho Sincronizado (EM_PREENCHIMENTO):</strong> O perito autor (
            <strong>{autorOriginalNome || 'Técnico SECMA'}</strong>) preencheu até a{' '}
            <strong>Etapa {etapaResgatadaServidor} de 10</strong> antes de se ausentar. O Wizard
            foi posicionado automaticamente na <strong>Etapa {etapa}</strong> para você concluir
            as etapas restantes (8, 9 e 10) e publicar com privilégio de supervisão do ADMIN.
          </div>
        </div>
      )}

      <div className="mt-3 grid grid-cols-5 gap-1 md:grid-cols-10">
        {ETAPAS_WIZARD.map((nomeEtapa, indice) => {
          const numeroEtapa = indice + 1;
          const alcancada = modoEdicao || numeroEtapa <= etapa;
          return (
            <button
              key={nomeEtapa}
              type="button"
              title={`${numeroEtapa}. ${nomeEtapa}`}
              aria-label={`Etapa ${numeroEtapa}: ${nomeEtapa}`}
              onClick={() => alcancada && onSelectEtapa(numeroEtapa)}
              className={`h-2.5 rounded transition ${
                numeroEtapa === etapa
                  ? 'bg-amber-500 ring-2 ring-amber-300'
                  : numeroEtapa < etapa
                    ? 'bg-emerald-700'
                    : modoEdicao
                      ? 'bg-emerald-200 hover:bg-emerald-400'
                      : 'bg-slate-200'
              }`}
            />
          );
        })}
      </div>

      <div className="mt-2 flex flex-wrap gap-1">
        {ETAPAS_WIZARD.map((nomeEtapa, indice) => {
          const numeroEtapa = indice + 1;
          const ativa = numeroEtapa === etapa;
          const alcancada = modoEdicao || numeroEtapa <= etapa;
          return (
            <button
              key={nomeEtapa}
              type="button"
              disabled={!alcancada}
              onClick={() => alcancada && onSelectEtapa(numeroEtapa)}
              className={`rounded px-2 py-0.5 text-[11px] font-medium transition ${
                ativa
                  ? 'bg-[#154348] font-bold text-white'
                  : alcancada
                    ? 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    : 'cursor-not-allowed bg-slate-50 text-slate-400'
              }`}
            >
              {numeroEtapa}. {nomeEtapa}
            </button>
          );
        })}
      </div>
    </div>
  );
}

