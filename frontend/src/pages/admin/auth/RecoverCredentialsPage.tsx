import { Link } from 'react-router-dom';
import PageShell from '../../PageShell';
import { IconCadeado, IconSetaEsquerda } from '../../../components/icons/SipmaIcons';

export default function RecoverCredentialsPage() {
  return (
    <PageShell
      title="Recuperar credenciais"
      subtitle="Procedimento institucional seguro para redefinição de acesso funcional RBAC."
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-900">
          <IconCadeado size={14} />
          <span>Redefinição Auditada SECMA / IPHAN</span>
        </div>
        <p className="text-sm text-slate-700">
          Por política de segurança institucional, o sistema não possui autoatendimento anônimo de redefinição de senha.
          Solicite a redefinição ou o desbloqueio de conta ao perfil <strong className="font-semibold text-slate-900">ADMIN</strong> em{' '}
          <span className="font-medium text-slate-900">Governança → Usuários &amp; RBAC</span>. Toda alteração gera registro imutável na trilha de auditoria.
        </p>
        <Link
          to="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0F2C3D] hover:underline"
        >
          <IconSetaEsquerda size={14} />
          <span>Voltar ao Acesso Técnico</span>
        </Link>
      </div>
    </PageShell>
  );
}
