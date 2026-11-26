import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { scrollLock, scrollToId } from './motion';
import { getProduct } from './products';

export interface CartItem {
  key: string; // id|talle|color
  id: string;
  talle: string;
  color: string;
  qty: number;
}

export type GridFilter = 'todo' | 'new' | 'indumentaria' | 'accesorios' | 'bikinis' | 'sale';
export interface Flight {
  id: number;
  src: string;
  rect: { x: number; y: number; w: number; h: number };
}

interface Store {
  items: CartItem[];
  count: number;
  subtotal: number; // precio lista
  total: number; // con 15% OFF
  add: (id: string, talle: string, color: string, qty: number, from?: { src: string; el: Element | null }) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  cartOpen: boolean;
  setCartOpen: (v: boolean) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  menuOpen: boolean;
  setMenuOpen: (v: boolean) => void;
  productId: string | null;
  openProduct: (id: string | null) => void;
  filter: GridFilter;
  goToGrid: (f: GridFilter) => void;
  setFilter: (f: GridFilter) => void;
  // microinteracciones
  favorites: string[];
  toggleFav: (id: string) => boolean;
  toast: { id: number; text: string } | null;
  showToast: (text: string) => void;
  flights: Flight[];
  landFlight: (id: number) => void;
  cartBump: number;
  ready: boolean;
  setReady: (v: boolean) => void;
  storyOpen: number | null;
  setStoryOpen: (i: number | null) => void;
}

const Ctx = createContext<Store | null>(null);
const STORAGE_KEY = 'lumos-cart-v1';
const FAV_KEY = 'lumos-favs-v1';

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(key: string, v: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(v));
  } catch {
    /* storage bloqueado: funciona igual en memoria */
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => load<CartItem[]>(STORAGE_KEY, []).filter((i) => getProduct(i.id)));
  const [favorites, setFavorites] = useState<string[]>(() => load<string[]>(FAV_KEY, []));
  const [cartOpen, setCartOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [productId, setProductId] = useState<string | null>(null);
  const [storyOpen, setStoryOpen] = useState<number | null>(null);
  const [filter, setFilter] = useState<GridFilter>('todo');
  const [toast, setToast] = useState<Store['toast']>(null);
  const [flights, setFlights] = useState<Flight[]>([]);
  const [cartBump, setCartBump] = useState(0);
  const [ready, setReady] = useState(false);
  const toastTimer = useRef<number>();

  useEffect(() => save(STORAGE_KEY, items), [items]);
  useEffect(() => save(FAV_KEY, favorites), [favorites]);

  // Bloquea el scroll (y Lenis) con cualquier panel abierto
  const anyOpen = !ready || cartOpen || searchOpen || menuOpen || !!productId || storyOpen !== null;
  useEffect(() => scrollLock(anyOpen), [anyOpen]);

  const showToast = useCallback((text: string) => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text });
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  const add = useCallback<Store['add']>(
    (id, talle, color, qty, from) => {
      const key = `${id}|${talle}|${color}`;
      setItems((prev) => {
        const found = prev.find((i) => i.key === key);
        if (found) return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, 10) } : i));
        return [...prev, { key, id, talle, color, qty }];
      });
      const r = from?.el?.getBoundingClientRect();
      if (from && r && r.width) {
        setFlights((f) => [...f, { id: Date.now() + Math.random(), src: from.src, rect: { x: r.left, y: r.top, w: r.width, h: r.height } }]);
      } else {
        setCartBump((b) => b + 1);
        showToast('Sumado a tu carrito 🤍');
      }
    },
    [showToast],
  );

  const landFlight = useCallback(
    (fid: number) => {
      setFlights((f) => f.filter((x) => x.id !== fid));
      setCartBump((b) => b + 1);
      showToast('Sumado a tu carrito 🤍');
    },
    [showToast],
  );

  const toggleFav = useCallback((id: string) => {
    let added = false;
    setFavorites((prev) => {
      added = !prev.includes(id);
      return added ? [...prev, id] : prev.filter((x) => x !== id);
    });
    return added;
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setItems((prev) => (qty <= 0 ? prev.filter((i) => i.key !== key) : prev.map((i) => (i.key === key ? { ...i, qty: Math.min(qty, 10) } : i))));
  }, []);

  const remove = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const openProduct = useCallback((id: string | null) => {
    setSearchOpen(false);
    setStoryOpen(null);
    setProductId(id);
  }, []);

  const goToGrid = useCallback((f: GridFilter) => {
    setFilter(f);
    setMenuOpen(false);
    setStoryOpen(null);
    requestAnimationFrame(() => scrollToId('tienda'));
  }, []);

  const value = useMemo<Store>(() => {
    let subtotal = 0;
    let total = 0;
    let count = 0;
    for (const i of items) {
      const p = getProduct(i.id);
      if (!p) continue;
      subtotal += p.precio * i.qty;
      total += p.precioOferta * i.qty;
      count += i.qty;
    }
    return {
      items, count, subtotal, total, add, setQty, remove, clear,
      cartOpen, setCartOpen, searchOpen, setSearchOpen, menuOpen, setMenuOpen,
      productId, openProduct, filter, goToGrid, setFilter,
      favorites, toggleFav, toast, showToast, flights, landFlight, cartBump,
      ready, setReady, storyOpen, setStoryOpen,
    };
  }, [items, add, setQty, remove, clear, cartOpen, searchOpen, menuOpen, productId, openProduct, filter, goToGrid, favorites, toggleFav, toast, showToast, flights, landFlight, cartBump, ready, storyOpen]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error('useStore fuera de StoreProvider');
  return s;
}
