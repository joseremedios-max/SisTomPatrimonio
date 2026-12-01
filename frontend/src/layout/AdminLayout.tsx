import React, { useContext, type ReactNode } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext, type PerfilUsuario } from '../context/AuthContext';
import {
  IconAdminConfig,
  IconAdminDashboard,
  IconAdminDocumentos,
  IconAdminGeoGis,
  IconAdminJuridico,
  IconAdminLogout,
  IconAdminRelatorios,
  IconAdminRisco,
  IconAdminTombamento,
  IconAdminUsuarios,
  IconAdminVistorias,
  IconAdminWizard,
  IconAzulejoColonial,
  IconCadeado,
  IconEscudoOuvidoria,
  IconSetaNordeste,
  IconTamborCrioula,
  LogoGovernoMaranhao,
  LogoIphan,
  LogoSecma,
  LogoUnescoPatrimonio,
  SipmaLogoMark,
} from '../components/icons/SipmaIcons';

interface MenuItem {
  label: string;
  path: string;
  icon: ReactNode;
  roles?: PerfilUsuario[];
}

/**
 * Moldura Base de Layout do Painel Administrativo do SIP-MA com identidade visual exclusiva e filtragem RBAC por perfil.
 */
export const AdminLayout: React.FC = () => {
  const { usuario, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  const podeCadastrarBem = usuario?.perfil === 'ADMIN' || usuario?.perfil === 'TECNICO';

  const menuItems: MenuItem[] = [
    { label: 'Dashboard', path: '/admin/dashboard', icon: <IconAdminDashboard size={18} /> },
    { label: 'Acervo Cultural', path: '/admin/bens', icon: <IconAzulejoColonial size={18} /> },
    {
      label: 'Vistorias Técnicas',
      path: '/admin/vistorias',
      icon: <IconAdminVistorias size={18} />,
      roles: ['ADMIN', 'TECNICO', 'CONSULTOR'],
    },
    {
      label: 'Tombamento & Proteção',
      path: '/admin/protecao',
      icon: <IconAdminTombamento size={18} />,
      roles: ['ADMIN', 'TECNICO'],
    },
    {
      label: 'Salvaguarda Imaterial',
      path: '/admin/salvaguarda',
      icon: <IconTamborCrioula size={18} />,
      roles: ['ADMIN', 'TECNICO'],
    },
    {
      label: 'Processos Judiciais',
      path: '/admin/processos',
      icon: <IconAdminJuridico size={18} />,
    },
    {
      label: 'Documentos & Mídias',
      path: '/admin/documentos',
      icon: <IconAdminDocumentos size={18} />,
    },
    {
      label: 'Imóveis em risco',
      path: '/admin/risco',
      icon: <IconAdminRisco size={18} />,
    },
    {
      label: 'Georreferenciamento',
      path: '/admin/georreferenciamento',
      icon: <IconAdminGeoGis size={18} />,
    },
    { label: 'Relatórios', path: '/admin/relatorios', icon: <IconAdminRelatorios size={18} /> },
    {
      label: 'Usuários',
      path: '/admin/usuarios',
      icon: <IconAdminUsuarios size={18} />,
      roles: ['ADMIN'],
    },
    {
      label: 'Configurações',
      path: '/admin/configuracoes',
      icon: <IconAdminConfig size={18} />,
      roles: ['ADMIN'],
    },
    {
      label: 'Trilha de Auditoria',
      path: '/admin/auditoria',
      icon: <IconEscudoOuvidoria size={18} />,
      roles: ['ADMIN', 'TECNICO'],
    },
  ];

  const iniciaisUsuario = (usuario?.nome || 'ST')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="flex h-screen bg-[#F4F7F9] font-sans text-slate-800">
      {/* Sidebar Lateral Administrativa com Identidade Visual Exclusiva */}
      <aside className="flex w-72 flex-col justify-between border-r border-slate-800/80 bg-[#071520] text-white shadow-2xl">
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Cabeçalho da Sidebar Transparente/Escuro apenas com o Logotipo Destacado */}
          <div className="border-b border-white/10 bg-[#071520]/90 p-5 text-white backdrop-blur-md">
            <div className="flex items-center">
              <SipmaLogoMark size={44} className="shrink-0" />
            </div>

            {podeCadastrarBem && (
              <Link
                to="/admin/bens/novo"
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-white/20"
              >
                <IconAdminWizard size={16} />
                <span>Novo Bem (Wizard 10 Etapas)</span>
              </Link>
            )}
          </div>

          {/* Menu de Navegação Filtrado por Perfil RBAC */}
          <nav aria-label="Menu Administrativo" className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
            <div className="mb-2 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
              Módulos de Governança
            </div>
            {menuItems.map((item) => {
              if (item.roles && usuario && !item.roles.includes(usuario.perfil)) {
                return null;
              }
              const active =
                item.path === '/admin/dashboard'
                  ? location.pathname === '/admin' || location.pathname.startsWith('/admin/dashboard')
                  : location.pathname.startsWith(item.path);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition-all ${
                    active
                      ? 'border border-amber-400/35 bg-gradient-to-r from-[#0F2C3D] to-[#123B2A] text-amber-300 shadow-md'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <span
                    className={`transition-colors ${
                      active ? 'text-amber-400' : 'text-slate-400 group-hover:text-emerald-400'
                    }`}
                  >
                    {item.icon}
                  </span>
                  <span className="truncate">{item.label}</span>
                  {active && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400" />
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Rodapé da Sidebar com Credencial RBAC do Servidor */}
        <div className="border-t border-white/10 bg-[#050E17] p-4">
          <div className="mb-3 flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-[#0F2C3D] font-serif text-xs font-bold text-amber-300">
              {iniciaisUsuario}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-white">
                {usuario?.nome || 'Técnico SECMA'}
              </p>
              <p className="truncate text-[11px] text-slate-400">{usuario?.email}</p>
            </div>
          </div>

          <div className="mb-3 flex items-center justify-between rounded-lg border border-emerald-500/25 bg-emerald-950/50 px-2.5 py-1.5">
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
              <IconCadeado size={12} />
              <span>PERFIL: {usuario?.perfil || 'TECNICO'}</span>
            </span>
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-950/30 px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-900/50 hover:text-white"
          >
            <IconAdminLogout size={15} />
            <span>Encerrar Sessão</span>
          </button>
        </div>
      </aside>

      {/* Área Operacional Principal */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar Executiva */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-6 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="hidden h-8 w-1 rounded-full bg-[#0F2C3D] sm:inline-block" />
            <div>
              <h2 className="font-serif text-sm font-bold text-slate-900">
                Painel Administrativo · Governança do Patrimônio Cultural
              </h2>
              <p className="text-[11px] text-slate-500">
                Secretaria de Estado da Cultura do Maranhão (SECMA) &amp; IPHAN
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 text-xs">
            <Link
              to="/"
              target="_blank"
              rel="noopener noreferrer"
              title="Abrir o Portal Público Cidadão em uma nova aba sem sair do Painel Administrativo"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-bold text-[#0F2C3D] transition hover:border-amber-400 hover:bg-amber-50"
            >
              <span>Ver Vitrine Cultural (Nova Aba)</span>
              <IconSetaNordeste size={13} />
            </Link>

            <div className="hidden items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-1.5 text-emerald-950 sm:flex">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>
                Sessão RBAC Ativa: <strong className="font-bold">{usuario?.perfil}</strong>
              </span>
            </div>
          </div>
        </header>

        {/* Conteúdo das Telas + Rodapé Institucional com Logos Exclusivos */}
        <main className="flex flex-1 flex-col justify-between overflow-y-auto">
          <div className="p-6">
            <Outlet />
          </div>

          {/* Footer Institucional do Painel Administrativo (Mesma Aparência Escura Translúcida com Logos Destacados Sem Contorno) */}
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
