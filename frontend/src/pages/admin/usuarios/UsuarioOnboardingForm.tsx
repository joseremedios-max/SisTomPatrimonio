import type { FormEvent } from 'react';
import { Input } from '../../../components/ui/Input';
import type { PerfilUsuario } from '../../../types/dtos';
import { IconAdminUsuarios, IconAdminWizard } from '../../../components/icons/SipmaIcons';
import { formatarCpf } from './UsuarioModals';

export interface FormCriarUsuario {
  nome: string;
  cpf: string;
  matriculaInstitucional: string;
  telefone: string;
  email: string;
  senha: string;
  perfil: PerfilUsuario;
}

interface UsuarioOnboardingFormProps {
  formCriar: FormCriarUsuario;
  onChange: (next: FormCriarUsuario) => void;
  onSubmit: (event: FormEvent) => void;
}

export function UsuarioOnboardingForm({
  formCriar,
  onChange,
  onSubmit,
}: UsuarioOnboardingFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
    >
      <h2 className="mb-3 inline-flex items-center gap-2 font-serif text-sm font-bold text-slate-900">
        <IconAdminWizard size={16} className="text-[#154348]" />
        <span>Onboarding de Novo Usuário e Delegação de Role (RBAC)</span>
      </h2>

      <div className="grid gap-3 md:grid-cols-4">
        <Input
          placeholder="Nome completo *"
          value={formCriar.nome}
          onChange={(e) => onChange({ ...formCriar, nome: e.target.value })}
          required
        />
        <Input
          placeholder="CPF (000.000.000-00)"
          value={formCriar.cpf}
          onChange={(e) => onChange({ ...formCriar, cpf: formatarCpf(e.target.value) })}
        />
        <Input
          placeholder="Matrícula institucional (opcional)"
          value={formCriar.matriculaInstitucional}
          onChange={(e) => onChange({ ...formCriar, matriculaInstitucional: e.target.value })}
        />
        <Input
          placeholder="Telefone / Contato"
          value={formCriar.telefone}
          onChange={(e) => onChange({ ...formCriar, telefone: e.target.value })}
        />
        <Input
          type="email"
          placeholder="E-mail institucional (imutável) *"
          value={formCriar.email}
          onChange={(e) => onChange({ ...formCriar, email: e.target.value })}
          required
        />
        <Input
          type="password"
          placeholder="Senha inicial provisória *"
          value={formCriar.senha}
          onChange={(e) => onChange({ ...formCriar, senha: e.target.value })}
          required
        />
        <select
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-800"
          value={formCriar.perfil}
          onChange={(e) => onChange({ ...formCriar, perfil: e.target.value as PerfilUsuario })}
        >
          <option value="TECNICO">TECNICO (Perito / Técnico Patrimonial)</option>
          <option value="JURIDICO">JURIDICO (Apoio Jurídico Patrimonial)</option>
          <option value="CONSULTOR">CONSULTOR (Campo / Vistorias PWA)</option>
          <option value="LEITOR">LEITOR (Consulta Institucional)</option>
          <option value="ADMIN">ADMIN (Administrador do Sistema)</option>
        </select>
        <button
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-emerald-900"
          type="submit"
        >
          <IconAdminUsuarios size={15} />
          <span>Conceder Acesso</span>
        </button>
      </div>
    </form>
  );
}

