import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ClipboardCheck,
  Compass,
  Filter,
  Gem,
  GraduationCap,
  Grid2X2,
  Heart,
  HelpCircle,
  Home,
  Info,
  Instagram,
  Layers,
  LayoutGrid,
  Loader2,
  Menu,
  Phone,
  Ruler,
  Scissors,
  Search,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type { Product, ProductCategory, UserProfile } from '../utils/storeLogic';
import { formatToman, toPersianDigits } from '../utils/storeLogic';
import { resolveAssetPath } from '../utils/assetPath';
import { PRODUCTS } from '../data/catalog';
import { ACADEMY_ASSETS, STORE_INFO } from '../data/storeInfo';
import { storeApi } from '../utils/browserApi';
import { ProductVisual } from './ProductVisual';

export type AppPage =
  | 'home'
  | 'shop'
  | 'product'
  | 'articles'
  | 'article'
  | 'about'
  | 'contact'
  | 'faq'
  | 'cart'
  | 'checkout'
  | 'thank-you'
  | 'dashboard';

interface HeaderAndMobileNavProps {
  currentPage: AppPage;
  cartCount: number;
  user: UserProfile | null;
  searchQuery: string;
  mobileMenuOpen: boolean;
  shopFiltersOpen?: boolean;
  onToggleShopFilters?: () => void;
  onSearchChange: (q: string) => void;
  onSearchSubmit: (q: string) => void;
  onToggleMobileMenu: (open: boolean) => void;
  onNavigate: (
    page: AppPage,
    opts?: { category?: ProductCategory | 'all'; productId?: string }
  ) => void;
  onOpenCart: () => void;
}

interface MegaCategoryConfig {
  id: ProductCategory | 'all';
  label: string;
  subtitle: string;
  icon: React.ReactNode;
  groups: {
    heading: string;
    links: { label: string; category: ProductCategory | 'all'; productId?: string }[];
  }[];
  featuredProductId: string;
}

const MEGA_CATEGORIES: MegaCategoryConfig[] = [
  {
    id: 'all',
    label: 'همه دوره‌های آکادمی',
    subtitle: '۱۸ دوره تخصصی آنلاین و حضوری',
    icon: <LayoutGrid className="w-4 h-4" />,
    featuredProductId: 'nazokdozi-jame-pro',
    groups: [
      {
        heading: 'مسیرهای اصلی آموزش خیاطی',
        links: [
          { label: 'نازک‌دوزی جامع از صفر تا بازار کار', category: 'nazokdozi', productId: 'nazokdozi-jame-pro' },
          { label: 'مانتودوزی مزونی و اداری', category: 'manto', productId: 'manto-mezoni-jame' },
          { label: 'لباس شب، دکلته و گن‌دوزی', category: 'shab-aroos', productId: 'lebas-shab-dekolteh' },
          { label: 'الگوسازی پیشرفته به متد مولر', category: 'olgoosazi', productId: 'muller-advanced-pattern' },
        ],
      },
      {
        heading: 'تخصص‌های تکمیلی و کارآفرینی',
        links: [
          { label: 'جواهردوزی و تنبوردوزی روی لباس', category: 'javaherdozi', productId: 'javaherdozi-modern-atelier' },
          { label: 'طراحی و دوخت لباس کودک', category: 'koodak', productId: 'lebas-koodak-nojavan' },
          { label: 'کارگاه یقه، آستین و راه‌اندازی مزون', category: 'workshop', productId: 'workshop-yaghe-astin' },
          { label: 'مشاهده همه ۱۸ دوره آموزشی', category: 'all' },
        ],
      },
    ],
  },
  {
    id: 'nazokdozi',
    label: 'نازک‌دوزی جامع',
    subtitle: 'شروع اصولی از صفر تا دوخت تمیز',
    icon: <Scissors className="w-4 h-4" />,
    featuredProductId: 'nazokdozi-jame-pro',
    groups: [
      {
        heading: 'دوره‌های پایه تا حرفه‌ای',
        links: [
          { label: 'دوره جامع نازک‌دوزی (۳۲ جلسه)', category: 'nazokdozi', productId: 'nazokdozi-jame-pro' },
          { label: 'نازک‌دوزی فشرده ویژه شاغلین', category: 'nazokdozi', productId: 'nazokdozi-feshorde-atelier' },
          { label: 'شلواردوزی اندامی و کلاسی', category: 'nazokdozi', productId: 'shalvar-andami-exact' },
        ],
      },
      {
        heading: 'سرفصل‌ها و گواهینامه',
        links: [
          { label: 'الگوسازی بالاتنه بدون پرو', category: 'nazokdozi' },
          { label: 'آمادگی آزمون رسمی فنی و حرفه‌ای', category: 'nazokdozi' },
        ],
      },
    ],
  },
  {
    id: 'manto',
    label: 'مانتو و پالتودوزی',
    subtitle: 'کتی، اداری، آسترکشی و ضخیم‌دوزی',
    icon: <Layers className="w-4 h-4" />,
    featuredProductId: 'manto-mezoni-jame',
    groups: [
      {
        heading: 'دوره‌های مزونی و پالتو',
        links: [
          { label: 'مانتودوزی مزونی و اداری', category: 'manto', productId: 'manto-mezoni-jame' },
          { label: 'کت و بلیزر زنانه با آسترکشی', category: 'manto', productId: 'blazer-kot-shalvar' },
          { label: 'ضخیم‌دوزی پالتو و ترنچ‌کت', category: 'manto', productId: 'zakhimdozi-palto-kapshan' },
        ],
      },
      {
        heading: 'تکنیک‌های کلیدی',
        links: [
          { label: 'یقه انگلیسی، آرشال و بلیزر', category: 'manto' },
          { label: 'اصول لایی‌کوبی پرشین و مویی', category: 'manto' },
        ],
      },
    ],
  },
  {
    id: 'shab-aroos',
    label: 'لباس شب و عروس',
    subtitle: 'دکلته، کرسه، مولاژ و باکس‌دوزی',
    icon: <Sparkles className="w-4 h-4" />,
    featuredProductId: 'lebas-shab-dekolteh',
    groups: [
      {
        heading: 'دوره‌های اوت‌کوتور مجلسی',
        links: [
          { label: 'لباس شب، دکلته و گن‌دوزی', category: 'shab-aroos', productId: 'lebas-shab-dekolteh' },
          { label: 'طراحی و دوخت لباس عروس و مولاژ', category: 'shab-aroos', productId: 'lebas-aroos-molaj' },
          { label: 'دراپه و برش‌های کشی مجلسی', category: 'shab-aroos', productId: 'drape-kesh-evening' },
        ],
      },
      {
        heading: 'تکنیک‌های تخصصی مزون عروس',
        links: [
          { label: 'فنردوزی و کاپ‌گذاری استاندارد', category: 'shab-aroos' },
          { label: 'مولاژ مستقیم روی مانکن', category: 'shab-aroos' },
        ],
      },
    ],
  },
  {
    id: 'olgoosazi',
    label: 'الگوسازی پیشرفته',
    subtitle: 'متد مولر، متریک و گره‌بندی',
    icon: <Ruler className="w-4 h-4" />,
    featuredProductId: 'muller-advanced-pattern',
    groups: [
      {
        heading: 'سیستم‌های علمی طراحی الگو',
        links: [
          { label: 'الگوسازی پیشرفته مولر آلمان', category: 'olgoosazi', productId: 'muller-advanced-pattern' },
          { label: 'متد متریک و گره‌بندی تولیدی', category: 'olgoosazi', productId: 'metric-andami-pattern' },
          { label: 'مدل‌سازی ژورنالی پیچیده', category: 'olgoosazi', productId: 'khalaghiyat-model-sazi' },
        ],
      },
      {
        heading: 'رفع ایراد اندامی',
        links: [
          { label: 'اصلاح الگوی قوز و شانه‌های نامتقارن', category: 'olgoosazi' },
          { label: 'تبدیل عکس ژورنال به الگوی دقیق', category: 'olgoosazi' },
        ],
      },
    ],
  },
  {
    id: 'javaherdozi',
    label: 'جواهردوزی لباس',
    subtitle: 'پنل‌دوزی، تنبور و تزئینات فاخر',
    icon: <Gem className="w-4 h-4" />,
    featuredProductId: 'javaherdozi-modern-atelier',
    groups: [
      {
        heading: 'هنرهای دستی روی پوشاک',
        links: [
          { label: 'جواهردوزی مدرن و پنل مانتو', category: 'javaherdozi', productId: 'javaherdozi-modern-atelier' },
          { label: 'تنبوردوزی (قلاب‌بافی جواهر) فرانسوی', category: 'javaherdozi', productId: 'tambour-beading-luxury' },
        ],
      },
      {
        heading: 'کاربرد در مزون',
        links: [
          { label: 'کار روی تور لباس عروس و شب', category: 'javaherdozi' },
          { label: 'اپلیکه‌دوزی و سنجاق‌سینه دست‌ساز', category: 'javaherdozi' },
        ],
      },
    ],
  },
  {
    id: 'koodak',
    label: 'لباس کودک',
    subtitle: 'طراحی و دوخت ظریف کودک و سیسمونی',
    icon: <Heart className="w-4 h-4" />,
    featuredProductId: 'lebas-koodak-nojavan',
    groups: [
      {
        heading: 'دوره‌های پوشاک کودک',
        links: [
          { label: 'طراحی لباس کودک و نوجوان (۱ تا ۱۴ سال)', category: 'koodak', productId: 'lebas-koodak-nojavan' },
          { label: 'کارگاه دوخت سیسمونی و ست نوزاد', category: 'koodak', productId: 'baby-cotton-set' },
        ],
      },
      {
        heading: 'ویژگی‌های آموزشی',
        links: [
          { label: 'آسترکشی نخی و دوخت بدون زبری درز', category: 'koodak' },
          { label: 'مدل‌های ست مادر و دختر', category: 'koodak' },
        ],
      },
    ],
  },
  {
    id: 'workshop',
    label: 'کارگاه‌های تکمیلی',
    subtitle: 'تمیزدوزی، یقه و راه‌اندازی مزون',
    icon: <Compass className="w-4 h-4" />,
    featuredProductId: 'workshop-yaghe-astin',
    groups: [
      {
        heading: 'کارگاه‌های کوتاه و متمرکز',
        links: [
          { label: 'تکنیک دوخت تمیز، ۱۵ یقه و آستین', category: 'workshop', productId: 'workshop-yaghe-astin' },
          { label: 'راه‌اندازی مزون و قیمت‌گذاری سفارش', category: 'workshop', productId: 'mezon-business-launch' },
        ],
      },
      {
        heading: 'مزایای شرکت در کارگاه‌ها',
        links: [
          { label: 'دسترسی مادام‌العمر ویدئوهای HD', category: 'workshop' },
          { label: 'مشاوره برندینگ صفحه کاری مزون', category: 'workshop' },
        ],
      },
    ],
  },
];

export const HeaderAndMobileNav: React.FC<HeaderAndMobileNavProps> = ({
  currentPage,
  cartCount,
  user,
  searchQuery,
  mobileMenuOpen,
  shopFiltersOpen = false,
  onToggleShopFilters,
  onSearchChange,
  onSearchSubmit,
  onToggleMobileMenu,
  onNavigate,
  onOpenCart,
}) => {
  const [desktopSearchOpen, setDesktopSearchOpen] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [megaHovered, setMegaHovered] = useState(false);
  const [megaPinned, setMegaPinned] = useState(false);
  const megaMenuOpen = megaPinned || megaHovered;
  const [activeMegaId, setActiveMegaId] = useState<ProductCategory | 'all'>('all');

  const [ajaxOpen, setAjaxOpen] = useState(false);
  const [ajaxLoading, setAjaxLoading] = useState(false);
  const [ajaxResults, setAjaxResults] = useState<Product[]>([]);
  const [ajaxTotal, setAjaxTotal] = useState(0);

  const closeTimerRef = useRef<number | null>(null);
  const headerRef = useRef<HTMLElement>(null);
  const desktopSearchInputRef = useRef<HTMLInputElement>(null);

  const closeMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setMegaPinned(false);
    setMegaHovered(false);
  };

  useEffect(() => {
    if (desktopSearchOpen) {
      const timer = window.setTimeout(() => desktopSearchInputRef.current?.focus(), 40);
      return () => window.clearTimeout(timer);
    }
  }, [desktopSearchOpen]);

  useEffect(() => {
    if (!mobileMenuOpen && !megaMenuOpen && !ajaxOpen && !desktopSearchOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onToggleMobileMenu(false);
        setMegaPinned(false);
        setMegaHovered(false);
        setDesktopSearchOpen(false);
        setAjaxOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileMenuOpen, megaMenuOpen, ajaxOpen, desktopSearchOpen, onToggleMobileMenu]);

  useEffect(() => {
    if (!megaMenuOpen && !ajaxOpen && !desktopSearchOpen) return;
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setMegaPinned(false);
        setMegaHovered(false);
        setDesktopSearchOpen(false);
        setAjaxOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, [megaMenuOpen, ajaxOpen, desktopSearchOpen]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setAjaxResults([]);
      setAjaxTotal(0);
      setAjaxLoading(false);
      return;
    }

    const controller = new AbortController();
    setAjaxLoading(true);
    const timer = window.setTimeout(async () => {
      try {
        const data = await storeApi.searchProducts(trimmed, controller.signal);
        setAjaxResults(data.results);
        setAjaxTotal(data.total);
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          setAjaxResults([]);
        }
      } finally {
        setAjaxLoading(false);
      }
    }, 140);

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [searchQuery]);

  const openMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    setDesktopSearchOpen(false);
    setAjaxOpen(false);
    setMegaHovered(true);
  };

  const scheduleCloseMegaMenu = () => {
    if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
    closeTimerRef.current = window.setTimeout(() => {
      setMegaHovered(false);
    }, 150);
  };

  const togglePinMegaMenu = () => {
    if (closeTimerRef.current) {
      window.clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
    if (megaPinned) {
      closeMegaMenu();
    } else {
      setDesktopSearchOpen(false);
      setAjaxOpen(false);
      setMegaPinned(true);
    }
  };

  const activeMegaConfig = useMemo(
    () => MEGA_CATEGORIES.find((c) => c.id === activeMegaId) ?? MEGA_CATEGORIES[0],
    [activeMegaId]
  );

  const featuredMegaProduct: Product = useMemo(
    () => PRODUCTS.find((p) => p.id === activeMegaConfig.featuredProductId) ?? PRODUCTS[0],
    [activeMegaConfig]
  );

  const handleSearchSubmitForm = (e: React.FormEvent) => {
    e.preventDefault();
    setAjaxOpen(false);
    setDesktopSearchOpen(false);
    setMobileSearchOpen(false);
    closeMegaMenu();
    onSearchSubmit(searchQuery);
  };

  const handleSelectAjaxProduct = (productId: string) => {
    setAjaxOpen(false);
    setDesktopSearchOpen(false);
    setMobileSearchOpen(false);
    closeMegaMenu();
    onNavigate('product', { productId });
  };

  const handleMegaNavigate = (
    page: AppPage,
    opts?: { category?: ProductCategory | 'all'; productId?: string }
  ) => {
    closeMegaMenu();
    setDesktopSearchOpen(false);
    setAjaxOpen(false);
    onNavigate(page, opts);
  };

  const drawerCategories: {
    id: ProductCategory | 'all';
    label: string;
    icon: React.ReactNode;
  }[] = [
    { id: 'all', label: 'همه دوره‌های آکادمی', icon: <Grid2X2 className="w-4 h-4" /> },
    { id: 'nazokdozi', label: 'نازک‌دوزی جامع', icon: <Scissors className="w-4 h-4" /> },
    { id: 'manto', label: 'مانتو و پالتودوزی', icon: <Layers className="w-4 h-4" /> },
    { id: 'shab-aroos', label: 'لباس شب و عروس', icon: <Sparkles className="w-4 h-4" /> },
    { id: 'olgoosazi', label: 'الگوسازی پیشرفته', icon: <Ruler className="w-4 h-4" /> },
    { id: 'javaherdozi', label: 'جواهردوزی لباس', icon: <Gem className="w-4 h-4" /> },
    { id: 'koodak', label: 'لباس کودک', icon: <Heart className="w-4 h-4" /> },
    { id: 'workshop', label: 'کارگاه‌های تکمیلی', icon: <Compass className="w-4 h-4" /> },
  ];

  const renderAjaxResultsPanel = () => {
    if (!searchQuery.trim()) return null;
    return (
      <div
        role="region"
        aria-label="نتایج زنده جستجوی دوره‌ها"
        className="mt-3 bg-white border border-[#EFECE6] rounded-2xl shadow-[0_20px_50px_-16px_rgba(35,31,30,0.14)] overflow-hidden animate-sheet-up"
      >
        {ajaxLoading ? (
          <div className="p-5 flex items-center justify-center gap-2 text-xs text-zinc-500">
            <Loader2 className="w-4 h-4 animate-spin text-[#7E5F54]" />
            <span>در حال جستجو بین دوره‌ها...</span>
          </div>
        ) : ajaxResults.length === 0 ? (
          <div className="p-5 text-center space-y-1">
            <p className="text-xs font-semibold text-zinc-800">
              دوره‌ای با عبارت «{searchQuery}» یافت نشد.
            </p>
            <p className="text-[11px] text-zinc-500">
              عناوینی مانند نازک‌دوزی، مانتو، لباس شب یا مولر را امتحان کنید.
            </p>
          </div>
        ) : (
          <div>
            <div className="px-4 py-2.5 bg-[#FAF8F5] border-b border-[#EFECE6] flex items-center justify-between text-[11px] text-zinc-500">
              <span>نتایج جستجوی دوره‌ها</span>
              <span className="tabular-nums font-semibold text-[#5E443B]">
                {toPersianDigits(ajaxTotal)} دوره
              </span>
            </div>
            <ul className="divide-y divide-[#F2EEE8] max-h-[320px] overflow-y-auto">
              {ajaxResults.map((p) => (
                <li key={p.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectAjaxProduct(p.id)}
                    className="w-full px-4 py-3 flex items-center gap-3 hover:bg-[#FAF8F5] transition-colors text-right cursor-pointer"
                  >
                    <span className="w-11 h-11 rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#EFECE6] shrink-0">
                      <ProductVisual
                        visualType={p.visualType}
                        image={p.image}
                        alt={p.name}
                      />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs sm:text-sm font-semibold text-zinc-900 truncate">
                        {p.name}
                      </span>
                      <span className="block text-[11px] text-zinc-500 mt-0.5">
                        {p.categoryLabel} · {p.brand}
                      </span>
                    </span>
                    <span className="text-xs font-bold text-[#5E443B] tabular-nums shrink-0">
                      {formatToman(p.price)}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() => {
                setAjaxOpen(false);
                setDesktopSearchOpen(false);
                setMobileSearchOpen(false);
                onSearchSubmit(searchQuery);
              }}
              className="w-full py-3 px-4 bg-[#FAF8F5] hover:bg-[#EAE6DF]/70 border-t border-[#EFECE6] text-xs font-semibold text-[#5E443B] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <span>مشاهده همه نتایج</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <header ref={headerRef} className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#EAE6DF]">
        {/* Desktop Single-Row Minimal Academy Header */}
        <div className="hidden md:block relative">
          <div className="max-w-7xl mx-auto px-6 h-[74px] flex items-center justify-between gap-8">
            {/* Zone 1: Clean Brand Emblem + Wordmark */}
            <button
              type="button"
              onClick={() => handleMegaNavigate('home')}
              className="inline-flex items-center gap-3 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7E5F54] rounded-xl py-1 text-right"
            >
              <span className="w-10 h-10 rounded-xl overflow-hidden border border-[#DDD5CA] bg-[#EAE6DF] shrink-0">
                <img
                  src={resolveAssetPath(ACADEMY_ASSETS.logo)}
                  alt="لوگوی آکادمی تخصصی خیاطی وفا زاهدی"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </span>
              <span className="text-base font-extrabold text-[#231F1E] whitespace-nowrap shrink-0">
                {STORE_INFO.name}
              </span>
            </button>

            {/* Zone 2: Concise Academy Navigation Links */}
            <nav
              aria-label="منوی اصلی آکادمی"
              className="flex items-center gap-6 lg:gap-7 text-sm font-medium text-[#4A413C]"
            >
              <button
                type="button"
                onClick={() => handleMegaNavigate('home')}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'home' ? 'text-[#5E443B] font-bold' : 'hover:text-[#231F1E]'
                }`}
              >
                خانه
                {currentPage === 'home' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7E5F54] rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleMegaNavigate('shop', { category: 'all' })}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'shop' || currentPage === 'product'
                    ? 'text-[#5E443B] font-bold'
                    : 'hover:text-[#231F1E]'
                }`}
              >
                دوره‌ها
                {(currentPage === 'shop' || currentPage === 'product') && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7E5F54] rounded-full" />
                )}
              </button>

              <div
                onMouseEnter={openMegaMenu}
                onMouseLeave={scheduleCloseMegaMenu}
                className="relative flex items-center"
              >
                <button
                  type="button"
                  aria-expanded={megaMenuOpen}
                  aria-controls="desktop-mega-menu"
                  onClick={togglePinMegaMenu}
                  className={`inline-flex items-center gap-1.5 py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    megaMenuOpen ? 'text-[#5E443B] font-bold' : 'hover:text-[#231F1E]'
                  }`}
                >
                  <span>دپارتمان‌ها</span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 transition-transform duration-200 ${
                      megaMenuOpen ? 'rotate-180 text-[#7E5F54]' : 'text-zinc-400'
                    }`}
                  />
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleMegaNavigate('about')}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'about' ? 'text-[#5E443B] font-bold' : 'hover:text-[#231F1E]'
                }`}
              >
                درباره مدرس
                {currentPage === 'about' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7E5F54] rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleMegaNavigate('articles')}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'articles' || currentPage === 'article'
                    ? 'text-[#5E443B] font-bold'
                    : 'hover:text-[#231F1E]'
                }`}
              >
                مجله آموزشی
                {(currentPage === 'articles' || currentPage === 'article') && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7E5F54] rounded-full" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleMegaNavigate('contact')}
                className={`relative py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'contact' ? 'text-[#5E443B] font-bold' : 'hover:text-[#231F1E]'
                }`}
              >
                تماس
                {currentPage === 'contact' && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#7E5F54] rounded-full" />
                )}
              </button>
            </nav>

            {/* Zone 3: Focused Academy Utility & Primary Action */}
            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                aria-label="جستجوی دوره"
                aria-expanded={desktopSearchOpen}
                onClick={() => {
                  closeMegaMenu();
                  setDesktopSearchOpen((prev) => {
                    const next = !prev;
                    setAjaxOpen(next);
                    return next;
                  });
                }}
                className={`w-10 h-10 rounded-xl flex items-center justify-center border transition-colors cursor-pointer shrink-0 ${
                  desktopSearchOpen
                    ? 'bg-[#FAF8F5] border-[#7E5F54] text-[#5E443B]'
                    : 'bg-transparent border-transparent hover:bg-[#FAF8F5] hover:border-[#EFECE6] text-[#4A413C]'
                }`}
              >
                {desktopSearchOpen ? <X className="w-4 h-4" /> : <Search className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => handleMegaNavigate('dashboard')}
                className={`inline-flex items-center gap-2 h-10 px-3.5 rounded-xl border text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  currentPage === 'dashboard'
                    ? 'bg-[#FAF8F5] border-[#7E5F54] text-[#5E443B] font-semibold'
                    : 'bg-white border-[#EAE6DF] hover:border-[#7E5F54] text-[#231F1E]'
                }`}
              >
                <User className="w-4 h-4 text-[#7E5F54]" strokeWidth={1.85} />
                <span>{user ? user.name : 'پنل هنرجو'}</span>
              </button>

              <button
                type="button"
                onClick={onOpenCart}
                aria-label={
                  cartCount > 0
                    ? `تکمیل ثبت‌نام دوره (${toPersianDigits(cartCount)} دوره انتخاب‌شده)`
                    : 'صفحه ثبت‌نام دوره'
                }
                className={`inline-flex items-center gap-2 h-10 px-4 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  cartCount > 0 ||
                  currentPage === 'cart' ||
                  currentPage === 'checkout' ||
                  currentPage === 'thank-you'
                    ? 'bg-[#231F1E] hover:bg-[#5E443B] text-white'
                    : 'bg-[#7E5F54] hover:bg-[#5E443B] text-white'
                }`}
              >
                <ClipboardCheck className="w-4 h-4" strokeWidth={1.9} />
                <span>
                  {cartCount > 0
                    ? `تکمیل ثبت‌نام (${toPersianDigits(cartCount)})`
                    : 'ثبت‌نام دوره'}
                </span>
              </button>
            </div>
          </div>

          {/* Expandable Desktop Academy Course Search Drawer */}
          {desktopSearchOpen && (
            <div className="absolute inset-x-0 top-full z-50 bg-white/98 backdrop-blur-md border-b border-[#EAE6DF] shadow-[0_24px_48px_-20px_rgba(35,31,30,0.12)] animate-sheet-up">
              <div className="max-w-3xl mx-auto px-6 py-4">
                <form onSubmit={handleSearchSubmitForm} className="relative">
                  <label htmlFor="desktop-header-search" className="sr-only">
                    جستجو در دوره‌های آموزشی آکادمی
                  </label>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#7E5F54] absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={desktopSearchInputRef}
                      id="desktop-header-search"
                      type="search"
                      autoComplete="off"
                      value={searchQuery}
                      onFocus={() => setAjaxOpen(true)}
                      onChange={(e) => {
                        onSearchChange(e.target.value);
                        setAjaxOpen(true);
                      }}
                      placeholder="نام دوره یا تکنیک مورد نظر را بنویسید (مثلاً نازک‌دوزی، مولاژ، مولر)..."
                      className="w-full h-12 pr-11 pl-24 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] focus:bg-white focus:border-[#7E5F54] text-sm text-[#231F1E] placeholder:text-zinc-500 transition-colors focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="absolute left-1.5 top-1/2 -translate-y-1/2 h-9 px-4 rounded-lg bg-[#231F1E] hover:bg-[#5E443B] text-white text-xs font-medium transition-colors cursor-pointer"
                    >
                      جستجو
                    </button>
                  </div>

                  {ajaxOpen && renderAjaxResultsPanel()}
                </form>
              </div>
            </div>
          )}

          {/* Full-Width Minimal Academy Curriculum Mega Menu */}
          {megaMenuOpen && (
            <div
              id="desktop-mega-menu"
              onMouseEnter={openMegaMenu}
              onMouseLeave={scheduleCloseMegaMenu}
              className="absolute inset-x-0 top-full z-50 px-6 animate-sheet-up"
            >
              <div className="max-w-7xl mx-auto bg-white border border-[#EFECE6] border-t-0 rounded-b-3xl shadow-[0_28px_64px_-22px_rgba(35,31,30,0.16)] overflow-hidden">
                <div className="grid grid-cols-12 min-h-[340px]">
                  <div className="col-span-3 bg-[#FAF8F5] border-l border-[#EFECE6] p-4 space-y-1">
                    <p className="px-3 pb-2 text-[11px] font-medium text-zinc-500">
                      دپارتمان‌های آموزشی آکادمی
                    </p>
                    {MEGA_CATEGORIES.map((cat) => {
                      const isActive = cat.id === activeMegaId;
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onMouseEnter={() => setActiveMegaId(cat.id)}
                          onFocus={() => setActiveMegaId(cat.id)}
                          onClick={() => handleMegaNavigate('shop', { category: cat.id })}
                          className={`w-full flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl text-right transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-white border border-[#DDD5CA] text-[#5E443B] shadow-2xs'
                              : 'border border-transparent text-zinc-700 hover:bg-white/70 hover:text-[#231F1E]'
                          }`}
                        >
                          <span className="flex items-center gap-2.5 min-w-0">
                            <span
                              className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                                isActive
                                  ? 'bg-[#7E5F54] text-white'
                                  : 'bg-white border border-[#EFECE6] text-[#7E5F54]'
                              }`}
                            >
                              {cat.icon}
                            </span>
                            <span className="min-w-0">
                              <span className="block text-xs font-bold truncate">{cat.label}</span>
                              <span className="block text-[10px] text-zinc-500 truncate mt-0.5">
                                {cat.subtitle}
                              </span>
                            </span>
                          </span>
                          <ChevronLeft
                            className={`w-3.5 h-3.5 shrink-0 ${
                              isActive ? 'text-[#7E5F54]' : 'text-zinc-400'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>

                  <div className="col-span-5 p-6 flex flex-col justify-between bg-white">
                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-[#F2EEE8] pb-3">
                        <div>
                          <h3 className="text-base font-extrabold text-[#231F1E]">
                            {activeMegaConfig.label}
                          </h3>
                          <p className="text-xs text-zinc-500 mt-0.5">{activeMegaConfig.subtitle}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            handleMegaNavigate('shop', { category: activeMegaConfig.id })
                          }
                          className="text-xs font-semibold text-[#5E443B] hover:text-[#7E5F54] inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        >
                          <span>مشاهده همه این دپارتمان</span>
                          <ArrowLeft className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                        {activeMegaConfig.groups.map((group) => (
                          <div key={group.heading} className="space-y-2.5">
                            <p className="text-xs font-bold text-[#231F1E]">{group.heading}</p>
                            <ul className="space-y-2">
                              {group.links.map((item) => (
                                <li key={item.label}>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      if (item.productId) {
                                        handleMegaNavigate('product', { productId: item.productId });
                                      } else {
                                        handleMegaNavigate('shop', { category: item.category });
                                      }
                                    }}
                                    className="text-xs text-zinc-600 hover:text-[#5E443B] transition-colors text-right cursor-pointer leading-relaxed"
                                  >
                                    {item.label}
                                  </button>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#F2EEE8] flex items-center justify-between text-[11px] text-zinc-500">
                      <span>با مدرک رسمی فنی و حرفه‌ای</span>
                      <button
                        type="button"
                        onClick={() => handleMegaNavigate('shop', { category: 'all' })}
                        className="font-semibold text-[#231F1E] hover:text-[#5E443B] cursor-pointer"
                      >
                        همه دوره‌ها
                      </button>
                    </div>
                  </div>

                  <div className="col-span-4 p-6 bg-[#FAF8F5] border-r border-[#F2EEE8] flex flex-col justify-between">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[11px] font-semibold text-[#7E5F54]">
                        دوره برگزیده این بخش
                      </span>
                      <span className="text-[11px] text-zinc-500">{featuredMegaProduct.brand}</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleMegaNavigate('product', { productId: featuredMegaProduct.id })
                      }
                      className="group flex-1 rounded-2xl bg-white border border-[#EFECE6] hover:border-[#7E5F54] p-4 flex flex-col justify-between text-right transition-colors cursor-pointer"
                    >
                      <div className="aspect-[16/10] w-full rounded-xl overflow-hidden bg-[#FAF8F5]">
                        <ProductVisual
                          visualType={featuredMegaProduct.visualType}
                          image={featuredMegaProduct.image}
                          alt={featuredMegaProduct.name}
                          className="group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      </div>

                      <div className="pt-3 space-y-1.5">
                        <p className="text-xs sm:text-sm font-bold text-[#231F1E] group-hover:text-[#5E443B] line-clamp-1">
                          {featuredMegaProduct.name}
                        </p>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-xs font-bold text-[#231F1E] tabular-nums">
                            {formatToman(featuredMegaProduct.price)}
                          </span>
                          <span className="text-[11px] font-semibold text-[#5E443B] inline-flex items-center gap-1">
                            <span>جزئیات دوره</span>
                            <ChevronLeft className="w-3.5 h-3.5" />
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Mobile App Top Bar (56px high) */}
        <div className="flex md:hidden items-center justify-between px-3 h-[56px]">
          <button
            type="button"
            onClick={() => onToggleMobileMenu(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'بستن منوی موبایل' : 'باز کردن منوی موبایل'}
            aria-expanded={mobileMenuOpen}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#231F1E] hover:bg-[#FAF8F5] active:scale-95 transition-transform cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => handleMegaNavigate('home')}
            className="flex items-center gap-2 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7E5F54] rounded-lg"
          >
            <img
              src={resolveAssetPath(ACADEMY_ASSETS.logo)}
              alt="آکادمی وفا زاهدی"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-lg object-cover border border-[#DDD5CA] shrink-0"
            />
            <span className="text-sm font-extrabold text-[#231F1E] whitespace-nowrap">
              {STORE_INFO.name}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileSearchOpen((v) => !v);
              setAjaxOpen(true);
            }}
            aria-label="جستجو در دوره‌ها"
            aria-expanded={mobileSearchOpen}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#231F1E] hover:bg-[#FAF8F5] active:scale-95 transition-transform cursor-pointer"
          >
            {mobileSearchOpen ? <X className="w-5 h-5" /> : <Search className="w-5 h-5" />}
          </button>
        </div>

        {/* Mobile Inline AJAX Search Strip */}
        {mobileSearchOpen && (
          <form
            onSubmit={handleSearchSubmitForm}
            className="md:hidden px-3 pb-3 pt-1 bg-white border-t border-[#F2EEE8] animate-sheet-up relative"
          >
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                autoComplete="off"
                value={searchQuery}
                onFocus={() => setAjaxOpen(true)}
                onChange={(e) => {
                  onSearchChange(e.target.value);
                  setAjaxOpen(true);
                }}
                placeholder="جستجوی دوره..."
                className="w-full h-11 pr-9 pl-20 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm text-[#231F1E] focus:outline-none focus:border-[#7E5F54]"
              />
              <button
                type="submit"
                className="absolute left-1.5 top-1/2 -translate-y-1/2 h-8 px-3 rounded-lg bg-[#231F1E] text-white text-xs font-medium"
              >
                جستجو
              </button>
            </div>

            {ajaxOpen && renderAjaxResultsPanel()}
          </form>
        )}
      </header>

      {/* Animated Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="منوی ناوبری موبایل"
        >
          <div
            className="fixed inset-0 bg-[#231F1E]/40 backdrop-blur-xs transition-opacity"
            onClick={() => onToggleMobileMenu(false)}
          />

          <div className="relative w-[84%] max-w-[330px] h-full bg-white border-l border-[#DDD5CA] shadow-2xl flex flex-col justify-between overflow-y-auto animate-drawer-rtl">
            <div>
              <div className="flex items-center justify-between px-5 py-4 border-b border-[#EFECE6] bg-white">
                <div className="flex items-center gap-2.5">
                  <img
                    src={resolveAssetPath(ACADEMY_ASSETS.logo)}
                    alt="آکادمی وفا زاهدی"
                    referrerPolicy="no-referrer"
                    className="w-9 h-9 rounded-lg object-cover border border-[#DDD5CA]"
                  />
                  <p className="text-sm font-extrabold text-[#231F1E]">{STORE_INFO.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMobileMenu(false)}
                  aria-label="بستن منو"
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-zinc-600 hover:bg-[#FAF8F5]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-4">
                <button
                  type="button"
                  onClick={() => {
                    onNavigate('dashboard');
                    onToggleMobileMenu(false);
                  }}
                  className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-[#FAF8F5] border border-[#EFECE6] hover:border-[#7E5F54] transition-colors text-right"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-white border border-[#DDD5CA] text-[#7E5F54] flex items-center justify-center">
                      <User className="w-5 h-5" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-[#231F1E]">
                        {user ? user.name : 'پنل هنرجو'}
                      </p>
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {user
                          ? `${toPersianDigits(user.clubPoints)} امتیاز`
                          : 'ورود یا ثبت‌نام'}
                      </p>
                    </div>
                  </div>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>
              </div>

              <div className="px-4 pb-4">
                <p className="px-2 pb-2 text-xs font-medium text-zinc-500">دپارتمان‌های آموزشی</p>
                <div className="space-y-1">
                  {drawerCategories.map((cat, idx) => (
                    <button
                      key={cat.id}
                      type="button"
                      style={{ animationDelay: `${idx * 40}ms` }}
                      onClick={() => {
                        onNavigate('shop', { category: cat.id });
                        onToggleMobileMenu(false);
                      }}
                      className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F5] hover:text-[#5E443B] transition-colors"
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#EFECE6] text-[#7E5F54] flex items-center justify-center">
                          {cat.icon}
                        </span>
                        {cat.label}
                      </span>
                      <ChevronLeft className="w-4 h-4 text-zinc-400" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 py-3 border-t border-[#EFECE6] space-y-1">
                <button
                  type="button"
                  style={{ animationDelay: '250ms' }}
                  onClick={() => {
                    onNavigate('about');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F5]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#EFECE6] text-[#7E5F54] flex items-center justify-center">
                      <Award className="w-4 h-4" />
                    </span>
                    درباره مدرس
                  </span>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>

                <button
                  type="button"
                  style={{ animationDelay: '285ms' }}
                  onClick={() => {
                    onNavigate('articles');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F5]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#EFECE6] text-[#7E5F54] flex items-center justify-center">
                      <BookOpen className="w-4 h-4" />
                    </span>
                    مجله آموزشی
                  </span>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>

                <button
                  type="button"
                  style={{ animationDelay: '320ms' }}
                  onClick={() => {
                    onNavigate('faq');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F5]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#EFECE6] text-[#7E5F54] flex items-center justify-center">
                      <HelpCircle className="w-4 h-4" />
                    </span>
                    سوالات متداول
                  </span>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>

                <button
                  type="button"
                  style={{ animationDelay: '355ms' }}
                  onClick={() => {
                    onNavigate('contact');
                    onToggleMobileMenu(false);
                  }}
                  className="animate-menu-item w-full min-h-[44px] flex items-center justify-between px-3 py-2 rounded-xl text-sm font-medium text-zinc-800 hover:bg-[#FAF8F5]"
                >
                  <span className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#FAF8F5] border border-[#EFECE6] text-[#7E5F54] flex items-center justify-center">
                      <Info className="w-4 h-4" />
                    </span>
                    تماس با ما
                  </span>
                  <ChevronLeft className="w-4 h-4 text-zinc-400" />
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-[#EFECE6] bg-[#FAF8F5] space-y-2">
              <a
                href={`tel:${STORE_INFO.phoneMobilePrimaryRaw}`}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 rounded-xl bg-white border border-[#DDD5CA] text-[#5E443B] text-sm font-semibold"
              >
                <Phone className="w-4 h-4" />
                <span>مشاوره: <span dir="ltr">{STORE_INFO.phoneMobilePrimaryDisplay}</span></span>
              </a>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[40px] flex items-center justify-center gap-2 rounded-xl bg-white border border-[#EFECE6] text-zinc-700 hover:text-[#5E443B] text-xs font-semibold"
              >
                <Instagram className="w-4 h-4 text-[#7E5F54]" />
                <span dir="ltr">{STORE_INFO.instagramHandle}</span>
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Bottom App Navigation Bar (Mobile Thumb Zone — 60px high) */}
      <nav
        aria-label="نوار پایین اپلیکیشن"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EFECE6] pb-safe"
      >
        <div
          className={`grid ${
            currentPage === 'shop' ? 'grid-cols-5' : 'grid-cols-4'
          } h-[60px] items-center`}
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentPage === 'home' ? 'text-[#5E443B]' : 'text-zinc-500'
            }`}
          >
            <Home className="w-5 h-5" strokeWidth={currentPage === 'home' ? 2.25 : 1.75} />
            <span className="text-[11px] font-medium whitespace-nowrap">خانه</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentPage === 'shop' || currentPage === 'product'
                ? 'text-[#5E443B]'
                : 'text-zinc-500'
            }`}
          >
            <GraduationCap
              className="w-5 h-5"
              strokeWidth={currentPage === 'shop' || currentPage === 'product' ? 2.25 : 1.75}
            />
            <span className="text-[11px] font-medium whitespace-nowrap">دوره‌ها</span>
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={
              cartCount > 0
                ? `تکمیل ثبت‌نام (${toPersianDigits(cartCount)} دوره)`
                : 'صفحه ثبت‌نام دوره'
            }
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 cursor-pointer relative transition-colors ${
              currentPage === 'cart' || currentPage === 'checkout' || currentPage === 'thank-you'
                ? 'text-[#5E443B]'
                : 'text-zinc-700'
            }`}
          >
            <span className="relative flex items-center justify-center">
              <ClipboardCheck
                className="w-5 h-5 text-[#7E5F54]"
                strokeWidth={
                  currentPage === 'cart' || currentPage === 'checkout' || currentPage === 'thank-you'
                    ? 2.25
                    : 1.9
                }
              />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -left-2.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#7E5F54] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                  {toPersianDigits(cartCount)}
                </span>
              )}
            </span>
            <span className="text-[11px] font-semibold text-[#5E443B] whitespace-nowrap">ثبت‌نام</span>
          </button>

          {currentPage === 'shop' && (
            <button
              type="button"
              onClick={onToggleShopFilters}
              aria-expanded={shopFiltersOpen}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
                shopFiltersOpen ? 'text-[#5E443B]' : 'text-zinc-600'
              }`}
            >
              <Filter className="w-5 h-5" strokeWidth={shopFiltersOpen ? 2.25 : 1.75} />
              <span className="text-[11px] font-medium whitespace-nowrap">فیلتر</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className={`min-h-[44px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer ${
              currentPage === 'dashboard' ? 'text-[#5E443B]' : 'text-zinc-500'
            }`}
          >
            <User className="w-5 h-5" strokeWidth={currentPage === 'dashboard' ? 2.25 : 1.75} />
            <span className="text-[11px] font-medium whitespace-nowrap">
              {user ? 'پنل من' : 'ورود'}
            </span>
          </button>
        </div>
      </nav>
    </>
  );
};
