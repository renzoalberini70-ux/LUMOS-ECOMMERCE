import data from '../data/products.json';

export type Category = 'indumentaria' | 'accesorios' | 'bikinis';

export interface ProductColor {
  nombre: string;
  hex: string;
  acento?: string;
  imagenes?: string[];
}

export interface Product {
  id: string;
  nombre: string;
  categoria: Category;
  subcategoria?: string;
  descripcion: string;
  precio: number; // PLACEHOLDER — ver nota en products.json
  precioOferta: number;
  talles: string[];
  colores: ProductColor[];
  imagenes: string[];
  badge?: 'NEW IN' | 'SALE';
}

export const products = data.products as Product[];
export const editorial = data.editorial;

export const CATEGORY_LABEL: Record<Category, string> = {
  indumentaria: 'Indumentaria',
  accesorios: 'Accesorios',
  bikinis: 'Bikinis',
};

export const getProduct = (id: string) => products.find((p) => p.id === id);

/** Formato ARS: $ 25.000 */
export const formatPrice = (n: number) => `$ ${Math.round(n).toLocaleString('es-AR')}`;

/** Rutas de imagen optimizada */
export const img = (slug: string, size: 600 | 1200 = 1200, folder = 'products') =>
  `/images/${folder}/${slug}${size === 600 ? '-600' : ''}.webp`;

export const srcSet = (slug: string, folder = 'products') =>
  `${img(slug, 600, folder)} 600w, ${img(slug, 1200, folder)} 1200w`;

export const imagesForColor = (p: Product, color?: string) => {
  const c = p.colores.find((x) => x.nombre === color);
  return c?.imagenes?.length ? c.imagenes : p.imagenes;
};

export const altFor = (p: Product, i = 0, color?: string) =>
  `${p.nombre}${color ? ` en ${color.toLowerCase()}` : p.colores.length === 1 ? ` en ${p.colores[0].nombre.toLowerCase()}` : ''} — ${CATEGORY_LABEL[p.categoria].toLowerCase()} LUMOS, foto ${i + 1}`;
