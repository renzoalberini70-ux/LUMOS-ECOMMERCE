import { AnimatePresence, motion, useAnimationControls } from 'framer-motion';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { CUOTAS, WHATSAPP_NUMBER } from '../lib/config';
import { EASE, SPRING_DRAWER } from '../lib/motion';
import { AnimatedNumber } from './motion/Fx';
import { altFor, CATEGORY_LABEL, formatPrice, getProduct, img, imagesForColor, products, srcSet, type Product } from '../lib/products';
import { useStore } from '../lib/store';
import { Star } from './brand';
import { IconClose, IconMinus, IconPlus, IconSearch, IconTrash, IconWhatsapp } from './icons';
import { Price } from './ProductCard';
import { MediosCheckout } from './Medios';

/* ───────────── Drawer base ───────────── */
function Drawer({ open, onClose, label, children, wide = false }: { open: boolean; onClose: () => void; label: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={label}>
          <motion.div className="absolute inset-0 bg-ink/40 backdrop-blur-md" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5, ease: EASE }} onClick={onClose} />
          <motion.div
            ref={ref}
            tabIndex={-1}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={SPRING_DRAWER}
            data-lenis-prevent
            className={`absolute inset-y-0 right-0 flex w-full flex-col bg-ivory text-choco outline-none ${wide ? 'md:max-w-[560px]' : 'sm:max-w-[440px]'}`}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

function DrawerHeader({ title, onClose }: { title: ReactNode; onClose: () => void }) {
  return (
    <div className="flex h-16 shrink-0 items-center justify-between border-b border-choco/10 px-5">
      <div className="text-[12px] font-semibold uppercase tracking-[0.2em]">{title}</div>
      <button onClick={onClose} className="grid h-10 w-10 place-items-center rounded-full transition hover:bg-cream" aria-label="Cerrar">
        <IconClose />
      </button>
    </div>
  );
}

/* ───────────── Detalle de producto ───────────── */
function ProductDetail({ p }: { p: Product }) {
  const { add, openProduct } = useStore();
  const [color, setColor] = useState(p.colores[0].nombre);
  const [talle, setTalle] = useState(p.talles.length === 1 ? p.talles[0] : '');
  const [qty, setQty] = useState(1);
  const [active, setActive] = useState(0);
  const [error, setError] = useState(false);
  const gallery = imagesForColor(p, color);
  const galleryRef = useRef<HTMLDivElement>(null);
  const shake = useAnimationControls();

  useEffect(() => {
    setActive(0);
    galleryRef.current?.scrollTo({ left: 0 });
  }, [color]);

  const onScroll = () => {
    const el = galleryRef.current;
    if (el) setActive(Math.round(el.scrollLeft / el.clientWidth));
  };
  const goTo = (i: number) => {
    const el = galleryRef.current;
    el?.scrollTo({ left: i * el.clientWidth, behavior: 'smooth' });
    setActive(i);
  };

  const submit = () => {
    if (!talle) {
      setError(true);
      shake.start({ x: [0, -9, 9, -6, 6, -2, 0], transition: { duration: 0.45, ease: 'easeOut' } });
      return;
    }
    const el = galleryRef.current?.children[active]?.querySelector('img') ?? null;
    add(p.id, talle, color, qty, { src: img(gallery[active], 600), el });
    openProduct(null);
  };

  return (
    <>
      <DrawerHeader title={<span className="flex items-center gap-2"><Star className="h-2.5 w-2.5 text-gold" /> {CATEGORY_LABEL[p.categoria]}</span>} onClose={() => openProduct(null)} />
      <div className="flex-1 overflow-y-auto">
        <div className="relative">
          <div ref={galleryRef} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
            {gallery.map((g, i) => (
              <div key={g} className="aspect-[4/5] w-full shrink-0 snap-center bg-cream">
                <img src={img(g, 600)} srcSet={srcSet(g)} sizes="(min-width:768px) 560px, 100vw" alt={altFor(p, i, color)} loading={i === 0 ? 'eager' : 'lazy'} decoding="async" className="h-full w-full object-cover" />
              </div>
            ))}
          </div>
          <span className="absolute left-3 top-3 bg-ink px-2 py-1 text-[10px] font-bold tracking-[0.12em] text-ivory">-15%</span>
          {gallery.length > 1 && (
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {gallery.map((g, i) => (
                <button key={g} onClick={() => goTo(i)} aria-label={`Foto ${i + 1}`} className={`h-1.5 rounded-full transition-all ${i === active ? 'w-6 bg-ivory' : 'w-1.5 bg-ivory/60'}`} />
              ))}
            </div>
          )}
        </div>
        {gallery.length > 1 && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto px-5 pt-3">
            {gallery.map((g, i) => (
              <button key={g} onClick={() => goTo(i)} aria-label={`Ver foto ${i + 1}`} className={`h-20 w-16 shrink-0 overflow-hidden ring-1 transition ${i === active ? 'ring-choco' : 'ring-transparent opacity-70'}`}>
                <img src={img(g, 600)} alt="" loading="lazy" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
        )}

        <div className="px-5 pb-8 pt-6">
          {p.badge && <p className="eyebrow flex items-center gap-1.5 text-choco/70">{p.badge === 'NEW IN' && <Star className="h-2.5 w-2.5 text-gold" />}{p.badge}</p>}
          <h2 className="mt-2 font-serif text-[38px] font-medium leading-none">{p.nombre}</h2>
          <Price p={p} large className="mt-4" />
          <p className="mt-1.5 text-[13px] text-choco/75">
            {CUOTAS} cuotas sin interés de <strong className="font-semibold text-choco"><AnimatedNumber value={p.precioOferta / CUOTAS} format={formatPrice} /></strong>
          </p>
          <p className="mt-5 text-[15px] leading-relaxed text-choco/85">{p.descripcion}</p>

          {/* Color */}
          <fieldset className="mt-7">
            <legend className="text-[11px] font-semibold uppercase tracking-[0.2em]">
              Color: <span className="font-normal normal-case tracking-normal text-choco/80">{color}</span>
            </legend>
            <div className="mt-3 flex flex-wrap gap-2.5">
              {p.colores.map((c) => (
                <button
                  key={c.nombre}
                  onClick={() => setColor(c.nombre)}
                  aria-pressed={color === c.nombre}
                  aria-label={c.nombre}
                  className={`h-9 w-9 rounded-full p-[3px] ring-1 transition ${color === c.nombre ? 'ring-choco' : 'ring-choco/15 hover:ring-choco/50'}`}
                >
                  <span className="block h-full w-full rounded-full" style={{ background: c.acento ? `radial-gradient(circle at 35% 35%, ${c.acento} 0 22%, ${c.hex} 24%)` : c.hex }} />
                </button>
              ))}
            </div>
          </fieldset>

          {/* Talle */}
          <motion.fieldset className="mt-6" animate={shake}>
            <legend className="text-[11px] font-semibold uppercase tracking-[0.2em]">Talle</legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {p.talles.map((t) => (
                <motion.button
                  key={t}
                  whileTap={{ scale: 0.92 }}
                  onClick={() => {
                    setTalle(t);
                    setError(false);
                  }}
                  aria-pressed={talle === t}
                  className={`relative isolate min-w-[52px] border px-4 py-3 text-[13px] font-medium transition-colors duration-300 ${talle === t ? 'border-choco text-ivory' : 'border-choco/25 hover:border-choco'}`}
                >
                  {talle === t && <motion.span layoutId={`talle-${p.id}`} className="absolute inset-0 -z-10 bg-choco" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
                  {t}
                </motion.button>
              ))}
            </div>
            <AnimatePresence>
              {error && (
                <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="mt-2 text-[13px] text-[#8A2B1F]" role="alert">
                  Elegí tu talle para seguir 🤍
                </motion.p>
              )}
            </AnimatePresence>
          </motion.fieldset>

          {/* Cantidad + agregar */}
          <div className="mt-8 flex gap-3">
            <div className="flex items-center rounded-full border border-choco/25">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-12 w-11 place-items-center" aria-label="Restar uno">
                <IconMinus size={16} />
              </button>
              <span className="w-6 text-center text-[15px] font-medium" aria-live="polite">{qty}</span>
              <button onClick={() => setQty((q) => Math.min(10, q + 1))} className="grid h-12 w-11 place-items-center" aria-label="Sumar uno">
                <IconPlus size={16} />
              </button>
            </div>
            <motion.button whileTap={{ scale: 0.97 }} onClick={submit} className="btn-dark flex-1 whitespace-nowrap px-4 tracking-[0.12em] sm:tracking-[0.2em]">
              Agregar al carrito
            </motion.button>
          </div>
          <MediosCheckout className="mt-8 border-t border-choco/10 pt-6" />
          <ul className="mt-6 space-y-2 border-t border-choco/10 pt-6 text-[13px] text-choco/80">
            <li className="flex items-center gap-2"><Star className="h-2.5 w-2.5 text-gold" /> Envíos en el día en Santa Fe Capital (lun a sáb)</li>
            <li className="flex items-center gap-2"><Star className="h-2.5 w-2.5 text-gold" /> Cambios fáciles</li>
            <li className="flex items-center gap-2"><Star className="h-2.5 w-2.5 text-gold" /> ¿Dudas con el talle? Escribinos por WhatsApp</li>
          </ul>
        </div>
      </div>
    </>
  );
}

export function ProductDrawer() {
  const { productId, openProduct } = useStore();
  const p = productId ? getProduct(productId) : undefined;
  return (
    <Drawer open={!!p} onClose={() => openProduct(null)} label={p ? `Detalle de ${p.nombre}` : 'Detalle'} wide>
      <AnimatePresence mode="wait">
        {p && (
          <motion.div key={p.id} className="flex min-h-0 flex-1 flex-col" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.35, ease: EASE }}>
            <ProductDetail p={p} />
          </motion.div>
        )}
      </AnimatePresence>
    </Drawer>
  );
}

/* ───────────── Carrito ───────────── */
function buildWhatsappMessage(lines: { nombre: string; talle: string; color: string; qty: number; precio: number }[], subtotal: number, total: number) {
  const detalle = lines
    .map((l) => `• ${l.qty} x ${l.nombre} (${l.color}${l.talle !== 'Talle único' ? `, talle ${l.talle}` : ''}) — ${formatPrice(l.precio * l.qty)}`)
    .join('\n');
  return [
    '¡Hola LUMOS! 🤍 Quiero hacer este pedido:',
    '',
    detalle,
    '',
    `Subtotal: ${formatPrice(subtotal)}`,
    `Descuento 15% OFF: -${formatPrice(subtotal - total)}`,
    `*Total: ${formatPrice(total)}*`,
    `(o ${CUOTAS} cuotas sin interés de ${formatPrice(total / CUOTAS)})`,
    '',
    'Mi nombre:',
    'Dirección de envío / retiro:',
  ].join('\n');
}

export function CartDrawer() {
  const { items, cartOpen, setCartOpen, setQty, remove, subtotal, total, count, goToGrid } = useStore();
  const close = () => setCartOpen(false);

  const lines = items
    .map((i) => ({ ...i, p: getProduct(i.id)! }))
    .filter((l) => l.p);
  const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    buildWhatsappMessage(lines.map((l) => ({ nombre: l.p.nombre, talle: l.talle, color: l.color, qty: l.qty, precio: l.p.precioOferta })), subtotal, total),
  )}`;

  return (
    <Drawer open={cartOpen} onClose={close} label="Carrito">
      <DrawerHeader title={`Tu carrito (${count})`} onClose={close} />
      {lines.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <Star className="h-8 w-8 text-gold" />
          <p className="mt-5 font-serif text-[30px] leading-tight">Tu carrito está vacío</p>
          <p className="mt-2 text-[14px] text-choco/75">pero tu nuevo amorrr de verano te está esperando 🌸</p>
          <button
            className="btn-dark mt-8"
            onClick={() => {
              close();
              goToGrid('todo');
            }}
          >
            Ver la tienda
          </button>
        </div>
      ) : (
        <>
          <ul className="flex-1 divide-y divide-choco/10 overflow-y-auto px-5">
            <AnimatePresence initial={false}>
            {lines.map((l) => {
              const thumb = imagesForColor(l.p, l.color)[0];
              return (
                <motion.li key={l.key} layout initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.4, ease: EASE }} className="flex gap-4 py-5">
                  <img src={img(thumb, 600)} alt={altFor(l.p, 0, l.color)} className="h-28 w-[84px] shrink-0 bg-cream object-cover" loading="lazy" />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14px] font-medium leading-tight">{l.p.nombre}</p>
                      <button onClick={() => remove(l.key)} aria-label={`Quitar ${l.p.nombre}`} className="-mr-1 -mt-1 grid h-8 w-8 shrink-0 place-items-center text-choco/60 hover:text-choco">
                        <IconTrash size={17} />
                      </button>
                    </div>
                    <p className="mt-1 text-[12px] text-choco/75">
                      {l.color} · {l.talle}
                    </p>
                    <div className="mt-auto flex items-end justify-between pt-3">
                      <div className="flex items-center rounded-full border border-choco/20">
                        <button onClick={() => setQty(l.key, l.qty - 1)} className="grid h-9 w-9 place-items-center" aria-label="Restar uno">
                          <IconMinus size={14} />
                        </button>
                        <span className="w-5 text-center text-[13px]">{l.qty}</span>
                        <button onClick={() => setQty(l.key, l.qty + 1)} className="grid h-9 w-9 place-items-center" aria-label="Sumar uno">
                          <IconPlus size={14} />
                        </button>
                      </div>
                      <div className="text-right">
                        <s className="block text-[12px] text-choco/55">{formatPrice(l.p.precio * l.qty)}</s>
                        <span className="text-[14px] font-semibold">{formatPrice(l.p.precioOferta * l.qty)}</span>
                      </div>
                    </div>
                  </div>
                </motion.li>
              );
            })}
            </AnimatePresence>
          </ul>
          <div className="shrink-0 border-t border-choco/10 bg-ivory px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-5">
            <dl className="space-y-1.5 text-[14px]">
              <div className="flex justify-between">
                <dt className="text-choco/75">Subtotal</dt>
                <dd><AnimatedNumber value={subtotal} format={formatPrice} /></dd>
              </div>
              <div className="flex justify-between">
                <dt className="flex items-center gap-1.5 text-choco/75">
                  <Star className="h-2.5 w-2.5 text-gold" /> Ahorrás 15% OFF
                </dt>
                <dd className="font-medium">-<AnimatedNumber value={subtotal - total} format={formatPrice} /></dd>
              </div>
              <div className="flex items-baseline justify-between pt-2 text-[17px] font-semibold">
                <dt>Total</dt>
                <dd><AnimatedNumber value={total} format={formatPrice} /></dd>
              </div>
            </dl>
            <p className="mt-1 text-right text-[12.5px] text-choco/75">
              o {CUOTAS} cuotas sin interés de <strong className="text-choco"><AnimatedNumber value={total / CUOTAS} format={formatPrice} /></strong>
            </p>
            <MediosCheckout compact className="mt-4 border-t border-choco/10 pt-4" />
            <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-dark mt-5 w-full px-4 tracking-[0.12em] sm:tracking-[0.2em]">
              <IconWhatsapp size={19} /> Finalizar compra por WhatsApp
            </a>
            <p className="mt-3 text-center text-[11.5px] text-choco/65">Te respondemos al toque para coordinar pago y envío 🤍</p>
          </div>
        </>
      )}
    </Drawer>
  );
}

/* ───────────── Búsqueda ───────────── */
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export function SearchOverlay() {
  const { searchOpen, setSearchOpen, openProduct } = useStore();
  const [q, setQ] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!searchOpen) return;
    setQ('');
    const t = setTimeout(() => inputRef.current?.focus(), 50);
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setSearchOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKey);
    };
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const n = norm(q.trim());
    if (!n) return [];
    return products.filter((p) => norm(`${p.nombre} ${p.categoria} ${p.subcategoria ?? ''} ${p.colores.map((c) => c.nombre).join(' ')}`).includes(n));
  }, [q]);

  const suggestions = ['Bikini', 'Aros', 'Emma', 'Anteojos', 'Satén'];

  return (
    <AnimatePresence>
      {searchOpen && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Buscar productos">
          <motion.div className="absolute inset-0 bg-ink/45" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSearchOpen(false)} />
          <motion.div
            initial={{ y: '-100%' }}
            animate={{ y: 0 }}
            exit={{ y: '-100%' }}
            transition={SPRING_DRAWER}
            data-lenis-prevent
            className="absolute inset-x-0 top-0 max-h-[100svh] overflow-y-auto bg-ivory text-choco"
          >
            <div className="mx-auto max-w-3xl px-5 pb-8 pt-6">
              <div className="flex items-center gap-3 border-b border-choco pb-3">
                <IconSearch size={22} />
                <label htmlFor="search" className="sr-only">Buscar por nombre</label>
                <input
                  id="search"
                  ref={inputRef}
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="¿Qué estás buscando?"
                  autoComplete="off"
                  className="w-full bg-transparent font-serif text-[28px] placeholder:text-choco/45 focus:outline-none md:text-[34px]"
                />
                <button onClick={() => setSearchOpen(false)} className="grid h-10 w-10 shrink-0 place-items-center rounded-full hover:bg-cream" aria-label="Cerrar búsqueda">
                  <IconClose />
                </button>
              </div>
              {!q && (
                <div className="mt-5 flex flex-wrap gap-2">
                  {suggestions.map((s) => (
                    <button key={s} onClick={() => setQ(s)} className="rounded-full border border-choco/25 px-4 py-2 text-[12px] font-medium uppercase tracking-[0.14em] hover:border-choco">
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {q && (
                <p className="mt-4 text-[12px] uppercase tracking-[0.16em] text-choco/70" aria-live="polite">
                  {results.length ? `${results.length} resultado${results.length > 1 ? 's' : ''}` : 'No encontramos nada con ese nombre 🥲 probá con “bikini” o “aros”'}
                </p>
              )}
              <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
                {results.map((p, i) => (
                  <motion.li key={p.id} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, delay: i * 0.04, ease: EASE }}>
                    <button onClick={() => openProduct(p.id)} className="group block w-full text-left">
                      <div className="aspect-[3/4] overflow-hidden bg-cream">
                        <img src={img(p.imagenes[0], 600)} alt={altFor(p)} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      </div>
                      <p className="mt-2 text-[13px] font-medium">{p.nombre}</p>
                      <p className="text-[13px] text-choco/80">{formatPrice(p.precioOferta)}</p>
                    </button>
                  </motion.li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
