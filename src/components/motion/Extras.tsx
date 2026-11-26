import { AnimatePresence, interpolate, motion, useMotionValue, useMotionValueEvent, useScroll, useSpring } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { EASE, getLenis } from '../../lib/motion';
import { Star } from '../brand';

/* ───────────── Barra de progreso de lectura (línea dorada arriba) ───────────── */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 160, damping: 30, mass: 0.3 });
  return <motion.div aria-hidden="true" className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-gold" style={{ scaleX }} />;
}

/* ───────────── Volver arriba con anillo de progreso ───────────── */
export function BackToTop() {
  const { scrollY, scrollYProgress } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, 'change', (y) => setShow(y > 900));
  const ring = useSpring(scrollYProgress, { stiffness: 120, damping: 26 });
  const up = () => {
    const l = getLenis();
    if (l) l.scrollTo(0, { duration: 1.4 });
    else window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  return (
    <AnimatePresence>
      {show && (
        <motion.button
          onClick={up}
          aria-label="Volver arriba"
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          whileHover={{ y: -4 }}
          whileTap={{ scale: 0.9 }}
          transition={{ duration: 0.4, ease: EASE }}
          className="group fixed bottom-5 right-4 z-[80] grid h-12 w-12 place-items-center rounded-full bg-ivory/95 text-choco shadow-[0_10px_30px_rgba(59,42,34,0.18)] backdrop-blur md:bottom-8 md:right-8"
        >
          <svg viewBox="0 0 48 48" className="absolute inset-0 -rotate-90" aria-hidden="true">
            <circle cx="24" cy="24" r="22" fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="1.5" />
            <motion.circle cx="24" cy="24" r="22" fill="none" stroke="#B8935A" strokeWidth="1.5" strokeLinecap="round" style={{ pathLength: ring }} />
          </svg>
          <svg viewBox="0 0 24 24" width={18} height={18} fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" className="transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5" aria-hidden="true">
            <path d="M12 19V5M6 11l6-6 6 6" />
          </svg>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/* ───────────── Destellos ✦ que titilan (decoración de fondo) ───────────── */
const SPOTS: Record<string, [number, number, number][]> = {
  // [left %, top %, tamaño px]
  a: [[6, 18, 12], [92, 26, 9], [14, 78, 8], [84, 72, 13], [50, 10, 7]],
  b: [[4, 30, 10], [96, 14, 8], [88, 84, 11], [10, 88, 7]],
  c: [[8, 12, 9], [93, 40, 12], [18, 60, 7], [78, 8, 8], [60, 90, 10]],
};
export function Sparkles({ set = 'a', className = 'text-gold' }: { set?: keyof typeof SPOTS; className?: string }) {
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden="true">
      {SPOTS[set].map(([l, t, s], i) => (
        <span key={i} className="twinkle absolute" style={{ left: `${l}%`, top: `${t}%`, width: s, height: s, animationDelay: `${i * 0.9}s` }}>
          <Star className="h-full w-full" />
        </span>
      ))}
    </div>
  );
}

/* ───────────── Franja marquee antes del footer ───────────── */
const WORDS = ['Prendas protagonistas', 'Cool Store', 'Santa Fe', 'Nuevo modelitooo', 'Golden days'];
export function MarqueeStrip() {
  const row = (
    <div className="flex shrink-0 items-center">
      {[...WORDS, ...WORDS].map((w, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className="px-6 font-serif text-[30px] italic md:px-10 md:text-[44px]">{w}</span>
          <Star className="animate-spin-slow h-4 w-4 text-gold md:h-5 md:w-5" />
        </span>
      ))}
    </div>
  );
  return (
    <div data-bg="#F3ECE3" className="group overflow-hidden py-5 text-choco md:py-7" aria-hidden="true">
      <div className="animate-marquee-slow flex w-max group-hover:[animation-play-state:paused]">
        {row}
        {row}
      </div>
    </div>
  );
}

/* ───────────── Fondo de página que cambia de color con el scroll ─────────────
   Cada sección declara data-bg="#color" (o varios: "#a,#b,#c") y opcional data-fg.
   El fondo es UNA capa fija detrás de todo: interpola suave entre los colores según
   la posición del scroll (baja → color siguiente, sube → vuelve). Sin cortes entre secciones.
   Además publica --page-bg y --page-fg para que las secciones los usen. */
export function PageBackground() {
  const { scrollY } = useScroll();
  const bg = useMotionValue('#FFFFFF');
  const fnRef = useRef<{ bg: (y: number) => string; fg: (y: number) => string } | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    const apply = (y: number) => {
      const f = fnRef.current;
      if (!f) return;
      const c = f.bg(y);
      bg.set(c);
      root.style.setProperty('--page-bg', c);
      root.style.setProperty('--page-fg', f.fg(y));
    };
    const build = () => {
      const vh = window.innerHeight;
      const bgIn: number[] = [];
      const bgOut: string[] = [];
      const fgIn: number[] = [];
      const fgOut: string[] = [];
      const push = (arrIn: number[], arrOut: string[], y: number, c: string) => {
        const last = arrIn[arrIn.length - 1];
        arrIn.push(last !== undefined && y <= last ? last + 1 : y);
        arrOut.push(c);
      };
      document.querySelectorAll<HTMLElement>('[data-bg]').forEach((el) => {
        const r = el.getBoundingClientRect();
        const top = r.top + window.scrollY;
        // el color "manda" cuando la sección ocupa el centro de la pantalla;
        // la transición ocurre mientras el borde entre secciones cruza el viewport
        // cada color se ancla en el centro de su sección: el cambio se reparte en todo el scroll
        const mid = Math.max(0, top + r.height / 2 - vh / 2);
        const start = Math.max(0, top - vh * 0.2);
        const end = Math.max(start, top + r.height - vh * 0.8);
        const colors = el.dataset.bg!.split(',').map((c) => c.trim());
        const fg = el.dataset.fg ?? '#3B2A22';
        colors.forEach((c, i) => {
          const y = colors.length === 1 ? mid : start + ((end - start) * i) / (colors.length - 1);
          push(bgIn, bgOut, y, c);
        });
        push(fgIn, fgOut, mid, fg);
      });
      if (bgIn.length < 2) return;
      fnRef.current = {
        bg: interpolate(bgIn, bgOut, { clamp: true }) as (y: number) => string,
        fg: interpolate(fgIn, fgOut, { clamp: true }) as (y: number) => string,
      };
      apply(window.scrollY);
    };
    build();
    const ro = new ResizeObserver(() => build());
    ro.observe(document.body);
    window.addEventListener('resize', build);
    const unsub = scrollY.on('change', apply);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', build);
      unsub();
    };
  }, [scrollY, bg]);

  return <motion.div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 transition-colors duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)]" style={{ backgroundColor: bg }} />;
}
