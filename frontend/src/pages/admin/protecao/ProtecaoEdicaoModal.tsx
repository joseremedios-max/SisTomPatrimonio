import type { FormEvent } from 'react';
import { FieldLabel, FormRequiredLegend } from '../../../components/forms/FieldLabel';
import { Input } from '../../../components/ui/Input';
import { IconSalvarLocal } from '../../../components/icons/SipmaIcons';
import {
  LIVROS_REGISTRO_IMATERIAIS,
  LIVROS_TOMBO_MATERIAIS,
  TODOS_LIVROS_OFICIAIS,
} from './livrosTombo';
import type { Protecao } from './types';

type ProtecaoEdicaoModalProps = {
  processoEmEdicao: Protecao;
  perfilAtivo: string;
  isAdmin: boolean;
  editEsfera: string;
  onChangeEditEsfera: (value: string) => void;
  editTipoProtecao: string;
  onChangeEditTipoProtecao: (value: string) => void;
  editFase: string;
  onChangeEditFase: (value: string) => void;
  editLivroTombo: string;
  onChangeEditLivroTombo: (value: string) => void;
  editAtoNormativo: string;
  onChangeEditAtoNormativo: (value: string) => void;
  editNumeroInscricao: string;
  onChangeEditNumeroInscricao: (value: string) => void;
  editFolha: string;
  onChangeEditFolha: (value: string) => void;
  editObservacao: string;
  onChangeEditObservacao: (value: string) => void;
  salvandoEdicao: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
};

export function ProtecaoEdicaoModal({
  processoEmEdicao,
  perfilAtivo,
  isAdmin,
  editEsfera,
  onChangeEditEsfera,
  editTipoProtecao,
  onChangeEditTipoProtecao,
  editFase,
  onChangeEditFase,
  editLivroTombo,
  onChangeEditLivroTombo,
  editAtoNormativo,
  onChangeEditAtoNormativo,
  editNumeroInscricao,
  onChangeEditNumeroInscricao,
  editFolha,
  onChangeEditFolha,
  editObservacao,
  onChangeEditObservacao,
  salvandoEdicao,
  onClose,
  onSubmit,
}: ProtecaoEdicaoModalProps) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="titulo-modal-edicao-protecao"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
    >
      <form
        onSubmit={onSubmit}
        className="w-full max-w-2xl space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-3">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">
              {editFase === 'HOMOLOGADO'
                ? 'Validação Final & Inscrição no Livro do Tombo (Exclusivo ADMIN)'
                : `Atualização de Instrução Processual (${perfilAtivo})`}
            </span>
            <h3
              id="titulo-modal-edicao-protecao"
              className="font-serif text-xl font-bold text-slate-900"
            >
              Processo {processoEmEdicao.numeroProcesso}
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

        <FormRequiredLegend extraHint="Livro, Ato Normativo e Inscrição tornam-se obrigatórios na fase HOMOLOGADO." />

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <FieldLabel label="Esfera" required />
            <select
              value={editEsfera}
              onChange={(e) => onChangeEditEsfera(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
            >
              <option value="ESTADUAL">ESTADUAL</option>
              <option value="FEDERAL">FEDERAL</option>
              <option value="MUNICIPAL">MUNICIPAL</option>
              <option value="INTERNACIONAL">INTERNACIONAL</option>
            </select>
          </div>

          <div>
            <FieldLabel label="Tipo de Proteção" required />
            <select
              value={editTipoProtecao}
              onChange={(e) => onChangeEditTipoProtecao(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm"
            >
              <option value="TOMBAMENTO">TOMBAMENTO</option>
              <option value="REGISTRO">REGISTRO</option>
              <option value="VALORACAO">VALORACAO</option>
            </select>
          </div>

          <div>
            <FieldLabel label="Fase Processual" required />
            <select
              value={editFase}
              onChange={(e) => onChangeEditFase(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white p-2 text-sm font-bold"
            >
              <option value="EM_ESTUDO">EM_ESTUDO</option>
              <option value="EM_INSTRUCAO">EM_INSTRUCAO</option>
              <option value="PROVISORIO">PROVISORIO</option>
              {isAdmin && <option value="HOMOLOGADO">HOMOLOGADO (ADMIN)</option>}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel
              label="Livro do Tombo / Registro"
              required={editFase === 'HOMOLOGADO'}
              optional={editFase !== 'HOMOLOGADO'}
            />
            <select
              value={editLivroTombo}
              onChange={(e) => onChangeEditLivroTombo(e.target.value)}
              required={editFase === 'HOMOLOGADO'}
              className="w-full rounded-lg border border-slate-300 bg-white p-2 text-xs font-medium text-slate-800"
            >
              <option value="">Selecione o Livro oficial...</option>
              <optgroup label="Livros do Tombo (Decreto-Lei nº 25/1937)">
                {LIVROS_TOMBO_MATERIAIS.map((livro) => (
                  <option key={livro} value={livro}>
                    {livro}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Livros de Registro Imaterial (Decreto nº 3.551/2000)">
                {LIVROS_REGISTRO_IMATERIAIS.map((livro) => (
                  <option key={livro} value={livro}>
                    {livro}
                  </option>
                ))}
              </optgroup>
              {editLivroTombo && !TODOS_LIVROS_OFICIAIS.includes(editLivroTombo as never) && (
                <option value={editLivroTombo}>{editLivroTombo}</option>
              )}
            </select>
          </div>
          <div>
            <FieldLabel
              label="Ato Normativo Definitivo"
              required={editFase === 'HOMOLOGADO'}
              optional={editFase !== 'HOMOLOGADO'}
            />
            <Input
              value={editAtoNormativo}
              onChange={(e) => onChangeEditAtoNormativo(e.target.value)}
              placeholder="Ex.: Decreto Estadual nº 39.990/2026"
              required={editFase === 'HOMOLOGADO'}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <FieldLabel
              label="Nº de Inscrição no Livro"
              required={editFase === 'HOMOLOGADO'}
              optional={editFase !== 'HOMOLOGADO'}
            />
            <Input
              value={editNumeroInscricao}
              onChange={(e) => onChangeEditNumeroInscricao(e.target.value)}
              placeholder="Ex.: INS-MA-0105"
              required={editFase === 'HOMOLOGADO'}
            />
          </div>
          <div>
            <FieldLabel label="Folha" optional />
            <Input
              value={editFolha}
              onChange={(e) => onChangeEditFolha(e.target.value)}
              placeholder="Ex.: Folha 22"
            />
          </div>
        </div>

        <div>
          <FieldLabel label="Parecer Técnico / Despacho de Instrução" optional />
          <textarea
            value={editObservacao}
            onChange={(e) => onChangeEditObservacao(e.target.value)}
            className="min-h-24 w-full rounded-xl border border-slate-300 p-3 text-sm"
            placeholder="Anexe ou atualize o parecer técnico de instrução ou despacho de homologação..."
          />
        </div>

        <div className="flex justify-end gap-2 border-t border-slate-100 pt-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>
          <button
            type="submit"
            disabled={salvandoEdicao}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-5 py-2 text-xs font-bold text-white hover:bg-emerald-900 disabled:opacity-50"
          >
            <IconSalvarLocal size={14} />
            <span>
              {salvandoEdicao
                ? 'Salvando...'
                : editFase === 'HOMOLOGADO'
                  ? 'Confirmar Homologação e Tombar Bem'
                  : 'Salvar Alterações e Parecer'}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
}
