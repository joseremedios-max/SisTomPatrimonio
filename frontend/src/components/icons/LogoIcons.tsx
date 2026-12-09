import type { ImgHTMLAttributes, SVGProps } from 'react';
import logoEmblemaSipMa from '../../assets/icons/logo-Emblema-sip-ma.png';
import logoGovMa from '../../assets/icons/logo-gov-ma.png';
import logoSecmaSpc from '../../assets/icons/logo-SECMA-spc.png';
import logoIphan from '../../assets/icons/logo-iphan.png';
import logoMuseuCulturaDigitalMa from '../../assets/icons/logo-museu-cultura-digital-ma.png';

export type IconProps = SVGProps<SVGSVGElement> & {
  size?: number;
};

type LogoImageProps = ImgHTMLAttributes<HTMLImageElement> & {
  size?: number;
};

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
      <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-[#154348] px-4 py-3 text-amber-300 shadow-md">
        <SipmaLogoMark size={36} />
        <svg
          width={28}
          height={28}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <rect x="3" y="3" width="26" height="26" rx="5" stroke="currentColor" strokeWidth="1.8" />
          <path
            d="M16 6L19.2 12.8L26 16L19.2 19.2L16 26L12.8 19.2L6 16L12.8 12.8L16 6Z"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <circle cx="16" cy="16" r="3" fill="currentColor" />
        </svg>
      </div>
      <p className="mt-3 font-serif text-sm font-bold text-slate-900">{titulo}</p>
      <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-600">{subtitulo}</p>
      <span className="mt-2.5 inline-block rounded-full border border-slate-300 bg-white px-3 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#154348]">
        Fallback Institucional Ativo · SIP-MA
      </span>
    </div>
  );
}

