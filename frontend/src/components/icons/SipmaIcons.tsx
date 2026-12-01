import type { ImgHTMLAttributes, SVGProps } from 'react';
import logoEmblemaSipMa from '../../assets/icons/logo-Emblema-sip-ma.png';
import logoGovMa from '../../assets/icons/logo-gov-ma.png';
import logoSecmaSpc from '../../assets/icons/logo-SECMA-spc.png';
import logoIphan from '../../assets/icons/logo-iphan.png';
import logoMuseuCulturaDigitalMa from '../../assets/icons/logo-museu-cultura-digital-ma.png';

type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

type LogoImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  size?: number;
};

/**
 * 1. LOGOTIPO PRINCIPAL E SELOS INSTITUCIONAIS (HEADER & FOOTER)
 * Utiliza as imagens oficiais de logotipo em src/assets/icons/
 */

/** Emblema Oficial do SIP-MA (logo-Emblema-sip-ma.png — texto branco puro sem contorno/caixa) */
export function SipmaLogoMark({
  size = 48,
  className = '',
  style,
  alt = 'SIP.MA',
  ...props
}: LogoImageProps) {
  return (
    <img
      src={logoEmblemaSipMa}
      alt={alt}
      height={size}
      style={{ height: size, width: 'auto', ...style }}
      className={`inline-block bg-transparent object-contain select-none ${className}`.trim()}
      {...props}
    />
  );
}

/** Logotipo Oficial do Governo do Estado do Maranhão (logo-gov-ma.png — transparente sem contorno) */
export function LogoGovernoMaranhao({
  size = 46,
  className = '',
  style,
  alt = 'Governo do Estado do Maranhão',
  ...props
}: LogoImageProps) {
  return (
    <img
      src={logoGovMa}
      alt={alt}
      height={size}
      style={{ height: size, width: 'auto', ...style }}
      className={`inline-block bg-transparent object-contain select-none ${className}`.trim()}
      {...props}
    />
  );
}

/** Logotipo Institucional SECMA — Superintendência do Patrimônio Cultural (logo-SECMA-spc.png — transparente sem contorno) */
export function LogoSecma({
  size = 46,
  className = '',
  style,
  alt = 'SECMA — Secretaria de Estado da Cultura do Maranhão',
  ...props
}: LogoImageProps) {
  return (
    <img
      src={logoSecmaSpc}
      alt={alt}
      height={size}
      style={{ height: size, width: 'auto', ...style }}
      className={`inline-block bg-transparent object-contain select-none ${className}`.trim()}
      {...props}
    />
  );
}

/** Logotipo Institucional IPHAN — Patrimônio Histórico e Artístico Nacional (logo-iphan.png — sem contorno) */
export function LogoIphan({
  size = 42,
  className = '',
  style,
  alt = 'IPHAN — Instituto do Patrimônio Histórico e Artístico Nacional',
  ...props
}: LogoImageProps) {
  return (
    <img
      src={logoIphan}
      alt={alt}
      height={size}
      style={{ height: size, width: 'auto', ...style }}
      className={`inline-block bg-transparent object-contain select-none ${className}`.trim()}
      {...props}
    />
  );
}

/** Selo Chancela Cultural — Museu da Cultura Maranhão Digital (logo-museu-cultura-digital-ma.png — transparente sem contorno) */
export function LogoUnescoPatrimonio({
  size = 52,
  className = '',
  style,
  alt = 'Chancela Cultural — Museu da Cultura Maranhão Digital',
  ...props
}: LogoImageProps) {
  return (
    <img
      src={logoMuseuCulturaDigitalMa}
      alt={alt}
      height={size}
      style={{ height: size, width: 'auto', ...style }}
      className={`inline-block bg-transparent object-contain select-none ${className}`.trim()}
      {...props}
    />
  );
}

export const LogoMuseuCulturaDigitalMa = LogoUnescoPatrimonio;

/**
 * 2. ÍCONES ÚNICOS DO PROJETO (NATUREZAS DO PATRIMÔNIO & EXPERIÊNCIA 360º)
 */

/** Ícone Exclusivo: Patrimônio Material Edificado (Azulejo Colonial + Arco de Sobrado) */
export function IconAzulejoColonial({ size = 28, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="3" y="3" width="26" height="26" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M16 6L19.2 12.8L26 16L19.2 19.2L16 26L12.8 19.2L6 16L12.8 12.8L16 6Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="3" fill="currentColor" />
      <circle cx="7" cy="7" r="1.2" fill="currentColor" />
      <circle cx="25" cy="7" r="1.2" fill="currentColor" />
      <circle cx="7" cy="25" r="1.2" fill="currentColor" />
      <circle cx="25" cy="25" r="1.2" fill="currentColor" />
    </svg>
  );
}

/** Ícone Exclusivo: Patrimônio Imaterial (Tambor de Crioula, Matracas e Fitas do Bumba-meu-boi) */
export function IconTamborCrioula({ size = 28, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Corpo do Tambor Punga / Pandeirão */}
      <ellipse cx="16" cy="9" rx="9" ry="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M7 9V21C7 22.933 11.0294 24.5 16 24.5C20.9706 24.5 25 22.933 25 21V9"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      {/* Amarração em Zigue-Zague (Cravelhas do Tambor de Crioula) */}
      <path
        d="M8 13L12 19L16 13L20 19L24 13"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Fitas Festivas do Bumba-meu-boi */}
      <path d="M11 24.5C10 27 8 28.5 6 29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16 24.5V29.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21 24.5C22 27 24 28.5 26 29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Arqueologia & Sambaquis (Urna Cerâmica Estuarina com Grafismos) */
export function IconUrnaSambaqui({ size = 28, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      {/* Boca da Urna Arqueológica */}
      <path d="M10 5H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path
        d="M11.5 5L10 9.5C7.5 12.5 7 17.5 9.5 21.5L12 25.5H20L22.5 21.5C25 17.5 24.5 12.5 22 9.5L20.5 5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      {/* Grafismo Indígena Maranhense */}
      <path
        d="M9 15H13L14.5 13L17.5 17L19 15H23"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Camada Estratigráfica de Sambaqui */}
      <path
        d="M5 28.5C9 27 13 29.5 16 28.5C19 27.5 23 27 27 28.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

/** Ícone Exclusivo: Acervos & Visão Integral (Rosa dos Ventos Cartográfica & Moldura) */
export function IconAcervoIntegral({ size = 28, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M16 5L18.5 13.5L27 16L18.5 18.5L16 27L13.5 18.5L5 16L13.5 13.5L16 5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <circle cx="16" cy="16" r="2" fill="currentColor" />
    </svg>
  );
}

/** Ícone Exclusivo: Visita Virtual 360º (Globo Panorâmico Imersivo) */
export function IconTour360({ size = 20, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8" />
      <ellipse cx="12" cy="12" rx="4.2" ry="9" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.5 9.5C6.5 11.2 17.5 11.2 20.5 9.5" stroke="currentColor" strokeWidth="1.4" />
      <path d="M3.5 14.5C6.5 12.8 17.5 12.8 20.5 14.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

/** Ícone Exclusivo: Escudo de Proteção Patrimonial e Ouvidoria Cidadã */
export function IconEscudoOuvidoria({ size = 24, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M12 2.5L4.5 5.8V11.5C4.5 16.5 7.7 20.9 12 22.5C16.3 20.9 19.5 16.5 19.5 11.5V5.8L12 2.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M9 12.2L11.2 14.4L15.5 9.8"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 3. ÍCONES DE NAVEGAÇÃO E SISTEMA (LUPA, SETAS, FILTRO, MAPA, CADEADO)
 */

/** Lupa de Pesquisa Semântica Patrimonial (com detalhe de losango interno) */
export function IconLupa({ size = 20, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <circle cx="10.8" cy="10.8" r="7.2" stroke="currentColor" strokeWidth="2" />
      <path
        d="M10.8 7.6L13 10.8L10.8 14L8.6 10.8L10.8 7.6Z"
        stroke="currentColor"
        strokeWidth="1.2"
        opacity="0.65"
      />
      <line x1="16.2" y1="16.2" x2="21" y2="21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Seta Direita Editorial */
export function IconSetaDireita({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M4 10H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M11 5L16 10L11 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Seta Esquerda Editorial */
export function IconSetaEsquerda({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M16 10H4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M9 5L4 10L9 15"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Seta Diagonal de Descoberta (↗) */
export function IconSetaNordeste({ size = 16, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path d="M5 15L15 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path
        d="M7 5H15V13"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Ícone de Filtro Curatorial */
export function IconFiltro({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <line x1="3" y1="6" x2="17" y2="6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="3" y1="10" x2="17" y2="10" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="3" y1="14" x2="17" y2="14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="7" cy="6" r="2" fill="currentColor" />
      <circle cx="13" cy="10" r="2" fill="currentColor" />
      <circle cx="9" cy="14" r="2" fill="currentColor" />
    </svg>
  );
}

/** Pino Cartográfico Patrimonial */
export function IconPinMapa({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <path
        d="M12 21C16 16.8 19 13.2 19 9.5C19 5.63401 15.866 2.5 12 2.5C8.13401 2.5 5 5.63401 5 9.5C5 13.2 8 16.8 12 21Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="9.5" r="2.8" fill="currentColor" />
    </svg>
  );
}

/** Cadeado Institucional (Acesso Técnico / Login RBAC) */
export function IconCadeado({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      {...props}
    >
      <rect x="4.5" y="10.5" width="15" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path
        d="M8 10.5V7.5C8 5.29086 9.79086 3.5 12 3.5C14.2091 3.5 16 5.29086 16 7.5V10.5"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="12" cy="15.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

/**
 * 4. ÍCONES EXCLUSIVOS DO PAINEL ADMINISTRATIVO E GOVERNANÇA RBAC
 */

/** Dashboard Executivo (Malha de Indicadores + Losango Patrimonial) */
export function IconAdminDashboard({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M17.25 13L21.5 17.25L17.25 21.5L13 17.25L17.25 13Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

/** Vistorias Técnicas e Perícia em Campo (Prancheta Pericial + Lupa) */
export function IconAdminVistorias({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M9 4H6C4.89543 4 4 4.89543 4 6V19C4 20.1046 4.89543 21 6 21H13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M15 4H18C19.1046 4 20 4.89543 20 6V11" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="9" y="2.5" width="6" height="3" rx="1" stroke="currentColor" strokeWidth="1.6" />
      <path d="M8 10H14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 14H11" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="16.5" cy="16.5" r="3.2" stroke="currentColor" strokeWidth="1.8" />
      <line x1="19" y1="19" x2="21.2" y2="21.2" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Tombamento e Proteção Legal (Pergaminho de Decreto + Selo Oficial) */
export function IconAdminTombamento({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M6 4.5C6 3.67157 6.67157 3 7.5 3H17.5C18.8807 3 20 4.11929 20 5.5V18.5C20 19.8807 18.8807 21 17.5 21H6.5C5.11929 21 4 19.8807 4 18.5V16H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="8.5" y1="8" x2="16" y2="8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="8.5" y1="11.5" x2="14" y2="11.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="15.5" cy="15.5" r="2" fill="currentColor" />
    </svg>
  );
}

/** Módulo Jurídico e Processos CNJ (Balança da Procuradoria Patrimonial) */
export function IconAdminJuridico({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <line x1="12" y1="3" x2="12" y2="20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M5 7H19" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M5 7L2.5 13.5H7.5L5 7Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M19 7L16.5 13.5H21.5L19 7Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <line x1="8" y1="20" x2="16" y2="20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Documentos, Mídias e Hash SHA-256 */
export function IconAdminDocumentos({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M3.5 6.5C3.5 5.39543 4.39543 4.5 5.5 4.5H9.5L11.5 6.8H18.5C19.6046 6.8 20.5 7.69543 20.5 8.8V17.5C20.5 18.6046 19.6046 19.5 18.5 19.5H5.5C4.39543 19.5 3.5 18.6046 3.5 17.5V6.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 13H15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M9 16H13" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Monitoramento de Imóveis em Risco Estrutural */
export function IconAdminRisco({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M12 3.5L2.8 19.5H21.2L12 3.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="12" y1="9.5" x2="12" y2="14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="16.8" r="1.1" fill="currentColor" />
    </svg>
  );
}

/** Georreferenciamento PostGIS e Poligonais de Tombamento */
export function IconAdminGeoGis({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <polygon points="6,5 18,4 20,15 11,20 4,14" stroke="currentColor" strokeWidth="1.7" fill="none" strokeLinejoin="round" />
      <circle cx="6" cy="5" r="2" fill="currentColor" />
      <circle cx="18" cy="4" r="2" fill="currentColor" />
      <circle cx="20" cy="15" r="2" fill="currentColor" />
      <circle cx="11" cy="20" r="2" fill="currentColor" />
      <circle cx="4" cy="14" r="2" fill="currentColor" />
    </svg>
  );
}

/** Relatórios e Indicadores Analíticos */
export function IconAdminRelatorios({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <line x1="4" y1="20" x2="20" y2="20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <rect x="5.5" y="11" width="3" height="6.5" rx="1" stroke="currentColor" strokeWidth="1.6" />
      <rect x="10.5" y="7" width="3" height="10.5" rx="1" stroke="currentColor" strokeWidth="1.6" />
      <rect x="15.5" y="4" width="3" height="13.5" rx="1" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

/** Gestão de Usuários e Perfis RBAC */
export function IconAdminUsuarios({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <circle cx="9.5" cy="8.5" r="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M3.5 19.5C3.5 16.4624 6.18629 14 9.5 14C12.8137 14 15.5 16.4624 15.5 19.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="17" cy="9.5" r="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="M17.5 14.5C19.5 15 21 16.8 21 19" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Configurações Globais do Sistema */
export function IconAdminConfig({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <circle cx="12" cy="12" r="3.2" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 3V5.5M12 18.5V21M3 12H5.5M18.5 12H21M5.6 5.6L7.4 7.4M16.6 16.6L18.4 18.4M18.4 5.6L16.6 7.4M7.4 16.6L5.6 18.4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Wizard de Cadastro Técnico (Novo Bem Cultural) */
export function IconAdminWizard({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="4" stroke="currentColor" strokeWidth="1.8" />
      <line x1="12" y1="8" x2="12" y2="16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="8" y1="12" x2="16" y2="12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Encerrar Sessão com Segurança */
export function IconAdminLogout({ size = 16, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M14 4H6.5C5.39543 4 4.5 4.89543 4.5 6V18C4.5 19.1046 5.39543 20 6.5 20H14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 12H20M20 12L16.5 8.5M20 12L16.5 15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * 5. ÍCONES MULTIMÍDIA E PLACEHOLDER INSTITUCIONAL DE FALLBACK (ONERROR)
 */

/** Ícone Play para Player de Áudio e Vídeo Cultural */
export function IconPlay({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M7 5.5L18.5 12L7 18.5V5.5Z" fill="currentColor" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

/** Ícone Pause para Player de Áudio e Vídeo Cultural */
export function IconPause({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <rect x="6.5" y="5" width="4" height="14" rx="1" fill="currentColor" />
      <rect x="13.5" y="5" width="4" height="14" rx="1" fill="currentColor" />
    </svg>
  );
}

/** Ícone de Vídeo / Documentário Patrimonial */
export function IconVideoCamera({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <rect x="3" y="6" width="13" height="12" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 10.5L21 7.5V16.5L16 13.5V10.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Edição Técnica / Revisão QA (Pena Caligráfica & Traço Arquitetônico) */
export function IconEditar({ size = 15, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M15.5 4.5L19.5 8.5L8.5 19.5H4.5V15.5L15.5 4.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="13" y1="7" x2="17" y2="11" stroke="currentColor" strokeWidth="1.6" />
      <line x1="4" y1="21" x2="20" y2="21" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Exclusão Lógica / Soft Delete Auditado */
export function IconLixeira({ size = 15, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M4 7H20" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 7V4.5C9 3.94772 9.44772 3.5 10 3.5H14C14.5523 3.5 15 3.94772 15 4.5V7" stroke="currentColor" strokeWidth="1.8" />
      <path d="M6.5 7L7.5 19.5C7.58 20.35 8.3 21 9.15 21H14.85C15.7 21 16.42 20.35 16.5 19.5L17.5 7" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <line x1="10" y1="11" x2="10" y2="17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="14" y1="11" x2="14" y2="17" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Sincronização Offline PWA & Servidor Central */
export function IconSincronizarPwa({ size = 15, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M4 12C4 7.58172 7.58172 4 12 4C15.07 4 17.73 5.73 19.07 8.25" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M19.5 4.5V8.5H15.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 12C20 16.4183 16.4183 20 12 20C8.93 20 6.27 18.27 4.93 15.75" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M4.5 19.5V15.5H8.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Persistência Local IndexedDB / Rascunho Offline */
export function IconSalvarLocal({ size = 15, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M5 4H16.2L19.5 7.3V19C19.5 20.1 18.6 21 17.5 21H5C3.9 21 3 20.1 3 19V6C3 4.9 3.9 4 5 4Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="7" y="4" width="7" height="5" stroke="currentColor" strokeWidth="1.5" />
      <rect x="6.5" y="13" width="9.5" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

/** Ícone Exclusivo: Impressão Oficial de Laudo Técnico */
export function IconImprimir({ size = 15, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M7 8V4H17V8" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <rect x="4" y="8" width="16" height="8" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <rect x="7" y="14" width="10" height="6" stroke="currentColor" strokeWidth="1.8" fill="white" />
      <circle cx="17" cy="11" r="1" fill="currentColor" />
    </svg>
  );
}

/** Ícone Exclusivo: Upload Seguro de Dossiê e Mídia (Nuvem Patrimonial + Seta de Envio) */
export function IconUploadArquivo({ size = 24, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path
        d="M7 18H5.5C3.567 18 2 16.433 2 14.5C2 12.737 3.304 11.278 5.002 11.035C5.45 7.64 8.353 5 11.88 5C15.746 5 18.88 8.134 18.88 12C20.603 12.35 21.9 13.876 21.9 15.7C21.9 17.799 20.199 19.5 18.1 19.5H17"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path d="M12 20V11M12 11L8.5 14.5M12 11L15.5 14.5" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Download / Exportação Oficial de Dossiê ou CSV */
export function IconDownloadArquivo({ size = 16, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M12 4V15M12 15L8 11M12 15L16 11" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4 17V19C4 20.1046 4.89543 21 6 21H18C19.1046 21 20 20.1046 20 19V17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Ecrã Inteiro / Fullscreen Imersivo 360º */
export function IconTelaCheia({ size = 15, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M4 9V4H9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M15 4H20V9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 15V20H15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M9 20H4V15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Cronologia Histórica / Linha do Tempo Patrimonial */
export function IconRelogioHistorico({ size = 15, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M12 7.5V12L15.2 14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Sinal de Rede / Simulação 3G & Streaming */
export function IconRedeSinal({ size = 15, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <line x1="5" y1="18" x2="5" y2="14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="9.5" y1="18" x2="9.5" y2="11" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="14" y1="18" x2="14" y2="8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <line x1="18.5" y1="18" x2="18.5" y2="5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/** Placeholder Institucional Elegante para Fallback de Imagens Quebradas (onError) */
export function LogoGovernoPlaceholder({
  titulo = 'Registro Iconográfico Institucional',
  subtitulo = 'Substituição automática de mídia indisponível · SECMA & IPHAN',
}: {
  titulo?: string;
  subtitulo?: string;
}) {
  return (
    <div
      data-testid="logo-governo-placeholder"
      className="flex h-full w-full flex-col items-center justify-center rounded-xl border border-slate-300/80 bg-gradient-to-br from-slate-100 via-slate-200/80 to-slate-100 p-6 text-center text-slate-700"
    >
      <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-[#0F2C3D] px-4 py-3 text-amber-300 shadow-md">
        <SipmaLogoMark size={36} />
        <IconAzulejoColonial size={28} />
      </div>
      <p className="mt-3 font-serif text-sm font-bold text-slate-900">{titulo}</p>
      <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-600">{subtitulo}</p>
      <span className="mt-2.5 inline-block rounded-full border border-slate-300 bg-white px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#0F2C3D]">
        Fallback Institucional Ativo · SIP-MA
      </span>
    </div>
  );
}


