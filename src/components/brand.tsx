import { useInView } from 'framer-motion';
import { useRef } from 'react';

/* ✦ Estrella de las etiquetas LUMOS: 4 puntas largas + 4 cortas */
const starPath = (() => {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    const r = i % 4 === 0 ? 50 : i % 2 === 0 ? 22 : 7;
    pts.push(`${(50 + r * Math.cos(a)).toFixed(2)},${(50 + r * Math.sin(a)).toFixed(2)}`);
  }
  return `M${pts.join('L')}Z`;
})();

export function Star({ className = 'h-3 w-3', title }: { className?: string; title?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden={title ? undefined : true} role={title ? 'img' : undefined} fill="currentColor">
      {title && <title>{title}</title>}
      <path d={starPath} />
    </svg>
  );
}

/* Logo real de LUMOS (extraído del banner con scripts/extract-brand.mjs).
   Se usa como máscara: toma el color del texto (currentColor). */
const LOGOS = {
  stacked: { src: '/brand/logo-stacked.png', ratio: 738 / 489 },
  mono: { src: '/brand/logo-mono.png', ratio: 228 / 308 },
  word: { src: '/brand/logo-word.png', ratio: 738 / 119 },
};

export function LogoMark({ kind, className = '' }: { kind: keyof typeof LOGOS; className?: string }) {
  const { src, ratio } = LOGOS[kind];
  const mask = `url(${src}) center / contain no-repeat`;
  return <span aria-hidden="true" className={`block bg-current ${className}`} style={{ aspectRatio: ratio, WebkitMask: mask, mask }} />;
}

export function Logo({ stacked = false, className = '' }: { stacked?: boolean; className?: string }) {
  if (stacked) {
    return (
      <span role="img" aria-label="LUMOS" className={`block ${className}`}>
        <LogoMark kind="stacked" className="h-full w-auto" />
      </span>
    );
  }
  return (
    <span role="img" aria-label="LUMOS" className={`flex items-center gap-2.5 ${className}`}>
      <LogoMark kind="mono" className="h-9 w-auto" />
      <LogoMark kind="word" className="h-[17px] w-auto md:h-[19px]" />
    </span>
  );
}

/* Línea blanca ondulada a mano alzada, se dibuja al entrar en pantalla */
const WAVES = {
  hero: 'M4 236 C 60 230, 120 214, 150 170 C 182 124, 120 92, 156 56 C 186 26, 232 52, 250 22 C 262 4, 280 6, 296 2',
  long: 'M2 40 C 60 10, 110 70, 170 42 S 270 8, 330 36 S 440 72, 500 30 S 600 10, 640 44',
  loop: 'M2 70 C 40 20, 90 20, 110 52 C 128 82, 96 104, 80 84 C 62 60, 110 22, 160 40 C 200 54, 220 30, 260 18',
};

export function WavyLine({
  variant = 'long',
  className = '',
  strokeWidth = 1.6,
  delay = 0,
  float = false,
}: {
  float?: boolean;
  variant?: keyof typeof WAVES;
  className?: string;
  strokeWidth?: number;
  delay?: number;
}) {
  const vb = variant === 'hero' ? '0 0 300 240' : variant === 'loop' ? '0 0 262 110' : '0 0 642 80';
  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  // Una vez visible: se dibuja, se sostiene, se borra y se vuelve a dibujar en bucle
  return (
    <svg ref={ref} viewBox={vb} className={`${className} ${float ? "wave-float" : ""}`} fill="none" aria-hidden="true" preserveAspectRatio="none">
      {/* Se dibuja animando stroke-dashoffset (pathLength=1 normaliza el largo) */}
      <path
        d={WAVES[variant]}
        pathLength={1}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className={`wavy-path ${inView ? 'wavy-loop' : ''}`}
        style={{ animationDelay: `${delay}s` }}
      />
    </svg>
  );
}

/* Separador con estrella */
export function StarDivider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 text-gold ${className}`} aria-hidden="true">
      <span className="h-px w-12 bg-current opacity-50" />
      <Star className="animate-spin-slow h-3.5 w-3.5" />
      <span className="h-px w-12 bg-current opacity-50" />
    </div>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  kicker,
  align = 'center',
  light = false,
}: {
  eyebrow?: string;
  title: string;
  kicker?: string;
  align?: 'center' | 'left';
  light?: boolean;
}) {
  return (
    <div className={align === 'center' ? 'text-center' : 'text-left'}>
      {eyebrow && (
        <p className={`eyebrow mb-4 flex items-center gap-2 ${align === 'center' ? 'justify-center' : ''} ${light ? 'text-cream/80' : 'text-choco/70'}`}>
          <Star className="h-2.5 w-2.5 text-gold" /> {eyebrow}
        </p>
      )}
      <h2 className={`font-serif text-[40px] font-medium leading-[0.95] md:text-6xl ${light ? 'text-ivory' : 'text-choco'}`}>{title}</h2>
      {kicker && <p className={`mt-4 text-[15px] ${light ? 'text-cream/85' : 'text-choco/75'}`}>{kicker}</p>}
    </div>
  );
}
