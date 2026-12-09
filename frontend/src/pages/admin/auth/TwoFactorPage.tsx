import { Link } from 'react-router-dom';
import { Icon } from '../../../components/sip/Icon';
import { AuthMoldura } from './AuthMoldura';

export default function TwoFactorPage() {
  return (
    <AuthMoldura>
      <div className="caps">Acesso restrito · 2FA</div>
      <h1>Autenticação em dois fatores</h1>
      <p className="lead">Validação adicional para operações críticas de governança patrimonial.</p>
      <div className="card" style={{ padding: '16px 18px', display: 'grid', gap: 12, fontSize: 13.5, lineHeight: 1.6, color: 'var(--ink-2)' }}>
        <span className="badge restaurado" style={{ justifySelf: 'start' }}>
          <Icon name="shield" size={10} />
          Verificação TOTP / token institucional
        </span>
        <p style={{ margin: 0 }}>
          A obrigatoriedade de 2FA é parametrizável pelo perfil <strong>ADMIN</strong> no módulo de Governança. A
          validação interativa de tokens TOTP/IdP encontra-se em implantação; utilize seu e-mail institucional e senha
          no acesso padrão.
        </p>
      </div>
      <Link to="/admin/login" className="btn" style={{ marginTop: 20 }}>
        ← Voltar ao acesso
      </Link>
    </AuthMoldura>
  );
}
