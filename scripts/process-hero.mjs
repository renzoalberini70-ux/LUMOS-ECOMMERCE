// Imágenes del hero (WebP + srcset).
// - Modelo: foto original (900x1600). Versión mobile recortada arriba para que la cara quede alta.
// - Cartera: sale del banner (assets/hero.png). El banner ya trae un oscurecido; se compensa
//   con un aclarado para que las dos fotos tengan el mismo tono bajo el overlay único del hero.
// Nota: las fotos originales tienen 900px y 1000px de ancho; no se generan 1600w/2400w
// porque sería agrandar (más peso, cero nitidez). Con las fotos originales en alta se suman acá.
// Uso: node scripts/process-hero.mjs
import sharp from 'sharp';

const OUT = 'public/images/hero';
const MODEL = 'assets/catalogo/WhatsApp Image 2026-11-26 at 15.53.06 (1).jpeg';

// Modelo desktop (cuerpo completo) y mobile (recorte superior del 21%: cara alta, libre del texto)
await sharp(MODEL).webp({ quality: 82 }).toFile(`${OUT}/hero-modelo-900.webp`);
await sharp(MODEL).resize({ width: 828 }).webp({ quality: 80 }).toFile(`${OUT}/hero-modelo-828.webp`);
await sharp(MODEL).extract({ left: 0, top: 340, width: 900, height: 1260 }).resize({ width: 828 }).webp({ quality: 80 }).toFile(`${OUT}/hero-modelo-m-828.webp`);

// Cartera: mitad izquierda del banner sin texto + compensación del oscurecido
const bag = () => sharp('assets/hero.png').extract({ left: 0, top: 0, width: 1000, height: 1440 }).linear(1.42, 6).modulate({ saturation: 1.05 });
await bag().webp({ quality: 82 }).toFile(`${OUT}/hero-cartera-1000.webp`);
await bag().resize({ width: 828 }).webp({ quality: 80 }).toFile(`${OUT}/hero-cartera-828.webp`);
// Mobile: centrada en la cartera (no en la correa)
await sharp(await bag().toBuffer()).extract({ left: 120, top: 120, width: 760, height: 1300 }).resize({ width: 828 }).webp({ quality: 80 }).toFile(`${OUT}/hero-cartera-m-828.webp`);

console.log('ok');
