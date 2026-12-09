import { Link } from 'react-router-dom';
import { Icon } from '../../../components/sip/Icon';
import { AuthMoldura } from './AuthMoldura';

export default function RecoverCredentialsPage() {
  return (
    <AuthMoldura>
      <div className="caps">Acesso restrito · credenciais</div>
      <h1>Recuperar credenciais</h1>
      <p className="lead">Procedimento institucional seguro para redefinição de acesso funcional.</p>
      <div className="card" style={{ padding: '16px 18px', display: 'grid', gap: 12, fontSize: 13.5, lineHeight: 1.6, color: 'var(--ink-2)' }}>
        <span className="badge atencao" style={{ justifySelf: 'start' }}>
          <Icon name="lock" size={10} />
          Redefinição auditada SECMA / IPHAN
        </span>
        <p style={{ margin: 0 }}>
          Por política de segurança, o sistema não oferece redefinição anônima de senha. Solicite a redefinição ou o
          desbloqueio da conta ao perfil <strong>ADMIN</strong> em <strong>Governança → Usuários</strong>. Toda
          alteração gera registro imutável na trilha de auditoria.
        </p>
      </div>
      <Link to="/admin/login" className="btn" style={{ marginTop: 20 }}>
        ← Voltar ao acesso
      </Link>
    </AuthMoldura>
  );
}
