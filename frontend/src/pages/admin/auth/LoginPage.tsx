import { type FormEvent, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../../hooks/useAuth';
import { Icon } from '../../../components/sip/Icon';
import { AuthMoldura } from './AuthMoldura';

const DEV_CREDENCIAL_INICIAL = import.meta.env.DEV
  ? { email: 'tecnico@local.test', senha: 'Tecnico@12345' }
  : { email: '', senha: '' };

const DEV_ACESSOS_RAPIDOS = import.meta.env.DEV
  ? [
      { label: 'Técnico (IPHAN/SECMA)', email: 'tecnico@local.test', senha: 'Tecnico@12345' },
      { label: 'Admin geral (SECMA)', email: 'admin@local.test', senha: 'Admin@12345' },
    ]
  : [];

/** Acesso restrito (protótipo · LoginScreen). */
export default function LoginPage() {
  const { login, carregando } = useAuth();
  const navigate = useNavigate();
  const [erro, setErro] = useState('');
  const [email, setEmail] = useState(DEV_CREDENCIAL_INICIAL.email);
  const [senha, setSenha] = useState(DEV_CREDENCIAL_INICIAL.senha);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErro('');
    try {
      const autenticado = await login(email, senha);
      navigate(autenticado ? '/admin' : '/admin/2fa');
    } catch (error) {
      setErro(
        error instanceof Error ? error.message : 'Não foi possível entrar. Verifique as credenciais e tente novamente.'
      );
    }
  };

  return (
    <AuthMoldura>
      <div className="caps">Acesso restrito</div>
      <h1>Entrar no sistema</h1>
      <p className="lead">
        Plataforma de gestão do SIP — Sistema Integrado de Informações Patrimoniais. O acesso é exclusivo para
        servidores e técnicos credenciados.
      </p>

      <form onSubmit={submit} className="auth-fields">
        {erro && (
          <div role="alert" className="auth-error">
            {erro}
          </div>
        )}
        <div className="field">
          <label htmlFor="login-email">E-mail institucional</label>
          <input
            id="login-email"
            name="email"
            type="email"
            className="input"
            autoComplete="username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="servidor@secma.ma.gov.br"
            required
          />
        </div>
        <div className="field">
          <label htmlFor="login-senha">Senha</label>
          <input
            id="login-senha"
            name="senha"
            type="password"
            className="input"
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
            placeholder="••••••••••••"
            required
          />
        </div>
        <div className="between" style={{ fontSize: 13 }}>
          <Link to="/admin/2fa" className="muted" style={{ textDecoration: 'none' }}>
            Política 2FA
          </Link>
          <Link to="/admin/recuperar-credenciais" className="auth-link">
            Recuperar senha
          </Link>
        </div>
        <button className="btn primary lg" type="submit" disabled={carregando} style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}>
          {carregando ? 'Entrando…' : 'Acessar sistema'} <Icon name="arrow" size={14} />
        </button>
      </form>

      {DEV_ACESSOS_RAPIDOS.length > 0 && (
        <div className="auth-dev">
          <strong>Ambiente de desenvolvimento</strong> · credencial de teste pré-preenchida. Alterne o perfil:
          <div className="opts">
            {DEV_ACESSOS_RAPIDOS.map((item) => (
              <button
                key={item.email}
                type="button"
                className={`btn sm ${email === item.email ? 'primary' : ''}`}
                onClick={() => {
                  setEmail(item.email);
                  setSenha(item.senha);
                }}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </AuthMoldura>
  );
}
