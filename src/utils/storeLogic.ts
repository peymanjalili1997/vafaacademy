export type ProductCategory =
  | 'nazokdozi'
  | 'manto'
  | 'shab-aroos'
  | 'olgoosazi'
  | 'javaherdozi'
  | 'koodak'
  | 'workshop';

export type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'rating';

export interface ProductColor {
  name: string;
  hex: string;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  comment: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  brand: string; // سطح و متد دوره (مقدماتی، پیشرفته، متد مولر و...)
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  warranty: string; // گواهینامه و پشتیبانی دوره
  stock: number; // ظرفیت باقی‌مانده
  rating: number;
  reviewCount: number;
  image: string;
  visualType:
    | 'image'
    | 'svg-nazokdozi'
    | 'svg-manto'
    | 'svg-evening'
    | 'svg-pattern'
    | 'svg-beadwork'
    | 'svg-kids'
    | 'svg-workshop';
  shortDesc: string;
  description: string;
  highlights: string[];
  colors: ProductColor[]; // پکیج ثبت‌نام (استاندارد / VIP)
  storages?: string[]; // نحوه برگزاری (آنلاین / حضوری اهواز)
  specs: ProductSpec[]; // مشخصات دوره (مدت، تعداد جلسات، پیش‌نیاز، مدرس)
  featured?: boolean;
  isNew?: boolean;
}

export interface Article {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  publishedAt: string;
  readMinutes: number;
  image: string;
  visualType:
    | 'image'
    | 'editorial-pattern'
    | 'editorial-evening'
    | 'editorial-atelier';
  featured?: boolean;
  keyTakeaways: string[];
  sections: { heading: string; body: string }[];
  relatedProductIds: string[];
}

export interface ArticleComment {
  id: string;
  author: string;
  date: string;
  comment: string;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  image: string;
  visualType: Product['visualType'];
  colorName: string;
  storage?: string;
  quantity: number;
}

export interface Address {
  id: string;
  title: string;
  recipient: string;
  phone: string;
  city: string;
  postalCode: string;
  street: string;
  isDefault: boolean;
}

export type OrderStatus = 'processing' | 'shipped' | 'delivered';

export type ShippingMethodId = 'online-instant' | 'inperson-ahvaz';

export interface ShippingMethodConfig {
  id: ShippingMethodId;
  label: string;
  shortLabel: string;
  etaText: string;
  description: string;
  allowsCod: boolean;
}

export const SHIPPING_METHODS: ShippingMethodConfig[] = [
  {
    id: 'online-instant',
    label: 'دوره مجازی (ویدئو ضبط‌شده)',
    shortLabel: 'مجازی (ویدئو ضبط‌شده)',
    etaText: 'دسترسی فوری و مادام‌العمر',
    description: 'ویدئوهای ضبط‌شده 4K + جزوه PDF و رفع اشکال در تلگرام',
    allowsCod: false,
  },
  {
    id: 'inperson-ahvaz',
    label: 'دوره حضوری (آموزشگاه اهواز · کیانپارس)',
    shortLabel: 'حضوری (آموزشگاه اهواز)',
    etaText: 'کلاس عملی در کارگاه کیانپارس',
    description: 'حضور در کارگاه مجهز با نظارت مستقیم استاد وفا زاهدی',
    allowsCod: true,
  },
];

export const DELIVERY_DAYS: { id: string; label: string; sub: string }[] = [
  { id: 'sat-mon', label: 'روزهای زوج (شنبه و دوشنبه)', sub: 'ترم حضوری اهواز' },
  { id: 'sun-tue', label: 'روزهای فرد (یک‌شنبه و سه‌شنبه)', sub: 'ترم حضوری اهواز' },
  { id: 'weekend', label: 'کارگاه آخر هفته (پنج‌شنبه‌ها)', sub: 'ویژه شاغلین' },
];

export const DELIVERY_TIME_WINDOWS: { id: string; label: string; range: string }[] = [
  { id: 'morning', label: 'شیفت صبح', range: '۹:۳۰ تا ۱۲:۳۰' },
  { id: 'afternoon', label: 'شیفت عصر', range: '۱۵:۳۰ تا ۱۸:۳۰' },
];

export function detectModeFromStorage(storage?: string): ShippingMethodId {
  return storage && storage.includes('حضوری') ? 'inperson-ahvaz' : 'online-instant';
}

export function formatModeStorageLabel(mode: ShippingMethodId): string {
  return mode === 'inperson-ahvaz' ? 'حضوری (آموزشگاه اهواز)' : 'مجازی (ویدئو ضبط‌شده)';
}

export interface Order {
  id: string;
  code: string;
  createdAt: string;
  status: OrderStatus;
  items: CartItem[];
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  address: Address;
  paymentMethod: 'online' | 'cod';
  shippingMethod?: ShippingMethodId;
  shippingMethodLabel?: string;
  deliveryDateLabel?: string;
  deliveryTimeSlot?: string;
}

export interface SupportTicket {
  id: string;
  subject: string;
  orderCode?: string;
  category: 'warranty' | 'order' | 'technical';
  status: 'open' | 'answered';
  createdAt: string;
  message: string;
  reply?: string;
}

export interface UserProfile {
  id: string;
  name: string;
  phone: string;
  email: string;
  nationalCode?: string;
  clubPoints: number;
  tier: 'نقره‌ای' | 'طلایی' | 'پلاتینیوم';
  wishlistIds: string[];
  addresses: Address[];
  orders: Order[];
  tickets: SupportTicket[];
  notificationsEnabled: boolean;
}

export function formatToman(amount: number): string {
  const safe = Math.max(0, Math.round(amount));
  return `${safe.toLocaleString('fa-IR')} تومان`;
}

export function toPersianDigits(val: string | number): string {
  const map: Record<string, string> = {
    '0': '۰',
    '1': '۱',
    '2': '۲',
    '3': '۳',
    '4': '۴',
    '5': '۵',
    '6': '۶',
    '7': '۷',
    '8': '۸',
    '9': '۹',
  };
  return String(val).replace(/[0-9]/g, (d) => map[d] ?? d);
}

export function normalizeDigits(val: string): string {
  const persian = '۰۱۲۳۴۵۶۷۸۹';
  const arabic = '٠١٢٣٤٥٦٧٨٩';
  return val
    .replace(/[۰-۹]/g, (d) => String(persian.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String(arabic.indexOf(d)));
}

export function validateIranMobile(phone: string): boolean {
  const normalized = normalizeDigits(phone).trim();
  return /^09\d{9}$/.test(normalized);
}

export function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function calculateShippingCost(
  afterDiscount: number,
  _shippingMethod: ShippingMethodId = 'online-instant',
  _freeShippingThreshold = 6_000_000
): number {
  if (afterDiscount <= 0) return 0;
  return 0;
}

export function calculateCartSummary(
  items: CartItem[],
  promoCode?: string,
  shippingMethod: ShippingMethodId = 'online-instant'
): {
  itemCount: number;
  subtotal: number;
  discount: number;
  shippingCost: number;
  total: number;
  promoApplied: boolean;
  freeShippingThreshold: number;
} {
  const freeShippingThreshold = 6_000_000;
  const itemCount = items.reduce((acc, item) => acc + Math.max(0, item.quantity), 0);
  const subtotal = items.reduce(
    (acc, item) => acc + Math.max(0, item.price) * Math.max(0, item.quantity),
    0
  );

  const normalizedPromo = (promoCode ?? '').trim().toUpperCase();
  const promoApplied =
    (normalizedPromo === 'WAFA10' || normalizedPromo === 'WAFA2026') && subtotal > 0;
  const discount = promoApplied ? Math.round(subtotal * 0.1) : 0;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingCost = calculateShippingCost(
    afterDiscount,
    shippingMethod,
    freeShippingThreshold
  );
  const total = afterDiscount + shippingCost;

  return {
    itemCount,
    subtotal,
    discount,
    shippingCost,
    total,
    promoApplied,
    freeShippingThreshold,
  };
}

export type PriceRangeFilter = 'all' | 'under-4m' | '4m-8m' | 'over-8m';

export function filterAndSortProducts(
  products: Product[],
  options: {
    category?: ProductCategory | 'all';
    brand?: string;
    brands?: string[];
    priceRange?: PriceRangeFilter;
    query?: string;
    sort?: SortOption;
    onlyInStock?: boolean;
  }
): Product[] {
  const {
    category = 'all',
    brand = 'all',
    brands = [],
    priceRange = 'all',
    query = '',
    sort = 'featured',
    onlyInStock = false,
  } = options;

  const q = normalizeDigits(query).trim().toLowerCase();

  const filtered = products.filter((p) => {
    if (category !== 'all' && p.category !== category) return false;
    if (brands.length > 0) {
      if (!brands.includes(p.brand)) return false;
    } else if (brand !== 'all' && p.brand !== brand) {
      return false;
    }
    if (priceRange === 'under-4m' && p.price >= 4_000_000) return false;
    if (priceRange === '4m-8m' && (p.price < 4_000_000 || p.price > 8_000_000)) return false;
    if (priceRange === 'over-8m' && p.price <= 8_000_000) return false;
    if (onlyInStock && p.stock <= 0) return false;
    if (q) {
      const hay = normalizeDigits(
        `${p.name} ${p.brand} ${p.categoryLabel} ${p.shortDesc}`
      ).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  if (sort === 'price-asc') {
    sorted.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    sorted.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    sorted.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  } else {
    sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }

  return sorted;
}

export function calculateEarnedPoints(totalAmount: number): number {
  if (totalAmount <= 0) return 0;
  return Math.max(15, Math.floor(totalAmount / 500_000) * 10);
}

export function computeUserTier(points: number): UserProfile['tier'] {
  if (points >= 1200) return 'پلاتینیوم';
  if (points >= 450) return 'طلایی';
  return 'نقره‌ای';
}
