// Renombra las fotos originales de assets/catalogo con slugs descriptivos
// y genera versiones WebP optimizadas (1200px y 600px) en public/images.
// Uso: npm run images
import sharp from 'sharp';
import fs from 'node:fs';
import path from 'node:path';

const SRC = 'assets/catalogo';
const OUT = 'public/images';
const src = (t) => path.join(SRC, `WhatsApp Image 2026-11-26 at ${t}.jpeg`);

// slug -> { file, crop? } (crop = región {left, top, width, height} en px del original)
const MAP = {
  // INDUMENTARIA
  'conjunto-alma-bordado-1': { file: src('15.52.44') },
  'conjunto-alma-bordado-2': { file: src('15.53.03') },
  'conjunto-alma-bordado-3': { file: src('15.52.44 (1)') },
  'top-nina-saten-marfil-1': { file: src('15.53.06') },
  'top-nina-saten-marfil-2': { file: src('15.53.06 (1)') },
  'top-nina-saten-marfil-3': { file: src('15.53.05 (4)') },
  'emma-top-crema-1': { file: src('15.53.07 (1)') },
  'emma-top-crema-2': { file: src('15.53.06 (4)') },
  'emma-top-crema-3': { file: src('15.53.07') },
  'emma-top-chocolate-1': { file: src('15.53.06 (2)') },
  'emma-top-chocolate-2': { file: src('15.53.06 (3)') },
  'pantalon-vera-sastrero-1': { file: src('15.53.07 (2)') },
  // ACCESORIOS
  'aros-drip-dorados-1': { file: src('15.53.04 (4)') },
  'aros-gota-dorados-1': { file: src('15.53.05') },
  'aros-petalo-dorados-1': { file: src('15.53.05 (1)') },
  'aros-maxi-discos-ondulados-1': { file: src('15.53.04 (3)') },
  'anteojos-trio-pileta': { file: src('15.53.04') },
  'anteojos-aviador-carey-1': { file: src('15.53.04'), crop: { left: 30, top: 150, width: 720, height: 960 } },
  'anteojos-cat-eye-ambar-1': { file: src('15.53.04'), crop: { left: 170, top: 400, width: 720, height: 960 } },
  'anteojos-rectangular-negro-1': { file: src('15.53.04'), crop: { left: 400, top: 640, width: 720, height: 960 } },
  // BIKINIS
  'bikini-paloma-choco-1': { file: src('15.53.04 (2)') },
  'bikini-paloma-choco-2': { file: src('15.53.04 (1)') },
  'bikini-mia-crochet-rayas-1': { file: src('15.53.07 (3)') },
  'bikini-mia-crochet-rayas-2': { file: src('15.53.08') },
  'bikini-mia-crochet-rayas-3': { file: src('15.53.08 (2)') },
  'bikini-mia-crochet-rayas-4': { file: src('15.53.08 (1)') },
  'bikini-lola-negra-frunce-1': { file: src('15.53.08 (3)') },
  'bikini-lola-negra-frunce-2': { file: src('15.53.08 (4)') },
  'bikini-cielo-lunares-1': { file: src('15.53.09') },
  'bikini-cielo-lunares-2': { file: src('15.53.09 (1)') },
  'bikini-cielo-lunares-3': { file: src('15.53.09 (2)') },
};

const EDITORIAL = {
  'prendas-protagonistas': src('15.53.05 (2)'),
  'leopardos-bordo': src('15.53.05 (3)'),
};

async function out(input, dest, width, extract) {
  let img = sharp(input).rotate();
  if (extract) img = img.extract(extract);
  await img.resize({ width, withoutEnlargement: true }).webp({ quality: 80 }).toFile(dest);
}

fs.mkdirSync(`${OUT}/products`, { recursive: true });
fs.mkdirSync(`${OUT}/editorial`, { recursive: true });
fs.mkdirSync(`${OUT}/hero`, { recursive: true });

for (const [slug, { file, crop }] of Object.entries(MAP)) {
  await out(file, `${OUT}/products/${slug}.webp`, 1200, crop);
  await out(file, `${OUT}/products/${slug}-600.webp`, 600, crop);
}
for (const [slug, file] of Object.entries(EDITORIAL)) {
  await out(file, `${OUT}/editorial/${slug}.webp`, 1200);
  await out(file, `${OUT}/editorial/${slug}-600.webp`, 600);
}

// HERO: la cartera blanca sale del banner (lado izquierdo, la foto original no está
// en el zip); la modelo con el top de satén usa la foto original sin texto.
await sharp('assets/hero.png').extract({ left: 0, top: 0, width: 960, height: 1440 })
  .resize({ width: 1000 }).webp({ quality: 78 }).toFile(`${OUT}/hero/hero-bolso.webp`);
await sharp('assets/hero.png').extract({ left: 0, top: 0, width: 960, height: 1440 })
  .resize({ width: 560 }).webp({ quality: 75 }).toFile(`${OUT}/hero/hero-bolso-560.webp`);
await out(src('15.53.06 (1)'), `${OUT}/hero/hero-top-saten.webp`, 900);
await out(src('15.53.06 (1)'), `${OUT}/hero/hero-top-saten-560.webp`, 560);
// Open Graph 1200x630
await sharp('assets/hero.png').resize(1200, 630, { fit: 'cover' }).jpeg({ quality: 82 }).toFile('public/og-image.jpg');

console.log('ok');
