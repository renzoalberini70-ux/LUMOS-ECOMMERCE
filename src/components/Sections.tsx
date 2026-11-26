import {
  animate,
  motion,
  useAnimationFrame,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  type MotionValue,
} from 'framer-motion';
import { useLayoutEffect, useRef, useState, type FocusEvent, type MouseEvent as RMouseEvent, type ReactNode } from 'react';
import { EASE, usePrefersReducedMotion } from '../lib/motion';
import { img, products, srcSet } from '../lib/products';
import { useStore, type GridFilter } from '../lib/store';
import { SectionTitle, Star, StarDivider, WavyLine } from './brand';
import { IconArrowLeft, IconArrowRight } from './icons';
import { RevealImage, RevealText } from './motion/Fx';
import { STORIES } from './motion/StoryViewer';
import ProductCard from './ProductCard';
import { Sparkles } from './motion/Extras';

/* ───────────── Historias destacadas ───────────── */
export function Stories() {
  const { setStoryOpen } = useStore();
  return (
    <section id="historias" data-bg="#FFFFFF" aria-label="Historias destacadas" className="relative overflow-hidden py-8 md:py-10">
      <Sparkles set="a" />
      <ul className="no-scrollbar mx-auto flex max-w-3xl snap-x justify-center gap-4 overflow-x-auto px-4 sm:gap-8 md:gap-12">
        {STORIES.map((s, i) => (
          <motion.li
            key={s.label}
            className="shrink-0 snap-start"
            initial={{ opacity: 0, y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.07, duration: 0.6, ease: EASE }}
          >
            <motion.button whileTap={{ scale: 0.93 }} onClick={() => setStoryOpen(i)} className="group flex w-[74px] flex-col items-center gap-2.5 md:w-[92px]" aria-label={`Ver historia ${s.label}`}>
              <span className="relative grid place-items-center">
                {/* el borde degradado gira al hacer hover */}
                <span className="absolute inset-0 rounded-full bg-[conic-gradient(from_210deg,#EDE6DC,#B8935A,#EDE6DC,#D9C3A0,#EDE6DC)] transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-[220deg]" />
                <span className="animate-spin-slow absolute inset-0 rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(184,147,90,0.55)_40deg,transparent_90deg)]" />
                <span className="relative m-[2px] block rounded-full bg-ivory p-[3px]">
                  {s.cover ? (
                    <img
                      src={img(s.cover, 600)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      className="h-[64px] w-[64px] rounded-full object-cover transition duration-500 group-hover:scale-105 md:h-[80px] md:w-[80px]"
                    />
                  ) : (
                    <span className="grid h-[64px] w-[64px] place-items-center rounded-full bg-choco text-cream md:h-[80px] md:w-[80px]">
                      <span className="font-display text-[16px] leading-none md:text-[20px]">-15%</span>
                    </span>
                  )}
                </span>
              </span>
              <span className="whitespace-nowrap text-[10px] font-semibold tracking-[0.14em] text-choco md:text-[10.5px]">{s.label}</span>
            </motion.button>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────── Bloques de categoría ───────────── */
const CATS: { label: string; filter: GridFilter; image: string; copy: string; alt: string }[] = [
  { label: 'Indumentaria', filter: 'indumentaria', image: 'conjunto-alma-bordado-1', copy: 'Lino, satén & drapeados', alt: 'Modelo con el Conjunto Alma de lino con bordado dorado' },
  { label: 'Accesorios', filter: 'accesorios', image: 'aros-maxi-discos-ondulados-1', copy: 'Aros dorados & anteojos', alt: 'Aros Maxi Discos dorados en tarjeta LUMOS' },
  { label: 'Bikinis', filter: 'bikinis', image: 'bikini-mia-crochet-rayas-1', copy: 'Lumos Swimwear', alt: 'Bikini Mía de crochet a rayas beige y crema' },
];

export function CategoryBlocks() {
  const { goToGrid } = useStore();
  return (
    <section data-bg="#F3ECE3" aria-label="Categorías" className="relative overflow-hidden">
      <div className="mx-auto max-w-[1440px] px-4 py-16 md:px-8 md:py-24">
      <div className="grid gap-3 md:grid-cols-3 md:gap-5">
        {CATS.map((c, i) => (
          <motion.button key={c.label} onClick={() => goToGrid(c.filter)} whileTap={{ scale: 0.985 }} className="group relative block text-left">
            <RevealImage delay={i * 0.12} className="aspect-[4/5] bg-cream md:aspect-[3/4]">
              <img
                src={img(c.image, 600)}
                srcSet={srcSet(c.image)}
                sizes="(min-width:768px) 33vw, 100vw"
                alt={c.alt}
                loading="lazy"
                decoding="async"
                className="h-full w-full object-cover transition duration-[1400ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
              />
            </RevealImage>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-black/5 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-6 text-white md:p-7">
              <div>
                <p className="eyebrow mb-2 text-white/85">{c.copy}</p>
                <RevealText as="h3" text={c.label} delay={0.35 + i * 0.12} className="font-serif text-[44px] font-medium leading-none tracking-normal transition-[letter-spacing] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:tracking-[0.04em] md:text-[52px]" />
              </div>
              <span className="relative grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full border border-white/80 transition-colors duration-300 group-hover:bg-white group-hover:text-ink">
                <span className="absolute transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[180%]">
                  <IconArrowRight size={18} />
                </span>
                <span className="absolute -translate-x-[180%] transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0">
                  <IconArrowRight size={18} />
                </span>
              </span>
            </div>
          </motion.button>
        ))}
      </div>
      </div>
    </section>
  );
}

/* ───────────── New Collection – Lumos Swimwear (arrastrable con inercia) ───────────── */
function TiltSlide({ children, tilt }: { children: ReactNode; tilt: MotionValue<number> }) {
  return (
    <motion.div data-slide className="w-[72vw] shrink-0 sm:w-[44vw] lg:w-[calc((min(100vw,1440px)-4rem-3*1.25rem)/3.4)]" style={{ rotate: tilt, transformOrigin: '50% 100%' }}>
      {children}
    </motion.div>
  );
}

export function SwimwearCarousel() {
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const bikinis = products.filter((p) => p.categoria === 'bikinis');
  const [max, setMax] = useState(0);
  const x = useMotionValue(0);
  const vel = useVelocity(x);
  const tiltRaw = useTransform(vel, [-2500, 0, 2500], [3.5, 0, -3.5], { clamp: true });
  const tilt = useSpring(tiltRaw, { stiffness: 220, damping: 28 });

  useLayoutEffect(() => {
    const calc = () => {
      if (!viewport.current || !track.current) return;
      const cs = getComputedStyle(viewport.current);
      const inner = viewport.current.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      setMax(Math.max(0, track.current.scrollWidth - inner));
    };
    calc();
    const ro = new ResizeObserver(calc);
    if (track.current) ro.observe(track.current);
    window.addEventListener('resize', calc);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', calc);
    };
  }, []);

  const go = (to: number) => animate(x, Math.max(-max, Math.min(0, to)), { type: 'spring', stiffness: 160, damping: 26 });
  const step = () => (viewport.current?.clientWidth ?? 800) * 0.7;

  // accesibilidad: si se enfoca una card fuera de vista, la trae
  const onFocus = (e: FocusEvent) => {
    const slide = (e.target as HTMLElement).closest('[data-slide]') as HTMLElement | null;
    if (!slide || !viewport.current) return;
    viewport.current.scrollLeft = 0;
    const left = slide.offsetLeft;
    const vw = viewport.current.clientWidth;
    const cur = -x.get();
    if (left < cur || left + slide.offsetWidth > cur + vw) go(-(left - 16));
  };

  return (
    <section id="swimwear" data-bg="#E8DED1" aria-labelledby="swim-title" className="relative overflow-hidden py-16 md:py-24">
      <Sparkles set="b" className="text-white" />
      <WavyLine variant="long" float className="pointer-events-none absolute left-0 top-10 h-16 w-[120%] text-white md:top-14" strokeWidth={1.6} />
      <div className="relative mx-auto flex max-w-[1440px] flex-col gap-6 px-4 md:flex-row md:items-end md:justify-between md:px-8">
        <div>
          <p className="eyebrow mb-4 flex items-center gap-2 text-choco/75">
            <Star className="h-2.5 w-2.5 text-gold" /> New Collection
          </p>
          <RevealText
            id="swim-title"
            text={['Lumos', { t: 'Swimwear', className: 'italic font-normal' }]}
            className="font-serif text-[46px] font-medium leading-[0.95] text-choco md:text-7xl"
          />
          <p className="mt-4 text-[15px] text-choco/80">bikinis for golden days · tu nueva bikini favoritaaa 🌊</p>
        </div>
        <div className="hidden gap-2 md:flex">
          {[
            { d: 1, icon: <IconArrowLeft size={18} />, label: 'Anterior' },
            { d: -1, icon: <IconArrowRight size={18} />, label: 'Siguiente' },
          ].map((b) => (
            <motion.button
              key={b.label}
              whileTap={{ scale: 0.9 }}
              onClick={() => go(x.get() + b.d * step())}
              aria-label={b.label}
              className="grid h-12 w-12 place-items-center rounded-full border border-choco/30 transition-colors hover:bg-choco hover:text-ivory"
            >
              {b.icon}
            </motion.button>
          ))}
        </div>
      </div>

      <div ref={viewport} className="relative mt-10 overflow-hidden px-4 md:mt-12 md:px-8" onFocusCapture={onFocus}>
        <motion.div
          ref={track}
          className="flex w-max gap-3 md:gap-5"
          style={{ x }}
          drag="x"
          dragConstraints={{ left: -max, right: 0 }}
          dragElastic={0.08}
          dragTransition={{ power: 0.35, timeConstant: 320 }}
          onDragStart={() => (dragging.current = true)}
          onDragEnd={() => setTimeout(() => (dragging.current = false), 60)}
          onClickCapture={(e: RMouseEvent) => {
            if (dragging.current) {
              e.stopPropagation();
              e.preventDefault();
            }
          }}
        >
          {bikinis.map((p, i) => (
            <TiltSlide key={p.id} tilt={tilt}>
              <ProductCard p={p} index={i} sizes="(min-width:1024px) 30vw, 72vw" />
            </TiltSlide>
          ))}
        </motion.div>
      </div>
      <p className="mt-6 flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.2em] text-choco/60 md:hidden" aria-hidden="true">
        <IconArrowLeft size={14} /> deslizá <IconArrowRight size={14} />
      </p>
    </section>
  );
}

/* ───────────── Banda editorial "Prendas protagonistas" ───────────── */
const wrap = (min: number, max: number, v: number) => {
  const r = max - min;
  return ((((v - min) % r) + r) % r) + min;
};

function VelocityMarquee({ text, base = 2.2 }: { text: string; base?: number }) {
  const reduce = usePrefersReducedMotion();
  const baseX = useMotionValue(0);
  const { scrollY } = useScroll();
  const v = useVelocity(scrollY);
  const smooth = useSpring(v, { damping: 50, stiffness: 400 });
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false });
  const x = useTransform(baseX, (val) => `${wrap(-25, -50, val)}%`);
  const dir = useRef(-1);

  useAnimationFrame((_, delta) => {
    if (reduce) return;
    let move = dir.current * base * (delta / 1000);
    const f = factor.get();
    if (f < 0) dir.current = 1;
    else if (f > 0) dir.current = -1;
    move += dir.current * base * (delta / 1000) * Math.abs(f);
    baseX.set(baseX.get() + move);
  });

  return (
    <div className="overflow-hidden whitespace-nowrap" aria-hidden="true">
      <motion.div className="flex w-max" style={{ x }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <span key={i} className="flex items-center gap-[4vw] pr-[4vw] font-serif text-[22vw] italic leading-[0.9] opacity-90 md:text-[13vw]">
            {text}
            <Star className="h-[6vw] w-[6vw] text-gold md:h-[4vw] md:w-[4vw]" />
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export function EditorialBand() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const y1 = useTransform(scrollYProgress, [0, 1], ['-9%', '9%']);
  const y2 = useTransform(scrollYProgress, [0, 1], ['12%', '-12%']);
  const yBox = useTransform(scrollYProgress, [0, 1], [60, -60]);
  // El fondo lo pinta PageBackground: data-bg recorre la paleta "tigre" (chocolate → ámbar → negro tostado)


  return (
    <section ref={ref} data-bg="#3B2A22,#7A3A14,#1C1410" data-fg="#F7F3EE" aria-label="Prendas protagonistas" style={{ color: 'var(--page-fg)' }} className="relative overflow-hidden pb-20 pt-14 md:pb-28 md:pt-20">
      <VelocityMarquee text="Prendas protagonistas" />
      <div className="mx-auto mt-10 grid max-w-[1440px] grid-cols-12 items-center gap-y-10 px-4 md:mt-14 md:gap-x-8 md:gap-8 md:px-8">
        <div className="relative col-span-12 h-[540px] md:col-span-7 md:h-[680px]">
          <RevealImage className="absolute left-0 top-0 h-[92%] w-[56%]">
            <motion.img
              style={{ y: y1 }}
              src={img('prendas-protagonistas', 600, 'editorial')}
              srcSet={srcSet('prendas-protagonistas', 'editorial')}
              sizes="(min-width:768px) 32vw, 56vw"
              alt="Placa Prendas Protagonistas sobre animal print con el monograma LUMOS"
              loading="lazy"
              className="h-[118%] w-full -translate-y-[8%] object-cover"
            />
          </RevealImage>
          <motion.div style={{ y: yBox, boxShadow: '0 0 0 10px var(--page-bg)' }} className="absolute bottom-0 right-0 h-[58%] w-[46%]">
            <RevealImage delay={0.2} className="h-full w-full">
              <motion.img
                style={{ y: y2 }}
                src={img('leopardos-bordo', 600, 'editorial')}
                srcSet={srcSet('leopardos-bordo', 'editorial')}
                sizes="(min-width:768px) 26vw, 46vw"
                alt="Ilustración de dos leopardos sobre fondo bordó"
                loading="lazy"
                className="h-[124%] w-full -translate-y-[10%] object-cover"
              />
            </RevealImage>
          </motion.div>
        </div>
        <div className="col-span-12 md:col-span-5 md:pl-8">
          <motion.div initial={{ rotate: -90, opacity: 0 }} whileInView={{ rotate: 0, opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, ease: EASE }} className="inline-block">
            <Star className="h-8 w-8 text-gold" />
          </motion.div>
          <RevealText text="Prendas" className="mt-6 font-serif text-[56px] font-normal italic leading-[0.95] md:text-[88px]" />
          <RevealText as="p" text="PROTAGONISTAS" delay={0.15} className="mt-1 font-logo text-[22px] tracking-[0.18em] md:text-[30px]" />
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, ease: EASE, delay: 0.3 }}
            className="mt-8 max-w-md text-[15px] leading-relaxed opacity-85"
          >
            Elegimos cada pieza para que no pase desapercibida: texturas, dorados y cortes que se roban todas las miradas. Nada de básicos aburridos, acá todo es protagonista.
          </motion.p>
          <WavyLine variant="loop" float className="mt-8 h-14 w-48 opacity-70" />
        </div>
      </div>
    </section>
  );
}

export { StarDivider, SectionTitle };

