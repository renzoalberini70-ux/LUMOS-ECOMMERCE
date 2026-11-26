import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from 'framer-motion';
import { forwardRef, useEffect, useRef, useState } from 'react';
import { EASE } from '../lib/motion';
import { INSTAGRAM_URL } from '../lib/config';
import { useStore, type GridFilter } from '../lib/store';
import { Logo, Star } from './brand';
import { IconBag, IconClose, IconInstagram, IconMenu, IconSearch } from './icons';

const NAV: { label: string; filter: GridFilter }[] = [
  { label: 'New In', filter: 'new' },
  { label: 'Indumentaria', filter: 'indumentaria' },
  { label: 'Accesorios', filter: 'accesorios' },
  { label: 'Bikinis', filter: 'bikinis' },
  { label: 'Sale', filter: 'sale' },
];

const MSG = ['15% OFF en toda la tienda', '3 cuotas sin interés', 'Envíos en el día de lunes a sábado', 'Santa Fe Capital'];

const AnnouncementBar = forwardRef<HTMLDivElement>(function AnnouncementBar(_, ref) {
  const row = (hidden: boolean) => (
    <div className="flex shrink-0 items-center" aria-hidden={hidden || undefined}>
      {[...MSG, ...MSG].map((m, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className="px-5">{m}</span>
          <Star className="h-2.5 w-2.5 text-gold" />
        </span>
      ))}
    </div>
  );
  return (
    <div ref={ref} className="marquee-hover relative z-10 overflow-hidden bg-choco py-2 text-[10.5px] font-medium uppercase tracking-[0.22em] text-cream">
      <p className="sr-only">{MSG.join(' · ')}</p>
      <div className="animate-marquee flex w-max">
        {row(true)}
        {row(true)}
      </div>
    </div>
  );
});

export default function Header() {
  const { count, setCartOpen, setSearchOpen, goToGrid, menuOpen: menu, setMenuOpen: setMenu, cartBump, flights } = useStore();
  const [hidden, setHidden] = useState(false);
  const { scrollY } = useScroll();
  const logoScale = useTransform(scrollY, [0, 260], [1, 0.84]);

  // Se esconde al bajar y aparece al subir
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0;
    if (Math.abs(y - prev) < 4) return;
    setHidden(y > prev && y > 320);
  });

  const show = !hidden || menu || flights.length > 0;

  // Alturas reales de la barra de anuncio y del header -> variables CSS (las usa el hero)
  const barRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = document.documentElement;
    const measure = () => {
      if (barRef.current) root.style.setProperty('--announcement-h', `${barRef.current.offsetHeight}px`);
      if (navRef.current) root.style.setProperty('--header-h', `${navRef.current.offsetHeight}px`);
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (barRef.current) ro.observe(barRef.current);
    if (navRef.current) ro.observe(navRef.current);
    return () => ro.disconnect();
  }, []);
  const iconBtn = 'grid h-10 w-10 place-items-center rounded-full transition duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-0.5 hover:bg-choco/5 active:scale-90';

  return (
    <motion.header className="fixed inset-x-0 top-0 z-40" animate={{ y: show ? 0 : '-100%' }} transition={{ duration: 0.5, ease: EASE }}>
      <AnnouncementBar ref={barRef} />
      <div ref={navRef} className="border-b border-choco/10 bg-ivory/95 text-choco backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between px-4 md:h-[72px] md:px-8">
          <div className="flex w-[88px] items-center lg:hidden">
            <button className={iconBtn} onClick={() => setMenu(!menu)} aria-label={menu ? 'Cerrar menú' : 'Abrir menú'} aria-expanded={menu}>
              {menu ? <IconClose /> : <IconMenu />}
            </button>
          </div>

          <a href="#top" className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0" aria-label="LUMOS, ir al inicio">
            <motion.span className="block origin-center lg:origin-left" style={{ scale: logoScale }}>
              <Logo />
            </motion.span>
          </a>

          <nav aria-label="Principal" className="hidden lg:block">
            <ul className="flex items-center gap-9 text-[12px] font-semibold uppercase tracking-[0.2em]">
              {NAV.map((n) => (
                <li key={n.label}>
                  <button onClick={() => goToGrid(n.filter)} className="inline-flex items-center gap-2 py-1">
                    <span className="link-underline pb-0.5">{n.label}</span>
                    {n.filter === 'sale' && (
                      <span className="rounded-full bg-gold/15 px-1.5 py-[3px] text-[9.5px] leading-none tracking-[0.08em] text-[#8a6a3a]">-15%</span>
                    )}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center justify-end gap-1 max-lg:w-[88px] sm:max-lg:w-auto">
            <button className={iconBtn} onClick={() => setSearchOpen(true)} aria-label="Buscar">
              <IconSearch />
            </button>
            <a className={`${iconBtn} hidden sm:grid`} href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram de LUMOS">
              <IconInstagram />
            </a>
            <button id="cart-icon" className={`${iconBtn} relative`} onClick={() => setCartOpen(true)} aria-label={`Carrito, ${count} productos`}>
              <IconBag />
              <AnimatePresence>
                {count > 0 && (
                  <motion.span
                    key={cartBump}
                    initial={{ scale: 0.4, opacity: 0 }}
                    animate={{ scale: cartBump ? [0.4, 1.45, 1] : 1, opacity: 1 }}
                    transition={{ duration: 0.45, ease: EASE }}
                    className="absolute right-0.5 top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-cream px-1 text-[10px] font-bold text-ink ring-1 ring-choco/10"
                  >
                    {count}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          </div>
        </div>
      </div>

      {/* Menú mobile */}
      <AnimatePresence>
        {menu && (
          <motion.nav
            aria-label="Menú mobile"
            data-lenis-prevent
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="h-[calc(100svh-96px)] overflow-y-auto bg-ivory px-6 pb-10 pt-6 text-choco lg:hidden"
          >
            <ul className="divide-y divide-choco/10 border-y border-choco/10">
              {NAV.map((n, i) => (
                <motion.li key={n.label} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 * i }}>
                  <button
                    onClick={() => {
                      setMenu(false);
                      goToGrid(n.filter);
                    }}
                    className="flex w-full items-center justify-between py-5 font-serif text-[34px] leading-none"
                  >
                    {n.label}
                    {n.filter === 'sale' && <span className="font-display text-sm text-gold">-15%</span>}
                  </button>
                </motion.li>
              ))}
            </ul>
            <p className="mt-8 text-sm text-choco/75">Tu nuevo amorrr de verano está acá 🤍</p>
            <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.2em]">
              <IconInstagram size={18} /> @lumos.lxy
            </a>
          </motion.nav>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
