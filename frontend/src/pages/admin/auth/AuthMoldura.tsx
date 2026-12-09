import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Icon } from '../../../components/sip/Icon';
import { indicadoresDoAcervo } from '../../../components/sip/mapa/pinsDoAcervo';
import { useAcervoPublico } from '../../../hooks/useAcervoPublico';

/**
 * Moldura das telas de acesso restrito (protótipo · LoginScreen, sem o
 * cabeçalho público): coluna de formulário e painel fotográfico com indicadores reais.
 */
export function AuthMoldura({ children }: { children: ReactNode }) {
  const { bens, carregando } = useAcervoPublico();
  const ind = indicadoresDoAcervo(bens);
  const stats: [string | number, string][] = [
    [carregando ? '—' : ind.total, 'Bens públicos'],
    [carregando ? '—' : ind.municipios, 'Municípios'],
    [carregando ? '—' : ind.protegidos, 'Protegidos'],
  ];

  return (
    <main className="auth-page">
        <div className="auth-form-col">
          <div className="auth-form">
            <Link to="/" className="auth-home">
              <span className="sip-crest" aria-hidden="true">SIP</span>
              <span>← Voltar ao site público</span>
            </Link>
            {children}

            <div className="auth-note">
              <Icon name="lock" size={14} style={{ marginTop: 2, flex: 'none' }} />
              <div>
                Acesso monitorado e auditado. Tentativas de acesso indevido são registradas na trilha de auditoria do
                sistema.
              </div>
            </div>

            <div className="auth-logos">
              <div className="caps" style={{ marginBottom: 12 }}>Coordenação institucional</div>
              <div className="row">
                <div className="logo">
                  <img src="/assets/logo-gov-ma.png" alt="Governo do Maranhão" />
                </div>
                <div className="logo" style={{ padding: '4px 8px' }}>
                  <img src="/assets/logo-iphan.png" alt="IPHAN" style={{ height: 32 }} />
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="auth-art" aria-hidden="true">
          <div className="ph-img dark has-photo" data-label="Centro Histórico de São Luís · Praia Grande">
            <img className="ph-photo" src="/assets/hero-casaroes.jpg" alt="" />
          </div>
          <div className="auth-art-copy">
            <div className="caps">Sobre o sistema</div>
            <h2>“Documentar para preservar; preservar para transmitir.”</h2>
            <p>
              A área administrativa permite a inserção, edição e validação de bens do acervo. Cada alteração é
              registrada e auditável.
            </p>
            <div className="auth-art-stats">
              {stats.map(([v, k]) => (
                <div key={k}>
                  <div className="v">{v}</div>
                  <div className="k">{k}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
    </main>
  );
}
