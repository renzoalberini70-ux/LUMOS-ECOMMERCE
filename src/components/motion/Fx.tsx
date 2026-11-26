import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  type Variants,
} from 'framer-motion';
import Lenis from 'lenis';
import { useEffect, useRef, useState, type ElementType, type MouseEvent, type ReactNode } from 'react';
import { EASE, setLenis, useFinePointer, usePrefersReducedMotion } from '../../lib/motion';
import { useStore } from '../../lib/store';

/* ───────────── Lenis smooth scroll ───────────── */
export function SmoothScroll() {
  const reduce = usePrefersReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4), smoothWheel: true });
    setLenis(lenis);
    let raf = requestAnimationFrame(function loop(t) {
      lenis.raf(t);
      raf = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      setLenis(null);
    };
  }, [reduce]);
  return null;
}

/* ───────────── Títulos que suben palabra por palabra desde una máscara ───────────── */
type Seg = string | { t: string; className?: string };
const wordV: Variants = { hidden: { y: '115%' }, show: { y: '0%', transition: { duration: 0.85, ease: EASE } } };

export function RevealText({
  text,
  as = 'h2',
  className = '',
  delay = 0,
  stagger = 0.07,
  id,
}: {
  text: Seg | Seg[];
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  delay?: number;
  stagger?: number;
  id?: string;
}) {
  const segs = (Array.isArray(text) ? text : [text]).map((s) => (typeof s === 'string' ? { t: s } : s));
  const words = segs.flatMap((s) => s.t.split(' ').filter(Boolean).map((w) => ({ w, className: s.className })));
  const label = segs.map((s) => s.t).join(' ');
  const Tag = motion[as] as ElementType;
  return (
    <Tag
      id={id}
      className={className}
      aria-label={label}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.5 }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}
    >
      {words.map(({ w, className: c }, i) => (
        <span key={i} aria-hidden="true">
          <span className="-mb-[0.14em] inline-block overflow-hidden pb-[0.14em] align-bottom">
            <motion.span className={`inline-block will-change-transform ${c ?? ''}`} variants={wordV}>
              {w}
            </motion.span>
          </span>
          {i < words.length - 1 ? ' ' : ''}
        </span>
      ))}
    </Tag>
  );
}

/* ───────────── Fotos que se descubren de abajo hacia arriba (solo transform) ───────────── */
export function RevealImage({ children, className = '', delay = 0, amount = 0.2 }: { children: ReactNode; className?: string; delay?: number; amount?: number }) {
  const t = { duration: 1.15, ease: EASE, delay };
  return (
    <motion.div className={`overflow-hidden ${className}`} initial="hidden" whileInView="show" viewport={{ once: true, amount }}>
      <motion.div className="h-full w-full will-change-transform" variants={{ hidden: { y: '100%', opacity: 0 }, show: { y: '0%', opacity: 1, transition: { ...t, opacity: { duration: 0.4, delay } } } }}>
        <motion.div className="h-full w-full will-change-transform" variants={{ hidden: { y: '-100%', scale: 1.18 }, show: { y: '0%', scale: 1, transition: t } }}>
          {children}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/* ───────────── Magnético (sigue un poco al cursor) ───────────── */
export function Magnetic({ children, strength = 0.3, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const fine = useFinePointer();
  const x = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });
  const y = useSpring(0, { stiffness: 220, damping: 16, mass: 0.4 });
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!fine) return;
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - (r.left + r.width / 2)) * strength);
    y.set((e.clientY - (r.top + r.height / 2)) * strength);
  };
  const reset = () => {
    x.set(0);
    y.set(0);
  };
  return (
    <motion.div className={`inline-block ${className}`} style={{ x, y }} onMouseMove={onMove} onMouseLeave={reset}>
      {children}
    </motion.div>
  );
}

/* ───────────── Botón con relleno que se expande desde el punto de hover ───────────── */
export function FillButton({
  children,
  onClick,
  className = '',
  fill = 'bg-choco',
  hoverText = 'text-ivory',
  ...rest
}: {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  fill?: string;
  hoverText?: string;
  'aria-label'?: string;
}) {
  const [pos, setPos] = useState({ x: 0, y: 0, d: 0 });
  const [hover, setHover] = useState(false);
  const enter = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos({ x: e.clientX - r.left, y: e.clientY - r.top, d: Math.hypot(r.width, r.height) * 2 });
    setHover(true);
  };
  const leave = (e: MouseEvent<HTMLButtonElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    setPos((p) => ({ ...p, x: e.clientX - r.left, y: e.clientY - r.top }));
    setHover(false);
  };
  return (
    <motion.button
      onClick={onClick}
      onMouseEnter={enter}
      onMouseLeave={leave}
      whileTap={{ scale: 0.96 }}
      className={`relative isolate overflow-hidden ${className}`}
      {...rest}
    >
      <motion.span
        aria-hidden="true"
        className={`pointer-events-none absolute -z-10 rounded-full ${fill}`}
        style={{ left: pos.x, top: pos.y, width: pos.d, height: pos.d, x: '-50%', y: '-50%' }}
        initial={false}
        animate={{ scale: hover ? 1 : 0 }}
        transition={{ duration: 0.55, ease: EASE }}
      />
      <span className={`relative flex items-center gap-3 transition-colors duration-300 ${hover ? hoverText : ''}`}>{children}</span>
    </motion.button>
  );
}

/* ───────────── Números que se cuentan al entrar en pantalla ───────────── */
export function AnimatedNumber({ value, format = (n: number) => String(Math.round(n)), className = '' }: { value: number; format?: (n: number) => string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduce = usePrefersReducedMotion();
  const mv = useMotionValue(reduce ? value : 0);
  useMotionValueEvent(mv, 'change', (v) => {
    if (ref.current) ref.current.textContent = format(v);
  });
  useEffect(() => {
    if (!inView) return;
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.9, ease: EASE });
    return () => c.stop();
  }, [value, inView, reduce, mv]);
  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {format(mv.get())}
    </span>
  );
}

/* ───────────── La miniatura vuela al carrito + toast ───────────── */
export function FlyLayer() {
  const { flights, landFlight } = useStore();
  return (
    <div className="pointer-events-none fixed inset-0 z-[90]" aria-hidden="true">
      {flights.map((f) => {
        const target = document.getElementById('cart-icon')?.getBoundingClientRect();
        const tx = target ? target.left + target.width / 2 - (f.rect.x + f.rect.w / 2) : 0;
        const ty = target ? target.top + target.height / 2 - (f.rect.y + f.rect.h / 2) : -f.rect.y;
        const s = 36 / Math.max(f.rect.w, 1);
        return (
          <motion.img
            key={f.id}
            src={f.src}
            alt=""
            className="absolute object-cover shadow-[0_20px_50px_rgba(59,42,34,0.25)]"
            style={{ left: f.rect.x, top: f.rect.y, width: f.rect.w, height: f.rect.h, borderRadius: 4 }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: [0, tx * 0.55, tx], y: [0, ty * 0.35 - 90, ty], scale: [1, Math.max(s * 2.2, 0.3), s], opacity: [1, 1, 0.2] }}
            transition={{ duration: 0.85, ease: EASE, times: [0, 0.45, 1] }}
            onAnimationComplete={() => landFlight(f.id)}
          />
        );
      })}
    </div>
  );
}

export function Toast() {
  const { toast, setCartOpen, cartOpen } = useStore();
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[95] flex justify-center px-4" aria-live="polite">
      <AnimatePresence>
        {toast && !cartOpen && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="pointer-events-auto flex items-center gap-4 rounded-full bg-choco py-2 pl-5 pr-2 text-[13.5px] text-ivory shadow-[0_18px_40px_rgba(59,42,34,0.28)]"
          >
            <span>{toast.text}</span>
            <button onClick={() => setCartOpen(true)} className="rounded-full bg-cream px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-choco transition hover:bg-white">
              Ver carrito
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ───────────── Favorito con partículas ───────────── */
export function FavButton({ id, name, className = '' }: { id: string; name: string; className?: string }) {
  const { favorites, toggleFav } = useStore();
  const on = favorites.includes(id);
  const [burst, setBurst] = useState(0);
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.82 }}
      onClick={(e) => {
        e.stopPropagation();
        const willAdd = !on;
        toggleFav(id);
        if (willAdd) setBurst((b) => b + 1);
      }}
      aria-pressed={on}
      aria-label={on ? `Quitar ${name} de favoritos` : `Agregar ${name} a favoritos`}
      className={`grid h-9 w-9 place-items-center rounded-full bg-ivory/90 text-choco backdrop-blur-sm transition hover:bg-ivory ${className}`}
    >
      <AnimatePresence>
        {on && burst > 0 && (
          <motion.span key={burst} className="pointer-events-none absolute inset-0" initial="a" animate="b" exit={{ opacity: 0 }}>
            {Array.from({ length: 8 }).map((_, i) => {
              const a = (i / 8) * Math.PI * 2;
              return (
                <motion.span
                  key={i}
                  className={`absolute left-1/2 top-1/2 -ml-[2.5px] -mt-[2.5px] h-[5px] w-[5px] rounded-full ${i % 2 ? 'bg-gold' : 'bg-choco'}`}
                  variants={{ a: { x: 0, y: 0, scale: 1, opacity: 1 }, b: { x: Math.cos(a) * 20, y: Math.sin(a) * 20, scale: 0.3, opacity: 0 } }}
                  transition={{ duration: 0.6, ease: EASE }}
                />
              );
            })}
          </motion.span>
        )}
      </AnimatePresence>
      <motion.svg
        key={on ? `on-${burst}` : 'off'}
        viewBox="0 0 24 24"
        width={18}
        height={18}
        initial={on ? { scale: 0.4 } : false}
        animate={{ scale: [on ? 0.4 : 1, on ? 1.25 : 1, 1] }}
        transition={{ duration: 0.45, ease: EASE }}
        aria-hidden="true"
      >
        <path
          d="M12 20s-7.5-4.6-7.5-10.1A4.2 4.2 0 0112 7.3a4.2 4.2 0 017.5 2.6C19.5 15.4 12 20 12 20z"
          fill={on ? '#3B2A22' : 'none'}
          stroke="currentColor"
          strokeWidth={1.4}
          strokeLinejoin="round"
          style={{ transition: 'fill 0.3s ease' }}
        />
      </motion.svg>
    </motion.button>
  );
}
