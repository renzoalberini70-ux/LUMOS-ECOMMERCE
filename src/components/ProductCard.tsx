import { motion, useSpring, useTransform } from 'framer-motion';
import { useRef, type MouseEvent } from 'react';
import { EASE, useFinePointer } from '../lib/motion';
import { altFor, formatPrice, img, srcSet, type Product } from '../lib/products';
import { useStore } from '../lib/store';
import { Star } from './brand';
import { IconPlus } from './icons';
import { FavButton } from './motion/Fx';

export function Price({ p, className = '', large = false }: { p: Product; className?: string; large?: boolean }) {
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2.5 ${className}`}>
      <span className="sr-only">Precio anterior</span>
      <s className={`text-choco/60 ${large ? 'text-base' : 'text-[13px]'}`}>{formatPrice(p.precio)}</s>
      <span className="sr-only">Precio con 15% de descuento</span>
      <span className={`font-semibold text-choco ${large ? 'text-2xl' : 'text-[15px]'}`}>{formatPrice(p.precioOferta)}</span>
    </p>
  );
}

export default function ProductCard({
  p,
  sizes = '(min-width:1024px) 25vw, 50vw',
  index = 0,
  animateIn = true,
}: {
  p: Product;
  sizes?: string;
  index?: number;
  animateIn?: boolean;
}) {
  const { openProduct, add } = useStore();
  const imgRef = useRef<HTMLImageElement>(null);
  const [a, b] = p.imagenes;
  const celeste = p.colores.some((c) => c.acento);
  const single = p.talles.length === 1;

  // Inclinación 3D sutil + reflejo que sigue al mouse (solo desktop con mouse)
  const fine = useFinePointer();
  const mx = useSpring(0, { stiffness: 180, damping: 18 });
  const my = useSpring(0, { stiffness: 180, damping: 18 });
  const rotateY = useTransform(mx, [-0.5, 0.5], [-5, 5]);
  const rotateX = useTransform(my, [-0.5, 0.5], [4, -4]);
  const glareX = useTransform(mx, [-0.5, 0.5], ['-30%', '30%']);
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    if (!fine) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const onLeave = () => {
    mx.set(0);
    my.set(0);
  };

  const quickAdd = (talle: string) => add(p.id, talle, p.colores[0].nombre, 1, { src: img(a, 600), el: imgRef.current });

  return (
    <motion.article
      initial={animateIn ? { opacity: 0, y: 28 } : false}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay: (index % 4) * 0.07, ease: EASE }}
      className="group"
    >
      <motion.div
        onMouseMove={onMove}
        onMouseLeave={onLeave}
        style={fine ? { rotateX, rotateY, transformPerspective: 900 } : undefined}
        className="relative aspect-[3/4] overflow-hidden bg-cream shadow-[0_0_0_rgba(59,42,34,0)] transition-shadow duration-500 will-change-transform group-hover:shadow-[0_24px_50px_-24px_rgba(59,42,34,0.45)]"
      >
        {/* reflejo */}
        <motion.span
          aria-hidden="true"
          style={{ x: glareX }}
          className="pointer-events-none absolute -inset-y-4 -left-1/4 z-[1] w-[150%] bg-[linear-gradient(105deg,transparent_35%,rgba(255,255,255,0.22)_50%,transparent_65%)] opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        />
        <motion.button
          onClick={() => openProduct(p.id)}
          whileTap={{ scale: 0.985 }}
          className="absolute inset-0 block h-full w-full"
          aria-label={`Ver ${p.nombre}`}
        >
          <img
            ref={imgRef}
            src={img(a, 600)}
            srcSet={srcSet(a)}
            sizes={sizes}
            alt={altFor(p, 0)}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-0 h-full w-full object-cover transition duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
          />
          {b && (
            <img
              src={img(b, 600)}
              srcSet={srcSet(b)}
              sizes={sizes}
              alt=""
              aria-hidden="true"
              loading="lazy"
              decoding="async"
              draggable={false}
              className="absolute inset-0 h-full w-full scale-[1.06] object-cover opacity-0 transition duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-100 group-hover:opacity-100"
            />
          )}
        </motion.button>

        <div className="pointer-events-none absolute left-2.5 top-2.5 flex flex-col items-start gap-1.5">
          <span className="bg-ink px-2 py-1 text-[10px] font-bold tracking-[0.12em] text-ivory">-15%</span>
          {p.badge === 'NEW IN' && (
            <span className="flex items-center gap-1 bg-ivory/95 px-2 py-1 text-[10px] font-semibold tracking-[0.16em] text-choco">
              <Star className="h-2.5 w-2.5 text-gold transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:rotate-180" /> NEW IN
            </span>
          )}
          {p.badge === 'SALE' && <span className="bg-cream px-2 py-1 text-[10px] font-semibold tracking-[0.16em] text-choco">SALE</span>}
        </div>

        <FavButton id={p.id} name={p.nombre} className="absolute right-2.5 top-2.5" />

        {/* Agregar rápido (desktop: aparece desde abajo) */}
        <div className="absolute inset-x-2.5 bottom-2.5 hidden translate-y-[calc(100%+12px)] bg-ivory/95 px-3 py-2.5 backdrop-blur-sm transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-within:translate-y-0 group-hover:translate-y-0 md:block">
          <p className="text-center text-[10.5px] font-semibold uppercase tracking-[0.2em] text-choco">Agregar rápido</p>
          <div className="mt-2 flex flex-wrap justify-center gap-1.5">
            {p.talles.map((t) => (
              <motion.button
                key={t}
                whileTap={{ scale: 0.9 }}
                onClick={() => quickAdd(t)}
                className="min-w-[38px] border border-choco/25 px-2 py-1.5 text-[11.5px] font-medium text-choco transition hover:border-choco hover:bg-choco hover:text-ivory"
                aria-label={`Agregar ${p.nombre}${single ? '' : ` talle ${t}`} al carrito`}
              >
                {single ? 'Agregar' : t}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Mobile: botón + con tap feedback */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={() => (single ? quickAdd(p.talles[0]) : openProduct(p.id))}
          className="absolute bottom-2.5 right-2.5 grid h-9 w-9 place-items-center rounded-full bg-ivory/95 text-choco shadow-sm md:hidden"
          aria-label={single ? `Agregar ${p.nombre} al carrito` : `Elegir talle de ${p.nombre}`}
        >
          <IconPlus size={17} />
        </motion.button>
      </motion.div>

      <div className="pt-3.5">
        <h3 className="text-[14px] font-medium leading-tight text-choco md:text-[15px]">
          <button onClick={() => openProduct(p.id)} className="text-left">
            {p.nombre}
          </button>
        </h3>
        <Price p={p} className="mt-1.5" />
        {p.colores.length > 1 || celeste ? (
          <div className="mt-2 flex gap-1.5" aria-label={`Colores: ${p.colores.map((c) => c.nombre).join(', ')}`}>
            {p.colores.map((c) => (
              <span
                key={c.nombre}
                className="h-3 w-3 rounded-full ring-1 ring-choco/20"
                style={{ background: c.acento ? `radial-gradient(circle at 35% 35%, ${c.acento} 0 28%, ${c.hex} 30%)` : c.hex }}
              />
            ))}
          </div>
        ) : null}
      </div>
    </motion.article>
  );
}
