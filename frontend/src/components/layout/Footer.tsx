import { Link } from 'react-router-dom';

const colunas: { titulo: string; itens: { label: string; to?: string }[] }[] = [
  {
    titulo: 'Acervo',
    itens: [
      { label: 'Mapa interativo', to: '/mapa' },
      { label: 'Imóveis históricos', to: '/acervo/material' },
      { label: 'Patrimônio imaterial', to: '/acervo/imaterial' },
      { label: 'Sítios arqueológicos', to: '/acervo/arqueologico' },
      { label: 'Catálogo geral', to: '/acervo' },
    ],
  },
  {
    titulo: 'Institucional',
    itens: [
      { label: 'Sobre o sistema', to: '/sobre' },
      { label: 'Ajude a proteger', to: '/reportar-inconsistencia' },
      { label: 'Acesso técnico', to: '/admin/login' },
      { label: 'Lei Federal nº 3.924/1961' },
      { label: 'Acessibilidade · WCAG 2.1 AA' },
    ],
  },
  {
    titulo: 'Contato',
    itens: [
      { label: 'Secretaria de Estado da Cultura (SECMA)' },
      { label: 'Superintendência de Patrimônio Cultural' },
      { label: 'Centro Histórico · São Luís — MA' },
      { label: 'SIRGAS 2000 · EPSG:4326' },
    ],
  },
];

/** Rodapé institucional do protótipo SIP. */
const ANO_ATUAL = new Date().getFullYear();

export function Footer() {
  return (
    <footer role="contentinfo" className="pub-footer" style={{ background: '#161B18', color: '#B6B3A4' }}>
      <div
        className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]"
        style={{ maxWidth: 1280, margin: '0 auto', padding: '48px 32px' }}
      >
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              className="sip-crest"
              aria-hidden="true"
              style={{ width: 40, height: 40, background: 'linear-gradient(135deg, var(--petroleum) 0%, #0F2628 100%)', color: 'var(--gold)', border: '1px solid #4A4F47' }}
            >
              SIP
            </div>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: '#FBF7EC', lineHeight: 1.15 }}>
                Sistema Integrado de
                <br />
                Informações Patrimoniais
              </div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.2em', textTransform: 'uppercase', marginTop: 5, color: '#8E8E7D' }}>
                SIP · Maranhão
              </div>
            </div>
          </div>
          <p style={{ marginTop: 18, fontSize: 13, lineHeight: 1.6, maxWidth: 360 }}>
            Plataforma pública de consulta, visualização e gestão de informações sobre o patrimônio cultural material,
            imaterial e arqueológico do Maranhão.
          </p>
          <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px solid #2A2F2C', display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap' }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 9.5, letterSpacing: '0.18em', textTransform: 'uppercase', color: '#6A6F66' }}>
              Parceiros
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <div style={{ background: '#FBF8F0', padding: '6px 10px', borderRadius: 4, height: 38, display: 'flex', alignItems: 'center' }}>
                <img src="/assets/logo-gov-ma.png" alt="Governo do Maranhão" style={{ height: 22, width: 'auto' }} />
              </div>
              <div style={{ background: '#FBF8F0', padding: '4px 8px', borderRadius: 4, height: 38, display: 'flex', alignItems: 'center' }}>
                <img src="/assets/logo-iphan.png" alt="IPHAN" style={{ height: 26, width: 'auto' }} />
              </div>
            </div>
          </div>
        </div>

        {colunas.map((col) => (
          <div key={col.titulo}>
            <div className="caps" style={{ color: '#6A6F66', marginBottom: 14 }}>{col.titulo}</div>
            <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'grid', gap: 8, fontSize: 13 }}>
              {col.itens.map((item) => (
                <li key={item.label}>
                  {item.to ? (
                    <Link to={item.to} className="transition-colors hover:text-[#F5EFDB]">
                      {item.label}
                    </Link>
                  ) : (
                    item.label
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div
        className="flex flex-wrap justify-between gap-3"
        style={{ borderTop: '1px solid #2A2F2C', padding: '16px 32px', fontSize: 11, fontFamily: 'var(--font-mono)', letterSpacing: '0.06em', color: '#6A6F66', textTransform: 'uppercase' }}
      >
        <span>© {ANO_ATUAL} Governo do Maranhão · SECMA · IPHAN-MA</span>
        <span>SIP-MA · Sistema de Informação do Patrimônio Cultural</span>
      </div>
    </footer>
  );
}
