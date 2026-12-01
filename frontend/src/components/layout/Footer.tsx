import { Link } from 'react-router-dom';
import {
  IconSetaNordeste,
  LogoGovernoMaranhao,
  LogoIphan,
  LogoSecma,
  LogoUnescoPatrimonio,
  SipmaLogoMark,
} from '../icons/SipmaIcons';

export function Footer() {
  return (
    <footer
      role="contentinfo"
      className="mt-auto border-t border-slate-800 bg-[#071520] text-slate-300"
    >
      <div className="mx-auto max-w-7xl px-6 py-12">
        {/* Faixa de Logotipos Institucionais Transparentes (Somente os Logos Ampliados, Sem Contorno e Sem Texto Duplicado) */}
        <div className="mb-10 flex flex-wrap items-center justify-between gap-8 border-b border-white/10 pb-8">
          <LogoGovernoMaranhao size={52} />
          <LogoSecma size={54} />
          <LogoIphan size={46} />
          <LogoUnescoPatrimonio size={60} />
        </div>

        <div className="grid gap-8 md:grid-cols-4">
          <div className="space-y-4">
            <div className="flex items-center">
              <SipmaLogoMark size={54} />
            </div>
            <p className="text-xs leading-relaxed text-slate-400">
              Plataforma Estadual de Inventário, Salvaguarda, Geoprocessamento e Difusão Cultural do
              Maranhão. Inspirada em padrões internacionais de museologia digital e dados abertos.
            </p>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
              Descoberta &amp; Acervo
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/acervo" className="inline-flex items-center gap-1 hover:text-amber-400">
                  <span>Catálogo Geral do Patrimônio</span>
                  <IconSetaNordeste size={12} />
                </Link>
              </li>
              <li>
                <Link to="/?natureza=MATERIAL_EDIFICADO" className="inline-flex items-center gap-1 hover:text-amber-400">
                  <span>Conjuntos Arquitetônicos e Sobrados</span>
                  <IconSetaNordeste size={12} />
                </Link>
              </li>
              <li>
                <Link to="/acervo/imaterial" className="inline-flex items-center gap-1 hover:text-amber-400">
                  <span>Saberes, Celebrações e Mestres</span>
                  <IconSetaNordeste size={12} />
                </Link>
              </li>
              <li>
                <Link to="/acervo/arqueologico" className="inline-flex items-center gap-1 hover:text-amber-400">
                  <span>Sítios Arqueológicos e Sambaquis</span>
                  <IconSetaNordeste size={12} />
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
              Cidadania &amp; Governança
            </h3>
            <ul className="space-y-2 text-xs text-slate-400">
              <li>
                <Link to="/reportar-inconsistencia" className="inline-flex items-center gap-1 hover:text-amber-400">
                  <span>Ouvidoria Patrimonial (Reportar Dano)</span>
                  <IconSetaNordeste size={12} />
                </Link>
              </li>
              <li>
                <Link to="/admin/login" className="inline-flex items-center gap-1 hover:text-amber-400">
                  <span>Portal do Perito e Procuradoria</span>
                  <IconSetaNordeste size={12} />
                </Link>
              </li>
              <li>
                <span className="text-slate-500">Proteção Arqueológica — Lei Federal nº 3.924/1961</span>
              </li>
              <li>
                <span className="text-slate-500">Referencial Cartográfico SIRGAS 2000 (EPSG:4326)</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-white">
              Atendimento Institucional
            </h3>
            <p className="text-xs leading-relaxed text-slate-400">
              Secretaria de Estado da Cultura do Maranhão (SECMA) · Superintendência de Patrimônio
              Cultural.
            </p>
            <p className="mt-2 text-xs text-slate-400">
              Centro Histórico de São Luís — MA
            </p>
            <p className="mt-3 inline-block rounded border border-slate-700 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300">
              Acessibilidade Digital · WCAG 2.1 Nível AA
            </p>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800/80 pt-6 text-center text-xs text-slate-400">
          Governo do Estado do Maranhão · Sistema de Informação do Patrimônio Cultural (SIP-MA) — Conformidade WCAG 2.1 AA
        </div>
      </div>
    </footer>
  );
}
