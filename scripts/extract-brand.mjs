// Extrae del banner (assets/hero.png):
//  1) el logo real (monograma LLT + LUMOS) como PNG blanco con transparencia
//  2) la mitad izquierda (cartera + corte) sin el texto incrustado, para el hero
// Uso: node scripts/extract-brand.mjs
import sharp from 'sharp';
import fs from 'node:fs';

const SRC = 'assets/hero.png';
fs.mkdirSync('public/brand', { recursive: true });
fs.mkdirSync('public/images/hero', { recursive: true });

/* ───────── 1. Logo: alpha a partir de la luminancia (letras blancas sobre foto oscura) ───────── */
async function extractLogo(region, out, scale = 3) {
  const { data, info } = await sharp(SRC)
    .extract(region)
    .resize({ width: region.width * scale, kernel: 'lanczos3' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const px = info.width * info.height;
  const outBuf = Buffer.alloc(px * 4);
  for (let i = 0; i < px; i++) {
    const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const sat = Math.max(r, g, b) - Math.min(r, g, b);
    let a = (lum - 196) / (246 - 196);
    if (sat > 28) a = 0; // descarta zonas con color (no es la tipografía blanca)
    a = Math.max(0, Math.min(1, a));
    outBuf[i * 4] = 255;
    outBuf[i * 4 + 1] = 255;
    outBuf[i * 4 + 2] = 255;
    outBuf[i * 4 + 3] = Math.round(a * 255);
  }
  await sharp(outBuf, { raw: { width: info.width, height: info.height, channels: 4 } }).trim({ threshold: 1 }).png().toFile(out);
  const m = await sharp(out).metadata();
  console.log(out, m.width + 'x' + m.height);
}

await extractLogo({ left: 1305, top: 108, width: 268, height: 186 }, 'public/brand/logo-stacked.png');
await extractLogo({ left: 1390, top: 108, width: 100, height: 124 }, 'public/brand/logo-mono.png');
await extractLogo({ left: 1305, top: 236, width: 268, height: 58 }, 'public/brand/logo-word.png');

/* ───────── 2. Mitad izquierda sin texto (inpainting simple por difusión) ───────── */
const W = 1440, H = 1440;
const { data } = await sharp(SRC).extract({ left: 0, top: 0, width: W, height: H }).removeAlpha().raw().toBuffer({ resolveWithObject: true });
const img = new Float32Array(data);
const mask = new Uint8Array(W * H);

// texto blanco puro
for (let i = 0; i < W * H; i++) {
  const r = data[i * 3], g = data[i * 3 + 1], b = data[i * 3 + 2];
  if (Math.min(r, g, b) > 222) mask[i] = 1;
}
// botón pill "COMPRAR AHORA" (crema) + logo
const rect = (x0, y0, x1, y1) => {
  for (let y = y0; y < y1; y++) for (let x = x0; x < Math.min(x1, W); x++) mask[y * W + x] = 1;
};
rect(1070, 1192, 1440, 1326);
rect(1300, 108, 1440, 300);
rect(1180, 1108, 1440, 1156); // microcopy "3 cuotas..."
// dilatar (antialias y sombra del texto)
const dilate = (m, r) => {
  const out = new Uint8Array(m);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      if (!m[y * W + x]) continue;
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx >= 0 && yy >= 0 && xx < W && yy < H) out[yy * W + xx] = 1;
        }
    }
  return out;
};
let m = dilate(mask, 4);
// rellenar de afuera hacia adentro
let remaining = m.reduce((a, b) => a + b, 0);
console.log('pixeles a rellenar', remaining);
let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5);
while (remaining > 0) {
  const next = [];
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      if (!m[i]) continue;
      let r = 0, g = 0, b = 0, n = 0;
      for (let dy = -2; dy <= 2; dy++)
        for (let dx = -2; dx <= 2; dx++) {
          const xx = x + dx, yy = y + dy;
          if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
          const j = yy * W + xx;
          if (m[j]) continue;
          const w = 1 / (1 + dx * dx + dy * dy);
          r += img[j * 3] * w; g += img[j * 3 + 1] * w; b += img[j * 3 + 2] * w; n += w;
        }
      if (n > 0) next.push([i, r / n, g / n, b / n]);
    }
  if (!next.length) break;
  for (const [i, r, g, b] of next) {
    const noise = rnd() * 3; // grano sutil para que no quede "plástico"
    img[i * 3] = r + noise; img[i * 3 + 1] = g + noise; img[i * 3 + 2] = b + noise;
    m[i] = 0;
  }
  remaining -= next.length;
}
const outRaw = Buffer.from(Array.from(img, (v) => Math.max(0, Math.min(255, Math.round(v)))));
const clean = sharp(outRaw, { raw: { width: W, height: H, channels: 3 } });
await clean.clone().webp({ quality: 80 }).toFile('public/images/hero/hero-left.webp');
await clean.clone().resize({ width: 760 }).webp({ quality: 78 }).toFile('public/images/hero/hero-left-760.webp');
console.log('hero-left ok');
