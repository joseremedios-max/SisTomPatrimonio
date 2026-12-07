import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { useAcervoPublico } from '../../../hooks/useAcervoPublico';
import { Icon } from '../../../components/sip/Icon';
import { primeiroTrecho, rotaFicha } from '../../../components/sip/acervo/bemFormat';
import { STATUS_BADGE, metaNatureza } from '../../../components/sip/natureza';

export interface ItemSumario {
  id: string;
  rotulo: string;
}

/** Sumário fixo com destaque da seção visível (protótipo · TOC). */
export function FichaSumario({ itens }: { itens: ItemSumario[] }) {
  const [ativo, setAtivo] = useState(itens[0]?.id);

  useEffect(() => {
    const alvos = itens.map((i) => document.getElementById(i.id)).filter((el): el is HTMLElement => !!el);
    if (!alvos.length || typeof IntersectionObserver === 'undefined') return;
    const obs = new IntersectionObserver(
      (entradas) => {
        const visivel = entradas.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visivel) setAtivo(visivel.target.id);
      },
      { rootMargin: '-15% 0px -70% 0px' }
    );
    alvos.forEach((el) => obs.observe(el));
    return () => obs.disconnect();
  }, [itens]);

  return (
    <aside className="ficha-toc" aria-label="Conteúdo da ficha">
      <div className="caps" style={{ marginBottom: 14 }}>Conteúdo</div>
      <ul>
        {itens.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              className={ativo === item.id ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault();
                document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                setAtivo(item.id);
              }}
            >
              {item.rotulo}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

/** Coluna direita: resumo, bens relacionados e nota editorial. */
export function FichaLateral({ bem }: { bem: BemCulturalPublicoDTO }) {
  const { bens } = useAcervoPublico();
  const relacionados = useMemo(() => {
    const outros = bens.filter((b) => b.id !== bem.id);
    const mesmoMunicipio = outros.filter((b) => b.municipioNome && b.municipioNome === bem.municipioNome);
    const mesmaNatureza = outros.filter((b) => b.natureza === bem.natureza && !mesmoMunicipio.includes(b));
    return [...mesmoMunicipio, ...mesmaNatureza].slice(0, 3);
  }, [bens, bem]);

  const resumo: [string, string, boolean?][] = [
    ['ID', bem.codigo, true],
    ['Município', bem.municipioNome ?? 'Maranhão'],
    ['Natureza', metaNatureza(bem.natureza).label],
    ['Época', primeiroTrecho(bem.periodoHistorico)],
    ['Proteção', primeiroTrecho(bem.esferaProtecao)],
    ['Situação', STATUS_BADGE[bem.status]?.label ?? bem.status],
  ];

  return (
    <aside className="ficha-rail">
      <div className="card" style={{ padding: 20 }}>
        <div className="caps" style={{ marginBottom: 14 }}>Resumo rápido</div>
        {resumo.map(([k, v, mono]) => (
          <div key={k} className="ficha-resumo-row">
            <span className="label">{k}</span>
            <span style={{ fontFamily: mono ? 'var(--font-mono)' : 'inherit' }}>{v}</span>
          </div>
        ))}
      </div>

      {relacionados.length > 0 && (
        <div className="card ficha-related">
          <div className="caps">Bens relacionados</div>
          {relacionados.map((r) => (
            <Link key={r.id} to={rotaFicha(r)}>
              <div className="c">{r.codigo}</div>
              <div className="n">{r.nome}</div>
            </Link>
          ))}
        </div>
      )}

      <div className="card" style={{ padding: 18, background: 'var(--paper-2)' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
          <Icon name="info" size={18} style={{ color: 'var(--petroleum)', marginTop: 1, flex: 'none' }} />
          <div style={{ fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.55 }}>
            Ficha publicada pela equipe técnica <strong>SECMA / IPHAN-MA</strong>. Os dados são revisados
            continuamente; encontrou algo incorreto?{' '}
            <Link to="/reportar-inconsistencia" style={{ color: 'var(--petroleum)' }}>
              Comunique
            </Link>
            .
          </div>
        </div>
      </div>
    </aside>
  );
}
