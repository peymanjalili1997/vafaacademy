import type { Product, ProductCategory, ProductReview } from '../utils/storeLogic';
export { ARTICLES, INITIAL_ARTICLE_COMMENTS } from './articles';
import { ACADEMY_ASSETS } from './storeInfo';

export const HERO_IMAGE = ACADEMY_ASSETS.logo;

const COURSE_IMAGES = {
  nazokdozi: '/src/assets/images/course_nazokdozi_1797863434435.jpg',
  manto: '/src/assets/images/course_manto_palto_1797863438476.jpg',
  evening: '/src/assets/images/course_evening_bridal_1797863437602.jpg',
  pattern: '/src/assets/images/course_pattern_drafting_1797863436985.jpg',
  beadwork: '/src/assets/images/course_beadwork_jewelry_1797863438806.jpg',
  kids: '/src/assets/images/course_kids_apparel_1797863439131.jpg',
} as const;

export const CATEGORY_ITEMS = [
  { id: 'all', label: 'همه دوره‌ها', subtitle: '۱۸ دوره تخصصی' },
  { id: 'nazokdozi', label: 'نازک‌دوزی جامع', subtitle: 'پایه تا حرفه‌ای' },
  { id: 'manto', label: 'مانتو و پالتودوزی', subtitle: 'مزونی و اداری' },
  { id: 'shab-aroos', label: 'لباس شب و عروس', subtitle: 'دکلته و گن‌دوزی' },
  { id: 'olgoosazi', label: 'الگوسازی پیشرفته', subtitle: 'متریک و مولر' },
  { id: 'javaherdozi', label: 'جواهردوزی لباس', subtitle: 'پنل و منجوق‌دوزی' },
  { id: 'koodak', label: 'لباس کودک', subtitle: 'الگو و دوخت ظریف' },
  { id: 'workshop', label: 'کارگاه‌های تکمیلی', subtitle: 'یقه، آستین و اتو' },
] as const;

interface CompactSeed {
  id: string;
  name: string;
  brand: string;
  category: ProductCategory;
  categoryLabel: string;
  price: number;
  originalPrice?: number;
  warranty: string;
  stock: number;
  rating: number;
  reviewCount: number;
  image: string;
  visualType: Product['visualType'];
  shortDesc: string;
  description: string;
  highlights: string[];
  colors: { name: string; hex: string }[];
  storages?: string[];
  specs: { label: string; value: string }[];
  featured?: boolean;
  isNew?: boolean;
}

function buildProduct(seed: CompactSeed): Product {
  return {
    id: seed.id,
    slug: seed.id,
    name: seed.name,
    brand: seed.brand,
    category: seed.category,
    categoryLabel: seed.categoryLabel,
    price: seed.price,
    originalPrice: seed.originalPrice,
    warranty: seed.warranty,
    stock: seed.stock,
    rating: seed.rating,
    reviewCount: seed.reviewCount,
    image: seed.image,
    visualType: seed.visualType,
    shortDesc: seed.shortDesc,
    description: seed.description,
    highlights: seed.highlights,
    colors: seed.colors,
    storages: seed.storages,
    specs: seed.specs,
    featured: seed.featured,
    isNew: seed.isNew,
  };
}

const DEFAULT_PACKAGES = [
  { name: 'پکیج استاندارد دوره', hex: '#7E5F54' },
  { name: 'پکیج VIP با رفع اشکال خصوصی', hex: '#C8B5A8' },
];

const DEFAULT_MODES = ['مجازی (ویدئو ضبط‌شده)', 'حضوری (آموزشگاه اهواز)'];

const SEEDS: CompactSeed[] = [
  // ==================== 1. NAZOKDOZI (3 courses) ====================
  {
    id: 'nazokdozi-jame-pro',
    name: 'دوره جامع نازک‌دوزی از صفر تا بازار کار',
    brand: 'مقدماتی تا حرفه‌ای',
    category: 'nazokdozi',
    categoryLabel: 'نازک‌دوزی جامع',
    price: 5_800_000,
    originalPrice: 6_900_000,
    warranty: 'مدرک رسمی فنی و حرفه‌ای + پشتیبانی دائمی',
    stock: 12,
    rating: 4.9,
    reviewCount: 84,
    image: COURSE_IMAGES.nazokdozi,
    visualType: 'image',
    shortDesc: 'آموزش اندازه‌گیری، رسم الگوی بدون پرو و دوخت تمیز شومیز، دامن و شلوار.',
    description:
      'کامل‌ترین دوره پایه برای شروع اصولی خیاطی از صفر؛ شامل شناخت چرخ، الگوسازی بالاتنه بدون پرو، انواع یقه، دامن و شلوار به شیوه کاربردی.',
    highlights: [
      'رسم الگوی پایه بدون پرو و رفع ایرادات اندامی',
      'دوخت شومیز، ۶ مدل دامن و شلوار اندامی',
      'آمادگی آزمون رسمی فنی و حرفه‌ای + پشتیبانی مستقیم',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۳۲ جلسه (۵۶ ساعت)' },
      { label: 'پیش‌نیاز', value: 'شروع از صفر' },
    ],
    featured: true,
    isNew: true,
  },
  {
    id: 'nazokdozi-feshorde-atelier',
    name: 'نازک‌دوزی فشرده مزونی',
    brand: 'مقدماتی تا حرفه‌ای',
    category: 'nazokdozi',
    categoryLabel: 'نازک‌دوزی جامع',
    price: 4_400_000,
    originalPrice: 5_100_000,
    warranty: 'گواهی پایان دوره آکادمی + ۶ ماه پشتیبانی',
    stock: 9,
    rating: 4.8,
    reviewCount: 41,
    image: COURSE_IMAGES.nazokdozi,
    visualType: 'image',
    shortDesc: 'تسلط سریع بر برش دقیق، لایی‌کوبی و دوخت تمیز ویژه شاغلین.',
    description:
      'تدوین‌شده برای یادگیری فشرده نکات بازار کار، برش تمیز، لایی‌کوبی و دوخت بی‌نقص زیپ و سجاف در زمان کوتاه.',
    highlights: [
      'اتوکشی اصولی حین دوخت برای ایستایی مزونی',
      'اجرای تمیز سجاف، زیپ مخفی و برش عصایی',
      'رفع افتادگی سرشانه و کشیدگی حلقه آستین',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۱۸ جلسه فشرده' },
      { label: 'پیش‌نیاز', value: 'نیاز ندارد' },
    ],
  },
  {
    id: 'shalvar-andami-exact',
    name: 'دوره تخصصی شلواردوزی اندامی و کلاسی',
    brand: 'تخصصی مزون',
    category: 'nazokdozi',
    categoryLabel: 'نازک‌دوزی جامع',
    price: 2_950_000,
    warranty: 'گواهینامه آکادمی + پشتیبانی دائمی',
    stock: 15,
    rating: 4.9,
    reviewCount: 53,
    image: COURSE_IMAGES.nazokdozi,
    visualType: 'image',
    shortDesc: 'الگوسازی دقیق فاق شلوار راسته، بگ و کلاسیک بدون چروک.',
    description:
      'محاسبه علمی عمق فاق، تنظیم خط اتو و دوخت تمیز نقاب زیپ، جیب فیلتاب و کمر جدا برای انواع اندام‌ها.',
    highlights: [
      'اندازه‌گیری دقیق فاق و حذف چروک پشت ران',
      'دوخت کامل جیب فیلتاب، پل و نقاب زیپ',
      'الگوسازی شلوار راسته، بگ و کلاسیک اداری',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۱۰ جلسه عملی' },
      { label: 'پیش‌نیاز', value: 'آشنایی با چرخ' },
    ],
  },

  // ==================== 2. MANTO & PALTO (3 courses) ====================
  {
    id: 'manto-mezoni-jame',
    name: 'مانتودوزی مزونی و اداری با تکنیک لایی‌کوبی',
    brand: 'تخصصی مزون',
    category: 'manto',
    categoryLabel: 'مانتو و پالتودوزی',
    price: 6_200_000,
    originalPrice: 7_200_000,
    warranty: 'مدرک فنی و حرفه‌ای مانتودوز + پشتیبانی دائمی',
    stock: 10,
    rating: 4.9,
    reviewCount: 68,
    image: COURSE_IMAGES.manto,
    visualType: 'image',
    shortDesc: 'دوخت مانتوهای کتی، کیمونو و رگلان همراه با یقه انگلیسی و آرشال.',
    description:
      'آموزش کامل طراحی و دوخت مانتوهای ژورنالی با تن‌خور مزونی، شناخت لایی پرشین و حریر، جیب فیلتاب و آسترکشی.',
    highlights: [
      'یقه انگلیسی، بلیزر، آرشال و ب ب با دوخت تمیز',
      'الگوی آستین کتی دوتیکه، کیمونو و رگلان',
      'تنظیم آزادی الگو برای کرپ، کتان و لینن',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۲۴ جلسه کارگاهی' },
      { label: 'پیش‌نیاز', value: 'نازک‌دوزی پایه' },
    ],
    featured: true,
    isNew: true,
  },
  {
    id: 'blazer-kot-shalvar',
    name: 'کت و بلیزر زنانه با آسترکشی صنعتی',
    brand: 'تخصصی مزون',
    category: 'manto',
    categoryLabel: 'مانتو و پالتودوزی',
    price: 5_400_000,
    warranty: 'گواهینامه تخصصی آکادمی + پشتیبانی دائمی',
    stock: 8,
    rating: 4.9,
    reviewCount: 37,
    image: COURSE_IMAGES.manto,
    visualType: 'image',
    shortDesc: 'زیرسازی کت، آستین دوتیکه، جیب پاکتی و آسترکشی بدون کشیدگی.',
    description:
      'آموزش اصول زیرسازی کت رسمی، نصب لایه فرانسه و زانفیکس، اپل‌گذاری و دوخت مخفی آستر با تن‌خور استاندارد مزونی.',
    highlights: [
      'لایی‌کوبی پیش‌سینه و فرم‌دهی سرشانه کت',
      'آسترکشی مخفی و تمیز بدون کشیدگی',
      'اجرای چاک پشت کت و سرآستین دکمه‌خور',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۱۶ جلسه تخصصی' },
      { label: 'پیش‌نیاز', value: 'نازک‌دوزی پایه' },
    ],
  },
  {
    id: 'zakhimdozi-palto-kapshan',
    name: 'ضخیم‌دوزی پالتو، بارانی و ترنچ‌کت',
    brand: 'پیشرفته',
    category: 'manto',
    categoryLabel: 'مانتو و پالتودوزی',
    price: 5_900_000,
    originalPrice: 6_800_000,
    warranty: 'مدرک فنی و حرفه‌ای + پشتیبانی دائمی',
    stock: 7,
    rating: 4.8,
    reviewCount: 29,
    image: COURSE_IMAGES.manto,
    visualType: 'image',
    shortDesc: 'دوخت فوتر، کشمیر و بارانی همراه با تودوزی دقیق و آستر کامل.',
    description:
      'کنترل ضخامت درزهای فوتر و کشمیر، نصب اپل و لایی مویی و اجرای کامل جزئیات پالتو و ترنچ‌کت.',
    highlights: [
      'مدیریت درزهای ضخیم فوتر و کشمیر',
      'دوخت ترنچ‌کت، نقاب پشت و کمربند مچ',
      'فرم‌دهی بخار روی یقه و سینه پالتو',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۲۰ جلسه عملی' },
      { label: 'پیش‌نیاز', value: 'نازک‌دوزی جامع' },
    ],
  },

  // ==================== 3. SHAB & AROOS (3 courses) ====================
  {
    id: 'lebas-shab-dekolteh',
    name: 'لباس شب، دکلته و گن‌دوزی استاندارد',
    brand: 'تخصصی مزون',
    category: 'shab-aroos',
    categoryLabel: 'لباس شب و عروس',
    price: 8_900_000,
    originalPrice: 10_400_000,
    warranty: 'مدرک تخصصی لباس شب + پشتیبانی مادام‌العمر',
    stock: 6,
    rating: 5.0,
    reviewCount: 59,
    image: COURSE_IMAGES.evening,
    visualType: 'image',
    shortDesc: 'الگوی دکلته، فنردوزی، کاپ‌گذاری و دوخت دامن‌های ماهی و کلوش.',
    description:
      'آموزش حرفه‌ای کرسه‌دوزی و گن داخلی بدون پیچش، انتخاب فنر مناسب و دوخت تمیز پارچه‌های ساتن، تور و دانتل.',
    highlights: [
      'لقی‌گیری ۱۰۰٪ بالاتنه دکلته بدون ریزش',
      'نصب کاپ و فنردوزی استاندارد و باکس‌دوزی',
      'برش دامن ماهی، کلوش دنباله‌دار و چاک مجلسی',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۲۶ جلسه تخصصی' },
      { label: 'پیش‌نیاز', value: 'نازک‌دوزی جامع' },
    ],
    featured: true,
    isNew: true,
  },
  {
    id: 'lebas-aroos-molaj',
    name: 'طراحی و دوخت لباس عروس (کرسه و مولاژ)',
    brand: 'پیشرفته',
    category: 'shab-aroos',
    categoryLabel: 'لباس شب و عروس',
    price: 11_800_000,
    originalPrice: 13_500_000,
    warranty: 'مدرک تخصصی لباس عروس + پشتیبانی مستقیم',
    stock: 5,
    rating: 5.0,
    reviewCount: 34,
    image: COURSE_IMAGES.evening,
    visualType: 'image',
    shortDesc: 'بالاتنه شیشه‌ای، کرسه‌دوزی، مولاژ روی مانکن و ساخت ژپون عروس.',
    description:
      'آموزش صفر تا صد لباس عروس با استاندارد مزون‌های لوکس؛ بالاتنه تور باکس‌دار، فنردوزی مخفی و مولاژ مستقیم روی مانکن.',
    highlights: [
      'کرسه‌دوزی بندخور پشت و بالاتنه شیشه‌ای',
      'مولاژ دراپه و چین‌سوزنی روی مانکن',
      'ساخت ژپون، دنباله و تور سر عروس',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۳۰ جلسه پیشرفته' },
      { label: 'پیش‌نیاز', value: 'دوره لباس شب' },
    ],
    featured: true,
  },
  {
    id: 'drape-kesh-evening',
    name: 'دراپه و برش‌های خاص پارچه‌های کشی',
    brand: 'روش مولر و متریک',
    category: 'shab-aroos',
    categoryLabel: 'لباس شب و عروس',
    price: 4_800_000,
    warranty: 'گواهینامه رسمی آکادمی + پشتیبانی دائمی',
    stock: 11,
    rating: 4.8,
    reviewCount: 23,
    image: COURSE_IMAGES.evening,
    visualType: 'image',
    shortDesc: 'اجرای مدل‌های گره‌ای، یک‌شانه و دراپه بدون افتادگی و پیچش.',
    description:
      'اوازمان‌دهی اصولی برای پیلی‌های ظریف روی کمر و سینه و محاسبه ضریب کشش پارچه‌های لمه و ریون.',
    highlights: [
      'انتقال پنس و طراحی دراپه‌های نامتقارن',
      'محاسبه ضریب کشش لباس‌های چسبان',
      'دوخت تمیز برش‌های کات‌اوت مجلسی',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۱۲ جلسه تخصصی' },
      { label: 'پیش‌نیاز', value: 'الگوی بالاتنه' },
    ],
  },

  // ==================== 4. OLGOOSAZI (3 courses) ====================
  {
    id: 'muller-advanced-pattern',
    name: 'الگوسازی پیشرفته به متد مولر آلمان',
    brand: 'روش مولر و متریک',
    category: 'olgoosazi',
    categoryLabel: 'الگوسازی پیشرفته',
    price: 6_500_000,
    originalPrice: 7_600_000,
    warranty: 'مدرک تخصصی الگوساز + جدول سایز آکادمی',
    stock: 8,
    rating: 4.9,
    reviewCount: 47,
    image: COURSE_IMAGES.pattern,
    visualType: 'image',
    shortDesc: 'دقیق‌ترین متد علمی طراحی الگو برای اندام‌های خاص بدون نیاز به پرو.',
    description:
      'تدریس متد مولر آلمان با فرمول‌های بومی‌سازی‌شده برای اندام خانم‌های ایرانی جهت دقت حداکثری در سینه، سرشانه و آستین.',
    highlights: [
      'رسم الگوی بالاتنه، آستین و شلوار با دقت بالا',
      'اصلاح ایرادات قوز پشت و شانه‌های نامتقارن',
      'آماده‌سازی الگو برای برش سری و مزون',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۲۰ جلسه تئوری و عملی' },
      { label: 'پیش‌نیاز', value: 'نازک‌دوزی پایه' },
    ],
    featured: true,
    isNew: true,
  },
  {
    id: 'metric-andami-pattern',
    name: 'الگوسازی متریک و گریدینگ سایزبندی',
    brand: 'روش مولر و متریک',
    category: 'olgoosazi',
    categoryLabel: 'الگوسازی پیشرفته',
    price: 4_900_000,
    warranty: 'گواهینامه رسمی آکادمی + پشتیبانی دائمی',
    stock: 13,
    rating: 4.8,
    reviewCount: 31,
    image: COURSE_IMAGES.pattern,
    visualType: 'image',
    shortDesc: 'گریدینگ سایز ۳۶ تا ۵۲ و چیدمان اقتصادی الگو ویژه تولیدی‌ها.',
    description:
      'آموزش تبدیل یک الگوی تائیدشده به سایزبندی کامل استاندارد و کاهش پرت پارچه در برش کارگاهی.',
    highlights: [
      'جدول سایزبندی بومی پوشاک زنانه ایرانی',
      'گریدینگ بالاتنه، آستین، دامن و شلوار',
      'بهینه‌سازی مصرف پارچه در برش انبوه',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۱۴ جلسه کاربردی' },
      { label: 'پیش‌نیاز', value: 'الگوسازی پایه' },
    ],
  },
  {
    id: 'khalaghiyat-model-sazi',
    name: 'مدل‌سازی ژورنالی و تحلیل الگوهای پیچیده',
    brand: 'پیشرفته',
    category: 'olgoosazi',
    categoryLabel: 'الگوسازی پیشرفته',
    price: 3_800_000,
    warranty: 'گواهینامه آکادمی + گروه تحلیل ژورنال',
    stock: 16,
    rating: 4.9,
    reviewCount: 42,
    image: COURSE_IMAGES.pattern,
    visualType: 'image',
    shortDesc: 'تبدیل عکس مدل‌های ژورنالی به الگوی دقیق همراه با برش و پیلی.',
    description:
      'تحلیل و اجرای ۲۵ مدل ژورنالی محبوب شامل آستین‌های فانتزی، یقه‌های نامتقارن و انتقال پنس.',
    highlights: [
      'انتقال پنس به خطوط برش و طراحی دلخواه',
      'اجرای آستین‌های لاله‌ای، پفی و گره‌ای',
      'تحلیل یقه‌ها و برش‌های نامتقارن ژورنالی',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۱۲ جلسه تحلیل مدل' },
      { label: 'پیش‌نیاز', value: 'الگوی بالاتنه' },
    ],
  },

  // ==================== 5. JAVAHERDOZI (2 courses) ====================
  {
    id: 'javaherdozi-modern-atelier',
    name: 'جواهردوزی مدرن، پنل مانتو و لباس مجلسی',
    brand: 'تکنیک کارگاهی',
    category: 'javaherdozi',
    categoryLabel: 'جواهردوزی لباس',
    price: 3_600_000,
    originalPrice: 4_300_000,
    warranty: 'مدرک جواهردوزی آکادمی + راهنمای متریال',
    stock: 14,
    rating: 4.9,
    reviewCount: 55,
    image: COURSE_IMAGES.beadwork,
    visualType: 'image',
    shortDesc: 'کار با کارگاه، دوخت پولک، منجوق، ملیله و ساخت اپلیکه و پنل لوکس.',
    description:
      'آموزش انتقال طرح روی حریر و کرپ، دوخت سنگ و منجوق با ظرافت بالا و تثبیت مقاوم در شستشو.',
    highlights: [
      '۱۸ تکنیک دوخت پایه و برجسته جواهردوزی',
      'طراحی پنل سرآستین، یقه و سنجاق‌سینه',
      'گره‌زدن مخفی پشت کار برای ظرافت و دوام',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۱۴ جلسه کلوزآپ' },
      { label: 'پیش‌نیاز', value: 'نیاز ندارد' },
    ],
    featured: true,
  },
  {
    id: 'tambour-beading-luxury',
    name: 'تنبوردوزی (قلاب‌بافی جواهر) روی تور',
    brand: 'پیشرفته',
    category: 'javaherdozi',
    categoryLabel: 'جواهردوزی لباس',
    price: 4_200_000,
    warranty: 'گواهینامه تخصصی آکادمی + پشتیبانی',
    stock: 9,
    rating: 4.8,
    reviewCount: 21,
    image: COURSE_IMAGES.beadwork,
    visualType: 'image',
    shortDesc: 'تکنیک فرانسوی دوخت پرسرعت منجوق و پولک روی تور لباس شب.',
    description:
      'آموزش کنترل قلاب تنبور و تغذیه مهره از زیر کارگاه برای تزئین سریع و تمیز لباس شب و عروس.',
    highlights: [
      'کار با قلاب تنبور و نخ‌های نامرئی مقاوم',
      'زنجیره‌دوزی ظریف روی تور و حریر',
      'دوخت پیوسته پولک و منجوق با سرعت بالا',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۱۰ جلسه کلوزآپ' },
      { label: 'پیش‌نیاز', value: 'جواهردوزی پایه' },
    ],
  },

  // ==================== 6. KOODAK (2 courses) ====================
  {
    id: 'lebas-koodak-nojavan',
    name: 'طراحی و دوخت لباس کودک و نوجوان',
    brand: 'مقدماتی تا حرفه‌ای',
    category: 'koodak',
    categoryLabel: 'لباس کودک',
    price: 3_950_000,
    originalPrice: 4_600_000,
    warranty: 'مدرک رسمی فنی و حرفه‌ای + پشتیبانی دائمی',
    stock: 12,
    rating: 4.9,
    reviewCount: 38,
    image: COURSE_IMAGES.kids,
    visualType: 'image',
    shortDesc: 'الگوسازی ۱ تا ۱۴ سال و دوخت پیراهن پرنسسی با آستر نخی ضدحساسیت.',
    description:
      'آموزش جدول سایز کودک، دوخت تمیز دامن‌های پفی بدون زبری درز، سارافون و ست مادر و دختر.',
    highlights: [
      'آسترکشی کامل نخی و مخفی‌کردن درزها',
      'دوخت پیراهن تولد، سارافون و شومیز کودک',
      'اجرای دامن‌های چندطبقه و پاپیون دکوراتیو',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۱۶ جلسه جامع' },
      { label: 'پیش‌نیاز', value: 'شروع از پایه' },
    ],
  },
  {
    id: 'baby-cotton-set',
    name: 'کارگاه دوخت سیسمونی و ست نوزاد',
    brand: 'تکنیک کارگاهی',
    category: 'koodak',
    categoryLabel: 'لباس کودک',
    price: 2_450_000,
    warranty: 'گواهینامه کارگاه آکادمی وفا',
    stock: 18,
    rating: 4.8,
    reviewCount: 27,
    image: COURSE_IMAGES.kids,
    visualType: 'image',
    shortDesc: 'دوخت قنداق فرنگی، تشک گارددار و سرهمی نخی بدون نیاز به سردوز.',
    description:
      'دوره کاربردی دوخت ست‌های نوزادی با الیاف طبیعی ضدآلرژی و الگوهای آماده چاپ.',
    highlights: [
      'انتخاب پارچه‌های نخ‌پنبه و ضدحساسیت',
      'نواراریب‌دوزی تمیز تشک و لحاف نوزاد',
      'دوخت سرهمی و بادی بدون سردوز صنعتی',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۸ جلسه عملی' },
      { label: 'پیش‌نیاز', value: 'نیاز ندارد' },
    ],
  },

  // ==================== 7. WORKSHOPS (2 courses) ====================
  {
    id: 'workshop-yaghe-astin',
    name: 'کارگاه تکنیک دوخت تمیز، ۱۵ یقه و آستین',
    brand: 'تکنیک کارگاهی',
    category: 'workshop',
    categoryLabel: 'کارگاه‌های تکمیلی',
    price: 2_100_000,
    originalPrice: 2_600_000,
    warranty: 'گواهینامه کارگاه + دسترسی مادام‌العمر',
    stock: 20,
    rating: 4.9,
    reviewCount: 62,
    image: COURSE_IMAGES.nazokdozi,
    visualType: 'image',
    shortDesc: 'رفع چروک حلقه آستین و دوخت تمیز بلیطی، سجاف و انواع یقه.',
    description:
      'تمام قلق‌های ظریف مزونی برای تمیزی پشت کار، تیزی گوشه‌های یقه و نشستن بی‌نقص تاج آستین.',
    highlights: [
      'رفع کیسه‌افتادن زیر حلقه آستین و سرشانه',
      'دوخت بلیطی مچ، بندینک و جادکمه پارچه‌ای',
      'اتوکشی و پاک‌دوزی پارچه‌های حریر و کرپ',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۸ جلسه متمرکز' },
      { label: 'پیش‌نیاز', value: 'آشنایی با دوخت' },
    ],
    isNew: true,
  },
  {
    id: 'mezon-business-launch',
    name: 'کارگاه راه‌اندازی مزون و قیمت‌گذاری',
    brand: 'تخصصی مزون',
    category: 'workshop',
    categoryLabel: 'کارگاه‌های تکمیلی',
    price: 2_650_000,
    warranty: 'جزوه نرخ‌گذاری + مشاوره برندینگ آکادمی',
    stock: 15,
    rating: 4.9,
    reviewCount: 39,
    image: COURSE_IMAGES.manto,
    visualType: 'image',
    shortDesc: 'فرمول اجرت دوخت، عکاسی مینیمال پوشاک و جذب سفارش مزون.',
    description:
      'نقشه راه تبدیل مهارت دوخت به درآمد پایدار بر اساس تجربیات ۱۲ ساله مدیریت مزون استاد وفا زاهدی.',
    highlights: [
      'فرمول محاسبه دستمزد مانتو، شومیز و لباس شب',
      'عکاسی روشن و تمیز از نمونه‌کارهای مزون',
      'مدیریت زمان پرو و قرارداد تحویل سفارش',
    ],
    colors: DEFAULT_PACKAGES,
    storages: DEFAULT_MODES,
    specs: [
      { label: 'مدرس', value: 'استاد وفا زاهدی' },
      { label: 'مدت دوره', value: '۶ جلسه مسترکلاس' },
      { label: 'پیش‌نیاز', value: 'همه هنرجویان' },
    ],
  },
];

export const PRODUCTS: Product[] = SEEDS.map(buildProduct);

export const INITIAL_REVIEWS: Record<string, ProductReview[]> = {
  'nazokdozi-jame-pro': [
    {
      id: 'rev-1',
      author: 'مریم موسوی',
      rating: 5,
      date: '۱۴۰۵/۰۹/۲۱',
      comment:
        'من با صفرِ صفر وارد دوره نازک‌دوزی خانم زاهدی شدم و الان برای تمام خانواده و دوستان مانتو و شومیز می‌دوزم. بیان صبورانه و الگوهای بدون پرو واقعاً معجزه می‌کنه.',
      verified: true,
    },
    {
      id: 'rev-2',
      author: 'زهرا حیدری',
      rating: 5,
      date: '۱۴۰۵/۰۹/۱۲',
      comment:
        'توضیحات رفع اشکال در گروه پشتیبانی و دقت در آموزش اتوکشی باعث شد کیفیت دوختم اصلاً با قبل قابل مقایسه نباشه.',
      verified: true,
    },
  ],
  'manto-mezoni-jame': [
    {
      id: 'rev-3',
      author: 'الهام کاظمی',
      rating: 5,
      date: '۱۴۰۵/۰۹/۱۹',
      comment:
        'بعد از دوره مانتودوزی حضوری در اهواز، اولین سری مانتوهای کتی مزونم رو برای فروش گذاشتم و همه‌شون فروش رفتن. خدا خیرتون بده استاد.',
      verified: true,
    },
  ],
  'lebas-shab-dekolteh': [
    {
      id: 'rev-4',
      author: 'شیما صالحی',
      rating: 5,
      date: '۱۴۰۵/۰۹/۱۵',
      comment:
        'بخش فنردوزی و کاپ‌گذاری دکلته فوق‌العاده دقیق و واضح تدریس شده. قبلاً همیشه بالاتنه دکلته می‌چرخید ولی با متد خانم زاهدی کاملاً فیکس می‌شینه.',
      verified: true,
    },
  ],
  'muller-advanced-pattern': [
    {
      id: 'rev-5',
      author: 'نرگس فرهادی',
      rating: 5,
      date: '۱۴۰۵/۰۹/۰۸',
      comment:
        'فرمول‌های متد مولر رو خیلی ساده و کاربردی توضیح دادن؛ الان بدون نیاز به پرو مکرر برای مشتری‌هام الگو می‌کشم.',
      verified: true,
    },
  ],
};
