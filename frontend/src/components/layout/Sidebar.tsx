import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import {
  IconAdminDashboard,
  IconAdminJuridico,
  IconAdminVistorias,
  IconAdminWizard,
  IconEscudoOuvidoria,
  IconTamborCrioula,
  SipmaLogoMark,
} from '../icons/SipmaIcons';

const links: Array<{ to: string; label: string; icon: ReactNode }> = [
  { to: '/admin', label: 'Dashboard', icon: <IconAdminDashboard size={17} /> },
  { to: '/admin/bens/novo', label: 'Novo bem', icon: <IconAdminWizard size={17} /> },
  { to: '/admin/vistorias', label: 'Vistorias', icon: <IconAdminVistorias size={17} /> },
  { to: '/admin/juridico', label: 'Jurídico', icon: <IconAdminJuridico size={17} /> },
  { to: '/admin/salvaguarda', label: 'Salvaguarda', icon: <IconTamborCrioula size={17} /> },
  { to: '/admin/auditoria', label: 'Auditoria', icon: <IconEscudoOuvidoria size={17} /> },
];

export function Sidebar() {
  return (
    <aside className="w-56 shrink-0 bg-slate-900 p-4 text-slate-100">
      <div className="mb-4 flex items-center gap-2.5 border-b border-white/10 pb-3">
        <SipmaLogoMark size={32} />
        <span className="font-serif text-sm font-bold text-white">SIP-MA Admin</span>
      </div>
      <nav className="space-y-1">
        {links.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex items-center gap-2.5 rounded px-3 py-2 text-sm ${
                isActive ? 'bg-emerald-700 font-semibold text-white' : 'hover:bg-slate-800'
              }`
            }
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
