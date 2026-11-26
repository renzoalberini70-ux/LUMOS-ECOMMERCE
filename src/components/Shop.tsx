import { AnimatePresence, motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { CUOTAS, INSTAGRAM_URL } from '../lib/config';
import { EASE } from '../lib/motion';
import { AnimatedNumber, RevealImage, RevealText } from './motion/Fx';
import { img, products } from '../lib/products';
import { useStore, type GridFilter } from '../lib/store';
import { StarDivider } from './brand';
import { IconCard, IconChat, IconExchange, IconInstagram, IconTruck } from './icons';
import ProductCard from './ProductCard';
import { Sparkles } from './motion/Extras';

/* ───────────── Grilla con filtros ───────────── */
const CHIPS: { id: GridFilter; label: string }[] = [
  { id: 'todo', label: 'Todo' },
  { id: 'new', label: 'New In' },
  { id: 'indumentaria', label: 'Indumentaria' },
  { id: 'accesorios', label: 'Accesorios' },
  { id: 'bikinis', label: 'Bikinis' },
  { id: 'sale', label: 'Sale' },
];
type Sort = 'destacados' | 'asc' | 'desc';

export function ProductGrid() {
  const { filter, setFilter } = useStore();
  const [sort, setSort] = useState<Sort>('destacados');

  const list = useMemo(() => {
    const f = products.filter((p) =>
      filter === 'todo' ? true : filter === 'new' ? p.badge === 'NEW IN' : filter === 'sale' ? p.badge === 'SALE' : p.categoria === filter,
    );
    if (sort === 'asc') return [...f].sort((a, b) => a.precioOferta - b.precioOferta);
    if (sort === 'desc') return [...f].sort((a, b) => b.precioOferta - a.precioOferta);
    return f;
  }, [filter, sort]);

  return (
    <section id="tienda" data-bg="#FBF8F3" aria-labelledby="tienda-title" className="relative overflow-hidden">
      <Sparkles set="c" />
      <div className="mx-auto max-w-[1440px] px-4 py-20 md:px-8 md:py-28">
      <div className="text-center">
        <RevealText as="p" text="No te quiero enamorar pero..." stagger={0.05} className="font-serif text-[22px] italic text-choco/80 md:text-[26px]" />
        <RevealText id="tienda-title" text="La tienda" delay={0.3} className="mt-2 font-serif text-[44px] font-medium leading-none text-choco md:text-7xl" />
        <StarDivider className="mt-6" />
      </div>

      <div className="mt-10 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Filtrar por categoría">
          {CHIPS.map((c) => (
            <motion.button
              key={c.id}
              whileTap={{ scale: 0.94 }}
              whileHover={{ y: -2 }}
              onClick={() => setFilter(c.id)}
              aria-pressed={filter === c.id}
              className={`relative isolate shrink-0 rounded-full border px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.16em] transition-colors duration-300 ${
                filter === c.id ? 'border-choco text-ivory' : 'border-choco/25 text-choco hover:border-choco'
              }`}
            >
              {filter === c.id && (
                <motion.span layoutId="chip-active" className="absolute inset-0 -z-10 rounded-full bg-choco" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />
              )}
              {c.label}
            </motion.button>
          ))}
        </div>
        <label className="flex items-center gap-3 self-end text-[12px] uppercase tracking-[0.16em] text-choco/75 md:self-auto">
          Ordenar
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as Sort)}
            className="cursor-pointer rounded-full border border-choco/25 bg-transparent px-4 py-2.5 text-[12px] font-semibold uppercase tracking-[0.12em] text-choco"
          >
            <option value="destacados">Destacados</option>
            <option value="asc">Menor precio</option>
            <option value="desc">Mayor precio</option>
          </select>
        </label>
      </div>

      <p className="sr-only" aria-live="polite">{list.length} productos</p>
      <motion.div layout className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 md:gap-x-5 lg:grid-cols-4">
        <AnimatePresence mode="popLayout">
          {list.map((p, i) => (
            <motion.div
              key={p.id}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.5, ease: EASE, layout: { duration: 0.6, ease: EASE } }}
            >
              <ProductCard p={p} index={i} animateIn={false} />
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      </div>
    </section>
  );
}

/* ───────────── Beneficios ───────────── */
const BENEFITS = [
  { icon: IconCard, big: CUOTAS as number | undefined, suffix: undefined as string | undefined, title: 'Cuotas sin interés', text: 'Con todas las tarjetas bancarias' },
  { icon: IconTruck, big: undefined, suffix: undefined, title: 'Envíos en el día', text: 'De lunes a sábado en Santa Fe Capital' },
  { icon: IconExchange, big: undefined, suffix: undefined, title: 'Cambios fáciles', text: 'Si no te queda, lo cambiamos sin vueltas' },
  { icon: IconChat, big: undefined, suffix: undefined, title: 'Atención por WhatsApp', text: 'Te asesoramos con talles y combinaciones' },
];

export function Benefits() {
  return (
    <section data-bg="#F1E9DE" aria-label="Beneficios" className="relative">
      <ul className="mx-auto grid max-w-[1440px] grid-cols-2 md:grid-cols-4">
        {BENEFITS.map(({ icon: Icon, big, suffix, title, text }, i) => (
          <motion.li
            key={title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.6, delay: i * 0.08, ease: EASE }}
            className={`group flex flex-col items-center px-4 py-10 text-center md:py-14 ${i % 2 === 0 ? 'border-r border-choco/10' : ''} ${i < 2 ? 'border-b border-choco/10 md:border-b-0' : ''} ${i === 1 ? 'md:border-r' : ''}`}
          >
            <motion.span
              className="grid h-16 w-16 place-items-center rounded-full bg-white/70 text-choco transition-colors duration-500 group-hover:bg-white"
              initial={{ scale: 0.6, rotate: -20 }}
              whileInView={{ scale: 1, rotate: 0 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', stiffness: 260, damping: 14, delay: i * 0.08 }}
              whileHover={{ rotate: [0, -10, 10, -4, 0], transition: { duration: 0.6 } }}
              whileTap={{ scale: 0.9 }}
            >
              <Icon size={28} />
            </motion.span>
            {big !== undefined ? (
              <p className="font-display mt-4 text-[28px] leading-none text-choco md:text-[34px]">
                <AnimatedNumber value={big} />
                {suffix && <span className="text-[0.55em]">{suffix}</span>}
              </p>
            ) : null}
            <h3 className="mt-3 text-[12.5px] font-semibold uppercase tracking-[0.14em] text-choco">{title}</h3>
            <p className="mt-2 max-w-[22ch] text-[13px] leading-snug text-choco/75">{text}</p>
          </motion.li>
        ))}
      </ul>
    </section>
  );
}

/* ───────────── Feed de Instagram simulado ───────────── */
const FEED = ['top-nina-saten-marfil-2', 'bikini-cielo-lunares-1', 'aros-drip-dorados-1', 'emma-top-chocolate-2', 'bikini-mia-crochet-rayas-3', 'anteojos-trio-pileta'];

export function InstagramFeed() {
  return (
    <section data-bg="#FFFFFF" aria-labelledby="ig-title" className="relative overflow-hidden py-20 md:py-28">
      <Sparkles set="a" />
      <div className="mx-auto max-w-[1440px] px-4 md:px-8">
        <div className="flex flex-col items-center text-center">
          <p className="eyebrow text-choco/75">Seguinos</p>
          <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="link-underline mt-4">
            <RevealText id="ig-title" text="@lumos.lxy" className="font-serif text-[44px] font-medium leading-none text-choco md:text-6xl" />
          </a>
          <p className="mt-4 text-[15px] text-choco/80">Nuevo modelitooo todas las semanas 🌸</p>
        </div>
        <ul className="mt-10 grid grid-cols-3 gap-1.5 md:grid-cols-6 md:gap-3">
          {FEED.map((f, i) => (
            <li key={f}>
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="group relative block aspect-square transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:z-10 hover:-rotate-2 hover:scale-[1.03]" aria-label={`Ver publicación ${i + 1} en Instagram`}>
                <RevealImage delay={(i % 6) * 0.07} className="h-full w-full bg-cream">
                  <img src={img(f, 600)} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
                </RevealImage>
                <span className="absolute inset-0 grid place-items-center bg-choco/45 text-white opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <IconInstagram size={28} className="translate-y-2 transition-transform duration-500 group-hover:translate-y-0" />
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
