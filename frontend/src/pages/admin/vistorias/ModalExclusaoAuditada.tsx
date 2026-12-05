import React, { type FormEvent } from 'react';
import { IconLixeira } from '../../../components/icons/SipmaIcons';
import type { UsuarioDTO, VistoriaDTO } from '../../../types/dtos';
import { OPCOES_SUBTITULO_DESCARTE } from './vistoriasTypes';

interface ModalExclusaoAuditadaProps {
  isAdmin: boolean;
  usuario: UsuarioDTO | null;
  vistoriaParaExcluir: VistoriaDTO;
  motivoExclusao: string;
  justificativaExclusao: string;
  obterNomeBem: (vistoria: VistoriaDTO) => string;
  onChangeMotivo: (motivo: string) => void;
  onChangeJustificativa: (justificativa: string) => void;
  onCancelar: () => void;
  onConfirmar: (event: FormEvent) => void;
}

export const ModalExclusaoAuditada: React.FC<ModalExclusaoAuditadaProps> = ({
  isAdmin,
  usuario,
  vistoriaParaExcluir,
  motivoExclusao,
  justificativaExclusao,
  obterNomeBem,
  onChangeMotivo,
  onChangeJustificativa,
  onCancelar,
  onConfirmar,
}) => {
  return (
    <form
      onSubmit={onConfirmar}
      data-testid="modal-exclusao-auditada-vistoria"
      className="bg-red-50 border-2 border-red-400 rounded-xl p-5 shadow-md space-y-4"
    >
      <div className="flex flex-wrap justify-between items-start gap-2 border-b border-red-200 pb-3">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-red-800">
            🛡️{' '}
            {isAdmin
              ? 'Exclusão Lógica (Soft Delete) e Rastreabilidade Append-Only (Autoridade ADMIN)'
              : 'Remoção de Laudo por Erro/Duplicidade com Responsabilização Técnica (Perfil TECNICO)'}
          </span>
          <h2 className="text-lg font-bold text-slate-900 mt-0.5">
            Remover / Invalidar Vistoria: {vistoriaParaExcluir.codigo} —{' '}
            {obterNomeBem(vistoriaParaExcluir)}
          </h2>
          <p className="text-xs text-red-900 mt-0.5">
            A exclusão de um laudo técnico nunca é silenciosa: o registro sofre{' '}
            <strong>Exclusão Lógica (Soft Delete)</strong> e o ato fica selado para sempre na{' '}
            <strong>Trilha de Auditoria (append-only)</strong> responsabilizando{' '}
            <strong>
              {usuario?.nome} ({usuario?.perfil})
            </strong>{' '}
            com data/hora, endereço IP e a justificativa formal abaixo.
          </p>
        </div>
        <button
          type="button"
          onClick={onCancelar}
          className="text-xs font-bold text-slate-700 underline"
        >
          Cancelar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">
            Classificação do Motivo de Remoção *
          </label>
          <select
            value={motivoExclusao}
            onChange={(e) => onChangeMotivo(e.target.value)}
            className="w-full p-2 border border-red-300 rounded text-xs bg-white font-medium"
          >
            {OPCOES_SUBTITULO_DESCARTE.map((op) => (
              <option key={op.valor} value={op.valor}>
                {op.rotulo}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block text-xs font-bold text-slate-800 mb-1">
            Justificativa Formal para a Trilha de Auditoria *
          </label>
          <input
            type="text"
            required
            placeholder="Descreva o motivo formal (ex: duplicidade de sincronização 3G ou imóvel vizinho inspecionado por engano)..."
            value={justificativaExclusao}
            onChange={(e) => onChangeJustificativa(e.target.value)}
            className="w-full p-2 border border-red-300 rounded text-xs bg-white"
          />
        </div>
      </div>

      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={onCancelar}
          className="px-3 py-1.5 bg-white border border-slate-300 rounded text-xs font-semibold text-slate-700"
        >
          Cancelar
        </button>
        <button
          type="submit"
          data-testid="btn-confirmar-exclusao-auditada"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-red-700 text-white rounded text-xs font-bold hover:bg-red-800"
        >
          <IconLixeira size={13} />
          <span>Confirmar Remoção e Registrar na Auditoria</span>
        </button>
      </div>
    </form>
  );
};
