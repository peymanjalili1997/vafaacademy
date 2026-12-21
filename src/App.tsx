import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Instagram,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react';
import { ARTICLES, INITIAL_REVIEWS, PRODUCTS } from './data/catalog';
import { ACADEMY_ASSETS, STORE_INFO } from './data/storeInfo';
import { resolveAssetPath } from './utils/assetPath';
import { storeApi } from './utils/browserApi';
import {
  type Address,
  type CartItem,
  type Order,
  type Product,
  type ProductCategory,
  type ProductReview,
  type ShippingMethodId,
  type UserProfile,
} from './utils/storeLogic';
import { HeaderAndMobileNav, type AppPage } from './components/HeaderAndMobileNav';
import { FloatingContact } from './components/FloatingContact';
import { HomeView } from './components/HomeView';
import { ShopArchiveView } from './components/ShopArchiveView';
import { ProductDetailView } from './components/ProductDetailView';
import { ArticlesArchiveView, ArticleDetailView } from './components/ArticlesView';
import {
  EnrollmentPageView,
  ThankYouPageView,
} from './components/CartCheckoutPagesView';
import { AuthAndDashboardView } from './components/AuthAndDashboardView';
import { AboutPageView, ContactPageView, FaqPageView } from './components/StaticPagesView';

const TOKEN_KEY = 'wafa_auth_token';
const CART_KEY = 'wafa_cart_items';
const GUEST_WISHLIST_KEY = 'wafa_guest_wishlist';

export default function App() {
  const [currentPage, setCurrentPage] = useState<AppPage>('home');
  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [selectedArticleId, setSelectedArticleId] = useState<string>(ARTICLES[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopMobileFiltersOpen, setShopMobileFiltersOpen] = useState(false);
  const [promoCode, setPromoCode] = useState('');
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<Order | null>(null);

  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_KEY));
  const [user, setUser] = useState<UserProfile | null>(null);
  const [guestWishlist, setGuestWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(GUEST_WISHLIST_KEY);
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (!saved) return [];
      const parsed = JSON.parse(saved) as CartItem[];
      return Array.isArray(parsed) && parsed.length > 0
        ? [{ ...parsed[0], quantity: 1 }]
        : [];
    } catch {
      return [];
    }
  });

  const [reviewsMap, setReviewsMap] = useState<Record<string, ProductReview[]>>(INITIAL_REVIEWS);
  const [toast, setToast] = useState<{ msg: string; withCartLink?: boolean } | null>(null);

  const showToast = useCallback((msg: string, withCartLink = false) => {
    setToast({ msg, withCartLink });
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(guestWishlist));
    } catch {
      // ignore storage errors
    }
  }, [guestWishlist]);

  useEffect(() => {
    if (!token) {
      setUser(null);
      return;
    }
    let cancelled = false;
    storeApi
      .getMe(token)
      .then((profile) => {
        if (cancelled) return;
        if (profile) {
          setUser(profile);
        } else {
          localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      })
      .catch(() => {
        // offline resilience
      });
    return () => {
      cancelled = true;
    };
  }, [token]);

  useEffect(() => {
    if (currentPage !== 'product') return;
    storeApi
      .getReviews(selectedProductId)
      .then((reviews) => {
        setReviewsMap((prev) => ({ ...prev, [selectedProductId]: reviews }));
      })
      .catch(() => {});
  }, [currentPage, selectedProductId]);

  const navigate = useCallback(
    (
      page: AppPage,
      opts?: {
        category?: ProductCategory | 'all';
        productId?: string;
        articleId?: string;
      }
    ) => {
      if (opts?.category !== undefined) setSelectedCategory(opts.category);
      if (opts?.productId) setSelectedProductId(opts.productId);
      if (opts?.articleId) setSelectedArticleId(opts.articleId);
      setShopMobileFiltersOpen(false);
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  const cartCount = cart.length > 0 ? 1 : 0;

  const wishlistIds = user ? user.wishlistIds : guestWishlist;

  const handleAddToCart = useCallback(
    (product: Product, colorName?: string, storage?: string, goDirect = false) => {
      const chosenColor = colorName ?? product.colors[0]?.name ?? 'پکیج استاندارد دوره';
      const chosenStorage = storage ?? product.storages?.[0] ?? 'مجازی (ویدئو ضبط‌شده)';
      const hadDifferent = cart.length > 0 && cart[0].productId !== product.id;

      setCart([
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          image: product.image,
          visualType: product.visualType,
          colorName: chosenColor,
          storage: chosenStorage,
          quantity: 1,
        },
      ]);

      if (goDirect) {
        setCurrentPage('checkout');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        showToast(
          hadDifferent
            ? `دوره «${product.name}» جایگزین انتخاب قبلی شد.`
            : `دوره «${product.name}» آماده ثبت‌نام است.`
        );
      } else {
        showToast(
          hadDifferent
            ? `دوره «${product.name}» جایگزین انتخاب قبلی شد.`
            : `دوره «${product.name}» برای ثبت‌نام انتخاب شد.`,
          true
        );
      }
    },
    [cart, showToast]
  );

  const handleUpdateCoursePackage = useCallback((packageName: string) => {
    setCart((prev) =>
      prev.length > 0 ? [{ ...prev[0], colorName: packageName, quantity: 1 }] : prev
    );
  }, []);

  const handleUpdateCourseMode = useCallback((modeLabel: string) => {
    setCart((prev) =>
      prev.length > 0 ? [{ ...prev[0], storage: modeLabel, quantity: 1 }] : prev
    );
  }, []);

  const handleRemoveCartItem = useCallback(() => {
    setCart([]);
  }, []);

  const handleToggleWishlist = useCallback(
    async (productId: string) => {
      if (!token || !user) {
        setGuestWishlist((prev) => {
          const exists = prev.includes(productId);
          showToast(exists ? 'از نشان‌شده‌ها حذف شد.' : 'به دوره‌های نشان‌شده اضافه شد.');
          return exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        });
        return;
      }
      try {
        const data = await storeApi.toggleWishlist(token, productId);
        if (data.user) {
          setUser(data.user);
          const added = data.user.wishlistIds.includes(productId);
          showToast(added ? 'در لیست دوره‌های نشان‌شده ذخیره شد.' : 'از نشان‌شده‌ها حذف شد.');
        } else if (data.error) {
          showToast(data.error);
        }
      } catch {
        showToast('خطا در ذخیره دوره نشان‌شده.');
      }
    },
    [token, user, showToast]
  );

  const handleLogin = async (identifier: string, password: string): Promise<string | null> => {
    try {
      const data = await storeApi.login(identifier, password);
      if (data.error || !data.token || !data.user) return data.error || 'خطا در ورود.';
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      showToast(`خوش آمدید، ${data.user.name}`);
      return null;
    } catch {
      return 'امکان برقراری ارتباط با سرور وجود ندارد.';
    }
  };

  const handleRegister = async (payload: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }): Promise<string | null> => {
    try {
      const data = await storeApi.register(payload);
      if (data.error || !data.token || !data.user) return data.error || 'خطا در ثبت‌نام.';
      localStorage.setItem(TOKEN_KEY, data.token);
      setToken(data.token);
      setUser(data.user);
      showToast('پرونده هنرجویی شما با موفقیت ایجاد شد.');
      return null;
    } catch {
      return 'امکان برقراری ارتباط با سرور وجود ندارد.';
    }
  };

  const handleDemoLogin = async () => {
    try {
      const data = await storeApi.demoLogin();
      if (data.token && data.user) {
        localStorage.setItem(TOKEN_KEY, data.token);
        setToken(data.token);
        setUser(data.user);
        showToast(`ورود آزمایشی با حساب ${data.user.name} انجام شد.`);
      }
    } catch {
      showToast('خطا در ورود آزمایشی.');
    }
  };

  const handleLogout = async () => {
    if (token) {
      await storeApi.logout(token).catch(() => {});
    }
    localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
    showToast('از پنل هنرجو خارج شدید.');
  };

  const handleUpdateProfile = async (payload: {
    name: string;
    email: string;
    nationalCode: string;
    notificationsEnabled: boolean;
  }): Promise<string | null> => {
    if (!token) return 'احراز هویت منقضی شده است.';
    const data = await storeApi.updateProfile(token, payload);
    if (data.error || !data.user) return data.error || 'خطا در ذخیره اطلاعات.';
    setUser(data.user);
    return null;
  };

  const handleCreateTicket = async (payload: {
    subject: string;
    category: 'warranty' | 'order' | 'technical';
    orderCode?: string;
    message: string;
  }): Promise<string | null> => {
    if (!token) return 'لطفاً وارد شوید.';
    const data = await storeApi.createTicket(token, payload);
    if (data.error || !data.user) return data.error || 'خطا در ثبت تیکت.';
    setUser(data.user);
    return null;
  };

  const handlePlaceOrder = async (payload: {
    promoCode: string;
    paymentMethod: 'online' | 'cod';
    shippingMethod: ShippingMethodId;
    deliveryDateLabel: string;
    deliveryTimeSlot: string;
    address: Partial<Address>;
  }): Promise<{ order?: Order; error?: string }> => {
    try {
      const data = await storeApi.placeOrder(token, {
        items: cart,
        promoCode: payload.promoCode,
        paymentMethod: payload.paymentMethod,
        shippingMethod: payload.shippingMethod,
        deliveryDateLabel: payload.deliveryDateLabel,
        deliveryTimeSlot: payload.deliveryTimeSlot,
        address: payload.address,
      });
      if (data.error || !data.order) return { error: data.error || 'خطا در ثبت‌نام.' };
      setCart([]);
      if (data.user) setUser(data.user);
      return { order: data.order };
    } catch {
      return { error: 'خطا در ثبت‌نام دوره.' };
    }
  };

  const handleSubmitReview = async (
    productId: string,
    author: string,
    rating: number,
    comment: string
  ): Promise<string | null> => {
    try {
      const data = await storeApi.submitReview(token, productId, { author, rating, comment });
      const updatedReviews = data.reviews;
      if (data.error || !updatedReviews) return data.error || 'خطا در ثبت دیدگاه.';
      setReviewsMap((prev) => ({ ...prev, [productId]: updatedReviews }));
      return null;
    } catch {
      return 'خطا در ثبت دیدگاه.';
    }
  };

  const activeProduct = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) ?? PRODUCTS[0],
    [selectedProductId]
  );

  const activeArticle = useMemo(
    () => ARTICLES.find((a) => a.id === selectedArticleId) ?? ARTICLES[0],
    [selectedArticleId]
  );

  const relatedArticleProducts = useMemo(
    () => PRODUCTS.filter((p) => activeArticle.relatedProductIds.includes(p.id)),
    [activeArticle]
  );

  const relatedProductsForDetail = useMemo(() => {
    const sameCat = PRODUCTS.filter(
      (p) => p.id !== activeProduct.id && p.category === activeProduct.category
    );
    const others = PRODUCTS.filter(
      (p) => p.id !== activeProduct.id && p.category !== activeProduct.category
    );
    return [...sameCat, ...others].slice(0, 4);
  }, [activeProduct]);

  const relatedArticlesForDetail = useMemo(
    () => ARTICLES.filter((a) => a.id !== activeArticle.id).slice(0, 3),
    [activeArticle]
  );

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#231F1E] pb-[72px] md:pb-0">
      <HeaderAndMobileNav
        currentPage={currentPage}
        cartCount={cartCount}
        user={user}
        searchQuery={searchQuery}
        mobileMenuOpen={mobileMenuOpen}
        shopFiltersOpen={shopMobileFiltersOpen}
        onToggleShopFilters={() => setShopMobileFiltersOpen((v) => !v)}
        onSearchChange={setSearchQuery}
        onSearchSubmit={(q) => {
          setSearchQuery(q);
          navigate('shop');
        }}
        onToggleMobileMenu={setMobileMenuOpen}
        onNavigate={(page, opts) => navigate(page, opts)}
        onOpenCart={() => navigate('cart')}
      />

      <main className="flex-1">
        <div
          key={
            currentPage === 'product'
              ? `product-${selectedProductId}`
              : currentPage === 'article'
                ? `article-${selectedArticleId}`
                : currentPage
          }
          className="animate-page-enter"
        >
          {currentPage === 'home' && (
            <HomeView
              products={PRODUCTS}
              articles={ARTICLES}
              wishlistIds={wishlistIds}
              onNavigate={navigate}
              onQuickAdd={(p) => handleAddToCart(p)}
              onToggleWishlist={handleToggleWishlist}
            />
          )}

          {currentPage === 'shop' && (
            <ShopArchiveView
              products={PRODUCTS}
              selectedCategory={selectedCategory}
              searchQuery={searchQuery}
              wishlistIds={wishlistIds}
              mobileFiltersOpen={shopMobileFiltersOpen}
              onToggleMobileFilters={setShopMobileFiltersOpen}
              onCategoryChange={setSelectedCategory}
              onSearchQueryChange={setSearchQuery}
              onSelectProduct={(id) => navigate('product', { productId: id })}
              onQuickAdd={(p) => handleAddToCart(p)}
              onToggleWishlist={handleToggleWishlist}
            />
          )}

          {currentPage === 'product' && (
            <ProductDetailView
              product={activeProduct}
              relatedProducts={relatedProductsForDetail}
              reviews={reviewsMap[activeProduct.id] ?? []}
              isWishlisted={wishlistIds.includes(activeProduct.id)}
              onNavigateHome={() => navigate('home')}
              onNavigateShop={(cat) => navigate('shop', { category: cat ?? 'all' })}
              onSelectProduct={(id) => navigate('product', { productId: id })}
              onAddToCart={(p, c, s) => handleAddToCart(p, c, s, true)}
              onToggleWishlist={handleToggleWishlist}
              onSubmitReview={handleSubmitReview}
            />
          )}

          {currentPage === 'articles' && (
            <ArticlesArchiveView
              articles={ARTICLES}
              onSelectArticle={(id) => navigate('article', { articleId: id })}
            />
          )}

          {currentPage === 'article' && (
            <ArticleDetailView
              article={activeArticle}
              relatedArticles={relatedArticlesForDetail}
              relatedProducts={relatedArticleProducts}
              defaultAuthorName={user?.name}
              onNavigateHome={() => navigate('home')}
              onNavigateArticles={() => navigate('articles')}
              onSelectArticle={(id) => navigate('article', { articleId: id })}
              onSelectProduct={(id) => navigate('product', { productId: id })}
              onQuickAdd={(p) => handleAddToCart(p)}
            />
          )}

          {currentPage === 'about' && <AboutPageView onNavigate={(p) => navigate(p)} />}
          {currentPage === 'contact' && <ContactPageView onNavigate={(p) => navigate(p)} />}
          {currentPage === 'faq' && <FaqPageView onNavigate={(p) => navigate(p)} />}

          {(currentPage === 'cart' || currentPage === 'checkout') && (
            <EnrollmentPageView
              items={cart}
              products={PRODUCTS}
              promoCode={promoCode}
              user={user}
              onPromoCodeChange={setPromoCode}
              onUpdatePackage={handleUpdateCoursePackage}
              onUpdateMode={handleUpdateCourseMode}
              onRemoveItem={handleRemoveCartItem}
              onGoToShop={() => navigate('shop')}
              onSelectProduct={(id) => navigate('product', { productId: id })}
              onGoToDashboard={() => navigate('dashboard')}
              onPlaceOrder={handlePlaceOrder}
              onOrderSuccess={(order) => {
                setLastConfirmedOrder(order);
                setPromoCode('');
                navigate('thank-you');
              }}
            />
          )}

          {currentPage === 'thank-you' && (
            <ThankYouPageView
              order={lastConfirmedOrder}
              user={user}
              onGoToDashboard={() => navigate('dashboard')}
              onGoToShop={() => navigate('shop')}
              onGoHome={() => navigate('home')}
            />
          )}

          {currentPage === 'dashboard' && (
            <AuthAndDashboardView
              user={user}
              products={PRODUCTS}
              onLogin={handleLogin}
              onRegister={handleRegister}
              onDemoLogin={handleDemoLogin}
              onLogout={handleLogout}
              onUpdateProfile={handleUpdateProfile}
              onCreateTicket={handleCreateTicket}
              onToggleWishlist={handleToggleWishlist}
              onQuickAdd={(p) => handleAddToCart(p)}
              onSelectProduct={(id) => navigate('product', { productId: id })}
            />
          )}
        </div>
      </main>

      {/* Rich Minimal 4-Column Footer */}
      <footer id="site-footer" className="bg-[#FAF8F5] border-t border-[#EAE6DF] mt-12">
        <div className="max-w-7xl mx-auto px-4 md:px-6 py-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-4 space-y-3.5">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="inline-flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#7E5F54] rounded-xl text-right"
            >
              <img
                src={resolveAssetPath(ACADEMY_ASSETS.logo)}
                alt="آکادمی خیاطی وفا زاهدی"
                className="w-12 h-12 rounded-xl object-cover border border-[#DDD5CA]"
              />
              <div>
                <span className="block text-sm font-extrabold text-[#231F1E]">
                  {STORE_INFO.name}
                </span>
                <span className="block text-[10px] tracking-[0.16em] text-[#7E5F54] uppercase">
                  {STORE_INFO.englishName}
                </span>
              </div>
            </button>
            <p className="text-xs sm:text-sm text-[#4A413C] leading-relaxed max-w-sm">
              {STORE_INFO.tagline}
            </p>
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-medium text-[#5E443B]">
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3 py-1.5 rounded-lg bg-white border border-[#DDD5CA] hover:border-[#7E5F54] inline-flex items-center gap-1.5 transition-colors"
              >
                <Instagram className="w-3.5 h-3.5 text-[#7E5F54]" />
                <span dir="ltr">{STORE_INFO.instagramHandle}</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <h3 className="text-sm font-bold text-[#231F1E]">دپارتمان‌های آموزشی</h3>
            <ul className="space-y-2 text-xs text-[#4A413C]">
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'nazokdozi' })} className="hover:text-[#7E5F54] cursor-pointer">
                  نازک‌دوزی جامع و پایه
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'manto' })} className="hover:text-[#7E5F54] cursor-pointer">
                  مانتو و پالتودوزی مزونی
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'shab-aroos' })} className="hover:text-[#7E5F54] cursor-pointer">
                  لباس شب، دکلته و عروس
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'olgoosazi' })} className="hover:text-[#7E5F54] cursor-pointer">
                  الگوسازی پیشرفته مولر و متریک
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'javaherdozi' })} className="hover:text-[#7E5F54] cursor-pointer">
                  جواهردوزی و تنبوردوزی
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'koodak' })} className="hover:text-[#7E5F54] cursor-pointer">
                  طراحی و دوخت لباس کودک
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('shop', { category: 'workshop' })} className="hover:text-[#7E5F54] cursor-pointer">
                  کارگاه‌های تکمیلی و مزون‌داری
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <h3 className="text-sm font-bold text-[#231F1E]">دسترسی و راهنما</h3>
            <ul className="space-y-2 text-xs text-[#4A413C]">
              <li>
                <button type="button" onClick={() => navigate('about')} className="hover:text-[#7E5F54] cursor-pointer">
                  درباره مدرس (وفا زاهدی)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('contact')} className="hover:text-[#7E5F54] cursor-pointer">
                  تماس و مشاوره ثبت‌نام
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('faq')} className="hover:text-[#7E5F54] cursor-pointer">
                  سوالات متداول
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('articles')} className="hover:text-[#7E5F54] cursor-pointer">
                  مقالات آموزشی رایگان
                </button>
              </li>
              <li>
                <button type="button" onClick={() => navigate('dashboard')} className="hover:text-[#7E5F54] cursor-pointer">
                  پنل هنرجو و پشتیبانی
                </button>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5 text-xs text-[#4A413C]">
            <h3 className="text-sm font-bold text-[#231F1E]">ارتباط با آموزشگاه اهواز</h3>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-[#7E5F54] shrink-0 mt-0.5" />
              <span>{STORE_INFO.address}</span>
            </p>
            <p className="flex items-center gap-2 tabular-nums">
              <Phone className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <span className="flex flex-wrap items-center gap-2">
                <a href={`tel:${STORE_INFO.phoneLandlineRaw}`} dir="ltr" className="hover:text-[#7E5F54] font-semibold">
                  {STORE_INFO.phoneLandlineDisplay}
                </a>
                <span className="text-[#DDD5CA]">·</span>
                <a href={`tel:${STORE_INFO.phoneMobilePrimaryRaw}`} dir="ltr" className="hover:text-[#7E5F54] font-semibold">
                  {STORE_INFO.phoneMobilePrimaryDisplay}
                </a>
              </span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <span dir="ltr">{STORE_INFO.email}</span>
            </p>
            <p className="flex items-center gap-2">
              <Instagram className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="font-semibold text-[#7E5F54] hover:underline"
              >
                {STORE_INFO.instagramHandle}
              </a>
            </p>
            <p className="text-[11px] text-[#6E645D] pt-1">
              پاسخگویی: {STORE_INFO.hours}
            </p>
          </div>
        </div>
        <div className="border-t border-[#EAE6DF] py-4 px-4 text-center text-[11px] text-[#6E645D]">
          آکادمی تخصصی خیاطی و طراحی دوخت وفا زاهدی · ۱۴۰۵ · Unique and Beautiful
        </div>
      </footer>

      <div className={currentPage === 'product' ? 'hidden md:block' : ''}>
        <FloatingContact />
      </div>

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed top-16 md:top-20 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#231F1E] text-white text-xs font-medium shadow-xl inline-flex items-center gap-3 animate-sheet-up max-w-[92vw]"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#E5DDD3] shrink-0" />
            <span>{toast.msg}</span>
          </span>
          {toast.withCartLink && (
            <button
              type="button"
              onClick={() => {
                setToast(null);
                navigate('cart');
              }}
              className="px-2.5 py-1 rounded-lg bg-[#7E5F54] hover:bg-[#5E443B] text-white text-[11px] font-bold whitespace-nowrap cursor-pointer"
            >
              تکمیل ثبت‌نام دوره
            </button>
          )}
        </div>
      )}
    </div>
  );
}
