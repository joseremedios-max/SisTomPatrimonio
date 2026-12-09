import { useContext, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { Icon } from '../components/sip/Icon';
import { AdminSidebarContent } from './AdminSidebarContent';
import { rotuloDaRota } from './adminMenu';

const hoje = () =>
  new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }).replace('.', '').replace(/ de /g, ' ');

/** Shell do painel administrativo (protótipo · AdminShell). */
export function AdminLayout() {
  const { usuario, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [menuAberto, setMenuAberto] = useState(false);

  const sair = () => {
    setMenuAberto(false);
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="admin-shell">
      <aside className={`admin-side ${menuAberto ? 'open' : ''}`} aria-label="Navegação do painel">
        <AdminSidebarContent usuario={usuario} onNavigate={() => setMenuAberto(false)} onLogout={sair} />
      </aside>
      {menuAberto && <div className="admin-backdrop" aria-hidden="true" onClick={() => setMenuAberto(false)} />}

      <div className="admin-main">
        <div className="admin-top">
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
            <button
              type="button"
              className="icon-btn admin-menu-btn"
              aria-label="Abrir menu administrativo"
              aria-expanded={menuAberto}
              onClick={() => setMenuAberto(true)}
            >
              <Icon name="list" size={14} />
            </button>
            <div className="crumbs">
              <b>{rotuloDaRota(pathname)}</b> · {hoje()}
            </div>
          </div>
          <div className="tools">
            {usuario?.perfil === 'ADMIN' && (
              <Link to="/admin/configuracoes" className="icon-btn" aria-label="Configurações" title="Configurações">
                <Icon name="settings" size={14} />
              </Link>
            )}
            <Link to="/" target="_blank" rel="noopener noreferrer" className="btn ghost sm" title="Abre o site público em nova aba">
              <Icon name="external" size={12} />
              Ver site público
            </Link>
          </div>
        </div>
        <main className="admin-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
