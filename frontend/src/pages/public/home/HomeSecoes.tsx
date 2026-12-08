import { Link } from 'react-router-dom';
import type { BemCulturalPublicoDTO } from '../../../types/dtos';
import { Icon } from '../../../components/sip/Icon';
import { MapaMaranhao } from '../../../components/sip/mapa/MapaMaranhao';
import { PinMiniIcon } from '../../../components/sip/mapa/MapPin';
import { PinosAgrupados } from '../../../components/sip/mapa/PinosAgrupados';
import { ancorarBens, indicadoresDoAcervo } from '../../../components/sip/mapa/pinsDoAcervo';
import { NATUREZAS, NATUREZA_META, metaNatureza } from '../../../components/sip/natureza';
import { obterMidiaCuratorial } from '../../../components/public/culturalMedia';

const pct = (n: number, d: number) => (d ? `${((n / d) * 100).toLocaleString('pt-BR', { maximumFractionDigits: 1 })}%` : '—');
const SECAO = { maxWidth: 1320, margin: '0 auto', padding: '80px 32px' } as const;

export function HomeIndicadores({ bens }: { bens: BemCulturalPublicoDTO[] }) {
  const ind = indicadoresDoAcervo(bens);
  const itens: [string, string, string, boolean?][] = [
    ['Bens publicados', String(ind.total), 'Acervo público consultável'],
    ['Municípios contemplados', `${ind.municipios} / 217`, `${pct(ind.municipios, 217)} do estado`],
    ['Com proteção legal', String(ind.protegidos), `${pct(ind.protegidos, ind.total)} do acervo`],
    ['Patrimônio imaterial', String(ind.porNatureza.IMATERIAL), 'Saberes e celebrações'],
    ['Sítios arqueológicos', String(ind.porNatureza.ARQUEOLOGICO), 'Localização protegida', true],
  ];
  return (
    <section style={{ background: 'var(--paper)', borderBottom: '1px solid var(--line)' }}>
      <div style={{ maxWidth: 1320, margin: '0 auto', padding: '0 32px' }}>
        <div className="revelar-grupo grid grid-cols-2 md:grid-cols-5">
          {itens.map(([k, v, d, destaque], i) => (
            <div key={k} style={{ padding: '26px 24px', borderRight: i < 4 ? '1px solid var(--line-soft)' : 0 }}>
              <div className="caps" style={{ minHeight: '2.7em' }}>{k}</div>
              <div className="display" style={{ fontSize: 36, marginTop: 2, color: destaque ? 'var(--clay)' : 'var(--ink)' }}>{v}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--ink-3)', marginTop: 4, letterSpacing: '0.04em' }}>{d}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeObjetivo() {
  const pilares: [string, string, string][] = [
    ['Consulta pública', 'Mapa e fichas técnicas abertos a qualquer cidadão.', '01'],
    ['Gestão técnica', 'Cadastro, vistoria e acompanhamento por equipes credenciadas.', '02'],
    ['Dados auditáveis', 'Histórico de alterações, fontes documentais e referências cruzadas.', '03'],
  ];
  return (
    <section>
      <div style={SECAO} className="revelar grid gap-12 lg:grid-cols-[0.9fr_1.6fr] lg:gap-20">
        <div>
          <div className="caps">§ 01 — Objetivo</div>
          <h2 className="display" style={{ fontSize: 44, margin: '14px 0 0', lineHeight: 1.1 }}>Integrar o que existe disperso.</h2>
        </div>
        <div style={{ fontSize: 15.5, lineHeight: 1.75, color: 'var(--ink-2)' }}>
          <p style={{ marginTop: 0 }}>
            Por décadas, o patrimônio cultural maranhense foi documentado em arquivos físicos, planilhas isoladas,
            processos administrativos e acervos institucionais que raramente conversam entre si. O{' '}
            <strong>Sistema Integrado de Informações Patrimoniais</strong> reúne essas fontes em uma plataforma única,
            georreferenciada e auditável.
          </p>
          <p style={{ margin: '16px 0 0' }}>
            O sistema é mantido pela <strong>Secretaria de Estado da Cultura</strong> em cooperação com o IPHAN-MA. A
            consulta é pública e gratuita; a gestão é realizada por técnicos credenciados.
          </p>
          <div className="grid gap-5 sm:grid-cols-3" style={{ marginTop: 32, paddingTop: 28, borderTop: '1px solid var(--line-soft)' }}>
            {pilares.map(([t, d, n]) => (
              <div key={n} className="card" style={{ padding: 20 }}>
                <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.12em', color: 'var(--gold)', marginBottom: 8 }}>§ {n}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, marginBottom: 6, lineHeight: 1.15 }}>{t}</div>
                <div style={{ fontSize: 13, color: 'var(--ink-3)', lineHeight: 1.55 }}>{d}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeCategorias({ bens }: { bens: BemCulturalPublicoDTO[] }) {
  const ind = indicadoresDoAcervo(bens);
  const cats = [
    { k: 'Imóveis históricos', n: ind.porNatureza.MATERIAL_EDIFICADO, code: 'MAT', to: '/acervo/material', img: '/mock-media/Sobrados Azulejados da Praia Grande (São Luís).jpg' },
    { k: 'Patrimônio Imaterial', n: ind.porNatureza.IMATERIAL, code: 'IMA', to: '/acervo/imaterial', img: '/mock-media/Complexo Cultural do Bumba-meu-boi do Maranhão.jpg' },
    { k: 'Sítios Arqueológicos', n: ind.porNatureza.ARQUEOLOGICO, code: 'ARQ', to: '/acervo/arqueologico', img: '/mock-media/Ruinas_de_Alcântara.jpg' },
    { k: 'Catálogo Geral', n: ind.total, code: 'TOD', to: '/acervo', img: '/mock-media/Centro Histórico de São Luís.jpg' },
    { k: 'Mapa Interativo', n: ind.municipios, code: 'MAP', to: '/mapa', img: '/mock-media/Casa_da_Câmara_e_Cadeia_Alcântara_MA.jpg', unidade: 'municípios' },
    { k: 'Bens Protegidos', n: ind.protegidos, code: 'TOM', to: '/acervo', img: '/mock-media/Sobrado Colonial da Rua do Giz nº 214.jpg' },
  ];
  return (
    <section style={{ background: 'var(--paper-2)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
      <div style={SECAO}>
        <div className="between revelar" style={{ alignItems: 'end', marginBottom: 36, gap: 16, flexWrap: 'wrap' }}>
          <div>
            <div className="caps">§ 02 — Categorias do acervo</div>
            <h2 className="display" style={{ fontSize: 44, margin: '12px 0 0', lineHeight: 1.1 }}>O que está catalogado.</h2>
          </div>
          <Link to="/acervo" className="btn">Ver todos os bens <Icon name="arrow" size={13} /></Link>
        </div>
        <div className="revelar-grupo grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cats.map((c) => (
            <Link key={c.code} to={c.to} className="card hover" style={{ overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
              <div style={{ position: 'relative', aspectRatio: '4/3', overflow: 'hidden', background: '#1a1a1a', borderBottom: '1px solid var(--line)' }}>
                <img src={c.img} alt={c.k} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
              </div>
              <div style={{ padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.14em', textTransform: 'uppercase', color: 'var(--ink-3)' }}>
                  <span>{c.code}</span>
                  <span>{c.n} {c.unidade ?? 'bens'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div className="display" style={{ fontSize: 28, lineHeight: 1.1, color: 'var(--ink)' }}>{c.k}</div>
                  <Icon name="arrow" size={16} style={{ color: 'var(--ink-2)' }} />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeMapaCta({ bens }: { bens: BemCulturalPublicoDTO[] }) {
  const ancoras = ancorarBens(bens);
  return (
    <section>
      <div style={SECAO} className="revelar grid items-stretch gap-14 lg:grid-cols-[1fr_1.2fr]">
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <div className="caps">§ 03 — Mapa interativo</div>
          <h2 className="display" style={{ fontSize: 50, margin: '14px 0 18px', lineHeight: 1.05 }}>Navegue pelo território.</h2>
          <p style={{ fontSize: 15.5, color: 'var(--ink-2)', lineHeight: 1.7, maxWidth: 480, margin: 0 }}>
            Visualize os bens georreferenciados sobre o mapa do Maranhão. Filtre por natureza do patrimônio e clique em
            qualquer marcador para abrir a ficha técnica.
          </p>
          <div style={{ display: 'flex', gap: 10, marginTop: 28 }}>
            <Link to="/mapa" className="btn primary lg">Abrir mapa <Icon name="arrow" size={14} /></Link>
          </div>
          <div className="grid grid-cols-3 gap-3" style={{ marginTop: 36, padding: 16, background: 'var(--paper)', border: '1px solid var(--line)', borderRadius: 'var(--radius)' }}>
            {NATUREZAS.map((n) => (
              <div key={n} style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <PinMiniIcon emblema={NATUREZA_META[n].emblema} tinta={NATUREZA_META[n].tinta} size={22} />
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 10, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--ink-3)', lineHeight: 1.3 }}>
                  {NATUREZA_META[n].label}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: 'relative', borderRadius: 'var(--radius-lg)', overflow: 'hidden', border: '1px solid var(--line)', boxShadow: 'var(--shadow-md)', aspectRatio: '5/4' }}>
          <MapaMaranhao
            showChrome={false}
            renderPins={(k, upx, regiao) => <PinosAgrupados k={k} upx={upx} regiao={regiao} ancoras={ancoras} raio={10} />}
          />
        </div>
      </div>
    </section>
  );
}

export function HomeDestaque({ bem }: { bem?: BemCulturalPublicoDTO }) {
  if (!bem) return null;
  const midia = obterMidiaCuratorial(bem.codigo, bem.natureza, bem.nome);
  const meta = metaNatureza(bem.natureza);
  return (
    <section style={{ background: 'var(--paper)', borderTop: '1px solid var(--line)' }}>
      <div style={SECAO}>
        <div className="caps" style={{ marginBottom: 14 }}>§ 04 — Destaque do acervo</div>
        <div className="revelar grid items-stretch gap-14 lg:grid-cols-[1.1fr_1fr]">
          <div className="ph-img has-photo" style={{ aspectRatio: '4/3', borderRadius: 'var(--radius)' }}>
            <img className="ph-photo" src={midia.imagemCapa} alt={bem.nome} loading="lazy" />
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 18, flexWrap: 'wrap' }}>
              <span className={`badge ${meta.badge}`}><span className="dot" />{meta.label}</span>
              {bem.esferaProtecao && <span className="badge tombado"><span className="dot" />{bem.esferaProtecao.split('·')[0].trim()}</span>}
            </div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.12em', color: 'var(--ink-3)' }}>
              {bem.codigo} · {bem.municipioNome || 'Maranhão'}
              {bem.periodoHistorico ? ` — ${bem.periodoHistorico}` : ''}
            </div>
            <h3 className="display" style={{ fontSize: 46, margin: '8px 0 16px', lineHeight: 1.05 }}>{bem.nome}</h3>
            <p style={{ fontSize: 15, color: 'var(--ink-2)', lineHeight: 1.7, margin: 0 }}>{bem.resumoPublico || bem.significanciaCultural}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 24 }}>
              <Link to={`/ficha/${bem.codigo}`} className="btn primary">Consultar ficha <Icon name="arrow" size={13} /></Link>
              <Link to="/mapa" className="btn ghost">Ver no mapa</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
