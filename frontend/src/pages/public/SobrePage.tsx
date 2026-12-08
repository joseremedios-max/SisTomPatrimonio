import { Link } from 'react-router-dom';
import { Icon } from '../../components/sip/Icon';

const SECOES: [string, string][] = [
  ['Missão', 'Reunir, padronizar e disponibilizar informações sobre o patrimônio cultural maranhense em uma única plataforma pública, gratuita e auditável.'],
  ['Princípios', 'Transparência ativa, dados abertos por padrão, proteção de informações sensíveis, rastreabilidade e responsabilidade técnica em cada registro.'],
  ['Governança', 'Coordenado pela Secretaria de Estado da Cultura do Maranhão em cooperação com o IPHAN-MA, com perfis técnicos, jurídicos e consultivos credenciados.'],
  ['Metodologia', 'Cadastros baseados em ficha técnica padronizada no padrão IPHAN, com fluxo editorial de revisão, publicação e trilha de auditoria imutável.'],
];

/** Página institucional "Sobre o sistema" (protótipo · SobreScreen). */
export default function SobrePage() {
  return (
    <div className="fade-in" style={{ maxWidth: 1080, margin: '0 auto', padding: '72px 32px 80px' }}>
      <div className="caps">Sobre o sistema</div>
      <h1 className="display" style={{ fontSize: 'clamp(48px, 7vw, 84px)', margin: '16px 0 24px', lineHeight: 0.98 }}>
        Um acervo digital,
        <br />
        <em style={{ fontStyle: 'italic', color: 'var(--gold)' }}>público e auditável</em>.
      </h1>
      <p style={{ fontSize: 18, lineHeight: 1.65, color: 'var(--ink-2)', maxWidth: 760 }}>
        O <strong>SIP — Sistema Integrado de Informações Patrimoniais</strong> é uma plataforma institucional dedicada à
        documentação, visualização e gestão do patrimônio cultural do Maranhão: bens materiais edificados, manifestações
        imateriais e sítios arqueológicos.
      </p>

      <div className="revelar-grupo grid gap-8 sm:grid-cols-2" style={{ marginTop: 56 }}>
        {SECOES.map(([titulo, texto], i) => (
          <div key={titulo}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, letterSpacing: '0.12em', color: 'var(--gold)' }}>§ 0{i + 1}</div>
            <div className="display" style={{ fontSize: 32, margin: '8px 0' }}>{titulo}</div>
            <p style={{ fontSize: 14.5, color: 'var(--ink-2)', lineHeight: 1.7, margin: 0 }}>{texto}</p>
          </div>
        ))}
      </div>

      <div className="card revelar" style={{ marginTop: 56, padding: '32px 36px', background: 'var(--ink)', color: '#F2EDE0', border: 0 }}>
        <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
          <div>
            <div className="caps" style={{ color: 'var(--gold)' }}>Contribua</div>
            <div className="display" style={{ fontSize: 36, margin: '8px 0 12px', color: '#FBF7EC' }}>
              É um pesquisador, técnico ou cidadão com informações sobre o patrimônio maranhense?
            </div>
            <p style={{ fontSize: 14.5, color: '#D8D2BF', margin: 0, maxWidth: 600 }}>
              Relate inconsistências, danos ou novas informações. Todas as contribuições passam por avaliação técnica.
            </p>
          </div>
          <Link to="/reportar-inconsistencia" className="btn" style={{ background: 'var(--gold)', color: 'var(--ink)', border: '1px solid var(--gold)' }}>
            Enviar contribuição <Icon name="arrow" size={13} />
          </Link>
        </div>
      </div>
    </div>
  );
}
