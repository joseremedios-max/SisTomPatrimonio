import type { PerfilUsuario } from '../context/AuthContext';
import type { SipIconName } from '../components/sip/Icon';

export interface MenuItem {
  label: string;
  path: string;
  icon: SipIconName;
  roles?: PerfilUsuario[];
}

export interface MenuGroup {
  titulo: string;
  itens: MenuItem[];
}

/** Menu do painel (rotas e perfis reais), na organização do protótipo · AdminShell. */
export const MENU_GROUPS: MenuGroup[] = [
  {
    titulo: 'Acervo',
    itens: [
      { label: 'Visão geral', path: '/admin/dashboard', icon: 'dash' },
      { label: 'Bens culturais', path: '/admin/bens', icon: 'house' },
      { label: 'Mapa e georref.', path: '/admin/georreferenciamento', icon: 'map' },
      { label: 'Vistorias', path: '/admin/vistorias', icon: 'compass', roles: ['ADMIN', 'TECNICO', 'CONSULTOR'] },
      { label: 'Alertas de conservação', path: '/admin/risco', icon: 'alert' },
      { label: 'Ações judiciais', path: '/admin/processos', icon: 'gavel', roles: ['ADMIN', 'JURIDICO', 'TECNICO'] },
      { label: 'Tombamento e proteção', path: '/admin/protecao', icon: 'shield', roles: ['ADMIN', 'TECNICO'] },
      { label: 'Salvaguarda imaterial', path: '/admin/salvaguarda', icon: 'scroll', roles: ['ADMIN', 'TECNICO'] },
    ],
  },
  {
    titulo: 'Sistema',
    itens: [
      { label: 'Documentos', path: '/admin/documentos', icon: 'doc' },
      { label: 'Relatórios', path: '/admin/relatorios', icon: 'chart' },
      { label: 'Usuários e permissões', path: '/admin/usuarios', icon: 'users', roles: ['ADMIN'] },
      { label: 'Auditoria', path: '/admin/auditoria', icon: 'history', roles: ['ADMIN', 'TECNICO'] },
      { label: 'Configurações', path: '/admin/configuracoes', icon: 'settings', roles: ['ADMIN'] },
    ],
  },
];

export function itemAtivo(item: MenuItem, pathname: string): boolean {
  if (item.path === '/admin/dashboard') return pathname === '/admin' || pathname.startsWith('/admin/dashboard');
  return pathname === item.path || pathname.startsWith(`${item.path}/`);
}

/** Rótulo da tela atual para a trilha da barra superior. */
export function rotuloDaRota(pathname: string): string {
  if (pathname === '/admin/bens/novo') return 'Bens culturais · Novo cadastro';
  if (/^\/admin\/bens\/[^/]+\/editar$/.test(pathname)) return 'Bens culturais · Edição';
  for (const g of MENU_GROUPS) {
    const item = g.itens.find((i) => itemAtivo(i, pathname));
    if (item) return item.label;
  }
  return 'Painel';
}
