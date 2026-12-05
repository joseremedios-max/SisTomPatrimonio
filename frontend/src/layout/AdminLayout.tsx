import React, { useContext, useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { formatarPerfil } from '../utils/formatters';
import { AdminSidebarContent } from './AdminSidebarContent';
import {
  IconSetaNordeste,
  LogoGovernoMaranhao,
  LogoIphan,
  LogoSecma,
  LogoUnescoPatrimonio,
  SipmaLogoMark,
} from '../components/icons/SipmaIcons';

export const AdminLayout: React.FC = () => {
  const { usuario, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const [menuMobileAberto, setMenuMobileAberto] = useState(false);

  const handleLogout = () => {
    setMenuMobileAberto(false);
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F4F7F9] font-sans text-slate-800">
      <aside className="hidden w-72 shrink-0 border-r border-slate-800/80 shadow-2xl lg:block">
        <AdminSidebarContent usuario={usuario} onLogout={handleLogout} />
      </aside>

      {menuMobileAberto && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            onClick={() => setMenuMobileAberto(false)}
            className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] border-r border-slate-800/80 shadow-2xl">
            <AdminSidebarContent
              usuario={usuario}
              onNavigate={() => setMenuMobileAberto(false)}
              onCloseMobile={() => setMenuMobileAberto(false)}
              onLogout={handleLogout}
            />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-slate-200 bg-white px-4 shadow-sm sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuMobileAberto(true)}
              aria-label="Abrir menu administrativo"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 lg:hidden"
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M4 7H20M4 12H20M4 17H20" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>

            <span className="hidden h-8 w-1 rounded-full bg-[#0F2C3D] sm:inline-block" />
            <div className="min-w-0">
              <h2 className="truncate font-serif text-sm font-bold text-slate-900">
                Painel Administrativo · Governança do Patrimônio Cultural
              </h2>
              <p className="hidden truncate text-[11px] text-slate-500 sm:block">
                Secretaria de Estado da Cultura do Maranhão (SECMA) &amp; IPHAN
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 text-xs sm:gap-3">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir o Portal Público Cidadão em uma nova aba sem sair do Painel Administrativo"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-bold text-[#0F2C3D] transition hover:border-amber-400 hover:bg-amber-50"
            >
              <span className="hidden sm:inline">Ver Vitrine Cultural (Nova Aba)</span>
              <span className="sm:hidden">Vitrine</span>
              <IconSetaNordeste size={13} />
            </Link>

            <div className="hidden items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-1.5 text-emerald-950 md:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>
                Perfil ativo: <strong className="font-bold">{formatarPerfil(usuario?.perfil)}</strong>
              </span>
            </div>
          </div>
        </header>

        <main className="flex flex-1 flex-col justify-between overflow-y-auto">
          <div className="p-4 sm:p-6">
            <Outlet />
          </div>

          <footer className="mt-12 border-t border-white/10 bg-[#071520] px-6 py-6 text-slate-300">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-6">
              <div className="flex flex-wrap items-center gap-7">
                <SipmaLogoMark size={46} />
                <LogoGovernoMaranhao size={44} />
                <LogoSecma size={46} />
                <LogoIphan size={40} />
                <LogoUnescoPatrimonio size={52} />
              </div>

              <div className="flex flex-wrap items-center gap-2 text-[11px] font-medium text-slate-400">
                <span className="rounded border border-white/10 bg-white/5 px-2.5 py-1">SIRGAS 2000 · PostGIS</span>
                <span className="rounded border border-white/10 bg-white/5 px-2.5 py-1">SHA-256 &amp; ClamAV</span>
                <span className="rounded border border-white/10 bg-white/5 px-2.5 py-1">Sessão OWASP HttpOnly</span>
              </div>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
};
