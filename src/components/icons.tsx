// Íconos de línea fina (stroke 1.3) dibujados a mano para la marca
import type { SVGProps } from 'react';

type P = SVGProps<SVGSVGElement> & { size?: number };
const base = ({ size = 22, ...rest }: P) => ({
  width: size,
  height: size,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.3,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
  ...rest,
});

export const IconSearch = (p: P) => (
  <svg {...base(p)}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></svg>
);
export const IconBag = (p: P) => (
  <svg {...base(p)}><path d="M5 8h14l-1 12H6L5 8z" /><path d="M9 8V6.5a3 3 0 016 0V8" /></svg>
);
export const IconCart = (p: P) => (
  <svg {...base(p)}><path d="M3 4h2.2l2.1 10.2a1.5 1.5 0 001.5 1.2h8.4a1.5 1.5 0 001.5-1.1L20.5 8H6.1" /><circle cx="9.5" cy="19.5" r="1.2" /><circle cx="17" cy="19.5" r="1.2" /></svg>
);
export const IconInstagram = (p: P) => (
  <svg {...base(p)}><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" fill="currentColor" /></svg>
);
export const IconWhatsapp = (p: P) => (
  <svg {...base(p)}><path d="M4.5 19.5l1.1-3.6A8 8 0 1112 20a8 8 0 01-3.9-1z" /><path d="M9 8.6c.2-.4.5-.5.8-.5h.4l.8 1.9-.6.8c.5 1 1.3 1.8 2.3 2.3l.8-.6 1.9.8v.4c0 .3-.1.6-.5.8-.9.5-2.5.2-4-1.3S8.5 9.5 9 8.6z" /></svg>
);
export const IconArrowRight = (p: P) => (
  <svg {...base(p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
);
export const IconArrowLeft = (p: P) => (
  <svg {...base(p)}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
);
export const IconClose = (p: P) => (
  <svg {...base(p)}><path d="M6 6l12 12M18 6L6 18" /></svg>
);
export const IconMenu = (p: P) => (
  <svg {...base(p)}><path d="M3.5 8h17M3.5 16h11" /></svg>
);
export const IconMinus = (p: P) => (
  <svg {...base(p)}><path d="M6 12h12" /></svg>
);
export const IconPlus = (p: P) => (
  <svg {...base(p)}><path d="M12 6v12M6 12h12" /></svg>
);
export const IconCard = (p: P) => (
  <svg {...base(p)}><rect x="3" y="5.5" width="18" height="13" rx="2" /><path d="M3 10h18M7 15h3" /></svg>
);
export const IconTruck = (p: P) => (
  <svg {...base(p)}><path d="M2.5 6.5h11v9h-11zM13.5 9.5h4l3 3v3h-7" /><circle cx="6.5" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" /></svg>
);
export const IconExchange = (p: P) => (
  <svg {...base(p)}><path d="M4 9h13l-3.5-3.5M20 15H7l3.5 3.5" /></svg>
);
export const IconChat = (p: P) => (
  <svg {...base(p)}><path d="M4 5.5h16v10H9l-4 3.5v-3.5H4z" /><path d="M8.5 10.5h.01M12 10.5h.01M15.5 10.5h.01" strokeWidth={2} /></svg>
);
export const IconTrash = (p: P) => (
  <svg {...base(p)}><path d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" /></svg>
);
