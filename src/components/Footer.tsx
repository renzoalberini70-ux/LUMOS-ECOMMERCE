import { useState } from 'react';
import { INSTAGRAM_URL, WHATSAPP_NUMBER } from '../lib/config';
import { useStore } from '../lib/store';
import { Logo, Star, WavyLine } from './brand';
import { IconArrowRight, IconInstagram, IconWhatsapp } from './icons';
import { MediosFooter } from './Medios';

export default function Footer() {
  const { goToGrid } = useStore();
  const [sent, setSent] = useState(false);

  return (
    <footer data-bg="#3B2A22" data-fg="#EDE6DC" className="relative overflow-hidden text-cream">
      <WavyLine variant="long" className="pointer-events-none absolute -right-10 top-8 h-14 w-[70%] text-cream/25" />
      <div className="relative mx-auto max-w-[1440px] px-4 pb-10 pt-16 md:px-8 md:pt-24">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo stacked className="h-24 text-cream md:h-28" />
            <p className="mt-6 font-serif text-[26px] italic leading-tight">Prendas protagonistas</p>
            <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-cream/80">Cool Store en Santa Fe Capital. Indumentaria, accesorios dorados y bikinis para tus golden days.</p>
          </div>

          <nav aria-label="Tienda" className="md:col-span-2">
            <h3 className="eyebrow text-cream/70">Tienda</h3>
            <ul className="mt-5 space-y-3 text-[14px]">
              {(
                [
                  ['New In', 'new'],
                  ['Indumentaria', 'indumentaria'],
                  ['Accesorios', 'accesorios'],
                  ['Bikinis', 'bikinis'],
                  ['Sale', 'sale'],
                ] as const
              ).map(([l, f]) => (
                <li key={l}>
                  <button onClick={() => goToGrid(f)} className="link-underline inline-block transition-transform duration-300 hover:translate-x-1">
                    {l}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-2">
            <h3 className="eyebrow text-cream/70">Ayuda</h3>
            <ul className="mt-5 space-y-3 text-[14px]">
              <li>3 cuotas sin interés</li>
              <li>Envíos en el día (lun a sáb)</li>
              <li>Cambios fáciles</li>
              <li>
                <a className="link-underline inline-block transition-transform duration-300 hover:translate-x-1" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer">
                  Atención por WhatsApp
                </a>
              </li>
            </ul>
          </div>

          <div className="md:col-span-4">
            <h3 className="eyebrow text-cream/70">Newsletter</h3>
            <p className="mt-5 text-[14px] text-cream/85">Enterate primero de los ingresos y las promos (sin spam, prometido 🤍)</p>
            {sent ? (
              <p className="mt-5 flex items-center gap-2 text-[14px]" role="status">
                <Star className="h-3 w-3 text-gold" /> ¡Listo! Ya sos parte de las L’Queens.
              </p>
            ) : (
              <form
                className="mt-5 flex border-b border-cream/40 focus-within:border-cream"
                onSubmit={(e) => {
                  e.preventDefault();
                  // TODO: conectar con el servicio de mailing (Mailchimp, Brevo, etc.)
                  setSent(true);
                }}
              >
                <label htmlFor="nl-email" className="sr-only">
                  Tu email
                </label>
                <input id="nl-email" type="email" required placeholder="Tu email" className="w-full bg-transparent py-3 text-[15px] text-cream placeholder:text-cream/55 focus:outline-none" />
                <button type="submit" aria-label="Suscribirme" className="px-2 transition hover:translate-x-1">
                  <IconArrowRight size={20} />
                </button>
              </form>
            )}
            <div className="mt-8 flex gap-3">
              <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full border border-cream/40 transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:rotate-12 hover:bg-cream hover:text-choco">
                <IconInstagram size={19} />
              </a>
              <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-11 w-11 place-items-center rounded-full border border-cream/40 transition duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:rotate-12 hover:bg-cream hover:text-choco">
                <IconWhatsapp size={19} />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-14 border-t border-cream/15 pt-10">
          <MediosFooter />
        </div>

        <div className="mt-10 flex flex-col gap-3 border-t border-cream/15 pt-6 text-[12px] text-cream/70 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} LUMOS · Santa Fe Capital, Argentina</p>
          <p>Sitio desarrollado por Softech</p>
        </div>
      </div>
    </footer>
  );
}
