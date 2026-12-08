import type { ReactNode } from 'react';

/** Seção numerada da ficha (protótipo · Section). */
export function FichaSecao({
  id,
  num,
  titulo,
  acao,
  children,
}: {
  id: string;
  num: string;
  titulo: string;
  acao?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section id={id} className="card ficha-sec revelar" aria-labelledby={`${id}-titulo`}>
      <div className="ficha-sec-head">
        <div>
          <div className="ficha-sec-num">§ {num}</div>
          <h2 id={`${id}-titulo`}>{titulo}</h2>
        </div>
        {acao}
      </div>
      <div className="ficha-sec-body">{children}</div>
    </section>
  );
}

/** Par chave/valor (protótipo · Meta). Oculta-se quando não há valor. */
export function FichaMeta({ k, v, mono }: { k: string; v?: ReactNode; mono?: boolean }) {
  if (v === undefined || v === null || v === '') return null;
  return (
    <div className="ficha-kv">
      <div className="label">{k}</div>
      <div className={`v ${mono ? 'mono' : ''}`}>{v}</div>
    </div>
  );
}

/** Indicador com barra lateral colorida (protótipo · Indicator). */
export function FichaIndicador({ label, valor, cor }: { label: string; valor: ReactNode; cor?: string }) {
  return (
    <div className="ficha-indicator" style={cor ? { borderLeftColor: cor } : undefined}>
      <div className="label">{label}</div>
      <div className="v" style={cor ? { color: cor } : undefined}>
        {valor}
      </div>
    </div>
  );
}
