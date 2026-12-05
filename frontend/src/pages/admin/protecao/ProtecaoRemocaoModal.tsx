import type { FormEvent } from 'react';
import { IconEscudoOuvidoria, IconLixeira } from '../../../components/icons/SipmaIcons';
import type { Protecao } from './types';

type ProtecaoRemocaoModalProps = {
  processoParaRemover: Protecao;
  perfilAtivo: string;
  isAdmin: boolean;
  isTecnico: boolean;
  usuarioEmail?: string;
  motivoRemocao: string;
  onChangeMotivoRemocao: (value: string) => void;
  justificativaRemocao: string;
  onChangeJustificativaRemocao: (value: string) => void;
  removendo: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
};

export function ProtecaoRemocaoModal({
  processoParaRemover,
  perfilAtivo,
  isAdmin,
  isTecnico,
  usuarioEmail,
  motivoRemocao,
  onChangeMotivoRemocao,
  justificativaRemocao,
  onChangeJustificativaRemocao,
  removendo,
  onClose,
  onSubmit,
}: ProtecaoRemocaoModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-remocao-protecao"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={onSubmit}
        className="w-full max-w-xl space-y-4 rounded-2xl border border-red-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-red-100 pb-3">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-red-700">
              <IconEscudoOuvidoria size={14} />
              <span>
                {processoParaRemover.fase === 'HOMOLOGADO'
                  ? 'Operação Crítica: Destombamento Administrativo (Exclusivo ADMIN)'
                  : `Cancelamento / Remoção Lógica Auditada (${perfilAtivo})`}
              </span>
            </span>
            <h3
              id="titulo-modal-remocao-protecao"
              className="mt-1 font-serif text-xl font-bold text-slate-900"
            >
              {processoParaRemover.numeroProcesso} ({processoParaRemover.fase})
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
          >
            Fechar
          </button>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs leading-relaxed text-amber-950">
          {processoParaRemover.fase === 'HOMOLOGADO' ? (
            <>
              <strong>Atenção (Destombamento / Soft Delete):</strong> Este ato já se encontra{' '}
              <strong>HOMOLOGADO</strong>. Apenas o perfil <strong>ADMIN</strong> possui
              autoridade para revogá-lo por decisão judicial ou superior. O registro permanecerá
              retido na base com status <code className="font-mono">REVOGADO</code> e seu e-mail
              (<code className="font-mono">{usuarioEmail || 'admin@secma.ma.gov.br'}</code>) e
              IP ficarão perpetuamente cravados na Trilha de Auditoria.
            </>
          ) : isTecnico ? (
            <>
              <strong>Regra para TECNICO:</strong> O perfil Técnico pode remover processos apenas
              por <strong>erro de digitação inicial</strong> (quando ainda na fase{' '}
              <code className="font-mono">EM_ESTUDO</code>) ou cancelar processos que foram{' '}
              <strong>indeferidos tecnicamente</strong>, sempre deixando registro na Trilha de
              Auditoria.
            </>
          ) : (
            <>
              <strong>Governança ADMIN (Soft Delete):</strong> A remoção lógica encerra a
              vigência do processo e grava o snapshot completo na Trilha de Auditoria com seu
              e-mail e IP.
            </>
          )}
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Classificação Legal do Motivo *
          </label>
          <select
            value={motivoRemocao}
            onChange={(e) => onChangeMotivoRemocao(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm font-semibold"
          >
            {isAdmin && (
              <>
                <option value="DESTOMBAMENTO_DECISAO_JUDICIAL_SUPERIOR">
                  Destombamento por Decisão Judicial ou Superior (Ato Homologado)
                </option>
                <option value="REMOCAO_ADMINISTRATIVA">
                  Remoção Administrativa de Processo Avançado (ADMIN)
                </option>
              </>
            )}
            {(isAdmin || processoParaRemover.fase === 'EM_ESTUDO') && (
              <option value="ERRO_DIGITACAO_INICIAL">
                Erro Material de Digitação após a Criação (Fase Inicial: EM_ESTUDO)
              </option>
            )}
            <option value="INDEFERIMENTO_TECNICO">
              Cancelamento por Indeferimento Técnico Fundamentado
            </option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Justificativa Obrigatória para a Trilha de Auditoria (mín. 10 caracteres) *
          </label>
          <textarea
            value={justificativaRemocao}
            onChange={(e) => onChangeJustificativaRemocao(e.target.value)}
            required
            minLength={10}
            className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
            placeholder="Informe o número do acórdão/decisão judicial, despacho superior ou parecer técnico que fundamenta o ato..."
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Voltar
          </button>
          <button
            type="submit"
            disabled={removendo}
            className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-5 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50"
          >
            <IconLixeira size={14} />
            <span>
              {removendo
                ? 'Registrando na Auditoria...'
                : processoParaRemover.fase === 'HOMOLOGADO'
                  ? 'Confirmar Destombamento Auditado'
                  : 'Confirmar Remoção / Cancelamento'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
