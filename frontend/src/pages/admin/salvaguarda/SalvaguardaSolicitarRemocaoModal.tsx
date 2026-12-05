import type { FormEvent } from 'react';
import { IconEscudoOuvidoria } from '../../../components/icons/SipmaIcons';
import type { SalvaguardaDTO } from '../../../types/dtos';

interface SalvaguardaSolicitarRemocaoModalProps {
  planoSolicitarRemocao: SalvaguardaDTO | null;
  motivoSolicitacaoTecnico: string;
  onChangeMotivoSolicitacaoTecnico: (value: string) => void;
  enviandoSolicitacao: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export function SalvaguardaSolicitarRemocaoModal({
  planoSolicitarRemocao,
  motivoSolicitacaoTecnico,
  onChangeMotivoSolicitacaoTecnico,
  enviandoSolicitacao,
  onClose,
  onSubmit,
}: SalvaguardaSolicitarRemocaoModalProps) {
  if (!planoSolicitarRemocao) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-solicitar-remocao"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={onSubmit}
        className="w-full max-w-lg space-y-4 rounded-2xl border border-amber-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-amber-100 pb-3">
          <div>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-amber-800">
              <IconEscudoOuvidoria size={14} />
              <span>Governança RBAC · Perfil TECNICO</span>
            </span>
            <h3
              id="titulo-modal-solicitar-remocao"
              className="mt-1 font-serif text-xl font-bold text-slate-900"
            >
              Solicitar Remoção Lógica ao Administrador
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

        <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-relaxed text-amber-950">
          <strong>Regra para TECNICO:</strong> O Técnico não realiza exclusão física ou
          administrativa direta. Se o plano foi apenas inviabilizado, utilize{' '}
          <strong>Editar Metas / Status</strong> para alterar o status para{' '}
          <code className="font-mono">CANCELADO</code>. Para erro grosseiro de cadastro ou
          duplicidade, envie a solicitação abaixo ao <strong>ADMIN</strong>.
        </p>

        <div>
          <label className="mb-1 block text-xs font-bold text-slate-700">
            Descrição do Erro de Cadastro ou Duplicidade (mín. 10 caracteres) *
          </label>
          <textarea
            value={motivoSolicitacaoTecnico}
            onChange={(e) => onChangeMotivoSolicitacaoTecnico(e.target.value)}
            required
            minLength={10}
            className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
            placeholder="Explique o erro material ou informe o ID do plano duplicado para análise do Administrador..."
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
            disabled={enviandoSolicitacao}
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-5 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400 disabled:opacity-50"
          >
            <IconEscudoOuvidoria size={14} />
            <span>
              {enviandoSolicitacao
                ? 'Enviando ao ADMIN...'
                : 'Enviar Solicitação Auditada ao ADMIN'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
