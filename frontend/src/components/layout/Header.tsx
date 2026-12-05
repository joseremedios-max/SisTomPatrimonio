import { Link, useLocation } from 'react-router-dom';
import {
  IconAzulejoColonial,
  IconCadeado,
  IconEscudoOuvidoria,
  IconLupa,
  IconTamborCrioula,
  IconUrnaSambaqui,
  SipmaLogoMark,
} from '../icons/SipmaIcons';

export function Header({ authenticated = false }: { authenticated?: boolean }) {
  const location = useLocation();
  const isHome = location.pathname === '/';

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header
      role="banner"
      className={`${
        isHome
          ? 'sticky top-0 z-50 border-b border-white/10 bg-black/75 backdrop-blur-md'
          : 'sticky top-0 z-50 border-b border-white/10 bg-[#071520]/90 backdrop-blur-md'
      } px-6 py-4 text-white transition-colors duration-300`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
        <Link
          to="/"
          aria-label="SIP-MA — Página Inicial"
          className="group inline-flex items-center py-1 focus:outline-none"
        >
          <SipmaLogoMark
            size={48}
            className="transition-transform duration-300 group-hover:scale-105"
          />
        </Link>

        <nav aria-label="Navegação principal" className="flex flex-wrap items-center gap-2 sm:gap-3.5 text-sm font-medium">
          <Link
            to="/"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              isActive('/')
                ? 'bg-white/10 text-amber-300 font-semibold'
                : 'text-slate-200 hover:bg-white/5 hover:text-amber-300'
            }`}
          >
            <IconAzulejoColonial size={16} className="text-amber-400" />
            <span>Vitrine</span>
          </Link>

          <Link
            to="/acervo"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              location.pathname === '/acervo'
                ? 'bg-white/10 text-amber-300 font-semibold'
                : 'text-slate-200 hover:bg-white/5 hover:text-amber-300'
            }`}
          >
            <IconLupa size={16} className="text-emerald-400" />
            <span>Acervo</span>
          </Link>

          <Link
            to="/acervo/material"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              isActive('/acervo/material')
                ? 'bg-white/10 text-amber-300 font-semibold'
                : 'text-slate-200 hover:bg-white/5 hover:text-amber-300'
            }`}
          >
            <IconAzulejoColonial size={16} className="text-sky-300" />
            <span>Material</span>
          </Link>

          <Link
            to="/acervo/imaterial"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              isActive('/acervo/imaterial')
                ? 'bg-white/10 text-amber-300 font-semibold'
                : 'text-slate-200 hover:bg-white/5 hover:text-amber-300'
            }`}
          >
            <IconTamborCrioula size={16} className="text-amber-400" />
            <span>Imaterial</span>
          </Link>

          <Link
            to="/acervo/arqueologico"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              isActive('/acervo/arqueologico')
                ? 'bg-white/10 text-amber-300 font-semibold'
                : 'text-slate-200 hover:bg-white/5 hover:text-amber-300'
            }`}
          >
            <IconUrnaSambaqui size={16} className="text-emerald-400" />
            <span>Arqueologia</span>
          </Link>

          <Link
            to="/reportar-inconsistencia"
            className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition focus:outline-none focus:ring-2 focus:ring-amber-400 ${
              isActive('/reportar-inconsistencia') || isActive('/relatar-inconsistencia')
                ? 'bg-white/10 text-amber-300 font-semibold'
                : 'text-slate-200 hover:bg-white/5 hover:text-amber-300'
            }`}
          >
            <IconEscudoOuvidoria size={16} className="text-amber-400" />
            <span>Ajude a Proteger</span>
          </Link>

          {authenticated ? (
            <Link
              to="/admin/dashboard"
              className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/40 bg-emerald-900/60 px-4 py-1.5 text-xs font-semibold text-emerald-100 hover:bg-emerald-800"
            >
              <IconCadeado size={14} />
              <span>Painel Administrativo</span>
            </Link>
          ) : (
            <Link
              to="/admin/login"
              className="inline-flex items-center gap-1.5 rounded-full bg-amber-400 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-slate-950 shadow-sm transition hover:bg-amber-300 focus:outline-none focus:ring-2 focus:ring-white"
            >
              <IconCadeado size={14} />
              <span>Acesso Técnico</span>
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
