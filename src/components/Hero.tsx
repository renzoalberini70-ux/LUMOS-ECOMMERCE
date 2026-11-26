import { animate, motion, useMotionValue, useMotionValueEvent, type Variants } from 'framer-motion';
import { useEffect, useRef } from 'react';
import { EASE, usePrefersReducedMotion } from '../lib/motion';
import { useStore } from '../lib/store';
import { WavyLine } from './brand';
import { IconArrowRight, IconCart } from './icons';
import { FillButton, Magnetic } from './motion/Fx';

/**
 * HERO
 * Alto = pantalla visible − barra de anuncio − header (variables medidas en Header.tsx).
 * - ≥1024px: dos fotos 50/50 (tablet 60/40 para que la cara quede libre) fundidas con una máscara degradada de 120px (sin corte duro).
 * - <768px: una sola foto a pantalla completa con crossfade lento modelo ⇄ cartera + Ken Burns.
 * Un único overlay radial uniforme para ambas fotos.
 */

const IMG = {
  modelo: { src: '/images/hero/hero-modelo-900.webp', srcSet: '/images/hero/hero-modelo-828.webp 828w, /images/hero/hero-modelo-900.webp 900w' },
  cartera: { src: '/images/hero/hero-cartera-1000.webp', srcSet: '/images/hero/hero-cartera-828.webp 828w, /images/hero/hero-cartera-1000.webp 1179w' },
  modeloM: '/images/hero/hero-modelo-m-828.webp',
  carteraM: '/images/hero/hero-cartera-m-828.webp',
};

const container: Variants = { hidden: {}, show: { transition: { staggerChildren: 0.09, delayChildren: 0.35 } } };
const item: Variants = {
  hidden: { opacity: 0, y: 22 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};
const letter: Variants = {
  hidden: { y: '105%' },
  show: { y: '0%', transition: { duration: 0.75, ease: EASE } },
};

/** Contador 0 → 15 (ancho fijo para que no "salte" el layout) */
function Counter({ start }: { start: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = usePrefersReducedMotion();
  const mv = useMotionValue(reduce ? 15 : 0);
  useMotionValueEvent(mv, 'change', (v) => ref.current && (ref.current.textContent = String(Math.round(v))));
  useEffect(() => {
    if (!start || reduce) return;
    const c = animate(mv, 15, { duration: 1.1, ease: [0.16, 1, 0.3, 1], delay: 0.5 });
    return () => c.stop();
  }, [start, reduce, mv]);
  return (
    <span className="relative inline-block">
      <span className="invisible">15</span>
      <span ref={ref} className="absolute inset-0 text-right tabular-nums">
        {reduce ? 15 : 0}
      </span>
    </span>
  );
}

// Máscara de unión: la foto izquierda se funde sobre la derecha (60px en celular, 120px en PC)
const JOIN_MASK = 'linear-gradient(var(--mask-dir), #000 calc(100% - var(--join)), transparent)';

export default function Hero() {
  const { goToGrid, ready } = useStore();
  const enter = { duration: 1.3, ease: EASE };

  return (
    <section
      id="top"
      aria-label="15% OFF en toda la tienda"
      style={{
        marginTop: 'calc(var(--announcement-h, 32px) + var(--header-h, 64px))',
        height: 'max(560px, calc(100svh - var(--announcement-h, 32px) - var(--header-h, 64px)))',
      }}
      className="relative w-full overflow-hidden rounded-none bg-ink text-white"
    >
      {/* Dos fotos con unión degradada en todas las resoluciones: 50/50 (celular y PC), 60/40 en tablet */}
      <div className="absolute inset-0 [--join:60px] [--mask-dir:to_right] md:[--join:120px]">
        <motion.div className="absolute inset-y-0 right-0 w-[calc(50%+30px)] overflow-hidden md:w-[calc(40%+60px)] lg:w-[calc(50%+60px)]" initial={{ x: '6%', opacity: 0 }} animate={ready ? { x: '0%', opacity: 1 } : undefined} transition={enter}>
          <picture>
            {/* Celular: recorte con la cara arriba, libre del texto */}
            <source media="(max-width: 767px)" srcSet={IMG.modeloM} type="image/webp" />
            <img
              src={IMG.modelo.src}
              srcSet={IMG.modelo.srcSet}
              sizes="50vw"
              alt="Modelo con el Top Nina de satén marfil y palazzo negro, apoyada en un sillón"
              className="h-full w-full object-cover object-[40%_0%] md:object-[0%_50%] lg:object-[50%_30%]"
              {...{ fetchpriority: 'high' }}
              decoding="async"
            />
          </picture>
        </motion.div>
        <motion.div
          className="absolute inset-y-0 left-0 w-[calc(50%+30px)] overflow-hidden md:w-[calc(60%+60px)] lg:w-[calc(50%+60px)]"
          style={{ WebkitMaskImage: JOIN_MASK, maskImage: JOIN_MASK }}
          initial={{ x: '-6%', opacity: 0 }}
          animate={ready ? { x: '0%', opacity: 1 } : undefined}
          transition={enter}
        >
          <picture>
            <source media="(max-width: 767px)" srcSet={IMG.carteraM} type="image/webp" />
            <img
              src={IMG.cartera.src}
              srcSet={IMG.cartera.srcSet}
              sizes="52vw"
              alt="Cartera blanca con tachas plateadas"
              className="h-full w-full object-cover object-[45%_50%] md:object-[50%_45%]"
              {...{ fetchpriority: 'high' }}
              decoding="async"
            />
          </picture>
        </motion.div>
      </div>


      {/* Overlay único: más oscuro detrás del texto, más claro en los bordes */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: 'radial-gradient(ellipse 70% 65% at 50% 52%, rgba(0,0,0,0.5) 0%, rgba(0,0,0,0.32) 55%, rgba(0,0,0,0.18) 100%)' }}
      />

      {ready && (
        <WavyLine
          variant="hero"
          float
          className="pointer-events-none absolute -bottom-1 -right-2 h-[13%] w-[26%] text-white/90 md:-bottom-2 md:h-[34%] md:w-[17%]"
          strokeWidth={1.5}
          delay={0.9}
        />
      )}

      <motion.div
        variants={container}
        initial="hidden"
        animate={ready ? 'show' : 'hidden'}
        className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 px-4 text-center [text-shadow:0_2px_30px_rgba(0,0,0,0.25)] md:gap-6"
      >
        <h1
          className="font-display text-[length:clamp(4.25rem,min(25vw,18svh),11rem)] leading-[0.85] tracking-[-0.03em] md:text-[length:clamp(5rem,min(17vw,21svh),11rem)]"
          aria-label="15% OFF"
        >
          <motion.span className="block overflow-hidden pb-[0.02em]" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07 } } }} aria-hidden="true">
            <motion.span className="inline-block" variants={letter}>
              <Counter start={ready} />
            </motion.span>
            <motion.span className="inline-block" variants={letter}>
              %
            </motion.span>
          </motion.span>
          <motion.span className="block overflow-hidden pb-[0.04em]" variants={{ hidden: {}, show: { transition: { staggerChildren: 0.07, delayChildren: 0.12 } } }} aria-hidden="true">
            {'OFF'.split('').map((l, i) => (
              <motion.span key={i} className="inline-block" variants={letter}>
                {l}
              </motion.span>
            ))}
          </motion.span>
        </h1>

        <div className="flex flex-col items-center gap-2">
          <motion.p variants={item} className="leading-[1.25] [text-wrap:balance]" style={{ fontSize: 'clamp(1.125rem, 2vw, 1.5rem)' }}>
            <span className="whitespace-nowrap">en indumentaria, accesorios</span>
            <br />
            <span className="whitespace-nowrap">&amp; bikinis</span>
          </motion.p>
          <motion.p variants={item} className="whitespace-nowrap uppercase tracking-[0.08em] opacity-85 min-[400px]:tracking-[0.14em] md:tracking-[0.16em]" style={{ fontSize: 'clamp(0.8rem, 1.2vw, 0.95rem)' }}>
            3 cuotas sin interés · Envíos en el día
          </motion.p>
        </div>

        {/* Botones */}
        <motion.div variants={item} className="mt-2 flex w-full items-center justify-center gap-3 [text-shadow:none] md:w-auto">
          <Magnetic strength={0.3} className="w-[75vw] min-[375px]:w-[min(75vw,calc(100vw-96px))] md:w-auto">
            <FillButton
              className="flex h-[52px] w-full items-center justify-center rounded-full bg-cream px-6 text-[13px] font-bold uppercase tracking-[0.12em] text-ink shadow-[0_8px_30px_rgba(0,0,0,0.18)] md:h-[58px] md:w-auto md:px-9 md:text-[14px] [font-stretch:112%]"
              fill="bg-choco"
              onClick={() => goToGrid('todo')}
            >
              <IconCart size={20} />
              Comprar ahora
            </FillButton>
          </Magnetic>
          {/* Circular: "Ver colección" (scroll a la grilla). Se oculta si no entra cómodo (<375px) */}
          <Magnetic strength={0.4} className="hidden min-[375px]:inline-block">
            <motion.button
              whileTap={{ scale: 0.92 }}
              onClick={() => goToGrid('todo')}
              className="group relative grid h-[52px] w-[52px] place-items-center rounded-full border border-white/90 transition-colors duration-300 hover:bg-white hover:text-ink md:h-[58px] md:w-[58px]"
              aria-label="Ver colección"
            >
              <span className="absolute inset-0 overflow-hidden rounded-full">
                <span className="absolute inset-0 grid place-items-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[180%]">
                  <IconArrowRight size={20} />
                </span>
                <span className="absolute inset-0 grid -translate-x-[180%] place-items-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0">
                  <IconArrowRight size={20} />
                </span>
              </span>
              {/* Tooltip (solo desktop) */}
              <span
                role="tooltip"
                className="pointer-events-none absolute left-1/2 top-full mt-3 hidden -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full bg-ivory px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-choco opacity-0 shadow-sm transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 lg:block"
              >
                Ver colección
              </span>
            </motion.button>
          </Magnetic>
        </motion.div>
      </motion.div>

      {/* Indicador de scroll: solo si hay espacio (pantallas altas) */}
      <motion.div
        className="pointer-events-none absolute bottom-5 left-1/2 z-10 hidden -translate-x-1/2 flex-col items-center gap-2 text-white/80 [@media(min-height:780px)]:flex"
        initial={{ opacity: 0 }}
        animate={ready ? { opacity: 1 } : undefined}
        transition={{ delay: 1.6, duration: 0.8 }}
        aria-hidden="true"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em]">Deslizá</span>
        <span className="relative block h-8 w-px overflow-hidden bg-white/25">
          <span className="scroll-cue absolute inset-x-0 top-0 h-1/2 bg-white" />
        </span>
      </motion.div>
    </section>
  );
}
