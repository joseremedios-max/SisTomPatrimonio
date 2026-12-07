import type { FormEvent } from 'react';
import { Input } from '../../../components/ui/Input';
import type { PerfilUsuario, UsuarioDTO } from '../../../types/dtos';
import {
  IconCadeado,
  IconEditar,
  IconEscudoOuvidoria,
  IconRelogioHistorico,
  IconSalvarLocal,
} from '../../../components/icons/SipmaIcons';

export function formatarCpf(valor: string): string {
  const d = valor.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 3) return d;
  if (d.length <= 6) return `${d.slice(0, 3)}.${d.slice(3)}`;
  if (d.length <= 9) return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6)}`;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export interface FormEdicaoUsuario {
  nome: string;
  cpf: string;
  matriculaInstitucional: string;
  telefone: string;
  perfil: PerfilUsuario;
}

interface UsuarioEdicaoModalProps {
  usuarioEdicao: UsuarioDTO | null;
  formEdicao: FormEdicaoUsuario;
  onChangeForm: (next: FormEdicaoUsuario) => void;
  onClose: () => void;
  onSubmit: (event: FormEvent) => void;
  onForcarRedefinicaoSenha: (usuario: UsuarioDTO) => void;
  onResetar2Fa: (usuario: UsuarioDTO) => void;
}

export function UsuarioEdicaoModal({
  usuarioEdicao,
  formEdicao,
  onChangeForm,
  onClose,
  onSubmit,
  onForcarRedefinicaoSenha,
  onResetar2Fa,
}: UsuarioEdicaoModalProps) {
  if (!usuarioEdicao) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-200 pb-3">
          <h3 className="inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
            <IconEditar size={17} className="text-[#154348]" />
            <span>Editar Identidade &amp; Segurança</span>
          </h3>
          <button type="button" onClick={onClose} className="text-xs font-bold text-slate-500">
            Fechar
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-3 text-xs">
          <div>
            <label className="mb-1 flex items-center gap-1 font-bold text-slate-700">
              <IconCadeado size={12} className="text-amber-700" />
              <span>E-mail de Login (Bloqueado para Auditoria Imutável)</span>
            </label>
            <input
              value={usuarioEdicao.email}
              disabled
              className="w-full rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 font-mono text-xs text-slate-600"
            />
            <p className="mt-0.5 text-[11px] text-slate-500">
              Para trocar de e-mail institucional, inative esta conta e crie uma nova.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-bold text-slate-700">Nome Completo *</label>
              <Input
                value={formEdicao.nome}
                onChange={(e) => onChangeForm({ ...formEdicao, nome: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-slate-700">Perfil (Role RBAC) *</label>
              <select
                value={formEdicao.perfil}
                onChange={(e) =>
                  onChangeForm({ ...formEdicao, perfil: e.target.value as PerfilUsuario })
                }
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold"
              >
                <option value="ADMIN">ADMIN</option>
                <option value="TECNICO">TECNICO</option>
                <option value="JURIDICO">JURIDICO</option>
                <option value="CONSULTOR">CONSULTOR</option>
                <option value="LEITOR">LEITOR</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block font-bold text-slate-700">CPF</label>
              <Input
                value={formEdicao.cpf}
                onChange={(e) => onChangeForm({ ...formEdicao, cpf: formatarCpf(e.target.value) })}
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-slate-700">Matrícula</label>
              <Input
                value={formEdicao.matriculaInstitucional}
                onChange={(e) =>
                  onChangeForm({ ...formEdicao, matriculaInstitucional: e.target.value })
                }
              />
            </div>
            <div>
              <label className="mb-1 block font-bold text-slate-700">Telefone</label>
              <Input
                value={formEdicao.telefone}
                onChange={(e) => onChangeForm({ ...formEdicao, telefone: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-2 rounded-xl border border-amber-200 bg-amber-50/70 p-3">
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-950">
              <IconEscudoOuvidoria size={13} />
              <span>Credenciais &amp; 2FA (Padrão OWASP)</span>
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onForcarRedefinicaoSenha(usuarioEdicao)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#154348] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1F5A60]"
              >
                <IconCadeado size={12} />
                <span>Forçar Redefinição de Senha</span>
              </button>
              <button
                type="button"
                onClick={() => onResetar2Fa(usuarioEdicao)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-amber-400 bg-white px-3 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
              >
                <IconRelogioHistorico size={12} />
                <span>Resetar 2FA</span>
              </button>
            </div>
          </div>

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
              <span>Salvar Alterações</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface UsuarioInativarModalProps {
  usuario: UsuarioDTO | null;
  justificativa: string;
  onChangeJustificativa: (val: string) => void;
  onClose: () => void;
  onConfirmar: () => void;
}

export function UsuarioInativarModal({
  usuario,
  justificativa,
  onChangeJustificativa,
  onClose,
  onConfirmar,
}: UsuarioInativarModalProps) {
  if (!usuario) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
        <h3 className="mb-3 inline-flex items-center gap-2 font-serif text-base font-bold text-slate-900">
          <IconCadeado size={17} className="text-red-700" />
          <span>Inativar Conta (Soft Delete)</span>
        </h3>
        <p className="mb-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
          <strong>{usuario.nome}</strong> ({usuario.email}) terá o login e tokens JWT bloqueados
          imediatamente. O registro permanecerá no banco para exibir{' '}
          <em>"{usuario.nome} (Inativo)"</em> nos laudos e na Trilha de Auditoria.
        </p>
        <textarea
          rows={2}
          value={justificativa}
          onChange={(e) => onChangeJustificativa(e.target.value)}
          placeholder="Motivo da suspensão/inativação (ex.: fim de contrato ou desligamento)"
          className="mb-4 w-full rounded-xl border border-slate-300 p-2.5 text-xs"
        />
        <div className="flex justify-end gap-2 text-xs">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-4 py-2 font-bold text-slate-700"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirmar}
            className="rounded-xl bg-red-700 px-4 py-2 font-bold text-white hover:bg-red-800"
          >
            Confirmar Inativação
          </button>
        </div>
      </div>
    </div>
  );
}

