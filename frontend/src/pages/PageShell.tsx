import type { ReactNode } from 'react';
import { IconEscudoOuvidoria } from '../components/icons/SipmaIcons';

export default function PageShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children?: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-6xl space-y-6">
      {/* Banner de Cabeçalho Executivo do Módulo (Sem repetir o logotipo já presente na barra lateral) */}
      <header className="rounded-2xl border border-slate-200 bg-white px-6 py-5 text-slate-800 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
              Sistema de Informação do Patrimônio Cultural · SIP-MA
            </span>
            <h1 className="mt-0.5 font-serif text-xl font-bold tracking-tight text-slate-900 sm:text-2xl">
              {title}
            </h1>
            {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600">
              <IconEscudoOuvidoria size={13} className="text-slate-500" />
              <span>Ambiente Técnico Homologado</span>
            </span>
          </div>
        </div>
      </header>

      <div>
        {children ?? (
          <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600 shadow-sm">
            Módulo pronto para integração com a API.
          </p>
        )}
      </div>
    </section>
  );
}
