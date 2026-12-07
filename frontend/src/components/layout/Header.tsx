import { Link, NavLink, useLocation } from 'react-router-dom';
import { Icon } from '../sip/Icon';

const ITENS: { to: string; label: string; end?: boolean }[] = [
  { to: '/', label: 'Início', end: true },
  { to: '/mapa', label: 'Mapa' },
  { to: '/acervo', label: 'Acervo', end: true },
  { to: '/acervo/imaterial', label: 'Imaterial' },
  { to: '/acervo/arqueologico', label: 'Arqueológicos' },
  { to: '/sobre', label: 'Sobre' },
];

/** Cabeçalho público do protótipo SIP: brasão, nome do sistema e navegação. */
export function Header({ authenticated = false }: { authenticated?: boolean }) {
  const { pathname } = useLocation();
  const acervoAtivo = pathname === '/acervo' || pathname === '/acervo/material' || pathname.startsWith('/ficha');

  return (
    <header role="banner" className="pub-header">
      <div className="mainbar">
        <Link to="/" className="brand" aria-label="SIP-MA — Página inicial">
          <div className="sip-crest" aria-hidden="true">SIP</div>
          <div className="brand-text">
            <div className="name">Sistema Integrado de Informações Patrimoniais</div>
            <div className="sub">SIP · Acervo do Maranhão</div>
          </div>
        </Link>

        <nav aria-label="Navegação principal">
          {ITENS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-link ${isActive || (item.to === '/acervo' && acervoAtivo) ? 'active' : ''}`
              }
            >
              {item.label}
            </NavLink>
          ))}
          <span className="nav-sep" aria-hidden="true" />
          <Link to={authenticated ? '/admin/dashboard' : '/admin/login'} className="cta">
            <Icon name="lock" size={12} />
            Painel admin
          </Link>
        </nav>
      </div>
    </header>
  );
}
