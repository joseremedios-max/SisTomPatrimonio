import type { CSSProperties, ReactNode } from 'react';

export type SipIconName =
  | 'search' | 'map' | 'pin' | 'layers' | 'filter' | 'grid' | 'list' | 'arrow' | 'chev'
  | 'down' | 'x' | 'plus' | 'check' | 'eye' | 'edit' | 'trash' | 'doc' | 'upload' | 'down2'
  | 'alert' | 'info' | 'lock' | 'user' | 'users' | 'dash' | 'house' | 'scroll' | 'gavel'
  | 'shield' | 'chart' | 'calendar' | 'settings' | 'compass' | 'external' | 'history'
  | 'bell' | 'logout' | 'minus' | 'more';

const PATHS: Record<SipIconName, ReactNode> = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>,
  map: <><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" /><path d="M9 4v13.5" /><path d="M15 6.5V20" /></>,
  pin: <><path d="M12 22s7-7.5 7-13a7 7 0 1 0-14 0c0 5.5 7 13 7 13z" /><circle cx="12" cy="9" r="2.5" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5z" /><path d="m3 13 9 5 9-5" /><path d="m3 17 9 5 9-5" /></>,
  filter: <><path d="M3 5h18" /><path d="M6 12h12" /><path d="M10 19h4" /></>,
  grid: <><rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" /><rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" /></>,
  list: <><path d="M3 6h18" /><path d="M3 12h18" /><path d="M3 18h18" /></>,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  chev: <path d="m9 6 6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  x: <path d="M6 6l12 12M18 6 6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  check: <path d="m5 12 5 5L20 7" />,
  eye: <><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  edit: <path d="M4 20h4l11-11-4-4L4 16z" />,
  trash: <><path d="M4 7h16" /><path d="M10 11v6M14 11v6" /><path d="M6 7v13h12V7" /><path d="M9 4h6v3H9z" /></>,
  doc: <><path d="M14 3H6v18h12V7z" /><path d="M14 3v4h4" /></>,
  upload: <><path d="M12 16V4" /><path d="m6 10 6-6 6 6" /><path d="M4 18v2h16v-2" /></>,
  down2: <><path d="M12 4v12" /><path d="m6 12 6 6 6-6" /><path d="M4 20h16" /></>,
  alert: <><path d="M12 3 1 21h22z" /><path d="M12 10v5" /><circle cx="12" cy="18" r="0.6" fill="currentColor" /></>,
  info: <><circle cx="12" cy="12" r="9" /><path d="M12 11v6" /><circle cx="12" cy="8" r="0.6" fill="currentColor" /></>,
  lock: <><rect x="5" y="11" width="14" height="10" rx="1" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 5-6 8-6s6.5 2 8 6" /></>,
  users: <><circle cx="9" cy="8" r="3.5" /><path d="M3 20c1.2-3.2 3.6-5 6-5s4.8 1.8 6 5" /><circle cx="17" cy="9" r="3" /><path d="M14 16c1.6-1 4-1 5 0 1 .8 1.6 2 2 4" /></>,
  dash: <><rect x="3" y="3" width="7" height="9" /><rect x="14" y="3" width="7" height="5" /><rect x="14" y="12" width="7" height="9" /><rect x="3" y="16" width="7" height="5" /></>,
  house: <><path d="M3 11 12 3l9 8" /><path d="M5 10v11h14V10" /><path d="M10 21v-6h4v6" /></>,
  scroll: <><path d="M5 4h11l3 3v13H5z" /><path d="M5 4v6h11" /><path d="M9 14h7" /><path d="M9 17h5" /></>,
  gavel: <><path d="m4 20 7-7" /><path d="m11 8 5 5" /><path d="m9 6 7 7 3-3-7-7z" /><path d="M3 21h6" /></>,
  shield: <path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z" />,
  chart: <><path d="M4 19V5" /><path d="M4 19h16" /><rect x="7" y="12" width="3" height="6" /><rect x="12" y="8" width="3" height="10" /><rect x="17" y="14" width="3" height="4" /></>,
  calendar: <><rect x="3" y="5" width="18" height="16" /><path d="M3 10h18" /><path d="M8 3v4M16 3v4" /></>,
  settings: <><circle cx="12" cy="12" r="3" /><path d="M19 12a7 7 0 0 0-.1-1.2l2-1.5-2-3.4-2.3 1a7 7 0 0 0-2-1.2L14 3h-4l-.6 2.7a7 7 0 0 0-2 1.2l-2.3-1-2 3.4 2 1.5A7 7 0 0 0 5 12c0 .4 0 .8.1 1.2l-2 1.5 2 3.4 2.3-1c.6.5 1.3.9 2 1.2L10 21h4l.6-2.7c.7-.3 1.4-.7 2-1.2l2.3 1 2-3.4-2-1.5c.1-.4.1-.8.1-1.2z" /></>,
  compass: <><circle cx="12" cy="12" r="9" /><path d="m15 9-5 2-2 5 5-2z" /></>,
  external: <><path d="M14 4h6v6" /><path d="M20 4 10 14" /><path d="M19 14v6H4V5h6" /></>,
  history: <><path d="M3 12a9 9 0 1 0 3-6.7" /><path d="M3 4v5h5" /><path d="M12 8v5l3 2" /></>,
  bell: <><path d="M6 9a6 6 0 0 1 12 0v5l2 3H4l2-3z" /><path d="M10 20a2 2 0 0 0 4 0" /></>,
  logout: <><path d="M14 7V5H4v14h10v-2" /><path d="M20 12H10" /><path d="m16 8 4 4-4 4" /></>,
  minus: <path d="M5 12h14" />,
  more: <><circle cx="5" cy="12" r="1" fill="currentColor" /><circle cx="12" cy="12" r="1" fill="currentColor" /><circle cx="19" cy="12" r="1" fill="currentColor" /></>,
};

interface IconProps {
  name: SipIconName;
  size?: number;
  stroke?: number;
  style?: CSSProperties;
  className?: string;
}

/** Conjunto de ícones lineares do protótipo SIP (traço fino, 24×24). */
export function Icon({ name, size = 16, stroke = 1.5, style, className }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flex: 'none', ...style }}
      className={className}
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}
