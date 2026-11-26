// Logos de medios de pago y envío (recorta márgenes y genera WebP livianos)
// Uso: node scripts/process-medios.mjs <carpeta-con-las-imagenes-originales>
import sharp from 'sharp';
const dir = process.argv[2];
const OUT = 'public/brand/medios';
const items = [
  // Visa: solo la marca, recortada del panel azul de la tarjeta
  { src: '5.jpg', out: 'visa', extract: { left: 528, top: 206, width: 148, height: 64 } },
  { src: '6.png', out: 'naranjax', trim: 20 },
  { src: '7.webp', out: 'mercadopago', trim: 20 },
  { src: '8.png', out: 'viacargo', trim: 20 },
  { src: '9.png', out: 'correoargentino', trim: 30, pad: '#FFD100' },
];
for (const it of items) {
  let img = sharp(`${dir}/${it.src}`).flatten({ background: it.pad ?? '#ffffff' });
  img = it.extract ? img.extract(it.extract) : img.trim({ threshold: it.trim });
  const buf = await img.toBuffer();
  let p = sharp(buf);
  if (it.pad) {
    const m = await sharp(buf).metadata();
    const v = Math.round(m.height * 0.35), h = Math.round(m.height * 0.5);
    p = sharp(await p.extend({ top: v, bottom: v, left: h, right: h, background: it.pad }).toBuffer());
  }
  await p.resize({ height: 96, withoutEnlargement: false }).webp({ quality: 88 }).toFile(`${OUT}/${it.out}.webp`);
  const m = await sharp(`${OUT}/${it.out}.webp`).metadata();
  console.log(it.out, m.width + 'x' + m.height);
}
