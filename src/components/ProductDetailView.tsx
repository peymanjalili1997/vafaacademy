import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Award,
  Check,
  ChevronDown,
  ChevronLeft,
  Clock,
  GraduationCap,
  Heart,
  Layers,
  RotateCcw,
  ShieldCheck,
  Star,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  formatToman,
  toPersianDigits,
  type Product,
  type ProductCategory,
  type ProductReview,
} from '../utils/storeLogic';
import { getCourseCurriculum } from '../utils/courseSyllabus';
import { ACADEMY_ASSETS, INSTRUCTOR_INFO } from '../data/storeInfo';
import { resolveAssetPath } from '../utils/assetPath';
import { ProductVisual } from './ProductVisual';

interface ProductDetailViewProps {
  product: Product;
  relatedProducts: Product[];
  reviews: ProductReview[];
  isWishlisted: boolean;
  onNavigateHome: () => void;
  onNavigateShop: (category?: ProductCategory) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: Product, colorName: string, storage?: string) => void;
  onToggleWishlist: (productId: string) => void;
  onSubmitReview: (
    productId: string,
    author: string,
    rating: number,
    comment: string
  ) => Promise<string | null>;
}

export const ProductDetailView: React.FC<ProductDetailViewProps> = ({
  product,
  relatedProducts,
  reviews,
  isWishlisted,
  onNavigateHome,
  onNavigateShop,
  onSelectProduct,
  onAddToCart,
  onToggleWishlist,
  onSubmitReview,
}) => {
  const [selectedPackage, setSelectedPackage] = useState(
    product.colors[0]?.name ?? 'پکیج استاندارد دوره'
  );
  const [selectedMode, setSelectedMode] = useState<string | undefined>(product.storages?.[0]);
  const [openModuleId, setOpenModuleId] = useState<string | null>('mod-1');
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);

  const [authorName, setAuthorName] = useState('');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [reviewError, setReviewError] = useState<string | null>(null);
  const [reviewSaved, setReviewSaved] = useState(false);

  const curriculum = useMemo(() => getCourseCurriculum(product), [product]);

  const discountPercent =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  useEffect(() => {
    setSelectedPackage(product.colors[0]?.name ?? 'پکیج استاندارد دوره');
    setSelectedMode(product.storages?.[0]);
    setOpenModuleId(curriculum.modules[0]?.id ?? 'mod-1');
    setLightboxOpen(false);
    setZoomLevel(1);
    setReviewError(null);
    setReviewSaved(false);
  }, [product, curriculum.modules]);

  useEffect(() => {
    if (!lightboxOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxOpen(false);
      } else if (e.key === '+' || e.key === '=') {
        setZoomLevel((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))));
      } else if (e.key === '-') {
        setZoomLevel((z) => Math.max(1, Number((z - 0.25).toFixed(2))));
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightboxOpen]);

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError(null);
    setReviewSaved(false);
    const err = await onSubmitReview(product.id, authorName, rating, comment);
    if (err) {
      setReviewError(err);
    } else {
      setAuthorName('');
      setComment('');
      setRating(5);
      setReviewSaved(true);
    }
  };

  const handleEnroll = () => {
    if (product.stock <= 0) return;
    onAddToCart(product, selectedPackage, selectedMode);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 pt-4 sm:pt-6 pb-12 lg:pb-16">
      {/* Minimal Breadcrumb */}
      <nav
        aria-label="مسیر صفحه"
        className="flex items-center gap-1.5 text-xs text-zinc-500 mb-6 sm:mb-8 overflow-x-auto no-scrollbar whitespace-nowrap"
      >
        <button
          type="button"
          onClick={onNavigateHome}
          className="hover:text-[#5E443B] transition-colors cursor-pointer"
        >
          خانه
        </button>
        <ChevronLeft className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={() => onNavigateShop()}
          className="hover:text-[#5E443B] transition-colors cursor-pointer"
        >
          دوره‌ها
        </button>
        <ChevronLeft className="w-3.5 h-3.5 text-zinc-400 shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={() => onNavigateShop(product.category)}
          className="text-[#5E443B] font-medium hover:text-[#231F1E] transition-colors cursor-pointer"
        >
          {product.categoryLabel}
        </button>
      </nav>

      {/* Editorial Hero Split — Open canvas, single real photo, zero nested boxes */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 lg:gap-12 items-start pb-8 sm:pb-14 border-b border-[#E6DFD6]">
        {/* Single Real Course Photograph (first on mobile, sticky right side on desktop RTL) */}
        <div className="lg:col-span-6 lg:order-1 lg:sticky lg:top-28">
          <div className="relative aspect-[16/10] sm:aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#EAE6DF] group">
            <button
              type="button"
              onClick={() => {
                setZoomLevel(1);
                setLightboxOpen(true);
              }}
              aria-label={`بزرگ‌نمایی تصویر ${product.name}`}
              className="w-full h-full block cursor-zoom-in focus-visible:outline-2 focus-visible:outline-[#7E5F54]"
            >
              <ProductVisual
                visualType={product.visualType}
                image={product.image}
                alt={product.name}
                className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500"
              />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomLevel(1);
                setLightboxOpen(true);
              }}
              aria-label="مشاهده تصویر در اندازه بزرگ"
              className="absolute bottom-3 left-3 w-9 h-9 rounded-xl bg-white/85 hover:bg-white text-[#231F1E] flex items-center justify-center backdrop-blur-xs transition-opacity opacity-90 sm:opacity-0 sm:group-hover:opacity-100 cursor-pointer"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Calm Course Header & Inline Enrollment Controls */}
        <div className="lg:col-span-6 lg:order-2 space-y-6">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#7E5F54]">
              <span className="font-semibold">{product.categoryLabel}</span>
              <span className="text-[#C8B5A8]" aria-hidden="true">·</span>
              <span className="text-zinc-500">{product.brand}</span>
              <span className="text-[#C8B5A8]" aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1 tabular-nums text-[#231F1E]">
                <Star className="w-3.5 h-3.5 text-[#7E5F54] fill-current" />
                {toPersianDigits(product.rating)}
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-[32px] font-extrabold text-[#231F1E] leading-[1.35] text-balance">
              {product.name}
            </h1>

            <p className="text-sm text-zinc-600 leading-relaxed max-w-xl">
              {product.shortDesc}
            </p>
          </div>

          {/* Open inline metadata line (no 4 mini boxes) */}
          <dl className="flex flex-wrap items-center gap-x-5 gap-y-2.5 py-4 border-y border-[#E6DFD6] text-xs text-zinc-600">
            <div className="flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <dt className="sr-only">مدرس</dt>
              <dd className="font-semibold text-[#231F1E]">{INSTRUCTOR_INFO.fullTitle}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <dt className="sr-only">مدت دوره</dt>
              <dd className="tabular-nums">{curriculum.durationSummary}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <dt className="sr-only">پیش‌نیاز</dt>
              <dd>{curriculum.prerequisiteSummary}</dd>
            </div>
            <div className="flex items-center gap-1.5">
              <Award className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <dt className="sr-only">مدرک</dt>
              <dd>مدرک معتبر</dd>
            </div>
          </dl>

          {/* Study Format Toggle */}
          {product.storages && product.storages.length > 0 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-zinc-500">شیوه شرکت</span>
              <div className="grid grid-cols-2 gap-2.5">
                {product.storages.map((mode) => {
                  const active = selectedMode === mode;
                  const shortLabel = mode.includes('مجازی') ? 'مجازی (ویدئو)' : 'حضوری (اهواز)';
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSelectedMode(mode)}
                      aria-pressed={active}
                      className={`min-h-[44px] px-3 rounded-xl border text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#231F1E] text-white border-[#231F1E]'
                          : 'bg-transparent text-zinc-700 border-[#D8CFC4] hover:border-[#7E5F54]'
                      }`}
                    >
                      {shortLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Minimal Package Radio Line */}
          {product.colors.length > 1 && (
            <div className="space-y-2">
              <span className="text-xs font-semibold text-zinc-500">نوع پکیج</span>
              <div className="flex flex-col sm:flex-row gap-2.5">
                {product.colors.map((pkg) => {
                  const active = selectedPackage === pkg.name;
                  return (
                    <button
                      key={pkg.name}
                      type="button"
                      onClick={() => setSelectedPackage(pkg.name)}
                      aria-pressed={active}
                      className={`flex-1 min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between gap-2 transition-colors cursor-pointer text-right ${
                        active
                          ? 'border-[#7E5F54] text-[#231F1E] bg-[#F2EEE8]/60'
                          : 'border-[#E6DFD6] text-zinc-600 hover:border-[#C8B5A8]'
                      }`}
                    >
                      <span className="truncate">{pkg.name}</span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${
                          active ? 'border-[#7E5F54] bg-[#7E5F54] text-white' : 'border-[#C8B5A8]'
                        }`}
                      >
                        {active && <Check className="w-2.5 h-2.5" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Price & Primary Action Row */}
          <div className="pt-2 space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <div className="min-w-0">
                <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                  <span className="text-2xl sm:text-[26px] font-extrabold text-[#231F1E] tabular-nums whitespace-nowrap">
                    {formatToman(product.price)}
                  </span>
                  {product.originalPrice && (
                    <span className="text-xs sm:text-sm text-zinc-400 line-through tabular-nums whitespace-nowrap">
                      {formatToman(product.originalPrice)}
                    </span>
                  )}
                </div>
                {discountPercent > 0 && (
                  <p className="text-xs font-semibold text-[#7E5F54] mt-1 tabular-nums">
                    {toPersianDigits(discountPercent)}٪ تخفیف ثبت‌نام ترم جدید
                  </p>
                )}
              </div>

              <span className="text-xs text-zinc-500 tabular-nums shrink-0 pb-0.5 whitespace-nowrap">
                {product.stock > 0 ? `ظرفیت: ${toPersianDigits(product.stock)} نفر` : 'تکمیل ظرفیت'}
              </span>
            </div>

            {/* Snapp! Pay 4-Installment Bar */}
            <div className="flex items-center gap-3 rounded-2xl bg-white border border-[#E2E6EC] px-3.5 py-2.5 sm:px-4 sm:py-3">
              <div
                aria-hidden="true"
                className="w-10 h-10 rounded-xl bg-[#0084FF] text-white flex flex-col items-center justify-center leading-none shrink-0 font-sans select-none"
              >
                <span className="text-[10px] font-extrabold tracking-tight" dir="ltr">Snapp!</span>
                <span className="text-[10px] font-extrabold tracking-tight mt-0.5" dir="ltr">Pay</span>
              </div>
              <p className="text-xs sm:text-[13px] text-[#5B6472] leading-snug">
                <span className="font-bold text-[#231F1E]">پرداخت قسطی با اسنپ‌پی</span>
                {' '}
                <span>
                  ۴ قسط بدون کارمزد، ماهانه{' '}
                  <span className="font-semibold text-[#3C4452] tabular-nums whitespace-nowrap">
                    {formatToman(Math.round(product.price / 4))}
                  </span>
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={handleEnroll}
                className="flex-1 min-h-[50px] px-6 rounded-xl bg-[#7E5F54] hover:bg-[#5E443B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                <GraduationCap className="w-4 h-4" />
                <span>ثبت‌نام در دوره</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                aria-label={isWishlisted ? 'حذف از نشان‌شده‌ها' : 'افزودن به نشان‌شده‌ها'}
                className={`w-[50px] h-[50px] rounded-xl border inline-flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                  isWishlisted
                    ? 'border-[#7E5F54] text-[#7E5F54] bg-[#F2EEE8]/60'
                    : 'border-[#D8CFC4] text-zinc-600 hover:border-[#7E5F54] hover:text-[#7E5F54]'
                }`}
              >
                <Heart className="w-4 h-4" fill={isWishlisted ? 'currentColor' : 'none'} />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Flow — Open canvas + hairline dividers (no box soup) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 pt-10 sm:pt-14 items-start">
        <div className="lg:col-span-8 space-y-12">
          {/* Course Overview & Outcomes */}
          <section className="space-y-6">
            <div className="space-y-3">
              <h2 className="text-lg sm:text-xl font-bold text-[#231F1E]">درباره دوره</h2>
              <p className="text-sm text-zinc-700 leading-[1.95] max-w-2xl">
                {product.description}
              </p>
            </div>

            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#7E5F54]">چه چیزهایی یاد می‌گیرید</h3>
              <ul className="space-y-2.5">
                {product.highlights.map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm text-zinc-700">
                    <Check className="w-4 h-4 text-[#7E5F54] shrink-0 mt-1" />
                    <span className="leading-relaxed">{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Clean Hairline Syllabus Accordion */}
          <section className="pt-10 border-t border-[#E6DFD6] space-y-4">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg sm:text-xl font-bold text-[#231F1E]">سرفصل‌های آموزشی</h2>
              <span className="text-xs text-zinc-500 tabular-nums">
                {toPersianDigits(curriculum.modules.length)} فصل
              </span>
            </div>

            <div className="divide-y divide-[#E6DFD6] border-y border-[#E6DFD6]">
              {curriculum.modules.map((mod) => {
                const isOpen = openModuleId === mod.id;
                return (
                  <div key={mod.id}>
                    <button
                      type="button"
                      onClick={() => setOpenModuleId(isOpen ? null : mod.id)}
                      aria-expanded={isOpen}
                      className="w-full py-4 text-right flex items-center justify-between gap-4 hover:text-[#5E443B] transition-colors cursor-pointer"
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span className="text-xs font-bold text-[#7E5F54] tabular-nums shrink-0">
                          {mod.orderLabel}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#231F1E] leading-snug">
                            {mod.title}
                          </p>
                          <p className="text-xs text-zinc-500 mt-0.5 tabular-nums">
                            {mod.durationLabel} · {toPersianDigits(mod.lessons.length)} مبحث
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        className={`w-4 h-4 text-[#7E5F54] shrink-0 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {isOpen && (
                      <ul className="pb-5 pr-8 space-y-2 text-sm text-zinc-600">
                        {mod.lessons.map((lesson, lIdx) => (
                          <li key={lesson} className="flex items-start gap-2.5 leading-relaxed">
                            <span className="text-xs text-[#9C7D70] tabular-nums mt-0.5 shrink-0">
                              {toPersianDigits(lIdx + 1)}.
                            </span>
                            <span>{lesson}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Audience & Required Tools — Open 2-column layout */}
          <section className="pt-10 border-t border-[#E6DFD6] grid grid-cols-1 sm:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h2 className="text-base font-bold text-[#231F1E]">مناسب چه کسانی است؟</h2>
              <ul className="space-y-2 text-sm text-zinc-600">
                {curriculum.targetAudience.map((aud) => (
                  <li key={aud} className="flex items-start gap-2 leading-relaxed">
                    <span className="text-[#7E5F54] mt-1 shrink-0">—</span>
                    <span>{aud}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-bold text-[#231F1E]">ابزار مورد نیاز</h2>
              <ul className="space-y-2 text-sm text-zinc-600">
                {curriculum.requiredTools.map((tool) => (
                  <li key={tool} className="flex items-start gap-2 leading-relaxed">
                    <span className="text-[#7E5F54] mt-1 shrink-0">—</span>
                    <span>{tool}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {/* Student Reviews — Minimal hairline rows */}
          <section className="pt-10 border-t border-[#E6DFD6] space-y-6">
            <div className="flex items-baseline justify-between">
              <h2 className="text-lg sm:text-xl font-bold text-[#231F1E]">دیدگاه هنرجویان</h2>
              <span className="text-xs text-zinc-500 tabular-nums">
                {toPersianDigits(reviews.length)} دیدگاه
              </span>
            </div>

            {reviews.length === 0 ? (
              <p className="text-sm text-zinc-500">هنوز دیدگاهی ثبت نشده است.</p>
            ) : (
              <div className="divide-y divide-[#E6DFD6]">
                {reviews.map((rev) => (
                  <article key={rev.id} className="py-5 first:pt-0 space-y-2">
                    <div className="flex items-center justify-between text-xs gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-[#231F1E]">{rev.author}</span>
                        {rev.verified && <span className="text-[#7E5F54]">· هنرجوی دوره</span>}
                      </div>
                      <span className="inline-flex items-center gap-1 text-[#7E5F54] tabular-nums shrink-0">
                        <Star className="w-3.5 h-3.5 fill-current" />
                        {toPersianDigits(rev.rating)}
                        <span className="text-zinc-400 mr-1">{rev.date}</span>
                      </span>
                    </div>
                    <p className="text-sm text-zinc-700 leading-relaxed">{rev.comment}</p>
                  </article>
                ))}
              </div>
            )}

            <form onSubmit={handleReviewSubmit} className="pt-6 border-t border-[#E6DFD6] space-y-4">
              <h3 className="text-sm font-bold text-[#231F1E]">ثبت دیدگاه</h3>
              {reviewError && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
                  {reviewError}
                </p>
              )}
              {reviewSaved && (
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3.5 py-2.5">
                  دیدگاه شما با موفقیت ثبت شد.
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="rev-author" className="block text-xs text-zinc-500 mb-1.5">
                    نام شما
                  </label>
                  <input
                    id="rev-author"
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="مثلاً نگار شریفی"
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6DFD6] text-sm focus:outline-none focus:border-[#7E5F54]"
                  />
                </div>
                <div>
                  <label htmlFor="rev-rating" className="block text-xs text-zinc-500 mb-1.5">
                    امتیاز
                  </label>
                  <select
                    id="rev-rating"
                    value={rating}
                    onChange={(e) => setRating(Number(e.target.value))}
                    className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#E6DFD6] text-sm focus:outline-none focus:border-[#7E5F54]"
                  >
                    <option value={5}>۵ از ۵</option>
                    <option value={4}>۴ از ۵</option>
                    <option value={3}>۳ از ۵</option>
                    <option value={2}>۲ از ۵</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="rev-comment" className="block text-xs text-zinc-500 mb-1.5">
                  دیدگاه شما
                </label>
                <textarea
                  id="rev-comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="تجربه خود از این دوره را بنویسید..."
                  className="w-full p-3.5 rounded-xl bg-white border border-[#E6DFD6] text-sm focus:outline-none focus:border-[#7E5F54]"
                />
              </div>

              <button
                type="submit"
                className="min-h-[44px] px-6 rounded-xl bg-[#231F1E] hover:bg-[#4F3931] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                ارسال دیدگاه
              </button>
            </form>
          </section>
        </div>

        {/* Single Quiet Sticky Sidebar Column */}
        <aside className="lg:col-span-4 space-y-8 lg:sticky lg:top-28">
          {/* Instructor & Course Quick Facts (1 gentle surface) */}
          <div className="rounded-2xl bg-[#F4F0EA]/70 border border-[#E6DFD6] p-5 sm:p-6 space-y-5">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#DDD5CA] bg-[#EAE6DF] shrink-0">
                <img
                  src={resolveAssetPath(ACADEMY_ASSETS.logo)}
                  alt={INSTRUCTOR_INFO.fullTitle}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="text-xs text-zinc-500">مدرس دوره</p>
                <p className="text-sm font-bold text-[#231F1E] truncate">{INSTRUCTOR_INFO.fullTitle}</p>
              </div>
            </div>

            <dl className="divide-y divide-[#E6DFD6] text-xs">
              {product.specs
                .filter((spec) => spec.label !== 'مدرس')
                .map((spec) => (
                  <div key={spec.label} className="py-2.5 flex items-center justify-between gap-2">
                    <dt className="text-zinc-500">{spec.label}</dt>
                    <dd className="font-semibold text-[#231F1E] tabular-nums">{spec.value}</dd>
                  </div>
                ))}
              <div className="py-2.5 flex items-center justify-between gap-2">
                <dt className="text-zinc-500">پشتیبانی و مدرک</dt>
                <dd className="font-semibold text-[#231F1E] text-left">{product.warranty}</dd>
              </div>
            </dl>

            <p className="text-xs text-zinc-600 flex items-center gap-2 pt-1">
              <ShieldCheck className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <span>
                کد تخفیف هنرجویان: <span dir="ltr" className="font-bold text-[#5E443B]">WAFA10</span>
              </span>
            </p>
          </div>

          {/* Related Courses — Clean Hairline List */}
          {relatedProducts.length > 0 && (
            <div className="space-y-3">
              <h2 className="text-sm font-bold text-[#231F1E]">دوره‌های مرتبط</h2>
              <div className="divide-y divide-[#E6DFD6] border-t border-[#E6DFD6]">
                {relatedProducts.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectProduct(rel.id)}
                    className="group w-full py-3.5 flex items-center gap-3.5 text-right cursor-pointer"
                  >
                    <span className="w-16 aspect-[4/3] rounded-xl overflow-hidden bg-[#EAE6DF] shrink-0">
                      <ProductVisual
                        visualType={rel.visualType}
                        image={rel.image}
                        alt={rel.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </span>
                    <span className="min-w-0 flex-1 space-y-0.5">
                      <span className="block text-xs sm:text-sm font-semibold text-[#231F1E] group-hover:text-[#7E5F54] truncate transition-colors">
                        {rel.name}
                      </span>
                      <span className="block text-xs text-zinc-500 tabular-nums">
                        {formatToman(rel.price)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Single-Image Zoom Lightbox */}
      {lightboxOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={`تصویر دوره ${product.name}`}
            className="fixed inset-0 z-[100] h-[100dvh] w-screen bg-[#231F1E]/92 backdrop-blur-md flex flex-col justify-between p-4 sm:p-6 overflow-hidden"
            onClick={() => setLightboxOpen(false)}
          >
            <div
              className="flex items-center justify-between gap-3 text-white max-w-5xl w-full mx-auto shrink-0"
              onClick={(e) => e.stopPropagation()}
            >
              <p className="text-xs sm:text-sm font-bold text-white truncate">{product.name}</p>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                  disabled={zoomLevel <= 1}
                  aria-label="کوچک‌نمایی"
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
                  disabled={zoomLevel >= 2.25}
                  aria-label="بزرگ‌نمایی بیشتر"
                  className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer disabled:opacity-40"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                {zoomLevel > 1 && (
                  <button
                    type="button"
                    onClick={() => setZoomLevel(1)}
                    aria-label="بازنشانی بزرگ‌نمایی"
                    className="w-10 h-10 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="بستن تصویر"
                  className="w-10 h-10 rounded-xl bg-white text-[#231F1E] hover:bg-[#FAF8F5] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div
              className="flex-1 min-h-0 flex items-center justify-center my-4 max-w-5xl w-full mx-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div
                onClick={() => setZoomLevel((z) => (z === 1 ? 1.75 : 1))}
                className="relative max-w-full max-h-full aspect-[4/3] w-[min(92vw,760px)] rounded-2xl overflow-hidden bg-[#EAE6DF] shadow-2xl cursor-zoom-in"
              >
                <div
                  style={{ transform: `scale(${zoomLevel})` }}
                  className="w-full h-full transition-transform duration-300 ease-out"
                >
                  <ProductVisual
                    visualType={product.visualType}
                    image={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
