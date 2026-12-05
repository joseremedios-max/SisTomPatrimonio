import type { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import type { PerfilUsuario, UsuarioDTO } from '../context/AuthContext';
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
  IconTamborCrioula,
  SipmaLogoMark,
} from '../components/icons/SipmaIcons';

interface MenuItem {
  label: string;
  path: string;
  icon: ReactNode;
  roles?: PerfilUsuario[];
}

interface MenuGroup {
  titulo: string;
  itens: MenuItem[];
}

const MENU_GROUPS: MenuGroup[] = [
  {
    titulo: 'Núcleo Patrimonial',
    itens: [
      { label: 'Painel de Gestão', path: '/admin/dashboard', icon: <IconAdminDashboard size={18} /> },
      { label: 'Acervo Cultural', path: '/admin/bens', icon: <IconAzulejoColonial size={18} /> },
      {
        label: 'Vistorias & Conservação',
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
      { label: 'Mapa & GIS', path: '/admin/georreferenciamento', icon: <IconAdminGeoGis size={18} /> },
      { label: 'Documentos & Mídias', path: '/admin/documentos', icon: <IconAdminDocumentos size={18} /> },
    ],
  },
  {
    titulo: 'Apoio & Transparência',
    itens: [
      { label: 'Alertas de Conservação', path: '/admin/risco', icon: <IconAdminRisco size={18} /> },
      { label: 'Relatórios & Dados Abertos', path: '/admin/relatorios', icon: <IconAdminRelatorios size={18} /> },
      {
        label: 'Ações Judiciais (Apoio)',
        path: '/admin/processos',
        icon: <IconAdminJuridico size={18} />,
        roles: ['ADMIN', 'JURIDICO', 'TECNICO'],
      },
    ],
  },
  {
    titulo: 'Administração',
    itens: [
      { label: 'Usuários & Perfis', path: '/admin/usuarios', icon: <IconAdminUsuarios size={18} />, roles: ['ADMIN'] },
      { label: 'Configurações', path: '/admin/configuracoes', icon: <IconAdminConfig size={18} />, roles: ['ADMIN'] },
      {
        label: 'Registro de Auditoria',
        path: '/admin/auditoria',
        icon: <IconEscudoOuvidoria size={18} />,
        roles: ['ADMIN', 'TECNICO'],
      },
    ],
  },
];

interface AdminSidebarContentProps {
  usuario: UsuarioDTO | null;
  onNavigate?: () => void;
  onLogout: () => void;
  onCloseMobile?: () => void;
}

export function AdminSidebarContent({
  usuario,
  onNavigate,
  onLogout,
  onCloseMobile,
}: AdminSidebarContentProps) {
  const location = useLocation();
  const podeCadastrarBem = usuario?.perfil === 'ADMIN' || usuario?.perfil === 'TECNICO';
  const iniciaisUsuario = (usuario?.nome || 'ST')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  return (
    <div className="flex h-full flex-col justify-between bg-[#071520] text-white">
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="border-b border-white/10 bg-[#071520]/90 p-5 text-white backdrop-blur-md">
          <div className="flex items-center justify-between gap-2">
            <SipmaLogoMark size={44} className="shrink-0" />
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Fechar menu administrativo"
                className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/20 lg:hidden"
              >
                Fechar
              </button>
            )}
          </div>

          {podeCadastrarBem && (
            <Link
              to="/admin/bens/novo"
              onClick={onNavigate}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition hover:bg-white/20"
            >
              <IconAdminWizard size={16} />
              <span>Novo Bem Cultural</span>
            </Link>
          )}
        </div>

        <nav aria-label="Menu Administrativo" className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
          {MENU_GROUPS.map((grupo) => {
            const visiveis = grupo.itens.filter(
              (item) => !item.roles || !usuario || item.roles.includes(usuario.perfil)
            );
            if (visiveis.length === 0) return null;

            return (
              <div key={grupo.titulo} className="space-y-1">
                <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {grupo.titulo}
                </div>
                {visiveis.map((item) => {
                  const active =
                    item.path === '/admin/dashboard'
                      ? location.pathname === '/admin' || location.pathname.startsWith('/admin/dashboard')
                      : location.pathname.startsWith(item.path);

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={onNavigate}
                      className={`group flex items-center gap-3 rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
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
                      {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400" />}
                    </Link>
                  );
                })}
              </div>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-white/10 bg-[#050E17] p-4">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-amber-400/40 bg-[#0F2C3D] font-serif text-xs font-bold text-amber-300">
            {iniciaisUsuario}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-bold text-white">{usuario?.nome || 'Técnico SECMA'}</p>
            <p className="truncate text-[11px] text-slate-400">{usuario?.email}</p>
          </div>
        </div>

        <div className="mb-3 flex items-center justify-between rounded-lg border border-emerald-500/25 bg-emerald-950/50 px-2.5 py-1.5">
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-emerald-300">
            <IconCadeado size={12} />
            <span>PERFIL: {usuario?.perfil || 'TECNICO'}</span>
          </span>
          <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-400" />
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-500/30 bg-red-950/30 px-3 py-2 text-xs font-bold text-red-300 transition hover:bg-red-900/50 hover:text-white"
        >
          <IconAdminLogout size={15} />
          <span>Encerrar Sessão</span>
        </button>
      </div>
    </div>
  );
}
