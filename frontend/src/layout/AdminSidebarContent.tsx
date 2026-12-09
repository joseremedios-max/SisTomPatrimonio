import { Link, useLocation } from 'react-router-dom';
import type { UsuarioDTO } from '../context/AuthContext';
import { Icon } from '../components/sip/Icon';
import { formatarPerfil } from '../utils/formatters';
import { MENU_GROUPS, itemAtivo } from './adminMenu';

interface AdminSidebarContentProps {
  usuario: UsuarioDTO | null;
  onNavigate?: () => void;
  onLogout: () => void;
}

/** Barra lateral escura do painel (protótipo · AdminShell). */
export function AdminSidebarContent({ usuario, onNavigate, onLogout }: AdminSidebarContentProps) {
  const { pathname } = useLocation();
  const podeCadastrarBem = usuario?.perfil === 'ADMIN' || usuario?.perfil === 'TECNICO';
  const inicial = (usuario?.nome || usuario?.email || 'S').trim().charAt(0).toUpperCase();

  return (
    <>
      <Link to="/admin/dashboard" className="brand" onClick={onNavigate} aria-label="SIP — Visão geral do painel">
        <div className="sip-crest" style={{ fontFamily: 'var(--font-mono)', fontSize: 13, fontWeight: 600, letterSpacing: '0.08em' }}>
          SIP
        </div>
        <div className="brand-text">
          <div className="name">Sistema Integrado</div>
          <div className="sub">Painel administrativo</div>
        </div>
      </Link>

      <div className="side-scroll">
        {podeCadastrarBem && (
          <Link to="/admin/bens/novo" className="side-cta" onClick={onNavigate} title="Cadastrar novo bem cultural">
            <Icon name="plus" size={13} />
            <span>Novo bem cultural</span>
          </Link>
        )}

        <nav aria-label="Menu administrativo">
          {MENU_GROUPS.map((grupo) => {
            const visiveis = grupo.itens.filter((item) => !item.roles || !usuario || item.roles.includes(usuario.perfil));
            if (!visiveis.length) return null;
            return (
              <div key={grupo.titulo} className="group">
                <div className="group-title">{grupo.titulo}</div>
                {visiveis.map((item) => {
                  const ativo = itemAtivo(item, pathname);
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onNavigate}
                      className={`nav-item ${ativo ? 'active' : ''}`}
                      aria-current={ativo ? 'page' : undefined}
                      title={item.label}
                    >
                      <Icon name={item.icon} size={15} stroke={1.4} />
                      <span className="nav-label">{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="user">
        <div className="avatar" aria-hidden="true">
          {inicial}
        </div>
        <div className="user-text" style={{ flex: 1, minWidth: 0 }}>
          <div style={{ color: '#FBF7EC', fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {usuario?.nome || usuario?.email || 'Servidor'}
          </div>
          <div style={{ color: '#6A6F66', fontSize: 11 }}>{formatarPerfil(usuario?.perfil)}</div>
        </div>
        <button type="button" className="logout" onClick={onLogout} aria-label="Encerrar sessão" title="Encerrar sessão">
          <Icon name="logout" size={14} />
        </button>
      </div>
    </>
  );
}
