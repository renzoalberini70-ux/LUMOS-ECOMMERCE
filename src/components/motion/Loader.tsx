import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { EASE, usePrefersReducedMotion } from '../../lib/motion';
import { useStore } from '../../lib/store';
import { LogoMark, Star } from '../brand';

/**
 * Intro (inspirada en video1.mp4):
 * 1. "L U M O S" aparece letra por letra de izquierda a derecha (gris → blanco) y la palabra se recentra.
 * 2. Se genera el monograma LLT arriba.
 * 3. Entra un cursor, hace click y la pantalla se abre en cortina hacia la web.
 * Un click/tap en cualquier momento entra directo.
 */
const LETTERS = 'LUMOS'.split('');
const T = { letter: 0.22, start: 0.25 };
const T_LOGO = T.start + LETTERS.length * T.letter + 0.15; // ~1.5s
const T_CURSOR = T_LOGO + 0.7; // ~2.2s
const T_CLICK = T_CURSOR + 0.75; // ~2.95s
const T_EXIT = T_CLICK + 0.35; // ~3.3s

export default function Loader() {
  const { setReady } = useStore();
  const reduce = usePrefersReducedMotion();
  const [show, setShow] = useState(true);
  const [clicked, setClicked] = useState(false);

  const enter = useCallback(() => {
    setClicked(true);
    setShow(false);
    setReady(true);
  }, [setReady]);

  useEffect(() => {
    if (!show) return;
    const timers = reduce
      ? [window.setTimeout(enter, 400)]
      : [window.setTimeout(() => setClicked(true), T_CLICK * 1000), window.setTimeout(enter, T_EXIT * 1000)];
    return () => timers.forEach(clearTimeout);
  }, [reduce, enter, show]);

  const curtain = { duration: 0.8, ease: [0.76, 0, 0.24, 1] as const };

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          className="fixed inset-0 z-[200] cursor-pointer select-none"
          onClick={enter}
          role="button"
          aria-label="Entrar a LUMOS"
          exit={{ transition: { duration: 0.85 } }}
        >
          {/* cortina */}
          <motion.div className="absolute inset-x-0 top-0 h-1/2 bg-[#0d0b0a]" exit={{ y: '-100%', transition: curtain }} />
          <motion.div className="absolute inset-x-0 bottom-0 h-1/2 bg-[#0d0b0a]" exit={{ y: '100%', transition: curtain }} />
          {/* resplandor cálido abajo, como el del video */}
          <motion.div
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[radial-gradient(ellipse_60%_55%_at_50%_100%,rgba(184,147,90,0.22),transparent_70%)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.3 } }}
            transition={{ duration: 1.6 }}
          />

          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center text-ivory"
            animate={clicked ? { scale: 0.96 } : { scale: 1 }}
            transition={{ duration: 0.25, ease: EASE }}
            exit={{ opacity: 0, scale: 1.04, transition: { duration: 0.35 } }}
          >
            {/* 2. el monograma se genera (se descubre de abajo hacia arriba + destello) */}
            <div className="relative mb-6 h-[84px] md:h-[104px]">
              <motion.div
                initial={{ clipPath: 'inset(100% 0 0 0)', opacity: 0, y: 10 }}
                animate={{ clipPath: 'inset(0% 0 0 0)', opacity: 1, y: 0 }}
                transition={{ duration: 0.8, ease: EASE, delay: reduce ? 0 : T_LOGO }}
              >
                <LogoMark kind="mono" className="h-[84px] w-auto text-cream md:h-[104px]" />
              </motion.div>
              <motion.span
                className="absolute -right-6 -top-2 text-gold"
                initial={{ opacity: 0, scale: 0, rotate: -90 }}
                animate={{ opacity: [0, 1, 0.9], scale: [0, 1.2, 1], rotate: 0 }}
                transition={{ duration: 0.7, delay: reduce ? 0 : T_LOGO + 0.55, ease: EASE }}
              >
                <Star className="h-4 w-4" />
              </motion.span>
            </div>

            {/* 1. LUMOS letra por letra, izquierda → derecha; layout recentra la palabra */}
            <motion.div layout className="flex font-logo text-[44px] font-medium leading-none tracking-[0.14em] md:text-[64px]">
              {LETTERS.map((l, i) => (
                <motion.span
                  key={i}
                  layout
                  className="inline-block"
                  initial={{ opacity: 0, x: -14, color: '#6b625c', filter: 'blur(4px)' }}
                  animate={{ opacity: 1, x: 0, color: '#F7F3EE', filter: 'blur(0px)' }}
                  transition={{
                    delay: reduce ? 0 : T.start + i * T.letter,
                    opacity: { duration: 0.3, delay: reduce ? 0 : T.start + i * T.letter },
                    x: { duration: 0.45, ease: EASE, delay: reduce ? 0 : T.start + i * T.letter },
                    filter: { duration: 0.35, delay: reduce ? 0 : T.start + i * T.letter },
                    color: { duration: 0.5, delay: reduce ? 0 : T.start + i * T.letter + 0.15 },
                  }}
                >
                  {l}
                </motion.span>
              ))}
            </motion.div>

            <motion.p
              className="mt-5 text-[11px] uppercase tracking-[0.4em] text-cream/60"
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: reduce ? 0 : T_LOGO + 0.3 }}
            >
              Prendas protagonistas
            </motion.p>

            {/* 3. cursor que entra y hace click sobre el logo */}
            {!reduce && (
              <motion.div
                className="pointer-events-none absolute left-1/2 top-1/2"
                initial={{ x: 140, y: 170, opacity: 0 }}
                animate={{ x: [140, 26], y: [170, 4], opacity: [0, 1] }}
                transition={{ duration: 0.7, ease: EASE, delay: T_CURSOR }}
                aria-hidden="true"
              >
                <motion.svg
                  viewBox="0 0 24 24"
                  className="h-7 w-7 drop-shadow-[0_2px_6px_rgba(0,0,0,0.5)]"
                  animate={clicked ? { scale: [1, 0.8, 1] } : undefined}
                  transition={{ duration: 0.25 }}
                >
                  <path
                    d="M9 11V5.5a1.5 1.5 0 013 0V10m0-.5a1.5 1.5 0 013 0V11m0-.5a1.5 1.5 0 013 0v4.5a6 6 0 01-6 6h-1a6 6 0 01-4.6-2.2L4 16a1.5 1.5 0 012.3-1.9L9 16.5V11"
                    fill="#fff"
                    stroke="#111"
                    strokeWidth={1.2}
                    strokeLinejoin="round"
                  />
                </motion.svg>
                {/* onda del click */}
                <AnimatePresence>
                  {clicked && (
                    <motion.span
                      className="absolute left-1 top-0 h-6 w-6 rounded-full border border-cream"
                      initial={{ scale: 0.3, opacity: 0.9 }}
                      animate={{ scale: 2.6, opacity: 0 }}
                      transition={{ duration: 0.5, ease: EASE }}
                    />
                  )}
                </AnimatePresence>
              </motion.div>
            )}
          </motion.div>

          <motion.p
            className="absolute inset-x-0 bottom-8 text-center text-[10px] uppercase tracking-[0.3em] text-cream/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ delay: 1 }}
          >
            Tocá para entrar
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
