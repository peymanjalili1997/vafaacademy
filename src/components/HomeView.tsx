import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  GraduationCap,
  Heart,
  Instagram,
  LayoutGrid,
  MapPin,
  MonitorPlay,
  Quote,
  ShieldCheck,
  Star,
} from 'lucide-react';
import type { Article, Product, ProductCategory } from '../utils/storeLogic';
import { formatToman, toPersianDigits } from '../utils/storeLogic';
import { GRADUATE_TESTIMONIALS, LEARNING_PATH_TRACKS } from '../utils/courseSyllabus';
import { resolveAssetPath } from '../utils/assetPath';
import { ACADEMY_ASSETS, INSTRUCTOR_INFO, STORE_INFO } from '../data/storeInfo';
import { ArticleVisual, ProductVisual } from './ProductVisual';
import type { AppPage } from './HeaderAndMobileNav';

interface HomeViewProps {
  products: Product[];
  articles: Article[];
  wishlistIds: string[];
  onNavigate: (
    page: AppPage,
    opts?: { category?: ProductCategory | 'all'; productId?: string; articleId?: string }
  ) => void;
  onQuickAdd: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const HERO_METRICS = [
  { value: '+۱۲ سال', label: 'سابقه تدریس' },
  { value: '+۲,۸۰۰ نفر', label: 'هنرجوی فعال' },
  { value: 'حضوری و 4K', label: 'اهواز و آنلاین' },
  { value: 'مدرک رسمی', label: 'فنی و حرفه‌ای' },
];

const FAQ_ITEMS = [
  {
    q: 'آیا برای دوره نازک‌دوزی به پیش‌زمینه نیاز است؟',
    a: 'خیر؛ آموزش از شناخت چرخ تا رسم الگو و دوخت کامل به صورت گام‌به‌گام از صفر است.',
  },
  {
    q: 'تفاوت کلاس حضوری اهواز و دوره مجازی چیست؟',
    a: 'سرفصل هر دو یکسان است؛ در حضوری تمرین کارگاهی دارید و در مجازی ویدئوهای 4K مادام‌العمر.',
  },
  {
    q: 'آیا مدرک پایان دوره معتبر است؟',
    a: 'بله؛ علاوه بر گواهینامه آکادمی، معرفی به آزمون رسمی سازمان فنی و حرفه‌ای انجام می‌شود.',
  },
  {
    q: 'پشتیبانی و رفع اشکال چطور انجام می‌شود؟',
    a: 'تمام هنرجویان در گروه تخصصی مستقیماً توسط استاد وفا زاهدی رفع اشکال می‌شوند.',
  },
  {
    q: 'کد تخفیف ترم جدید چیست؟',
    a: 'با وارد کردن کد WAFA10 در صفحه ثبت‌نام، ۱۰٪ تخفیف روی شهریه اعمال می‌شود.',
  },
];

export const HomeView: React.FC<HomeViewProps> = ({
  products,
  articles,
  wishlistIds,
  onNavigate,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const coursesTrackRef = useRef<HTMLDivElement | null>(null);
  const [canSlidePrev, setCanSlidePrev] = useState(false);
  const [canSlideNext, setCanSlideNext] = useState(true);

  const sliderCourses = [...products]
    .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)))
    .slice(0, 10);

  const updateSliderButtons = useCallback(() => {
    const el = coursesTrackRef.current;
    if (!el) return;
    const scrolled = Math.abs(el.scrollLeft);
    setCanSlidePrev(scrolled > 10);
    setCanSlideNext(scrolled + el.clientWidth < el.scrollWidth - 10);
  }, []);

  useEffect(() => {
    updateSliderButtons();
    window.addEventListener('resize', updateSliderButtons);
    return () => window.removeEventListener('resize', updateSliderButtons);
  }, [updateSliderButtons, sliderCourses.length]);

  const handleSlideCourses = (direction: 'next' | 'prev') => {
    const el = coursesTrackRef.current;
    if (!el) return;
    const step = Math.max(280, Math.round(el.clientWidth * 0.68));
    // In RTL containers, advancing to the next cards scrolls leftward (negative delta)
    el.scrollBy({
      left: direction === 'next' ? -step : step,
      behavior: 'smooth',
    });
  };

  const circularCategories: {
    id: ProductCategory | 'all';
    label: string;
    visualType?: Product['visualType'];
    icon?: React.ReactNode;
  }[] = [
    { id: 'nazokdozi', label: 'نازک‌دوزی', visualType: 'svg-nazokdozi' },
    { id: 'manto', label: 'مانتو و پالتو', visualType: 'svg-manto' },
    { id: 'shab-aroos', label: 'لباس شب و عروس', visualType: 'svg-evening' },
    { id: 'olgoosazi', label: 'الگوسازی مولر', visualType: 'svg-pattern' },
    { id: 'javaherdozi', label: 'جواهردوزی', visualType: 'svg-beadwork' },
    { id: 'koodak', label: 'لباس کودک', visualType: 'svg-kids' },
    { id: 'workshop', label: 'کارگاه تخصصی', visualType: 'svg-workshop' },
    {
      id: 'all',
      label: 'همه دوره‌ها',
      icon: <LayoutGrid className="w-6 h-6 sm:w-7 sm:h-7 text-[#7E5F54]" strokeWidth={1.6} />,
    },
  ];

  const trustMarkers = [
    {
      icon: <Award className="w-5 h-5 text-[#7E5F54]" strokeWidth={1.75} />,
      title: 'مدرک فنی و حرفه‌ای',
      desc: 'معرفی به آزمون رسمی پس از پایان دوره',
    },
    {
      icon: <GraduationCap className="w-5 h-5 text-[#7E5F54]" strokeWidth={1.75} />,
      title: 'تدریس مستقیم استاد وفا',
      desc: 'انتقال تجربه مزونی به زبان ساده',
    },
    {
      icon: <ShieldCheck className="w-5 h-5 text-[#7E5F54]" strokeWidth={1.75} />,
      title: 'رفع اشکال واقعی',
      desc: 'بررسی گام‌به‌گام الگو و دوخت شما',
    },
    {
      icon: <BadgeCheck className="w-5 h-5 text-[#7E5F54]" strokeWidth={1.75} />,
      title: 'الگوسازی بدون پرو',
      desc: 'متد ترکیبی مولر برای ورود به بازار کار',
    },
  ];

  return (
    <div className="space-y-14 md:space-y-18 pb-12">
      {/* 1. Editorial Couture Academy Hero */}
      <section aria-label="معرفی آکادمی تخصصی خیاطی وفا زاهدی" className="max-w-7xl mx-auto px-4 md:px-6 pt-5 md:pt-7">
        <div className="rounded-3xl overflow-hidden border border-[#DDD5CA] bg-[#FAF8F5] wafa-window-light">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* Right Column: Academic Proposition, CTAs & Quantitative Proof */}
            <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between gap-7">
              <div className="space-y-4">
                <p className="text-xs font-semibold text-[#7E5F54]">
                  آکادمی خیاطی وفا زاهدی · حضوری اهواز و آنلاین
                </p>

                <h1 className="text-2xl sm:text-4xl lg:text-[2.4rem] font-extrabold text-[#231F1E] leading-[1.34] text-balance max-w-xl">
                  آموزش خیاطی و الگوسازی بدون پرو، از صفر تا مزون
                </h1>

                <p className="text-xs sm:text-[15px] text-[#4F3931]/90 leading-[1.85] max-w-lg">
                  یادگیری اصولی متد مولر و دوخت مزونی با تدریس مستقیم استاد وفا زاهدی و مدرک رسمی فنی و حرفه‌ای.
                </p>

                <div className="pt-2 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onNavigate('shop')}
                    className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#231F1E] hover:bg-[#4F3931] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>مشاهده دوره‌ها</span>
                    <ArrowLeft className="w-4 h-4 text-[#C8B5A8]" />
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white hover:bg-[#F2EEE8] border border-[#DDD5CA] text-[#231F1E] text-xs sm:text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    درباره استاد وفا زاهدی
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6 border-t border-[#E5DDD3]">
                {HERO_METRICS.map((metric) => (
                  <div key={metric.label} className="space-y-1">
                    <p className="text-sm sm:text-base font-extrabold text-[#5E443B] tabular-nums">
                      {metric.value}
                    </p>
                    <p className="text-[11px] sm:text-xs text-zinc-600 leading-snug">
                      {metric.label}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Left Column: Instructor Portrait with Small Academy Logo Overlay */}
            <div className="lg:col-span-5 relative bg-[#EAE6DF] border-t lg:border-t-0 lg:border-r border-[#DDD5CA] overflow-hidden min-h-[340px] sm:min-h-[420px] lg:min-h-full aspect-square sm:aspect-[4/3] lg:aspect-auto">
              <img
                src={resolveAssetPath(ACADEMY_ASSETS.instructorPortrait)}
                alt={INSTRUCTOR_INFO.fullTitle}
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover object-top"
              />
              <div className="absolute bottom-4 right-4 w-14 h-14 sm:w-16 sm:h-16 rounded-2xl overflow-hidden bg-white/90 border border-[#DDD5CA] shadow-md backdrop-blur-xs p-0.5">
                <img
                  src={resolveAssetPath(ACADEMY_ASSETS.logo)}
                  alt="لوگوی آکادمی وفا زاهدی"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded-[13px]"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Circular Clickable Academy Departments Strip */}
      <section aria-label="دپارتمان‌های آموزشی آکادمی" className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-start gap-3 overflow-x-auto no-scrollbar pb-2 md:grid md:grid-cols-8 md:gap-3 lg:gap-4 md:overflow-visible">
          {circularCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onNavigate('shop', { category: cat.id })}
              className="group w-[calc((100%-36px)/3.5)] shrink-0 md:w-auto flex flex-col items-center gap-2 text-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7E5F54] rounded-2xl py-1"
            >
              <span className="w-[74px] h-[74px] sm:w-20 sm:h-20 lg:w-[88px] lg:h-[88px] rounded-full bg-white border border-[#EFECE6] group-hover:border-[#7E5F54] group-hover:shadow-[0_12px_28px_-14px_rgba(126,95,84,0.4)] p-1.5 transition-all flex items-center justify-center">
                <span className="w-full h-full rounded-full overflow-hidden bg-[#FAF8F5] flex items-center justify-center">
                  {cat.visualType ? (
                    <ProductVisual
                      visualType={cat.visualType}
                      image=""
                      alt={cat.label}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <span className="group-hover:scale-110 transition-transform duration-300 flex items-center justify-center">
                      {cat.icon}
                    </span>
                  )}
                </span>
              </span>
              <span className="text-[11px] sm:text-xs font-semibold text-[#231F1E] group-hover:text-[#5E443B] transition-colors whitespace-nowrap">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* 3. Structured Academy Learning Paths (از صفر تا مزون‌داری) */}
      <section aria-label="مسیرهای آموزشی آکادمی وفا زاهدی" className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#231F1E]">
            مسیرهای یادگیری آکادمی
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="h-10 px-4 rounded-xl border border-[#DDD5CA] bg-white hover:border-[#7E5F54] text-xs font-semibold text-[#5E443B] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
          >
            <span>مشاوره رایگان</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {LEARNING_PATH_TRACKS.map((track) => (
            <div
              key={track.id}
              className="rounded-3xl border border-[#EAE6DF] bg-[#FAF8F5] hover:border-[#9C7D70] transition-colors p-5 sm:p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs text-zinc-500">
                  <span className="font-bold text-[#7E5F54] tabular-nums">مسیر {track.order}</span>
                  <span>{track.durationLabel}</span>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-[#231F1E] leading-snug">
                    {track.title}
                  </h3>
                  <p className="text-xs text-[#7E5F54] font-medium mt-1">
                    {track.subtitle}
                  </p>
                </div>

                <ul className="space-y-1.5 pt-3 border-t border-[#E5DDD3]">
                  {track.outcomes.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-xs text-zinc-700 leading-relaxed">
                      <Check className="w-3.5 h-3.5 text-[#7E5F54] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigate('product', { productId: track.targetCourseId })}
                  className="min-h-[40px] px-3 rounded-xl bg-[#231F1E] hover:bg-[#4F3931] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <span>مشاهده سرفصل</span>
                  <ChevronLeft className="w-3.5 h-3.5 text-[#C8B5A8]" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('shop', { category: track.targetCategory })}
                  className="min-h-[40px] px-3 rounded-xl bg-white hover:bg-[#F2EEE8] border border-[#DDD5CA] text-[#5E443B] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                >
                  دوره‌های مسیر
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Single-Row Academy Courses Slider (بدون تب فیلتر + دکمه مشاهده همه) */}
      <section id="home-courses-showcase" className="max-w-7xl mx-auto px-4 md:px-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#231F1E]">
            دوره‌های تخصصی آکادمی
          </h2>

          <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleSlideCourses('prev')}
                disabled={!canSlidePrev}
                aria-label="اسلاید قبلی دوره‌ها"
                className="w-10 h-10 rounded-xl border border-[#DDD5CA] bg-white hover:border-[#7E5F54] text-[#231F1E] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => handleSlideCourses('next')}
                disabled={!canSlideNext}
                aria-label="اسلاید بعدی دوره‌ها"
                className="w-10 h-10 rounded-xl border border-[#DDD5CA] bg-white hover:border-[#7E5F54] text-[#231F1E] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="h-10 px-4 rounded-xl bg-[#231F1E] hover:bg-[#4F3931] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>مشاهده همه</span>
              <ArrowLeft className="w-3.5 h-3.5 text-[#C8B5A8]" />
            </button>
          </div>
        </div>

        <div
          ref={coursesTrackRef}
          onScroll={updateSliderButtons}
          aria-label="ردیف اسلایدی دوره‌های آکادمی وفا زاهدی"
          className="flex flex-nowrap items-stretch gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth no-scrollbar pb-2"
        >
          {sliderCourses.map((course) => {
            const isWish = wishlistIds.includes(course.id);
            const discountPercent =
              course.originalPrice && course.originalPrice > course.price
                ? Math.round(((course.originalPrice - course.price) / course.originalPrice) * 100)
                : 0;
            const durationText =
              course.specs.find((s) => s.label.includes('مدت') || s.label.includes('جلسات'))?.value ??
              'آموزش گام‌به‌گام';

            return (
              <article
                key={course.id}
                className="group w-[84%] sm:w-[48%] lg:w-[calc((100%-40px)/3)] shrink-0 snap-start rounded-3xl bg-white border border-[#EFECE6] hover:border-[#9C7D70] p-5 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <button
                      type="button"
                      onClick={() => onNavigate('product', { productId: course.id })}
                      aria-label={`مشاهده سرفصل ${course.name}`}
                      className="w-24 h-24 rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#EFECE6] shrink-0 block cursor-pointer p-1.5"
                    >
                      <ProductVisual
                        visualType={course.visualType}
                        image={course.image}
                        alt={course.name}
                        className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                      />
                    </button>

                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                        <span className="truncate">{course.categoryLabel}</span>
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(course.id)}
                          aria-label={
                            isWish
                              ? `حذف ${course.name} از نشان‌شده‌ها`
                              : `نشان کردن ${course.name}`
                          }
                          className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                            isWish ? 'text-[#7E5F54]' : 'text-zinc-400 hover:text-[#7E5F54]'
                          }`}
                        >
                          <Heart className="w-4 h-4" fill={isWish ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onNavigate('product', { productId: course.id })}
                        className="text-right block w-full cursor-pointer"
                      >
                        <h3 className="text-sm sm:text-[15px] font-bold text-[#231F1E] group-hover:text-[#5E443B] leading-snug line-clamp-2">
                          {course.name}
                        </h3>
                      </button>

                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-zinc-500 pt-0.5 tabular-nums">
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#7E5F54]" />
                          {durationText}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 text-[#231F1E] font-medium">
                          <Star className="w-3 h-3 text-[#7E5F54] fill-current" />
                          {toPersianDigits(course.rating)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="pt-3.5 border-t border-[#F2EEE8] space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <div>
                      <p className="text-sm font-extrabold text-[#231F1E] tabular-nums">
                        {formatToman(course.price)}
                      </p>
                      {course.originalPrice && (
                        <p className="text-[11px] text-zinc-400 line-through tabular-nums">
                          {formatToman(course.originalPrice)}
                        </p>
                      )}
                    </div>
                    {discountPercent > 0 ? (
                      <span className="text-xs font-bold text-[#7E5F54] tabular-nums">
                        {toPersianDigits(discountPercent)}٪ تخفیف
                      </span>
                    ) : (
                      <span className="text-[11px] text-zinc-500 tabular-nums">
                        ظرفیت: {toPersianDigits(course.stock)}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('product', { productId: course.id })}
                      className="h-9 px-3 rounded-xl bg-[#FAF8F5] hover:bg-[#F2EEE8] border border-[#DDD5CA] text-[#231F1E] text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#7E5F54]" />
                      <span>سرفصل‌ها</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onQuickAdd(course)}
                      disabled={course.stock <= 0}
                      className="h-9 px-3 rounded-xl bg-[#7E5F54] hover:bg-[#5E443B] text-white text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors cursor-pointer disabled:opacity-50 whitespace-nowrap"
                    >
                      <GraduationCap className="w-3.5 h-3.5" />
                      <span>ثبت‌نام</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 5. Dedicated Spotlight: درباره مدرس · استاد وفا زاهدی */}
      <section id="home-instructor" className="max-w-7xl mx-auto px-4 md:px-6 scroll-mt-24">
        <div className="rounded-3xl border border-[#DDD5CA] bg-[#FAF8F5] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-3.5">
              <div className="aspect-square rounded-2xl overflow-hidden border border-[#DDD5CA] bg-[#EAE6DF]">
                <img
                  src={resolveAssetPath(ACADEMY_ASSETS.logo)}
                  alt="لوگوی آکادمی وفا زاهدی"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
              <div className="aspect-square rounded-2xl overflow-hidden border border-[#DDD5CA] bg-[#EAE6DF]">
                <img
                  src={resolveAssetPath(ACADEMY_ASSETS.editorialBrand)}
                  alt="UNIQUE AND BEAUTIFUL · فريدة وجميلة"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {INSTRUCTOR_INFO.achievements.map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl bg-white border border-[#EFECE6] p-3.5 text-center"
                >
                  <p className="text-base sm:text-lg font-extrabold text-[#7E5F54] tabular-nums">
                    {item.value}
                  </p>
                  <p className="text-[11px] text-zinc-600 mt-0.5">{item.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div>
              <p className="text-xs font-semibold text-[#7E5F54]">درباره مدرس و بنیان‌گذار</p>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#231F1E] mt-1">
                {INSTRUCTOR_INFO.fullTitle}
              </h2>
              <p className="text-xs sm:text-sm font-medium text-zinc-600 mt-1">
                {INSTRUCTOR_INFO.role}
              </p>
            </div>

            <p className="text-xs sm:text-sm text-zinc-700 leading-[1.9]">
              {INSTRUCTOR_INFO.bio}
            </p>

            <blockquote className="rounded-2xl bg-white border border-[#DDD5CA] p-4 flex items-start gap-3">
              <Quote className="w-4 h-4 text-[#7E5F54] shrink-0 mt-1" />
              <p className="text-xs sm:text-sm font-medium text-[#4F3931] leading-relaxed">
                {INSTRUCTOR_INFO.quote}
              </p>
            </blockquote>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {INSTRUCTOR_INFO.specialties.map((spec) => (
                <div key={spec} className="flex items-start gap-2 text-xs text-zinc-700">
                  <CheckCircle2 className="w-4 h-4 text-[#7E5F54] shrink-0 mt-0.5" />
                  <span>{spec}</span>
                </div>
              ))}
            </div>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#231F1E] hover:bg-[#4F3931] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <span>زندگی‌نامه مدرس</span>
                <ArrowLeft className="w-4 h-4 text-[#C8B5A8]" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-white border border-[#DDD5CA] hover:border-[#7E5F54] text-[#5E443B] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
              >
                مشاهده دوره‌ها
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Study Formats Comparison (حضوری اهواز و آنلاین 4K) + Academy Pillars */}
      <section aria-label="شیوه‌های آموزش و مزایای آکادمی" className="max-w-7xl mx-auto px-4 md:px-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl border border-[#DDD5CA] bg-white p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#7E5F54]">
                <MapPin className="w-4 h-4" />
                <span className="text-xs font-bold">حضوری · کیانپارس اهواز</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#231F1E]">
                کلاس‌های کارگاهی حضوری
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                کار عملی روی چرخ صنعتی با نظارت مستقیم استاد زاهدی در شیفت صبح و عصر.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="self-start inline-flex items-center gap-1.5 text-xs font-bold text-[#5E443B] hover:text-[#7E5F54] cursor-pointer"
            >
              <span>رزرو کلاس حضوری</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="rounded-3xl border border-[#DDD5CA] bg-[#FAF8F5] p-6 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[#7E5F54]">
                <MonitorPlay className="w-4 h-4" />
                <span className="text-xs font-bold">مجازی · دسترسی مادام‌العمر</span>
              </div>
              <h3 className="text-base sm:text-lg font-extrabold text-[#231F1E]">
                ویدئوهای 4K ضبط‌شده با رفع اشکال
              </h3>
              <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                آموزش کلوزآپ همراه با جزوه و بررسی نمونه دوخت شما توسط استاد زاهدی.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="self-start inline-flex items-center gap-1.5 text-xs font-bold text-[#5E443B] hover:text-[#7E5F54] cursor-pointer"
            >
              <span>ثبت‌نام دوره مجازی</span>
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {trustMarkers.map((item) => (
            <div
              key={item.title}
              className="rounded-2xl bg-[#FAF8F5] border border-[#EFECE6] p-5 flex items-start gap-3.5"
            >
              <div className="w-11 h-11 rounded-2xl bg-white border border-[#EAE6DF] flex items-center justify-center shrink-0">
                {item.icon}
              </div>
              <div>
                <h3 className="text-xs sm:text-sm font-bold text-[#231F1E]">{item.title}</h3>
                <p className="text-[11px] sm:text-xs text-zinc-600 mt-1 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. Graduate Stories (تجربه هنرجویان فارغ‌التحصیل) */}
      <section aria-label="تجربه هنرجویان فارغ‌التحصیل" className="max-w-7xl mx-auto px-4 md:px-6 space-y-5">
        <h2 className="text-xl sm:text-2xl font-extrabold text-[#231F1E]">
          دیدگاه هنرجویان آکادمی
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {GRADUATE_TESTIMONIALS.map((story) => (
            <article
              key={story.id}
              className="rounded-3xl bg-white border border-[#EFECE6] p-5 sm:p-6 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <p className="text-[11px] font-semibold text-[#7E5F54]">{story.courseName}</p>
                <p className="text-xs sm:text-sm text-zinc-700 leading-[1.85]">{story.quote}</p>
              </div>

              <div className="pt-3 border-t border-[#F2EEE8] flex items-center justify-between gap-2 text-xs">
                <span className="font-bold text-[#231F1E]">{story.name}</span>
                <span className="text-[11px] text-zinc-500">{story.cityAndRole}</span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 8. Editorial Educational Articles */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 className="text-lg sm:text-xl font-bold text-[#231F1E]">مجله و نکات آموزشی</h2>

          <button
            type="button"
            onClick={() => onNavigate('articles')}
            className="h-10 px-4 rounded-xl border border-[#DDD5CA] bg-white hover:border-[#7E5F54] text-xs font-medium text-zinc-700 hover:text-[#5E443B] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>همه مقالات</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {articles.slice(0, 4).map((article) => (
            <article
              key={article.id}
              className="group rounded-2xl bg-white border border-[#EFECE6] hover:border-[#9C7D70] overflow-hidden transition-colors flex flex-col"
            >
              <button
                type="button"
                onClick={() => onNavigate('article', { articleId: article.id })}
                className="aspect-[16/10] bg-[#FAF8F5] overflow-hidden block w-full cursor-pointer"
              >
                <ArticleVisual
                  article={article}
                  className="group-hover:scale-[1.03] transition-transform duration-300"
                />
              </button>

              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <p className="text-[11px] text-zinc-500">
                    {article.category} · {toPersianDigits(article.readMinutes)} دقیقه
                  </p>

                  <button
                    type="button"
                    onClick={() => onNavigate('article', { articleId: article.id })}
                    className="mt-1.5 text-right block w-full cursor-pointer"
                  >
                    <h3 className="text-sm font-bold text-[#231F1E] group-hover:text-[#5E443B] transition-colors line-clamp-2 leading-snug">
                      {article.title}
                    </h3>
                  </button>
                </div>

                <div className="pt-2 border-t border-[#F2EEE8] flex items-center justify-end text-[11px]">
                  <button
                    type="button"
                    onClick={() => onNavigate('article', { articleId: article.id })}
                    className="font-semibold text-[#7E5F54] hover:text-[#5E443B] inline-flex items-center gap-1 cursor-pointer"
                  >
                    <span>مطالعه</span>
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 9. Academy FAQ Accordion */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="flex items-end justify-between gap-4 mb-5">
          <h2 className="text-lg sm:text-xl font-bold text-[#231F1E]">سوالات متداول</h2>
          <button
            type="button"
            onClick={() => onNavigate('faq')}
            className="h-10 px-4 rounded-xl border border-[#DDD5CA] bg-white hover:border-[#7E5F54] text-xs font-medium text-zinc-700 hover:text-[#5E443B] inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>همه پرسش‌ها</span>
            <ChevronLeft className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="rounded-3xl border border-[#EFECE6] bg-white divide-y divide-[#EFECE6] overflow-hidden">
          {FAQ_ITEMS.map((item, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  aria-expanded={isOpen}
                  className="w-full p-4 sm:p-5 text-right flex items-center justify-between gap-4 hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-bold text-[#231F1E] leading-relaxed">
                    {item.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#7E5F54] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 sm:px-5 pb-4 sm:pb-5 text-xs sm:text-sm text-zinc-600 leading-relaxed">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* 10. Official Instagram Banner (@wafa_academy_) */}
      <section className="max-w-7xl mx-auto px-4 md:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-l from-[#5E443B] via-[#7E5F54] to-[#4F3931] p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-[0_18px_40px_-24px_rgba(79,57,49,0.55)]">
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white/15 border border-white/25 text-white flex items-center justify-center shrink-0">
              <Instagram className="w-6 h-6 sm:w-7 sm:h-7" strokeWidth={1.8} />
            </div>

            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base sm:text-xl font-extrabold text-white">
                  صفحه رسمی اینستاگرام آکادمی وفا زاهدی
                </h2>
                <span
                  dir="ltr"
                  className="text-xs font-bold text-[#FAF8F5] bg-white/15 border border-white/25 px-2.5 py-0.5 rounded-lg"
                >
                  {STORE_INFO.instagramHandle}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-[#F2EEE8] leading-relaxed">
                نمونه‌کار هنرجویان و نکات روزانه دوخت در صفحه رسمی آکادمی
              </p>
            </div>
          </div>

          <a
            href={STORE_INFO.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-white hover:bg-[#FAF8F5] text-[#4F3931] text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 shadow-sm"
          >
            <span>دنبال کردن در اینستاگرام</span>
            <ExternalLink className="w-4 h-4 text-[#7E5F54]" />
          </a>
        </div>
      </section>
    </div>
  );
};
