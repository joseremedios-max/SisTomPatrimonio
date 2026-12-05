import type { FormEvent } from 'react';
import { Input } from '../../../components/ui/Input';
import { IconEditar, IconSalvarLocal } from '../../../components/icons/SipmaIcons';
import type { DocumentoDTO } from '../../../types/dtos';
import type { FormEdicaoDocumento } from './documentosConstants';

interface DocumentoEdicaoModalProps {
  docEdicao: DocumentoDTO | null;
  formEdicao: FormEdicaoDocumento;
  setFormEdicao: (value: FormEdicaoDocumento) => void;
  podeVerSigilo: boolean;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
}

export function DocumentoEdicaoModal({
  docEdicao,
  formEdicao,
  setFormEdicao,
  podeVerSigilo,
  onClose,
  onSubmit,
}: DocumentoEdicaoModalProps) {
  if (!docEdicao) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
            <IconEditar size={17} className="text-[#0F2C3D]" />
            <span>Editar Metadados do Documento</span>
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
          <div>
            <label className="mb-1 block font-bold text-slate-700">Título *</label>
            <Input
              value={formEdicao.titulo}
              onChange={(e) => setFormEdicao({ ...formEdicao, titulo: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="mb-1 block font-bold text-slate-700">
              Autoria / Fonte Histórica
            </label>
            <Input
              value={formEdicao.autoriaExterna}
              onChange={(e) =>
                setFormEdicao({ ...formEdicao, autoriaExterna: e.target.value })
              }
              placeholder="Ex.: Foto tirada por Fulano, em 1980"
            />
          </div>

          <div>
            <label className="mb-1 block font-bold text-slate-700">Descrição Técnica</label>
            <textarea
              rows={2}
              value={formEdicao.descricao}
              onChange={(e) =>
                setFormEdicao({ ...formEdicao, descricao: e.target.value })
              }
              className="w-full rounded-xl border border-slate-300 p-2.5 text-xs"
            />
          </div>

          {podeVerSigilo && (
            <div>
              <label className="mb-1 block font-bold text-slate-700">
                Classificação de Segurança / Sigilo
              </label>
              <select
                value={formEdicao.classificacao}
                onChange={(e) =>
                  setFormEdicao({
                    ...formEdicao,
                    classificacao: e.target.value,
                    segredoJustica:
                      e.target.value === 'SIGILOSA' || e.target.value === 'RESTRITA',
                  })
                }
                className="w-full rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950"
              >
                <option value="PUBLICA">Pública</option>
                <option value="INTERNA">Interna</option>
                <option value="RESTRITA">Acesso Restrito (Oculto a Consultivos)</option>
                <option value="SIGILOSA">Segredo de Justiça (Oculto a Técnico/Consultor/Leitor)</option>
              </select>
            </div>
          )}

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
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 font-bold text-white hover:bg-emerald-900"
            >
              <IconSalvarLocal size={14} />
              <span>Salvar</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
