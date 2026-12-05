import type { FormEvent } from 'react';
import { IconLixeira } from '../../../components/icons/SipmaIcons';
import type { ProcessoJudicialDTO } from '../../../types/dtos';
import type { ModoRemocao } from './juridicoConstants';

interface RemoverProcessoModalProps {
  aberto: boolean;
  processoSelecionado: ProcessoJudicialDTO | null;
  modoRemocao: ModoRemocao;
  justificativaRemocao: string;
  onJustificativaChange: (valor: string) => void;
  onFechar: () => void;
  onConfirmar: (event: FormEvent) => Promise<void>;
}

export function RemoverProcessoModal({
  aberto,
  processoSelecionado,
  modoRemocao,
  justificativaRemocao,
  onJustificativaChange,
  onFechar,
  onConfirmar,
}: RemoverProcessoModalProps) {
  if (!aberto || !processoSelecionado) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <div className="flex items-center gap-2">
            <IconLixeira size={18} className="text-red-700" />
            <h3 className="font-serif text-base font-bold text-slate-900">
              {modoRemocao === 'SOFT_DELETE_ADMIN' &&
                'Exclusão Lógica de Processo Judicial (Soft Delete ADMIN)'}
              {modoRemocao === 'RASCUNHO_JURIDICO' &&
                'Remover Cadastro Inicial em Rascunho (JURIDICO)'}
              {modoRemocao === 'SOLICITAR_ADMIN' &&
                'Solicitar Intervenção do ADMIN para Processo Consolidado'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onFechar}
            className="rounded px-2 py-1 text-xs font-bold text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            Fechar
          </button>
        </div>

        <form onSubmit={onConfirmar} className="space-y-4 text-xs">
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-slate-700">
            <p>
              <strong>Processo CNJ:</strong> {processoSelecionado.numeroProcesso}
            </p>
            <p className="mt-1">
              {modoRemocao === 'SOFT_DELETE_ADMIN' &&
                'Ação exclusiva do perfil ADMIN: executa a exclusão lógica (Soft Delete) do processo judicial e crava permanentemente a justificativa, o e-mail e o IP na Trilha de Auditoria.'}
              {modoRemocao === 'RASCUNHO_JURIDICO' &&
                'Este processo está na fase INICIAL e ainda não recebeu movimentações nem documentos probatórios, podendo ser descartado pelo perfil JURIDICO.'}
              {modoRemocao === 'SOLICITAR_ADMIN' &&
                'O perfil JURIDICO não pode apagar diretamente um processo consolidado que já recebeu movimentações ou documentos probatórios. Envie abaixo a justificativa para que o ADMIN execute a exclusão lógica.'}
            </p>
          </div>

          <div>
            <label className="mb-1 block font-bold text-slate-800">
              Justificativa para a Trilha de Auditoria{' '}
              {modoRemocao !== 'RASCUNHO_JURIDICO' ? '(Obrigatória — mín. 10 caracteres) *' : '(Opcional)'}
            </label>
            <textarea
              rows={3}
              value={justificativaRemocao}
              onChange={(e) => onJustificativaChange(e.target.value)}
              placeholder="Ex.: Processo cadastrado em duplicidade na base da Procuradoria-Geral do Estado."
              required={modoRemocao !== 'RASCUNHO_JURIDICO'}
              className="w-full rounded-xl border border-slate-300 p-3 text-xs focus:border-red-600 focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onFechar}
              className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800"
            >
              <IconLixeira size={14} />
              <span>
                {modoRemocao === 'SOFT_DELETE_ADMIN' && 'Confirmar Soft Delete (ADMIN)'}
                {modoRemocao === 'RASCUNHO_JURIDICO' && 'Descartar Rascunho'}
                {modoRemocao === 'SOLICITAR_ADMIN' && 'Enviar Solicitação ao ADMIN'}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
