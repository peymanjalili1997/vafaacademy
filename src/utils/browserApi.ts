import {
  calculateCartSummary,
  calculateEarnedPoints,
  computeUserTier,
  filterAndSortProducts,
  normalizeDigits,
  SHIPPING_METHODS,
  validateEmail,
  validateIranMobile,
  type Address,
  type ArticleComment,
  type CartItem,
  type Order,
  type Product,
  type ProductReview,
  type ShippingMethodId,
  type SupportTicket,
  type UserProfile,
} from './storeLogic';
import {
  ARTICLES,
  INITIAL_ARTICLE_COMMENTS,
  INITIAL_REVIEWS,
  PRODUCTS,
} from '../data/catalog';
import { ACADEMY_ASSETS } from '../data/storeInfo';

const BROWSER_DB_KEY = 'wafa_browser_db_v1';

interface LocalStoredUser {
  id: string;
  password: string;
  profile: UserProfile;
}

export interface ContactInquiry {
  id: string;
  name: string;
  phone: string;
  subject: string;
  message: string;
  createdAt: string;
}

interface BrowserStoreDatabase {
  users: Record<string, LocalStoredUser>;
  sessions: Record<string, string>;
  reviews: Record<string, ProductReview[]>;
  articleComments: Record<string, ArticleComment[]>;
  contactMessages: ContactInquiry[];
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

function createId(prefix: string): string {
  const rand = Math.random().toString(16).slice(2, 10);
  const time = Date.now().toString(16).slice(-4);
  return `${prefix}_${time}${rand}`;
}

function formatPersianToday(): string {
  try {
    return new Intl.DateTimeFormat('fa-IR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).format(new Date());
  } catch {
    return '۱۴۰۵/۰۹/۲۶';
  }
}

function createInitialBrowserDatabase(): BrowserStoreDatabase {
  const demoUserId = 'usr_wafa_demo';
  const demoAddress: Address = {
    id: 'addr_demo_1',
    title: 'منزل (کیانپارس اهواز)',
    recipient: 'نگار شریفی',
    phone: '09161234567',
    city: 'اهواز',
    postalCode: '6134643111',
    street: 'کیانپارس، خیابان ۲ شرقی، مجتمع مسکونی وفا، واحد ۴',
    isDefault: true,
  };

  const demoOrders: Order[] = [
    {
      id: 'ord_1001',
      code: 'WAFA-1405-8421',
      createdAt: '۱۴۰۵/۰۹/۱۴',
      status: 'delivered',
      items: [
        {
          productId: 'nazokdozi-jame-pro',
          name: 'دوره جامع نازک‌دوزی از صفر تا ورود به بازار کار',
          price: 5_800_000,
          image: ACADEMY_ASSETS.logo,
          visualType: 'svg-nazokdozi',
          colorName: 'پکیج استاندارد دوره',
          storage: 'مجازی (ویدئو ضبط‌شده)',
          quantity: 1,
        },
      ],
      subtotal: 5_800_000,
      discount: 0,
      shippingCost: 0,
      total: 5_800_000,
      address: demoAddress,
      paymentMethod: 'online',
      shippingMethod: 'online-instant',
      shippingMethodLabel: 'دوره مجازی (ویدئو ضبط‌شده)',
      deliveryDateLabel: 'دسترسی فوری بلافاصله پس از ثبت‌نام',
      deliveryTimeSlot: 'بدون محدودیت زمانی',
    },
    {
      id: 'ord_1002',
      code: 'WAFA-1405-8954',
      createdAt: '۱۴۰۵/۰۹/۲۲',
      status: 'shipped',
      items: [
        {
          productId: 'manto-mezoni-jame',
          name: 'دوره تخصصی مانتودوزی مزونی و اداری با تکنیک لایی‌کوبی',
          price: 6_200_000,
          image: ACADEMY_ASSETS.editorialBrand,
          visualType: 'svg-manto',
          colorName: 'پکیج VIP با رفع اشکال خصوصی',
          storage: 'حضوری (آموزشگاه اهواز)',
          quantity: 1,
        },
      ],
      subtotal: 6_200_000,
      discount: 0,
      shippingCost: 0,
      total: 6_200_000,
      address: demoAddress,
      paymentMethod: 'online',
      shippingMethod: 'inperson-ahvaz',
      shippingMethodLabel: 'دوره حضوری (آموزشگاه اهواز · کیانپارس)',
      deliveryDateLabel: 'روزهای زوج (شنبه و دوشنبه)',
      deliveryTimeSlot: 'شیفت صبح · ۹:۳۰ تا ۱۲:۳۰',
    },
  ];

  const demoTickets: SupportTicket[] = [
    {
      id: 'tkt_1',
      subject: 'هماهنگی شرکت در آزمون مدرک فنی و حرفه‌ای و رفع اشکال الگو',
      orderCode: 'WAFA-1405-8421',
      category: 'warranty',
      status: 'answered',
      createdAt: '۱۴۰۵/۰۹/۱۵',
      message:
        'سلام خانم زاهدی، تمرین شومیز و دامن دوره نازک‌دوزی را دوختم. برای دریافت مدرک فنی و حرفه‌ای چه تاریخی ثبت‌نام انجام می‌شود؟',
      reply:
        'سلام نگار جان؛ تصاویر دوخت شما بررسی شد و بسیار تمیز بود. نام شما برای آزمون دی‌ماه فنی و حرفه‌ای ثبت شده و لینک جدول رفع اشکال سرشانه نیز برایتان فعال است.',
    },
  ];

  return {
    users: {
      [demoUserId]: {
        id: demoUserId,
        password: 'Wafa1234',
        profile: {
          id: demoUserId,
          name: 'نگار شریفی',
          phone: '09161234567',
          email: 'negar@wafaacademy.ir',
          nationalCode: '1754829103',
          clubPoints: 520,
          tier: 'طلایی',
          wishlistIds: ['lebas-shab-dekolteh', 'muller-advanced-pattern'],
          addresses: [demoAddress],
          orders: demoOrders,
          tickets: demoTickets,
          notificationsEnabled: true,
        },
      },
    },
    sessions: {},
    reviews: structuredClone(INITIAL_REVIEWS),
    articleComments: structuredClone(INITIAL_ARTICLE_COMMENTS),
    contactMessages: [],
  };
}

export function createLocalStoreClient(storage: StorageLike) {
  function loadDb(): BrowserStoreDatabase {
    try {
      const raw = storage.getItem(BROWSER_DB_KEY);
      if (!raw) {
        const fresh = createInitialBrowserDatabase();
        storage.setItem(BROWSER_DB_KEY, JSON.stringify(fresh));
        return fresh;
      }
      const parsed = JSON.parse(raw) as BrowserStoreDatabase;
      if (!parsed.users || !parsed.sessions || !parsed.reviews) {
        throw new Error('Corrupt local store');
      }
      if (!parsed.articleComments) {
        parsed.articleComments = structuredClone(INITIAL_ARTICLE_COMMENTS);
      }
      if (!parsed.contactMessages) {
        parsed.contactMessages = [];
      }
      return parsed;
    } catch {
      const fresh = createInitialBrowserDatabase();
      try {
        storage.setItem(BROWSER_DB_KEY, JSON.stringify(fresh));
      } catch {
        // ignore quota errors
      }
      return fresh;
    }
  }

  function saveDb(db: BrowserStoreDatabase): void {
    try {
      storage.setItem(BROWSER_DB_KEY, JSON.stringify(db));
    } catch {
      // ignore quota errors
    }
  }

  function getUserByToken(db: BrowserStoreDatabase, token: string | null): LocalStoredUser | null {
    if (!token) return null;
    const uid = db.sessions[token];
    if (!uid) return null;
    return db.users[uid] ?? null;
  }

  return {
    getMe(token: string | null): UserProfile | null {
      const db = loadDb();
      return getUserByToken(db, token)?.profile ?? null;
    },

    login(identifier: string, password: string): { token?: string; user?: UserProfile; error?: string } {
      const normalizedId = normalizeDigits(identifier).trim().toLowerCase();
      if (!normalizedId || !password) {
        return { error: 'لطفاً شماره موبایل یا ایمیل و رمز عبور را وارد کنید.' };
      }
      const db = loadDb();
      const matched = Object.values(db.users).find(
        (u) => u.profile.phone === normalizedId || u.profile.email.toLowerCase() === normalizedId
      );
      if (!matched || matched.password !== password) {
        return { error: 'اطلاعات ورود اشتباه است.' };
      }
      const token = createId('tok');
      db.sessions[token] = matched.id;
      saveDb(db);
      return { token, user: matched.profile };
    },

    register(payload: {
      name: string;
      phone: string;
      email: string;
      password: string;
    }): { token?: string; user?: UserProfile; error?: string } {
      const name = payload.name.trim();
      const phone = normalizeDigits(payload.phone).trim();
      const email = payload.email.trim().toLowerCase();
      const password = payload.password;

      if (name.length < 3) {
        return { error: 'نام و نام خانوادگی باید حداقل ۳ حرف باشد.' };
      }
      if (!validateIranMobile(phone)) {
        return { error: 'شماره موبایل معتبر نیست (مثال: 09161234567).' };
      }
      if (!validateEmail(email)) {
        return { error: 'ایمیل وارد شده معتبر نیست.' };
      }
      if (password.length < 6) {
        return { error: 'رمز عبور باید حداقل ۶ کاراکتر باشد.' };
      }

      const db = loadDb();
      const exists = Object.values(db.users).some(
        (u) => u.profile.phone === phone || u.profile.email === email
      );
      if (exists) {
        return { error: 'این شماره موبایل یا ایمیل قبلاً ثبت شده است.' };
      }

      const id = createId('usr');
      const newUser: LocalStoredUser = {
        id,
        password,
        profile: {
          id,
          name,
          phone,
          email,
          clubPoints: 50,
          tier: 'نقره‌ای',
          wishlistIds: [],
          addresses: [],
          orders: [],
          tickets: [],
          notificationsEnabled: true,
        },
      };
      db.users[id] = newUser;
      const token = createId('tok');
      db.sessions[token] = id;
      saveDb(db);
      return { token, user: newUser.profile };
    },

    demoLogin(): { token?: string; user?: UserProfile; error?: string } {
      const db = loadDb();
      const demo = db.users['usr_wafa_demo'];
      if (!demo) {
        return { error: 'حساب آزمایشی در دسترس نیست.' };
      }
      const token = createId('tok');
      db.sessions[token] = demo.id;
      saveDb(db);
      return { token, user: demo.profile };
    },

    logout(token: string | null): void {
      if (!token) return;
      const db = loadDb();
      if (db.sessions[token]) {
        delete db.sessions[token];
        saveDb(db);
      }
    },

    updateProfile(
      token: string | null,
      payload: {
        name: string;
        email: string;
        nationalCode: string;
        notificationsEnabled: boolean;
      }
    ): { user?: UserProfile; error?: string } {
      const db = loadDb();
      const user = getUserByToken(db, token);
      if (!user) return { error: 'احراز هویت الزامی است.' };

      const name = payload.name.trim();
      const email = payload.email.trim().toLowerCase();
      const nationalCode = normalizeDigits(payload.nationalCode).trim();
      if (name.length < 3) return { error: 'نام باید حداقل ۳ حرف باشد.' };
      if (!validateEmail(email)) return { error: 'ایمیل معتبر نیست.' };

      user.profile.name = name;
      user.profile.email = email;
      user.profile.nationalCode = nationalCode;
      user.profile.notificationsEnabled = payload.notificationsEnabled;
      saveDb(db);
      return { user: user.profile };
    },

    toggleWishlist(token: string | null, productId: string): { user?: UserProfile; error?: string } {
      const db = loadDb();
      const user = getUserByToken(db, token);
      if (!user) return { error: 'برای ذخیره دوره ابتدا وارد شوید.' };
      if (!PRODUCTS.some((p) => p.id === productId)) {
        return { error: 'دوره آموزشی یافت نشد.' };
      }
      const exists = user.profile.wishlistIds.includes(productId);
      user.profile.wishlistIds = exists
        ? user.profile.wishlistIds.filter((id) => id !== productId)
        : [...user.profile.wishlistIds, productId];
      saveDb(db);
      return { user: user.profile };
    },

    addAddress(
      token: string | null,
      payload: Omit<Address, 'id' | 'isDefault'> & { isDefault?: boolean }
    ): { user?: UserProfile; error?: string } {
      const db = loadDb();
      const user = getUserByToken(db, token);
      if (!user) return { error: 'احراز هویت الزامی است.' };

      const title = payload.title.trim();
      const recipient = payload.recipient.trim();
      const phone = normalizeDigits(payload.phone).trim();
      const city = payload.city.trim();
      const postalCode = normalizeDigits(payload.postalCode ?? '').trim();
      const street = payload.street.trim();

      if (!title || !recipient || !validateIranMobile(phone) || !city || !street) {
        return { error: 'لطفاً تمام فیلدهای ضروری نشانی و شماره تماس معتبر را تکمیل کنید.' };
      }

      const newAddr: Address = {
        id: createId('addr'),
        title,
        recipient,
        phone,
        city,
        postalCode: postalCode || '6100000000',
        street,
        isDefault: user.profile.addresses.length === 0 || Boolean(payload.isDefault),
      };

      if (newAddr.isDefault) {
        user.profile.addresses = user.profile.addresses.map((a) => ({ ...a, isDefault: false }));
      }
      user.profile.addresses = [newAddr, ...user.profile.addresses];
      saveDb(db);
      return { user: user.profile };
    },

    setDefaultAddress(token: string | null, id: string): { user?: UserProfile; error?: string } {
      const db = loadDb();
      const user = getUserByToken(db, token);
      if (!user) return { error: 'احراز هویت الزامی است.' };
      user.profile.addresses = user.profile.addresses.map((a) => ({
        ...a,
        isDefault: a.id === id,
      }));
      saveDb(db);
      return { user: user.profile };
    },

    deleteAddress(token: string | null, id: string): { user?: UserProfile; error?: string } {
      const db = loadDb();
      const user = getUserByToken(db, token);
      if (!user) return { error: 'احراز هویت الزامی است.' };
      user.profile.addresses = user.profile.addresses.filter((a) => a.id !== id);
      if (user.profile.addresses.length > 0 && !user.profile.addresses.some((a) => a.isDefault)) {
        user.profile.addresses[0].isDefault = true;
      }
      saveDb(db);
      return { user: user.profile };
    },

    createTicket(
      token: string | null,
      payload: {
        subject: string;
        category: 'warranty' | 'order' | 'technical';
        orderCode?: string;
        message: string;
      }
    ): { user?: UserProfile; error?: string } {
      const db = loadDb();
      const user = getUserByToken(db, token);
      if (!user) return { error: 'احراز هویت الزامی است.' };

      const subject = payload.subject.trim();
      const message = payload.message.trim();
      if (subject.length < 4 || message.length < 10) {
        return { error: 'عنوان و متن پرسش یا پیام را با جزئیات کافی وارد کنید.' };
      }

      const ticket: SupportTicket = {
        id: createId('tkt'),
        subject,
        orderCode: payload.orderCode?.trim() || undefined,
        category: payload.category,
        status: 'open',
        createdAt: formatPersianToday(),
        message,
      };
      user.profile.tickets = [ticket, ...user.profile.tickets];
      saveDb(db);
      return { user: user.profile };
    },

    placeOrder(
      token: string | null,
      payload: {
        items: CartItem[];
        promoCode: string;
        paymentMethod: 'online' | 'cod';
        shippingMethod: ShippingMethodId;
        deliveryDateLabel: string;
        deliveryTimeSlot: string;
        address: Partial<Address>;
      }
    ): { order?: Order; user?: UserProfile | null; error?: string } {
      if (!payload.items || payload.items.length === 0) {
        return { error: 'ابتدا یک دوره آموزشی را برای ثبت‌نام انتخاب کنید.' };
      }
      const addr = payload.address;
      if (
        !addr?.recipient ||
        addr.recipient.trim().length < 2 ||
        !validateIranMobile(String(addr?.phone ?? ''))
      ) {
        return { error: 'لطفاً نام و نام خانوادگی هنرجو و شماره موبایل معتبر را وارد کنید.' };
      }

      const db = loadDb();
      const user = getUserByToken(db, token);
      const shippingCfg =
        SHIPPING_METHODS.find((m) => m.id === payload.shippingMethod) ?? SHIPPING_METHODS[0];

      // Single-course enrollment rule: 1 course with quantity 1
      const enrolledItems = payload.items.slice(0, 1).map((item) => ({
        ...item,
        quantity: 1,
        storage:
          shippingCfg.id === 'inperson-ahvaz'
            ? 'حضوری (آموزشگاه اهواز)'
            : 'مجازی (ویدئو ضبط‌شده)',
      }));

      const summary = calculateCartSummary(enrolledItems, payload.promoCode, shippingCfg.id);
      const isInPerson = shippingCfg.id === 'inperson-ahvaz';

      const orderAddress: Address = {
        id: addr.id || createId('addr'),
        title: isInPerson ? 'ثبت‌نام کلاس حضوری اهواز' : 'ثبت‌نام دوره مجازی',
        recipient: addr.recipient.trim(),
        phone: normalizeDigits(String(addr.phone)).trim(),
        city: addr.city?.trim() || (isInPerson ? 'اهواز (کیانپارس)' : 'مجازی (ویدئو ضبط‌شده)'),
        postalCode: normalizeDigits(String(addr.postalCode ?? '')).trim(),
        street:
          addr.street?.trim() ||
          (isInPerson
            ? 'اهواز، کیانپارس، آموزشگاه تخصصی طراحی دوخت وفا زاهدی'
            : 'دسترسی آنلاین به ویدئوهای ضبط‌شده و گروه رفع اشکال تلگرام'),
        isDefault: false,
      };

      const order: Order = {
        id: createId('ord'),
        code: `WAFA-1405-${Math.floor(1000 + Math.random() * 8999)}`,
        createdAt: formatPersianToday(),
        status: 'processing',
        items: enrolledItems,
        subtotal: summary.subtotal,
        discount: summary.discount,
        shippingCost: 0,
        total: summary.total,
        address: orderAddress,
        paymentMethod: shippingCfg.allowsCod ? payload.paymentMethod : 'online',
        shippingMethod: shippingCfg.id,
        shippingMethodLabel: shippingCfg.label,
        deliveryDateLabel: isInPerson
          ? payload.deliveryDateLabel || 'روزهای زوج (شنبه و دوشنبه)'
          : 'دسترسی فوری بلافاصله پس از ثبت‌نام',
        deliveryTimeSlot: isInPerson
          ? payload.deliveryTimeSlot || 'شیفت صبح · ۹:۳۰ تا ۱۲:۳۰'
          : 'تماشای نامحدود ۲۴ ساعته',
      };

      if (user) {
        user.profile.orders = [order, ...user.profile.orders];
        user.profile.clubPoints += calculateEarnedPoints(summary.total);
        user.profile.tier = computeUserTier(user.profile.clubPoints);
        saveDb(db);
      }

      return { order, user: user?.profile ?? null };
    },

    getReviews(productId: string): ProductReview[] {
      const db = loadDb();
      return db.reviews[productId] ?? [];
    },

    submitReview(
      token: string | null,
      productId: string,
      payload: { author: string; rating: number; comment: string }
    ): { reviews?: ProductReview[]; error?: string } {
      if (!PRODUCTS.some((p) => p.id === productId)) {
        return { error: 'دوره آموزشی یافت نشد.' };
      }
      const db = loadDb();
      const user = getUserByToken(db, token);
      const author = (payload.author || user?.profile.name || '').trim();
      const comment = payload.comment.trim();
      const rating = Math.min(5, Math.max(1, Number(payload.rating ?? 5)));

      if (author.length < 2 || comment.length < 6) {
        return { error: 'لطفاً نام و متن دیدگاه (حداقل ۶ حرف) را وارد کنید.' };
      }

      const review: ProductReview = {
        id: createId('rev'),
        author,
        rating,
        date: formatPersianToday(),
        comment,
        verified: Boolean(user),
      };
      const existing = db.reviews[productId] ?? [];
      db.reviews[productId] = [review, ...existing];
      saveDb(db);
      return { reviews: db.reviews[productId] };
    },

    getArticleComments(articleId: string): ArticleComment[] {
      const db = loadDb();
      return db.articleComments[articleId] ?? INITIAL_ARTICLE_COMMENTS[articleId] ?? [];
    },

    submitArticleComment(
      token: string | null,
      articleId: string,
      payload: { author: string; comment: string }
    ): { comments?: ArticleComment[]; error?: string } {
      if (!ARTICLES.some((a) => a.id === articleId)) {
        return { error: 'مقاله یافت نشد.' };
      }
      const db = loadDb();
      const user = getUserByToken(db, token);
      const author = (payload.author || user?.profile.name || '').trim();
      const comment = payload.comment.trim();

      if (author.length < 2 || comment.length < 5) {
        return { error: 'لطفاً نام و متن نظر (حداقل ۵ حرف) را وارد کنید.' };
      }

      const entry: ArticleComment = {
        id: createId('ac'),
        author,
        date: formatPersianToday(),
        comment,
      };
      const existing = db.articleComments[articleId] ?? INITIAL_ARTICLE_COMMENTS[articleId] ?? [];
      db.articleComments[articleId] = [entry, ...existing];
      saveDb(db);
      return { comments: db.articleComments[articleId] };
    },

    searchProducts(query: string): { results: Product[]; total: number } {
      const trimmed = query.trim();
      if (!trimmed) return { results: [], total: 0 };
      const matched = filterAndSortProducts(PRODUCTS, { query: trimmed, sort: 'featured' });
      return { results: matched.slice(0, 6), total: matched.length };
    },

    submitContactMessage(payload: {
      name: string;
      phone: string;
      subject: string;
      message: string;
    }): { id?: string; error?: string } {
      const name = payload.name.trim();
      const phone = normalizeDigits(payload.phone).trim();
      const subject = payload.subject.trim();
      const message = payload.message.trim();

      if (name.length < 2) {
        return { error: 'لطفاً نام و نام خانوادگی خود را وارد کنید.' };
      }
      if (!validateIranMobile(phone)) {
        return { error: 'شماره تماس معتبر نیست (مثال: 09161234567).' };
      }
      if (subject.length < 3 || message.length < 8) {
        return { error: 'لطفاً موضوع و متن پیام را به‌صورت کامل بنویسید.' };
      }

      const db = loadDb();
      const entry: ContactInquiry = {
        id: createId('cnt'),
        name,
        phone,
        subject,
        message,
        createdAt: formatPersianToday(),
      };
      db.contactMessages = [entry, ...db.contactMessages];
      saveDb(db);
      return { id: entry.id };
    },
  };
}

const memoryFallbackStorage = new Map<string, string>();
const safeStorage: StorageLike = {
  getItem: (key) => {
    try {
      return typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(key)
        : (memoryFallbackStorage.get(key) ?? null);
    } catch {
      return memoryFallbackStorage.get(key) ?? null;
    }
  },
  setItem: (key, value) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.setItem(key, value);
        return;
      }
    } catch {
      // ignore storage errors
    }
    memoryFallbackStorage.set(key, value);
  },
  removeItem: (key) => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(key);
        return;
      }
    } catch {
      // ignore storage errors
    }
    memoryFallbackStorage.delete(key);
  },
};

const localClient = createLocalStoreClient(safeStorage);
let runtimeStaticDetected = false;

function shouldUseLocalOnly(): boolean {
  if (runtimeStaticDetected) return true;
  if (import.meta.env?.VITE_STATIC_ONLY === 'true') return true;
  if (typeof window !== 'undefined') {
    const h = window.location.hostname;
    if (h.endsWith('.github.io') || h.endsWith('.pages.dev') || h.endsWith('.netlify.app')) {
      return true;
    }
  }
  return false;
}

async function tryApi<T>(
  input: RequestInfo | URL,
  init: RequestInit | undefined,
  fallback: () => T
): Promise<{ fromApi: boolean; status: number; data: T }> {
  if (shouldUseLocalOnly()) {
    return { fromApi: false, status: 200, data: fallback() };
  }

  try {
    const res = await fetch(input, init);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json') || res.status === 404 || res.status === 405) {
      runtimeStaticDetected = true;
      return { fromApi: false, status: 200, data: fallback() };
    }
    const data = (await res.json()) as T;
    return { fromApi: true, status: res.status, data };
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw err;
    }
    runtimeStaticDetected = true;
    return { fromApi: false, status: 200, data: fallback() };
  }
}

export const storeApi = {
  async getMe(token: string | null): Promise<UserProfile | null> {
    if (!token) return null;
    const res = await tryApi<{ user?: UserProfile }>(
      '/api/user/me',
      { headers: { Authorization: `Bearer ${token}` } },
      () => ({ user: localClient.getMe(token) ?? undefined })
    );
    return res.data.user ?? null;
  },

  async login(identifier: string, password: string): Promise<{ token?: string; user?: UserProfile; error?: string }> {
    const res = await tryApi<{ token?: string; user?: UserProfile; error?: string }>(
      '/api/auth/login',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ identifier, password }),
      },
      () => localClient.login(identifier, password)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ورود.' };
    }
    return res.data;
  },

  async register(payload: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }): Promise<{ token?: string; user?: UserProfile; error?: string }> {
    const res = await tryApi<{ token?: string; user?: UserProfile; error?: string }>(
      '/api/auth/register',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      () => localClient.register(payload)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ثبت‌نام.' };
    }
    return res.data;
  },

  async demoLogin(): Promise<{ token?: string; user?: UserProfile; error?: string }> {
    const res = await tryApi<{ token?: string; user?: UserProfile; error?: string }>(
      '/api/auth/demo',
      { method: 'POST' },
      () => localClient.demoLogin()
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ورود آزمایشی.' };
    }
    return res.data;
  },

  async logout(token: string | null): Promise<void> {
    if (!token) return;
    await tryApi(
      '/api/auth/logout',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
      },
      () => {
        localClient.logout(token);
        return { ok: true };
      }
    );
  },

  async updateProfile(
    token: string | null,
    payload: {
      name: string;
      email: string;
      nationalCode: string;
      notificationsEnabled: boolean;
    }
  ): Promise<{ user?: UserProfile; error?: string }> {
    const res = await tryApi<{ user?: UserProfile; error?: string }>(
      '/api/user/profile',
      {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token ?? ''}`,
        },
        body: JSON.stringify(payload),
      },
      () => localClient.updateProfile(token, payload)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ذخیره اطلاعات.' };
    }
    return res.data;
  },

  async toggleWishlist(token: string | null, productId: string): Promise<{ user?: UserProfile; error?: string }> {
    const res = await tryApi<{ user?: UserProfile; error?: string }>(
      '/api/user/wishlist',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token ?? ''}`,
        },
        body: JSON.stringify({ productId }),
      },
      () => localClient.toggleWishlist(token, productId)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در به‌روزرسانی علاقه‌مندی.' };
    }
    return res.data;
  },

  async addAddress(
    token: string | null,
    payload: Omit<Address, 'id' | 'isDefault'> & { isDefault?: boolean }
  ): Promise<{ user?: UserProfile; error?: string }> {
    const res = await tryApi<{ user?: UserProfile; error?: string }>(
      '/api/user/addresses',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token ?? ''}`,
        },
        body: JSON.stringify(payload),
      },
      () => localClient.addAddress(token, payload)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ثبت نشانی.' };
    }
    return res.data;
  },

  async setDefaultAddress(token: string | null, id: string): Promise<{ user?: UserProfile }> {
    const res = await tryApi<{ user?: UserProfile }>(
      `/api/user/addresses/${id}/default`,
      {
        method: 'PATCH',
        headers: { Authorization: `Bearer ${token ?? ''}` },
      },
      () => localClient.setDefaultAddress(token, id)
    );
    return res.data;
  },

  async deleteAddress(token: string | null, id: string): Promise<{ user?: UserProfile }> {
    const res = await tryApi<{ user?: UserProfile }>(
      `/api/user/addresses/${id}`,
      {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token ?? ''}` },
      },
      () => localClient.deleteAddress(token, id)
    );
    return res.data;
  },

  async createTicket(
    token: string | null,
    payload: {
      subject: string;
      category: 'warranty' | 'order' | 'technical';
      orderCode?: string;
      message: string;
    }
  ): Promise<{ user?: UserProfile; error?: string }> {
    const res = await tryApi<{ user?: UserProfile; error?: string }>(
      '/api/user/tickets',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token ?? ''}`,
        },
        body: JSON.stringify(payload),
      },
      () => localClient.createTicket(token, payload)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ثبت تیکت.' };
    }
    return res.data;
  },

  async placeOrder(
    token: string | null,
    payload: {
      items: CartItem[];
      promoCode: string;
      paymentMethod: 'online' | 'cod';
      shippingMethod: ShippingMethodId;
      deliveryDateLabel: string;
      deliveryTimeSlot: string;
      address: Partial<Address>;
    }
  ): Promise<{ order?: Order; user?: UserProfile | null; error?: string }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await tryApi<{ order?: Order; user?: UserProfile | null; error?: string }>(
      '/api/orders',
      {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      },
      () => localClient.placeOrder(token, payload)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ثبت‌نام دوره.' };
    }
    return res.data;
  },

  async getReviews(productId: string): Promise<ProductReview[]> {
    const res = await tryApi<{ reviews?: ProductReview[] }>(
      `/api/reviews/${productId}`,
      undefined,
      () => ({ reviews: localClient.getReviews(productId) })
    );
    return res.data.reviews ?? [];
  },

  async submitReview(
    token: string | null,
    productId: string,
    payload: { author: string; rating: number; comment: string }
  ): Promise<{ reviews?: ProductReview[]; error?: string }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await tryApi<{ reviews?: ProductReview[]; error?: string }>(
      `/api/reviews/${productId}`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      },
      () => localClient.submitReview(token, productId, payload)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ثبت دیدگاه.' };
    }
    return res.data;
  },

  async getArticleComments(articleId: string): Promise<ArticleComment[]> {
    const res = await tryApi<{ comments?: ArticleComment[] }>(
      `/api/article-comments/${articleId}`,
      undefined,
      () => ({ comments: localClient.getArticleComments(articleId) })
    );
    return res.data.comments ?? INITIAL_ARTICLE_COMMENTS[articleId] ?? [];
  },

  async submitArticleComment(
    token: string | null,
    articleId: string,
    payload: { author: string; comment: string }
  ): Promise<{ comments?: ArticleComment[]; error?: string }> {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };
    if (token) headers.Authorization = `Bearer ${token}`;

    const res = await tryApi<{ comments?: ArticleComment[]; error?: string }>(
      `/api/article-comments/${articleId}`,
      {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      },
      () => localClient.submitArticleComment(token, articleId, payload)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ثبت دیدگاه.' };
    }
    return res.data;
  },

  async searchProducts(
    query: string,
    signal?: AbortSignal
  ): Promise<{ results: Product[]; total: number }> {
    const trimmed = query.trim();
    if (!trimmed) return { results: [], total: 0 };

    const res = await tryApi<{ results?: Product[]; total?: number }>(
      `/api/products/search?q=${encodeURIComponent(trimmed)}`,
      signal ? { signal } : undefined,
      () => localClient.searchProducts(trimmed)
    );
    return {
      results: res.data.results ?? [],
      total: Number(res.data.total ?? 0),
    };
  },

  async submitContactMessage(payload: {
    name: string;
    phone: string;
    subject: string;
    message: string;
  }): Promise<{ id?: string; error?: string }> {
    const res = await tryApi<{ id?: string; error?: string }>(
      '/api/contact',
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      },
      () => localClient.submitContactMessage(payload)
    );
    if (res.fromApi && res.status >= 400) {
      return { error: res.data.error || 'خطا در ارسال پیام.' };
    }
    return res.data;
  },
};
