import type { ReactNode } from 'react';

/** Cabeçalho padrão das telas do painel (protótipo · caps + título display 36px). */
export default function PageShell({
  title,
  subtitle,
  kicker = 'Painel administrativo · SIP',
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  kicker?: string;
  actions?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="admin-page">
      <header className="admin-page-head">
        <div>
          <div className="caps">{kicker}</div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {actions && <div className="admin-page-actions">{actions}</div>}
      </header>
      <div>
        {children ?? <p className="card" style={{ padding: 24, color: 'var(--ink-3)' }}>Módulo pronto para integração com a API.</p>}
      </div>
    </section>
  );
}
