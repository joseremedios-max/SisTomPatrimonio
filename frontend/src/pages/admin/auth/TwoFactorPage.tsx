import { Link } from 'react-router-dom';
import PageShell from '../../PageShell';
import { IconCadeado, IconEscudoOuvidoria, IconSetaEsquerda } from '../../../components/icons/SipmaIcons';

export default function TwoFactorPage() {
  return (
    <PageShell
      title="Desafio de autenticação em dois fatores"
      subtitle="Validação criptográfica adicional para operações críticas de governança patrimonial."
    >
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
        <div className="inline-flex items-center gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-900">
          <IconEscudoOuvidoria size={14} />
          <IconCadeado size={14} />
          <span>Verificação 2FA TOTP / Token Institucional</span>
        </div>
        <p className="text-sm text-slate-700">
          A política global de obrigatoriedade de 2FA já é parametrizável pelo perfil <strong className="font-semibold text-slate-900">ADMIN</strong> no módulo de Governança.
          A validação interativa de tokens TOTP/IdP no endpoint de autenticação encontra-se em implantação; utilize seu e-mail institucional e senha no acesso padrão.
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
