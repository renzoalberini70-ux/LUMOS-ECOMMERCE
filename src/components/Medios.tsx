// Medios de pago y de envío (logos en public/brand/medios, generados con scripts/process-medios.mjs)
type Logo = { id: string; name: string; ratio: number; pad?: boolean; bg?: string };

export const PAGOS: Logo[] = [
  { id: 'visa', name: 'Visa', ratio: 222 / 96, bg: '#1434CB' },
  { id: 'naranjax', name: 'Naranja X', ratio: 413 / 96, pad: true },
  { id: 'mercadopago', name: 'Mercado Pago', ratio: 380 / 96, pad: true },
];
export const ENVIOS: Logo[] = [
  { id: 'viacargo', name: 'Vía Cargo', ratio: 830 / 96, pad: true },
  { id: 'correoargentino', name: 'Correo Argentino', ratio: 279 / 96, bg: '#FFD100' },
];

function Chip({ logo, size }: { logo: Logo; size: 'sm' | 'lg' }) {
  const h = size === 'sm' ? 'h-[18px] md:h-5' : 'h-8 md:h-9';
  // Los logos con fondo blanco llevan aire interno; Visa y Correo ocupan el chip completo
  const inner = logo.pad ? (size === 'sm' ? 'h-[9px] md:h-[10px]' : 'h-[15px] md:h-[17px]') : 'h-full';
  return (
    <li
      className={`flex ${h} items-center justify-center overflow-hidden rounded-[4px] ${logo.pad ? (size === 'sm' ? 'px-1.5' : 'px-3') : ''} ring-1 ring-black/5`}
      style={{ background: logo.bg ?? '#fff' }}
      title={logo.name}
    >
      <img
        src={`/brand/medios/${logo.id}.webp`}
        alt={logo.name}
        loading="lazy"
        decoding="async"
        className={`${inner} w-auto object-contain`}
        style={{ aspectRatio: logo.ratio }}
      />
    </li>
  );
}

/** Bloque grande para el footer */
export function MediosFooter() {
  return (
    <div className="grid gap-8 sm:grid-cols-2 md:gap-12">
      <div>
        <h3 className="eyebrow text-cream/70">Medios de pago</h3>
        <ul className="mt-4 flex flex-wrap items-center gap-2">
          {PAGOS.map((l) => (
            <Chip key={l.id} logo={l} size="lg" />
          ))}
        </ul>
        <p className="mt-3 text-[12.5px] text-cream/70">3 cuotas sin interés con tarjeta</p>
      </div>
      <div>
        <h3 className="eyebrow text-cream/70">Envíos</h3>
        <ul className="mt-4 flex flex-wrap items-center gap-2">
          {ENVIOS.map((l) => (
            <Chip key={l.id} logo={l} size="lg" />
          ))}
        </ul>
        <p className="mt-3 text-[12.5px] text-cream/70">En el día en Santa Fe Capital · A todo el país</p>
      </div>
    </div>
  );
}

/** Bloque para el detalle del producto y el carrito (fondo claro) */
export function MediosCheckout({ className = '', compact = false }: { className?: string; compact?: boolean }) {
  const size = compact ? 'sm' : 'lg';
  return (
    <div className={`grid ${compact ? 'grid-cols-2 gap-3' : 'gap-4'} ${className}`}>
      <div>
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-choco/70">Pagá con</p>
        <ul className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="Medios de pago">
          {PAGOS.map((l) => (
            <Chip key={l.id} logo={l} size={size} />
          ))}
        </ul>
      </div>
      <div>
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-choco/70">Enviamos con</p>
        <ul className="mt-2 flex flex-wrap items-center gap-1.5" aria-label="Envíos">
          {ENVIOS.map((l) => (
            <Chip key={l.id} logo={l} size={size} />
          ))}
        </ul>
      </div>
    </div>
  );
}
