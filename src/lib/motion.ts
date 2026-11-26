import type Lenis from 'lenis';
import { useEffect, useState } from 'react';

/** Curva de la marca: suave, rápida, sin rebote */
export const EASE = [0.22, 1, 0.36, 1] as const;
export const SPRING_DRAWER = { type: 'spring', stiffness: 260, damping: 32, mass: 0.9 } as const;

let lenis: Lenis | null = null;
export const setLenis = (l: Lenis | null) => (lenis = l);
export const getLenis = () => lenis;

/** Scroll suave a un id (usa Lenis si está activo) */
export function scrollToId(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: -90, duration: 1.3 });
  else el.scrollIntoView({ behavior: 'smooth' });
}

export function scrollLock(locked: boolean) {
  if (lenis) (locked ? lenis.stop() : lenis.start());
  document.documentElement.style.overflow = locked ? 'hidden' : '';
}

function useMedia(q: string) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  useEffect(() => {
    const mq = window.matchMedia(q);
    const on = () => setM(mq.matches);
    on();
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, [q]);
  return m;
}

/** Mouse/trackpad real (desktop). En touch devuelve false. */
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)');
export const usePrefersReducedMotion = () => useMedia('(prefers-reduced-motion: reduce)');
export const useIsDesktop = () => useMedia('(min-width: 768px)');
