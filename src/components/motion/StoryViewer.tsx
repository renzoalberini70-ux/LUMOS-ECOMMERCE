import { AnimatePresence, motion } from 'framer-motion';
import { useCallback, useEffect, useState } from 'react';
import { EASE } from '../../lib/motion';
import { getProduct, img } from '../../lib/products';
import { useStore, type GridFilter } from '../../lib/store';
import { Star } from '../brand';
import { IconClose } from '../icons';

export interface Story {
  label: string;
  cover?: string;
  filter: GridFilter;
  slides: { image: string; productId?: string; caption: string }[];
}

export const STORIES: Story[] = [
  {
    label: 'NEW IN',
    cover: 'top-nina-saten-marfil-1',
    filter: 'new',
    slides: [
      { image: 'top-nina-saten-marfil-2', productId: 'top-nina', caption: 'Top Nina: satén marfil + espalda al aire 🤍' },
      { image: 'emma-top-crema-1', productId: 'emma-top', caption: 'Emma Top, en crema y en chocolate' },
      { image: 'conjunto-alma-bordado-2', productId: 'conjunto-alma', caption: 'Conjunto Alma, bordado dorado' },
      { image: 'anteojos-cat-eye-ambar-1', productId: 'anteojos-cat-eye-ambar', caption: 'Cat-eye ámbar, los más pedidos' },
    ],
  },
  {
    label: 'BIKINIS',
    cover: 'bikini-cielo-lunares-2',
    filter: 'bikinis',
    slides: [
      { image: 'bikini-cielo-lunares-1', productId: 'bikini-cielo', caption: 'Nuevo modelitooo: Bikini Cielo 🌊' },
      { image: 'bikini-mia-crochet-rayas-1', productId: 'bikini-mia', caption: 'Mía, crochet para tus golden days' },
      { image: 'bikini-paloma-choco-1', productId: 'bikini-paloma', caption: 'Paloma, en Choco y Pistacho' },
      { image: 'bikini-lola-negra-frunce-1', productId: 'bikini-lola', caption: 'Lola, la negra infalible' },
    ],
  },
  {
    label: 'MEGA SALE',
    filter: 'sale',
    slides: [
      { image: 'aros-maxi-discos-ondulados-1', productId: 'aros-maxi-discos', caption: '15% OFF en toda la tienda ✦' },
      { image: 'anteojos-rectangular-negro-1', productId: 'anteojos-rectangular-negro', caption: '3 cuotas sin interés' },
      { image: 'bikini-lola-negra-frunce-2', productId: 'bikini-lola', caption: 'Envíos en el día en Santa Fe' },
    ],
  },
  {
    label: "L'QUEENS",
    cover: 'emma-top-chocolate-1',
    filter: 'todo',
    slides: [
      { image: 'emma-top-chocolate-2', productId: 'emma-top', caption: 'Así lo usan nuestras L’Queens ✨' },
      { image: 'top-nina-saten-marfil-3', productId: 'top-nina', caption: 'Etiquetanos en tus fotos @lumos.lxy' },
      { image: 'emma-top-crema-2', productId: 'emma-top', caption: 'Tu nuevo amorrr de verano' },
    ],
  },
];

const DURATION = 4.5;

export default function StoryViewer() {
  const { storyOpen, setStoryOpen, openProduct, goToGrid } = useStore();
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const story = storyOpen !== null ? STORIES[storyOpen] : null;

  useEffect(() => setSlide(0), [storyOpen]);

  const next = useCallback(() => {
    if (storyOpen === null || !story) return;
    if (slide < story.slides.length - 1) setSlide((s) => s + 1);
    else if (storyOpen < STORIES.length - 1) setStoryOpen(storyOpen + 1);
    else setStoryOpen(null);
  }, [slide, story, storyOpen, setStoryOpen]);

  const prev = useCallback(() => {
    if (storyOpen === null) return;
    if (slide > 0) setSlide((s) => s - 1);
    else if (storyOpen > 0) setStoryOpen(storyOpen - 1);
  }, [slide, storyOpen, setStoryOpen]);

  useEffect(() => {
    if (storyOpen === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setStoryOpen(null);
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [storyOpen, next, prev, setStoryOpen]);

  const current = story?.slides[slide];
  const product = current?.productId ? getProduct(current.productId) : undefined;

  return (
    <AnimatePresence>
      {story && current && (
        <motion.div
          key="story"
          role="dialog"
          aria-modal="true"
          aria-label={`Historia ${story.label}`}
          className="fixed inset-0 z-[60] grid place-items-center bg-ink/90 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
        >
          <motion.div
            className="relative h-[100svh] w-full overflow-hidden bg-ink md:h-[min(86vh,820px)] md:w-auto md:aspect-[9/16] md:rounded-md"
            initial={{ scale: 0.92, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 30 }}
            transition={{ duration: 0.5, ease: EASE }}
            drag="y"
            dragConstraints={{ top: 0, bottom: 0 }}
            dragElastic={{ top: 0, bottom: 0.6 }}
            onDragEnd={(_, i) => (i.offset.y > 110 || i.velocity.y > 600) && setStoryOpen(null)}
            onPointerDown={() => setPaused(true)}
            onPointerUp={() => setPaused(false)}
            onPointerCancel={() => setPaused(false)}
          >
            <AnimatePresence initial={false}>
              <motion.img
                key={current.image}
                src={img(current.image)}
                alt={current.caption}
                className="absolute inset-0 h-full w-full object-cover"
                initial={{ opacity: 0, scale: 1.06 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
                draggable={false}
              />
            </AnimatePresence>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/45 via-transparent to-black/60" />

            {/* Barras de progreso (scaleX = solo transform) */}
            <div className="absolute inset-x-3 top-3 z-10 flex gap-1 pt-[env(safe-area-inset-top)]">
              {story.slides.map((s, i) => (
                <div key={s.image + i} className="h-[2.5px] flex-1 overflow-hidden rounded-full bg-white/35">
                  {i < slide && <div className="h-full w-full bg-white" />}
                  {i === slide && (
                    <motion.div
                      key={`${storyOpen}-${slide}`}
                      className="h-full w-full origin-left bg-white"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: paused ? undefined : 1 }}
                      transition={{ duration: DURATION, ease: 'linear' }}
                      onAnimationComplete={next}
                    />
                  )}
                </div>
              ))}
            </div>

            <div className="absolute inset-x-3 top-7 z-10 flex items-center justify-between text-white">
              <div className="flex items-center gap-2.5">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-cream text-choco">
                  <Star className="h-3.5 w-3.5" />
                </span>
                <span className="text-[12px] font-semibold tracking-[0.12em]">lumos.lxy · {story.label}</span>
              </div>
              <button onClick={() => setStoryOpen(null)} onPointerDown={(e) => e.stopPropagation()} aria-label="Cerrar historia" className="grid h-10 w-10 place-items-center">
                <IconClose />
              </button>
            </div>

            {/* zonas táctiles anterior / siguiente */}
            <button className="absolute inset-y-20 left-0 z-[5] w-1/3" onClick={prev} aria-label="Anterior" />
            <button className="absolute inset-y-20 right-0 z-[5] w-2/3" onClick={next} aria-label="Siguiente" />

            <div className="absolute inset-x-0 bottom-0 z-10 p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-white">
              <AnimatePresence mode="wait">
                <motion.p
                  key={current.caption}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.35, ease: EASE }}
                  className="font-serif text-[26px] leading-tight"
                >
                  {current.caption}
                </motion.p>
              </AnimatePresence>
              <div className="mt-4 flex gap-2" onPointerDown={(e) => e.stopPropagation()}>
                {product && (
                  <button onClick={() => openProduct(product.id)} className="rounded-full bg-cream px-5 py-3 text-[11px] font-bold uppercase tracking-[0.16em] text-ink">
                    Ver {product.nombre}
                  </button>
                )}
                <button onClick={() => goToGrid(story.filter)} className="rounded-full border border-white/70 px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.16em]">
                  Ver todo
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
