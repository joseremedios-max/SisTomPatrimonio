import { useEffect, useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import api from '../services/api';
import { IconAdminConfig, SipmaLogoMark } from '../components/icons/SipmaIcons';

export default function PublicLayout({ children }: { children?: ReactNode }) {
  const { pathname, hash } = useLocation();
  const [modoManutencao, setModoManutencao] = useState(false);

  useEffect(() => {
    api
      .get<{ modoManutencao: boolean }>('/v1/public/status-sistema')
      .then((res) => setModoManutencao(Boolean(res.data?.modoManutencao)))
      .catch(() => setModoManutencao(false));
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const targetId = hash.replace('#', '');
      const element = document.getElementById(targetId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  if (modoManutencao) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#071520] px-6 text-center text-white">
        <SipmaLogoMark size={64} className="mb-4" />
        <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/15 px-3 py-1 text-xs font-bold uppercase tracking-wider text-amber-300">
          <IconAdminConfig size={14} />
          <span>Modo de Manutenção Ativo</span>
        </span>
        <h1 className="mt-4 font-serif text-3xl font-bold">Sistema em Atualização</h1>
        <p className="mt-2 max-w-md text-sm text-slate-300">
          O Portal Público do SIP-MA (SECMA / IPHAN-MA) está em manutenção programada. Retorne em instantes.
        </p>
        <Link
          to="/admin/login"
          className="mt-6 rounded-xl border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold text-amber-300 hover:bg-white/20"
        >
          Acesso Restrito (ADMIN)
        </Link>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-slate-900 selection:bg-amber-400 selection:text-slate-950">
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-lg focus:bg-amber-400 focus:px-4 focus:py-2 focus:font-bold focus:text-slate-950 focus:shadow-xl focus:outline-none focus:ring-2 focus:ring-white"
      >
        Pular para o conteúdo principal
      </a>
      <Header />
      <main id="conteudo-principal" tabIndex={-1} className="flex-1 focus:outline-none">
        {children ?? <Outlet />}
      </main>
      <Footer />
    </div>
  );
}
