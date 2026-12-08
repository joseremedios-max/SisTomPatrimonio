import { useEffect, useState, type ReactNode } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { Icon } from '../components/sip/Icon';
import api from '../services/api';
import { useRevelarAoRolar } from '../hooks/useRevelarAoRolar';

export default function PublicLayout({ children }: { children?: ReactNode }) {
  const { pathname, hash } = useLocation();
  const [modoManutencao, setModoManutencao] = useState(false);
  const telaDeMapa = pathname === '/mapa' || pathname.startsWith('/mapa/');
  useRevelarAoRolar();

  useEffect(() => {
    api
      .get<{ modoManutencao: boolean }>('/v1/public/status-sistema')
      .then((res) => setModoManutencao(Boolean(res.data?.modoManutencao)))
      .catch(() => setModoManutencao(false));
  }, [pathname]);

  useEffect(() => {
    if (hash) {
      const element = document.getElementById(hash.replace('#', ''));
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname, hash]);

  if (modoManutencao) {
    return (
      <div className="home-hero" style={{ height: '100vh', display: 'grid', placeItems: 'center' }}>
        <div className="hero-photo-bg" aria-hidden="true" />
        <div className="hero-photo-wash" aria-hidden="true" />
        <div className="fade-in" style={{ position: 'relative', textAlign: 'center', padding: 24, maxWidth: 520 }}>
          <div className="sip-crest" style={{ margin: '0 auto 18px' }} aria-hidden="true">SIP</div>
          <div className="caps" style={{ color: 'var(--gold)' }}>Modo de manutenção ativo</div>
          <h1 className="display" style={{ fontSize: 46, margin: '12px 0 10px', color: '#ECE6D4' }}>
            Sistema em <em className="hero-emphasis" style={{ color: '#E8C77A' }}>atualização</em>.
          </h1>
          <p style={{ color: '#D8D2BE', fontSize: 15, lineHeight: 1.6 }}>
            O portal público do SIP-MA (SECMA / IPHAN-MA) está em manutenção programada. Retorne em instantes.
          </p>
          <Link to="/admin/login" className="btn outline-hero" style={{ marginTop: 22, color: '#ECE6D4', borderColor: 'rgba(236,230,212,0.40)' }}>
            <Icon name="lock" size={12} /> Acesso restrito
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col" style={{ background: 'var(--bg)', color: 'var(--ink)' }}>
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[1100] focus:rounded-md focus:bg-amber-400 focus:px-4 focus:py-2 focus:text-slate-950"
      >
        Pular para o conteúdo principal
      </a>
      <Header />
      <main id="conteudo-principal" tabIndex={-1} className="flex-1 focus:outline-none">
        {children ?? <Outlet />}
      </main>
      {!telaDeMapa && <Footer />}
    </div>
  );
}
