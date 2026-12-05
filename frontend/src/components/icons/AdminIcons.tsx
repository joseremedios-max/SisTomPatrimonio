import type { IconProps } from './LogoIcons';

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
      <path d="M7 18H5.5C3.567 18 2 16.433 2 14.5C2 12.737 3.304 11.278 5.002 11.035C5.45 7.64 8.353 5 11.88 5C15.746 5 18.88 8.134 18.88 12C20.603 12.35 21.9 13.876 21.9 15.7C21.9 17.799 20.199 19.5 18.1 19.5H17" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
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

