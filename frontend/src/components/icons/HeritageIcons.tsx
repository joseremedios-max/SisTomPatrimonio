import type { IconProps } from './LogoIcons';

/** Ícone Exclusivo: Patrimônio Material Edificado (Azulejo Colonial + Arco de Sobrado) */
export function IconAzulejoColonial({ size = 28, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <rect x="3" y="3" width="26" height="26" rx="5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 6L19.2 12.8L26 16L19.2 19.2L16 26L12.8 19.2L6 16L12.8 12.8L16 6Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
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
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <ellipse cx="16" cy="9" rx="9" ry="3.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M7 9V21C7 22.933 11.0294 24.5 16 24.5C20.9706 24.5 25 22.933 25 21V9" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 13L12 19L16 13L20 19L24 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M11 24.5C10 27 8 28.5 6 29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M16 24.5V29.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M21 24.5C22 27 24 28.5 26 29" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Arqueologia & Sambaquis (Urna Cerâmica Estuarina com Grafismos) */
export function IconUrnaSambaqui({ size = 28, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M10 5H22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M11.5 5L10 9.5C7.5 12.5 7 17.5 9.5 21.5L12 25.5H20L22.5 21.5C25 17.5 24.5 12.5 22 9.5L20.5 5" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 15H13L14.5 13L17.5 17L19 15H23" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 28.5C9 27 13 29.5 16 28.5C19 27.5 23 27 27 28.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

/** Ícone Exclusivo: Acervos & Visão Integral (Rosa dos Ventos Cartográfica & Moldura) */
export function IconAcervoIntegral({ size = 28, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <circle cx="16" cy="16" r="12" stroke="currentColor" strokeWidth="1.8" />
      <path d="M16 5L18.5 13.5L27 16L18.5 18.5L16 27L13.5 18.5L5 16L13.5 13.5L16 5Z" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="2" fill="currentColor" />
    </svg>
  );
}

/** Ícone Exclusivo: Visita Virtual 360º (Globo Panorâmico Imersivo) */
export function IconTour360({ size = 20, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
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
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M12 2.5L4.5 5.8V11.5C4.5 16.5 7.7 20.9 12 22.5C16.3 20.9 19.5 16.5 19.5 11.5V5.8L12 2.5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9 12.2L11.2 14.4L15.5 9.8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Lupa de Pesquisa Semântica Patrimonial (com detalhe de losango interno) */
export function IconLupa({ size = 20, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <circle cx="10.8" cy="10.8" r="7.2" stroke="currentColor" strokeWidth="2" />
      <path d="M10.8 7.6L13 10.8L10.8 14L8.6 10.8L10.8 7.6Z" stroke="currentColor" strokeWidth="1.2" opacity="0.65" />
      <line x1="16.2" y1="16.2" x2="21" y2="21" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

/** Seta Direita Editorial */
export function IconSetaDireita({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M4 10H16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M11 5L16 10L11 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Seta Esquerda Editorial */
export function IconSetaEsquerda({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M16 10H4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M9 5L4 10L9 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Seta Diagonal de Descoberta (↗) */
export function IconSetaNordeste({ size = 16, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M5 15L15 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M7 5H15V13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Ícone de Filtro Curatorial */
export function IconFiltro({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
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
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <path d="M12 21C16 16.8 19 13.2 19 9.5C19 5.63401 15.866 2.5 12 2.5C8.13401 2.5 5 5.63401 5 9.5C5 13.2 8 16.8 12 21Z" stroke="currentColor" strokeWidth="1.8" />
      <circle cx="12" cy="9.5" r="2.8" fill="currentColor" />
    </svg>
  );
}

/** Cadeado Institucional (Acesso Técnico / Login RBAC) */
export function IconCadeado({ size = 18, className = '', ...props }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" className={className} {...props}>
      <rect x="4.5" y="10.5" width="15" height="11" rx="2.5" stroke="currentColor" strokeWidth="1.8" />
      <path d="M8 10.5V7.5C8 5.29086 9.79086 3.5 12 3.5C14.2091 3.5 16 5.29086 16 7.5V10.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="12" cy="15.5" r="1.5" fill="currentColor" />
    </svg>
  );
}

