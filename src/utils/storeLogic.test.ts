import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSummary,
  calculateEarnedPoints,
  computeUserTier,
  detectModeFromStorage,
  filterAndSortProducts,
  formatModeStorageLabel,
  normalizeDigits,
  SHIPPING_METHODS,
  validateEmail,
  validateIranMobile,
  type CartItem,
  type Product,
} from './storeLogic';
import { resolveAssetPath } from './assetPath';
import { createLocalStoreClient, type StorageLike } from './browserApi';
import { buildProductGallery } from './gallery';
import { ACADEMY_ASSETS } from '../data/storeInfo';
import {
  getCourseCurriculum,
  GRADUATE_TESTIMONIALS,
  LEARNING_PATH_TRACKS,
} from './courseSyllabus';

const sampleCourses: Product[] = [
  {
    id: 'c1',
    slug: 'lebas-shab-dekolteh',
    name: 'دوره تخصصی لباس شب و دکلته',
    brand: 'تخصصی مزون',
    category: 'shab-aroos',
    categoryLabel: 'لباس شب و عروس',
    price: 8_900_000,
    warranty: 'مدرک فنی و حرفه‌ای',
    stock: 6,
    rating: 5.0,
    reviewCount: 59,
    image: ACADEMY_ASSETS.logo,
    visualType: 'svg-evening',
    shortDesc: 'گن‌دوزی و فنردوزی استاندارد دکلته',
    description: 'توضیحات',
    highlights: ['الگوی بدون پرو'],
    colors: [{ name: 'پکیج استاندارد دوره', hex: '#7E5F54' }],
    specs: [{ label: 'مدرس', value: 'استاد وفا زاهدی' }],
    featured: true,
  },
  {
    id: 'c2',
    slug: 'manto-mezoni-jame',
    name: 'دوره تخصصی مانتودوزی مزونی',
    brand: 'تخصصی مزون',
    category: 'manto',
    categoryLabel: 'مانتو و پالتودوزی',
    price: 6_200_000,
    warranty: 'مدرک فنی و حرفه‌ای',
    stock: 0,
    rating: 4.9,
    reviewCount: 68,
    image: ACADEMY_ASSETS.editorialBrand,
    visualType: 'svg-manto',
    shortDesc: 'دوخت انواع مانتوهای کتی و اداری',
    description: 'توضیحات',
    highlights: ['لایی‌کوبی اصولی'],
    colors: [{ name: 'پکیج استاندارد دوره', hex: '#7E5F54' }],
    specs: [{ label: 'مدرس', value: 'استاد وفا زاهدی' }],
    featured: false,
  },
  {
    id: 'c3',
    slug: 'workshop-yaghe-astin',
    name: 'کارگاه یقه و آستین تمیز',
    brand: 'تکنیک کارگاهی',
    category: 'workshop',
    categoryLabel: 'کارگاه‌های تکمیلی',
    price: 2_100_000,
    warranty: 'گواهینامه کارگاه',
    stock: 15,
    rating: 4.9,
    reviewCount: 62,
    image: ACADEMY_ASSETS.logo,
    visualType: 'svg-workshop',
    shortDesc: 'تکنیک‌های تمیزدوزی ۱۵ مدل یقه',
    description: 'توضیحات',
    highlights: ['رفع کیسه‌افتادن آستین'],
    colors: [{ name: 'پکیج استاندارد دوره', hex: '#7E5F54' }],
    specs: [{ label: 'مدرس', value: 'استاد وفا زاهدی' }],
    featured: true,
  },
];

test('normalizeDigits converts Persian and Arabic numerals to ASCII', () => {
  assert.equal(normalizeDigits('۰۹۱۶۱۲۳۴۵۶۷'), '09161234567');
  assert.equal(normalizeDigits('٠٩٣٦٦٦٢٣٣٣٤'), '09366623334');
});

test('validateIranMobile accepts standard 09xxxxxxxxx in Persian or ASCII', () => {
  assert.equal(validateIranMobile('09366623334'), true);
  assert.equal(validateIranMobile('۰۹۰۵۱۴۹۶۵۹۱'), true);
  assert.equal(validateIranMobile('091234'), false);
  assert.equal(validateIranMobile('08123456789'), false);
});

test('validateEmail validates standard emails', () => {
  assert.equal(validateEmail('negar@wafaacademy.ir'), true);
  assert.equal(validateEmail('invalid-email'), false);
});

test('calculateCartSummary computes tuition subtotal, WAFA10 promo discount, and two course formats', () => {
  assert.equal(SHIPPING_METHODS.length, 2);
  assert.equal(detectModeFromStorage('حضوری (آموزشگاه اهواز)'), 'inperson-ahvaz');
  assert.equal(detectModeFromStorage('مجازی (ویدئو ضبط‌شده)'), 'online-instant');
  assert.equal(formatModeStorageLabel('inperson-ahvaz'), 'حضوری (آموزشگاه اهواز)');

  const singleCourseCart: CartItem[] = [
    {
      productId: 'c3',
      name: 'کارگاه یقه و آستین',
      price: 2_100_000,
      image: ACADEMY_ASSETS.logo,
      visualType: 'svg-workshop',
      colorName: 'پکیج استاندارد دوره',
      quantity: 1,
    },
  ];
  const onlineSummary = calculateCartSummary(singleCourseCart, '', 'online-instant');
  assert.equal(onlineSummary.itemCount, 1);
  assert.equal(onlineSummary.subtotal, 2_100_000);
  assert.equal(onlineSummary.shippingCost, 0);
  assert.equal(onlineSummary.total, 2_100_000);

  const promoSummary = calculateCartSummary(singleCourseCart, 'wafa10', 'inperson-ahvaz');
  assert.equal(promoSummary.promoApplied, true);
  assert.equal(promoSummary.discount, 210_000);
  assert.equal(promoSummary.shippingCost, 0);
  assert.equal(promoSummary.total, 1_890_000);
});

test('filterAndSortProducts filters sewing courses by category, capacity, query, level, and fee range', () => {
  const eveningOnly = filterAndSortProducts(sampleCourses, { category: 'shab-aroos' });
  assert.equal(eveningOnly.length, 1);
  assert.equal(eveningOnly[0].id, 'c1');

  const availableAsc = filterAndSortProducts(sampleCourses, {
    onlyInStock: true,
    sort: 'price-asc',
  });
  assert.deepEqual(
    availableAsc.map((p) => p.id),
    ['c3', 'c1']
  );

  const searchYaghe = filterAndSortProducts(sampleCourses, { query: 'یقه' });
  assert.equal(searchYaghe.length, 1);
  assert.equal(searchYaghe[0].id, 'c3');

  const multiLevelUnder4m = filterAndSortProducts(sampleCourses, {
    brands: ['تخصصی مزون', 'تکنیک کارگاهی'],
    priceRange: 'under-4m',
  });
  assert.equal(multiLevelUnder4m.length, 1);
  assert.equal(multiLevelUnder4m[0].id, 'c3');
});

test('loyalty points and tier computation behave deterministically', () => {
  assert.equal(calculateEarnedPoints(5_000_000), 100);
  assert.equal(computeUserTier(100), 'نقره‌ای');
  assert.equal(computeUserTier(500), 'طلایی');
  assert.equal(computeUserTier(1500), 'پلاتینیوم');
});

test('resolveAssetPath strips leading slash for local subpath hosting', () => {
  assert.equal(
    resolveAssetPath(`/${ACADEMY_ASSETS.logo}`),
    ACADEMY_ASSETS.logo
  );
  assert.equal(
    resolveAssetPath(ACADEMY_ASSETS.editorialBrand),
    ACADEMY_ASSETS.editorialBrand
  );
});

test('createLocalStoreClient persists student auth, enrollments, reviews, comments, search and contact in browser storage', () => {
  const store = new Map<string, string>();
  const mockStorage: StorageLike = {
    getItem: (k) => store.get(k) ?? null,
    setItem: (k, v) => store.set(k, v),
    removeItem: (k) => {
      store.delete(k);
    },
  };

  const client = createLocalStoreClient(mockStorage);

  const demo = client.demoLogin();
  assert.ok(demo.token);
  assert.equal(demo.user?.name, 'نگار شریفی');

  const registered = client.register({
    name: 'سمانه بهرامی',
    phone: '۰۹۱۶۱۲۳۹۹۸۸',
    email: 'samaneh@example.com',
    password: 'secret123',
  });
  assert.ok(registered.token);
  assert.equal(registered.user?.phone, '09161239988');

  const freshClientAfterReload = createLocalStoreClient(mockStorage);
  assert.equal(freshClientAfterReload.getMe(registered.token!)?.email, 'samaneh@example.com');

  const reviewRes = freshClientAfterReload.submitReview(
    registered.token!,
    'nazokdozi-jame-pro',
    { author: 'سمانه', rating: 5, comment: 'آموزش الگوسازی بدون پرو استاد وفا زاهدی عالی بود.' }
  );
  assert.ok(reviewRes.reviews && reviewRes.reviews.length >= 1);
  assert.equal(reviewRes.reviews[0].verified, true);

  const commentRes = freshClientAfterReload.submitArticleComment(
    registered.token!,
    'art-pattern-no-fitting',
    { author: 'سمانه', comment: 'مقاله لقی‌گیری بسیار کاربردی و شفاف بود.' }
  );
  assert.ok(commentRes.comments && commentRes.comments[0].author === 'سمانه');

  // Virtual course enrollment succeeds with name + mobile (no street/city required) and enforces 1 course
  const orderRes = freshClientAfterReload.placeOrder(registered.token!, {
    items: [
      {
        productId: 'nazokdozi-jame-pro',
        name: 'دوره جامع نازک‌دوزی',
        price: 5_800_000,
        image: ACADEMY_ASSETS.logo,
        visualType: 'svg-nazokdozi',
        colorName: 'پکیج استاندارد دوره',
        quantity: 3,
      },
      {
        productId: 'manto-mezoni-jame',
        name: 'دوره مانتودوزی',
        price: 6_200_000,
        image: ACADEMY_ASSETS.editorialBrand,
        visualType: 'svg-manto',
        colorName: 'پکیج استاندارد دوره',
        quantity: 1,
      },
    ],
    promoCode: 'WAFA10',
    paymentMethod: 'cod',
    shippingMethod: 'online-instant',
    deliveryDateLabel: '',
    deliveryTimeSlot: '',
    address: {
      recipient: 'سمانه بهرامی',
      phone: '09161239988',
    },
  });
  assert.ok(orderRes.order?.code.startsWith('WAFA-1405-'));
  assert.equal(orderRes.order?.items.length, 1);
  assert.equal(orderRes.order?.items[0].quantity, 1);
  assert.equal(orderRes.order?.paymentMethod, 'online');
  assert.ok((orderRes.user?.orders.length ?? 0) === 1);

  // In-person Ahvaz enrollment allows studio COD settlement & keeps schedule metadata
  const inPersonOrder = freshClientAfterReload.placeOrder(registered.token!, {
    items: [
      {
        productId: 'manto-mezoni-jame',
        name: 'دوره تخصصی مانتودوزی',
        price: 6_200_000,
        image: ACADEMY_ASSETS.editorialBrand,
        visualType: 'svg-manto',
        colorName: 'پکیج استاندارد دوره',
        quantity: 1,
      },
    ],
    promoCode: '',
    paymentMethod: 'cod',
    shippingMethod: 'inperson-ahvaz',
    deliveryDateLabel: 'روزهای زوج (شنبه و دوشنبه)',
    deliveryTimeSlot: 'شیفت صبح · ۹:۳۰ تا ۱۲:۳۰',
    address: {
      recipient: 'سمانه بهرامی',
      phone: '09161239988',
    },
  });
  assert.equal(inPersonOrder.order?.shippingMethod, 'inperson-ahvaz');
  assert.equal(inPersonOrder.order?.paymentMethod, 'cod');

  const searchRes = freshClientAfterReload.searchProducts('نازک‌دوزی');
  assert.ok(searchRes.total >= 1);

  const contactRes = freshClientAfterReload.submitContactMessage({
    name: 'زهرا',
    phone: '09169998877',
    subject: 'مشاوره ثبت‌نام حضوری اهواز',
    message: 'سلام، زمان شروع ترم جدید کلاس مانتودوزی حضوری چه روزی است؟',
  });
  assert.ok(contactRes.id?.startsWith('cnt_'));
});

test('buildProductGallery builds 4 visual slides for each academy course', () => {
  const slides = buildProductGallery(sampleCourses[0]);
  assert.equal(slides.length, 4);
  assert.equal(slides[0].visualType, 'svg-evening');
  assert.ok(slides.some((s) => s.image === ACADEMY_ASSETS.logo));
});

test('getCourseCurriculum returns category-specific syllabus modules, tools, and audience', () => {
  const curriculum = getCourseCurriculum(sampleCourses[0]);
  assert.ok(curriculum.modules.length >= 2);
  assert.ok(curriculum.requiredTools.length >= 2);
  assert.ok(curriculum.targetAudience.length >= 2);
  assert.equal(LEARNING_PATH_TRACKS.length, 3);
  assert.equal(GRADUATE_TESTIMONIALS.length, 3);
});
