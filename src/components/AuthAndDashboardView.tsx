import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  Copy,
  ExternalLink,
  Eye,
  EyeOff,
  GraduationCap,
  Heart,
  LayoutDashboard,
  LifeBuoy,
  Link2,
  LogIn,
  LogOut,
  MapPin,
  UserCheck,
  UserCog,
  UserPlus,
} from 'lucide-react';
import {
  formatToman,
  toPersianDigits,
  type Order,
  type OrderStatus,
  type Product,
  type UserProfile,
} from '../utils/storeLogic';
import { STORE_INFO } from '../data/storeInfo';
import { ProductVisual } from './ProductVisual';

type DashboardTab =
  | 'overview'
  | 'orders'
  | 'wishlist'
  | 'tickets'
  | 'profile';

interface AuthAndDashboardViewProps {
  user: UserProfile | null;
  products: Product[];
  onLogin: (identifier: string, password: string) => Promise<string | null>;
  onRegister: (payload: {
    name: string;
    phone: string;
    email: string;
    password: string;
  }) => Promise<string | null>;
  onDemoLogin: () => Promise<void>;
  onLogout: () => Promise<void>;
  onUpdateProfile: (payload: {
    name: string;
    email: string;
    nationalCode: string;
    notificationsEnabled: boolean;
  }) => Promise<string | null>;
  onCreateTicket: (payload: {
    subject: string;
    category: 'warranty' | 'order' | 'technical';
    orderCode?: string;
    message: string;
  }) => Promise<string | null>;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onSelectProduct: (productId: string) => void;
}

export const AuthAndDashboardView: React.FC<AuthAndDashboardViewProps> = ({
  user,
  products,
  onLogin,
  onRegister,
  onDemoLogin,
  onLogout,
  onUpdateProfile,
  onCreateTicket,
  onToggleWishlist,
  onQuickAdd,
  onSelectProduct,
}) => {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [showPass, setShowPass] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  // Login form state
  const [loginId, setLoginId] = useState('');
  const [loginPass, setLoginPass] = useState('');

  // Register form state
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass, setRegPass] = useState('');

  // Dashboard navigation state
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [copiedLinkId, setCopiedLinkId] = useState<string | null>(null);

  // Ticket form state
  const [ticketSubject, setTicketSubject] = useState('');
  const [ticketCategory, setTicketCategory] = useState<'warranty' | 'order' | 'technical'>('technical');
  const [ticketOrderCode, setTicketOrderCode] = useState('');
  const [ticketMessage, setTicketMessage] = useState('');
  const [ticketError, setTicketError] = useState<string | null>(null);
  const [ticketSaved, setTicketSaved] = useState(false);

  // Profile form state
  const [profName, setProfName] = useState(user?.name ?? '');
  const [profEmail, setProfEmail] = useState(user?.email ?? '');
  const [profNational, setProfNational] = useState(user?.nationalCode ?? '');
  const [profNotify, setProfNotify] = useState(user?.notificationsEnabled ?? true);
  const [profMsg, setProfMsg] = useState<string | null>(null);
  const [profErr, setProfErr] = useState<string | null>(null);

  const syncProfileForm = (u: UserProfile) => {
    setProfName(u.name);
    setProfEmail(u.email);
    setProfNational(u.nationalCode ?? '');
    setProfNotify(u.notificationsEnabled);
  };

  if (!user) {
    const handleLoginSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      setAuthLoading(true);
      const err = await onLogin(loginId, loginPass);
      setAuthLoading(false);
      if (err) setAuthError(err);
    };

    const handleRegisterSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      setAuthError(null);
      setAuthLoading(true);
      const err = await onRegister({
        name: regName,
        phone: regPhone,
        email: regEmail,
        password: regPass,
      });
      setAuthLoading(false);
      if (err) setAuthError(err);
    };

    return (
      <div className="max-w-xl mx-auto px-4 py-8 md:py-14">
        <div className="bg-white border border-[#EAE6DF] rounded-3xl p-6 sm:p-9 shadow-[0_20px_50px_-24px_rgba(79,57,49,0.14)] space-y-6">
          <div className="text-center space-y-1">
            <h1 className="font-display text-2xl text-[#231F1E]">
              پنل هنرجویان آکادمی
            </h1>
            <p className="text-xs text-[#6E645D]">
              مشاهده دوره‌ها و پرسش از استاد
            </p>
          </div>

          {/* Auth Tabs */}
          <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl bg-[#F2EEE8]">
            <button
              type="button"
              onClick={() => {
                setAuthMode('login');
                setAuthError(null);
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                authMode === 'login' ? 'bg-white text-[#231F1E] shadow-xs' : 'text-[#6E645D]'
              }`}
            >
              <LogIn className="w-4 h-4" />
              <span>ورود هنرجو</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode('register');
                setAuthError(null);
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                authMode === 'register' ? 'bg-white text-[#231F1E] shadow-xs' : 'text-[#6E645D]'
              }`}
            >
              <UserPlus className="w-4 h-4" />
              <span>ثبت‌نام هنرجو</span>
            </button>
          </div>

          {authError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5">
              {authError}
            </p>
          )}

          {authMode === 'login' ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="login-id" className="block text-xs font-medium text-[#4A413C] mb-1.5">
                  شماره موبایل یا ایمیل
                </label>
                <input
                  id="login-id"
                  type="text"
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="09161234567 یا email@example.com"
                  dir="ltr"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                />
              </div>

              <div>
                <label htmlFor="login-pass" className="block text-xs font-medium text-[#4A413C] mb-1.5">
                  رمز عبور
                </label>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPass ? 'text' : 'password'}
                    value={loginPass}
                    onChange={(e) => setLoginPass(e.target.value)}
                    placeholder="••••••"
                    dir="ltr"
                    className="w-full h-11 px-3.5 pl-11 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass((v) => !v)}
                    aria-label={showPass ? 'مخفی کردن رمز' : 'نمایش رمز'}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center text-[#8E7F75] hover:text-[#231F1E] cursor-pointer"
                  >
                    {showPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[46px] rounded-xl bg-[#231F1E] hover:bg-[#3A322E] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'در حال ورود...' : 'ورود به پنل هنرجو'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div>
                <label htmlFor="reg-name" className="block text-xs font-medium text-[#4A413C] mb-1">
                  نام و نام خانوادگی
                </label>
                <input
                  id="reg-name"
                  type="text"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  placeholder="مثلاً سارا کیانی"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm focus:outline-none focus:border-[#7E5F54]"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label htmlFor="reg-phone" className="block text-xs font-medium text-[#4A413C] mb-1">
                    شماره موبایل
                  </label>
                  <input
                    id="reg-phone"
                    type="tel"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="09161234567"
                    dir="ltr"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                  />
                </div>
                <div>
                  <label htmlFor="reg-email" className="block text-xs font-medium text-[#4A413C] mb-1">
                    ایمیل
                  </label>
                  <input
                    id="reg-email"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="name@example.com"
                    dir="ltr"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                  />
                </div>
              </div>
              <div>
                <label htmlFor="reg-pass" className="block text-xs font-medium text-[#4A413C] mb-1">
                  رمز عبور (حداقل ۶ کاراکتر)
                </label>
                <input
                  id="reg-pass"
                  type="password"
                  value={regPass}
                  onChange={(e) => setRegPass(e.target.value)}
                  placeholder="••••••"
                  dir="ltr"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                />
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[46px] rounded-xl bg-[#231F1E] hover:bg-[#3A322E] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
              >
                {authLoading ? 'در حال ثبت‌نام...' : 'ایجاد حساب هنرجو'}
              </button>
            </form>
          )}

          {/* Quick Demo Student Entry */}
          <div className="pt-4 border-t border-[#F2EEE8]">
            <button
              type="button"
              onClick={onDemoLogin}
              className="w-full min-h-[44px] rounded-xl bg-[#FAF8F5] border border-[#C8B5A8] hover:bg-[#F2EEE8] text-[#5E443B] text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <UserCheck className="w-4 h-4 text-[#7E5F54]" />
              <span>ورود سریع با حساب آزمایشی (نگار شریفی)</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: DashboardTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'پیشخوان', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'orders', label: 'دوره‌های من', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'wishlist', label: 'نشان‌شده‌ها', icon: <Heart className="w-4 h-4" /> },
    { id: 'tickets', label: 'پشتیبانی', icon: <LifeBuoy className="w-4 h-4" /> },
    { id: 'profile', label: 'پروفایل', icon: <UserCog className="w-4 h-4" /> },
  ];

  const totalSpent = user.orders.reduce((sum, o) => sum + o.total, 0);
  const activeOrdersCount = user.orders.filter((o) => o.status !== 'delivered').length;
  const wishlistProducts = products.filter((p) => user.wishlistIds.includes(p.id));
  const selectedOrder: Order | null =
    selectedOrderId ? user.orders.find((o) => o.id === selectedOrderId) ?? null : null;

  const statusLabel = (st: OrderStatus) =>
    st === 'processing'
      ? 'در حال فعال‌سازی'
      : st === 'shipped'
        ? 'هماهنگ‌شده برای شروع'
        : 'دسترسی دوره فعال است';

  const getOrderCourseMeta = (order: Order) => {
    const primaryItem = order.items[0];
    const catalogCourse = primaryItem
      ? products.find((p) => p.id === primaryItem.productId)
      : undefined;
    const isInPerson =
      order.shippingMethod === 'inperson-ahvaz' ||
      Boolean(primaryItem?.storage?.includes('حضوری'));
    const courseSlug = catalogCourse?.slug ?? primaryItem?.productId ?? 'course';
    const accessUrl = `https://wafaacademy.ir/classroom/${courseSlug}?code=${encodeURIComponent(order.code)}`;
    const whatsappMessage = encodeURIComponent(
      `سلام، درباره ثبت‌نام دوره «${primaryItem?.name ?? ''}» با شماره سفارش ${order.code} پیام می‌دهم.`
    );
    const whatsappLink = `${STORE_INFO.whatsappUrl}?text=${whatsappMessage}`;

    return { primaryItem, catalogCourse, isInPerson, accessUrl, whatsappLink };
  };

  const handleCopyAccessLink = async (orderId: string, url: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const el = document.createElement('textarea');
        el.value = url;
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setCopiedLinkId(orderId);
      window.setTimeout(() => {
        setCopiedLinkId((prev) => (prev === orderId ? null : prev));
      }, 2200);
    } catch {
      setCopiedLinkId(null);
    }
  };

  const handleTabChange = (tabId: DashboardTab) => {
    setActiveTab(tabId);
    setSelectedOrderId(null);
    if (tabId === 'profile') syncProfileForm(user);
  };

  const handleTicketSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setTicketError(null);
    setTicketSaved(false);
    const err = await onCreateTicket({
      subject: ticketSubject,
      category: ticketCategory,
      orderCode: ticketOrderCode,
      message: ticketMessage,
    });
    if (err) {
      setTicketError(err);
    } else {
      setTicketSubject('');
      setTicketOrderCode('');
      setTicketMessage('');
      setTicketSaved(true);
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfMsg(null);
    setProfErr(null);
    const err = await onUpdateProfile({
      name: profName,
      email: profEmail,
      nationalCode: profNational,
      notificationsEnabled: profNotify,
    });
    if (err) setProfErr(err);
    else setProfMsg('اطلاعات پرونده هنرجویی شما با موفقیت به‌روزرسانی شد.');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar (Desktop) & Tab Scroller (Mobile) */}
        <aside className="lg:col-span-3 space-y-4 lg:sticky lg:top-24">
          <div className="p-5 rounded-3xl bg-white border border-[#EAE6DF] space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#8D6E63] to-[#5E443B] text-white font-bold text-lg flex items-center justify-center shrink-0">
                {user.name.slice(0, 1)}
              </div>
              <div className="min-w-0">
                <h1 className="text-base font-bold text-[#231F1E] truncate">{user.name}</h1>
                <p className="text-xs text-[#6E645D] tabular-nums mt-0.5">{toPersianDigits(user.phone)}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-[#F2EEE8] flex items-center justify-between text-xs">
              <span className="text-[#6E645D] inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#7E5F54]" />
                باشگاه هنرجویان {user.tier}
              </span>
              <span className="font-bold text-[#5E443B] tabular-nums">
                {toPersianDigits(user.clubPoints)} امتیاز
              </span>
            </div>
          </div>

          {/* Navigation Menu */}
          <nav
            aria-label="منوی پنل هنرجو"
            className="flex lg:flex-col gap-1.5 overflow-x-auto no-scrollbar p-1.5 lg:p-2 rounded-2xl bg-white border border-[#EAE6DF]"
          >
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#FAF8F5] text-[#5E443B] border border-[#C8B5A8] font-semibold'
                      : 'text-[#4A413C] hover:bg-[#FAF8F5] border border-transparent'
                  }`}
                >
                  <span className={active ? 'text-[#7E5F54]' : 'text-[#8E7F75]'}>{tab.icon}</span>
                  <span>{tab.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={onLogout}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-2.5 text-red-700 hover:bg-red-50 whitespace-nowrap shrink-0 cursor-pointer lg:mt-2 lg:border-t lg:border-[#F2EEE8]"
            >
              <LogOut className="w-4 h-4" />
              <span>خروج از حساب</span>
            </button>
          </nav>
        </aside>

        {/* Main Content Panel */}
        <div className="lg:col-span-9 space-y-6">
          {activeTab === 'overview' && (
            <>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4">
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EAE6DF]">
                  <p className="text-xs text-[#6E645D]">در حال فعال‌سازی</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#231F1E] mt-2 tabular-nums">
                    {toPersianDigits(activeOrdersCount)}
                  </p>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EAE6DF]">
                  <p className="text-xs text-[#6E645D]">ثبت‌نام‌ها</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#231F1E] mt-2 tabular-nums">
                    {toPersianDigits(user.orders.length)}
                  </p>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EAE6DF]">
                  <p className="text-xs text-[#6E645D]">مجموع شهریه</p>
                  <p className="text-lg sm:text-2xl font-bold text-[#231F1E] mt-2 tabular-nums">
                    {toPersianDigits(totalSpent.toLocaleString('fa-IR'))}{' '}
                    <span className="text-xs font-normal text-[#6E645D]">تومان</span>
                  </p>
                </div>
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#EAE6DF]">
                  <p className="text-xs text-[#6E645D]">امتیاز</p>
                  <p className="text-xl sm:text-2xl font-bold text-[#7E5F54] mt-2 tabular-nums">
                    {toPersianDigits(user.clubPoints)}
                  </p>
                </div>
              </div>

              {/* Latest Enrollment Tracking */}
              <div className="p-6 rounded-3xl bg-white border border-[#EAE6DF] space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#231F1E]">آخرین ثبت‌نام آموزشی</h2>
                  <button
                    type="button"
                    onClick={() => handleTabChange('orders')}
                    className="text-xs font-semibold text-[#7E5F54] cursor-pointer"
                  >
                    مشاهده همه دوره‌ها
                  </button>
                </div>

                {user.orders.length === 0 ? (
                  <p className="text-sm text-[#6E645D] py-4">
                    هنوز در دوره‌ای ثبت‌نام نکرده‌اید. می‌توانید از بخش دوره‌های آموزشی اولین دوره خود را انتخاب کنید.
                  </p>
                ) : (() => {
                  const latestOrder = user.orders[0];
                  const { primaryItem, catalogCourse } = getOrderCourseMeta(latestOrder);
                  return (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveTab('orders');
                        setSelectedOrderId(latestOrder.id);
                      }}
                      className="w-full text-right p-4 rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] hover:border-[#7E5F54] transition-colors flex items-center gap-4 cursor-pointer"
                    >
                      {primaryItem && (
                        <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-white border border-[#EAE6DF] shrink-0">
                          <ProductVisual
                            visualType={catalogCourse?.visualType ?? primaryItem.visualType}
                            image={catalogCourse?.image ?? primaryItem.image}
                            alt={primaryItem.name}
                          />
                        </span>
                      )}
                      <span className="min-w-0 flex-1 space-y-1.5">
                        <span className="block text-sm font-bold text-[#231F1E] truncate">
                          {primaryItem?.name ?? 'دوره ثبت‌نام‌شده'}
                        </span>
                        <span className="flex flex-wrap items-center gap-2 text-xs text-[#6E645D]">
                          <span className="tabular-nums font-medium text-[#5E443B]">
                            شماره سفارش: {latestOrder.code}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">{latestOrder.createdAt}</span>
                        </span>
                      </span>
                      <ChevronLeft className="w-4 h-4 text-[#8E7F75] shrink-0" />
                    </button>
                  );
                })()}
              </div>
            </>
          )}

          {activeTab === 'orders' && !selectedOrder && (
            <div className="p-6 rounded-3xl bg-white border border-[#EAE6DF] space-y-5">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-bold text-[#231F1E]">دوره‌های من</h2>
                <span className="text-xs text-[#6E645D] tabular-nums">
                  {toPersianDigits(user.orders.length)} دوره
                </span>
              </div>

              {user.orders.length === 0 ? (
                <p className="text-sm text-[#6E645D] py-8 text-center">
                  هنوز در دوره‌ای ثبت‌نام نکرده‌اید.
                </p>
              ) : (
                <div className="divide-y divide-[#EFECE6] border border-[#EAE6DF] rounded-2xl overflow-hidden bg-white">
                  {user.orders.map((order) => {
                    const { primaryItem, catalogCourse } = getOrderCourseMeta(order);
                    return (
                      <button
                        key={order.id}
                        type="button"
                        onClick={() => setSelectedOrderId(order.id)}
                        className="w-full p-4 sm:p-5 flex items-center gap-4 text-right hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                      >
                        <span className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#EAE6DF] shrink-0">
                          <ProductVisual
                            visualType={catalogCourse?.visualType ?? primaryItem?.visualType ?? 'svg-nazokdozi'}
                            image={catalogCourse?.image ?? primaryItem?.image ?? ''}
                            alt={primaryItem?.name ?? order.code}
                          />
                        </span>

                        <span className="min-w-0 flex-1 space-y-1.5">
                          <span className="block text-sm sm:text-base font-bold text-[#231F1E] truncate">
                            {primaryItem?.name ?? 'دوره آموزشی'}
                          </span>
                          <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#6E645D]">
                            <span className="tabular-nums font-medium text-[#5E443B]">
                              شماره سفارش: {order.code}
                            </span>
                            <span aria-hidden="true" className="text-[#DDD5CA]">·</span>
                            <span className="tabular-nums">{order.createdAt}</span>
                          </span>
                        </span>

                        <ChevronLeft className="w-4 h-4 text-[#8E7F75] shrink-0" />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && selectedOrder && (() => {
            const { primaryItem, catalogCourse, isInPerson, accessUrl, whatsappLink } =
              getOrderCourseMeta(selectedOrder);
            const copied = copiedLinkId === selectedOrder.id;

            return (
              <div className="space-y-5">
                <div className="p-5 sm:p-6 rounded-3xl bg-white border border-[#EAE6DF] space-y-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#EFECE6]">
                    <button
                      type="button"
                      onClick={() => setSelectedOrderId(null)}
                      className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5E443B] hover:text-[#231F1E] transition-colors cursor-pointer"
                    >
                      <ArrowRight className="w-4 h-4" />
                      <span>بازگشت به دوره‌های من</span>
                    </button>
                    <span className="text-xs text-[#6E645D] tabular-nums">
                      شماره سفارش: {selectedOrder.code}
                    </span>
                  </div>

                  {/* Course Hero Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#EAE6DF] shrink-0">
                      <ProductVisual
                        visualType={catalogCourse?.visualType ?? primaryItem?.visualType ?? 'svg-nazokdozi'}
                        image={catalogCourse?.image ?? primaryItem?.image ?? ''}
                        alt={primaryItem?.name ?? selectedOrder.code}
                      />
                    </div>
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#6E645D]">
                        {catalogCourse && <span>{catalogCourse.categoryLabel}</span>}
                        {catalogCourse && <span aria-hidden="true">·</span>}
                        <span className="font-semibold text-[#7E5F54]">
                          {statusLabel(selectedOrder.status)}
                        </span>
                      </div>
                      <h2 className="text-lg sm:text-xl font-bold text-[#231F1E]">
                        {primaryItem?.name ?? 'دوره آموزشی'}
                      </h2>
                      <p className="text-xs text-[#6E645D] tabular-nums">
                        تاریخ ثبت‌نام: {selectedOrder.createdAt}
                      </p>
                      {primaryItem && (
                        <div className="pt-1">
                          <button
                            type="button"
                            onClick={() => onSelectProduct(primaryItem.productId)}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E443B] hover:text-[#231F1E] cursor-pointer"
                          >
                            <GraduationCap className="w-4 h-4 text-[#7E5F54]" />
                            <span>مشاهده صفحه معرفی و سرفصل‌های دوره</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Course Access Link Section */}
                  <div className="p-5 rounded-2xl bg-[#FAF8F5] border border-[#C8B5A8] space-y-4">
                    <div className="space-y-1">
                      <h3 className="text-sm font-bold text-[#231F1E] inline-flex items-center gap-2">
                        <Link2 className="w-4 h-4 text-[#7E5F54]" />
                        <span>{isInPerson ? 'برنامه و لینک هماهنگی کلاس حضوری' : 'لینک دسترسی به دوره'}</span>
                      </h3>
                      <p className="text-xs text-[#6E645D]">
                        {isInPerson
                          ? 'جزئیات زمان‌بندی و نشانی کارگاه آموزشی برای شرکت در جلسات حضوری'
                          : 'با استفاده از لینک زیر به ویدئوهای ضبط‌شده، جزوه و گروه رفع اشکال دسترسی دارید.'}
                      </p>
                    </div>

                    {isInPerson && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#4A413C]">
                        <div className="flex items-start gap-2">
                          <Calendar className="w-4 h-4 text-[#7E5F54] shrink-0 mt-0.5" />
                          <span>
                            {selectedOrder.deliveryDateLabel ?? 'برنامه کلاس'}
                            {selectedOrder.deliveryTimeSlot ? ` · ${selectedOrder.deliveryTimeSlot}` : ''}
                          </span>
                        </div>
                        <div className="flex items-start gap-2">
                          <MapPin className="w-4 h-4 text-[#7E5F54] shrink-0 mt-0.5" />
                          <span>{STORE_INFO.address}</span>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                      <div
                        dir="ltr"
                        className="flex-1 min-w-0 h-11 px-3.5 rounded-xl bg-white border border-[#DDD5CA] text-xs text-[#4A413C] flex items-center truncate select-all"
                      >
                        {accessUrl}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleCopyAccessLink(selectedOrder.id, accessUrl)}
                        className="h-11 px-4 rounded-xl bg-white border border-[#C8B5A8] hover:border-[#7E5F54] text-[#5E443B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
                        <span>{copied ? 'کپی شد' : 'کپی لینک'}</span>
                      </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 pt-1">
                      {primaryItem && (
                        <button
                          type="button"
                          onClick={() => onSelectProduct(primaryItem.productId)}
                          className="min-h-[42px] px-5 rounded-xl bg-[#231F1E] hover:bg-[#5E443B] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                        >
                          <BookOpen className="w-4 h-4" />
                          <span>مشاهده سرفصل‌ها و محتوا</span>
                        </button>
                      )}
                      <a
                        href={whatsappLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="min-h-[42px] px-5 rounded-xl bg-white border border-[#DDD5CA] hover:border-[#7E5F54] text-[#231F1E] text-xs font-semibold inline-flex items-center justify-center gap-2 transition-colors"
                      >
                        <ExternalLink className="w-4 h-4 text-[#7E5F54]" />
                        <span>{isInPerson ? 'هماهنگی حضور در واتساپ' : 'پشتیبانی و رفع اشکال'}</span>
                      </a>
                    </div>
                  </div>

                  {/* Order Details */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-[#231F1E]">جزئیات سفارش</h3>
                    <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
                      <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EFECE6]">
                        <dt className="text-[#6E645D]">شماره سفارش</dt>
                        <dd className="font-bold text-[#231F1E] mt-1 tabular-nums">{selectedOrder.code}</dd>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EFECE6]">
                        <dt className="text-[#6E645D]">تاریخ ثبت‌نام</dt>
                        <dd className="font-bold text-[#231F1E] mt-1 tabular-nums">{selectedOrder.createdAt}</dd>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EFECE6]">
                        <dt className="text-[#6E645D]">نوع دوره</dt>
                        <dd className="font-bold text-[#231F1E] mt-1">
                          {selectedOrder.shippingMethodLabel ?? primaryItem?.storage ?? 'مجازی (ویدئو ضبط‌شده)'}
                        </dd>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EFECE6]">
                        <dt className="text-[#6E645D]">پکیج انتخابی</dt>
                        <dd className="font-bold text-[#231F1E] mt-1">
                          {primaryItem?.colorName ?? 'پکیج استاندارد دوره'}
                        </dd>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EFECE6]">
                        <dt className="text-[#6E645D]">روش پرداخت</dt>
                        <dd className="font-bold text-[#231F1E] mt-1">
                          {selectedOrder.paymentMethod === 'online'
                            ? 'پرداخت آنلاین (شتاب)'
                            : 'تسویه حضوری در آموزشگاه'}
                        </dd>
                      </div>
                      <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EFECE6]">
                        <dt className="text-[#6E645D]">شهریه پرداختی</dt>
                        <dd className="font-bold text-[#5E443B] mt-1 tabular-nums">
                          {formatToman(selectedOrder.total)}
                        </dd>
                      </div>
                    </dl>
                    {selectedOrder.discount > 0 && (
                      <p className="text-xs text-emerald-800 tabular-nums">
                        تخفیف اعمال‌شده: {formatToman(selectedOrder.discount)}
                      </p>
                    )}
                  </div>

                  {/* Course Information */}
                  {catalogCourse && (
                    <div className="space-y-3 pt-4 border-t border-[#EFECE6]">
                      <h3 className="text-sm font-bold text-[#231F1E]">اطلاعات دوره</h3>
                      <p className="text-xs sm:text-sm text-[#4A413C] leading-relaxed">
                        {catalogCourse.description || catalogCourse.shortDesc}
                      </p>
                      <dl className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs pt-1">
                        {catalogCourse.specs.map((spec) => (
                          <div
                            key={spec.label}
                            className="p-3.5 rounded-xl bg-white border border-[#EAE6DF]"
                          >
                            <dt className="text-[#6E645D]">{spec.label}</dt>
                            <dd className="font-semibold text-[#231F1E] mt-1">{spec.value}</dd>
                          </div>
                        ))}
                      </dl>
                    </div>
                  )}
                </div>
              </div>
            );
          })()}

          {activeTab === 'wishlist' && (
            <div className="p-6 rounded-3xl bg-white border border-[#EAE6DF] space-y-5">
              <h2 className="text-lg font-bold text-[#231F1E]">دوره‌های نشان‌شده</h2>
              {wishlistProducts.length === 0 ? (
                <p className="text-sm text-[#6E645D] py-8 text-center">
                  لیست دوره‌های نشان‌شده شما خالی است.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {wishlistProducts.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] flex items-center gap-4"
                    >
                      <button
                        type="button"
                        onClick={() => onSelectProduct(p.id)}
                        className="w-20 h-20 rounded-xl overflow-hidden bg-white shrink-0 cursor-pointer"
                      >
                        <ProductVisual visualType={p.visualType} image={p.image} alt={p.name} />
                      </button>
                      <div className="min-w-0 flex-1 space-y-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(p.id)}
                          className="text-right block w-full cursor-pointer"
                        >
                          <h3 className="text-sm font-semibold text-[#231F1E] truncate">{p.name}</h3>
                        </button>
                        <p className="text-xs font-bold text-[#4A413C] tabular-nums">
                          {formatToman(p.price)}
                        </p>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => onQuickAdd(p)}
                            className="px-3 py-1.5 rounded-lg bg-[#231F1E] text-white text-[11px] font-medium inline-flex items-center gap-1 cursor-pointer"
                          >
                            <GraduationCap className="w-3 h-3" />
                            <span>ثبت‌نام</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWishlist(p.id)}
                            aria-label={`حذف ${p.name} از نشان‌شده‌ها`}
                            className="px-2.5 py-1.5 rounded-lg border border-[#DDD5CA] text-[11px] text-[#6E645D] hover:text-red-600 cursor-pointer"
                          >
                            حذف
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'tickets' && (
            <div className="p-6 rounded-3xl bg-white border border-[#EAE6DF] space-y-6">
              <h2 className="text-lg font-bold text-[#231F1E]">پشتیبانی آموزشی و رفع اشکال از استاد</h2>

              <form
                onSubmit={handleTicketSubmit}
                className="p-4 sm:p-5 rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] space-y-3"
              >
                <h3 className="text-sm font-semibold text-[#231F1E]">ارسال پرسش یا تیکت جدید</h3>
                {ticketError && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                    {ticketError}
                  </p>
                )}
                {ticketSaved && (
                  <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2">
                    پیام شما ثبت شد. تیم پشتیبانی آموزشی آکادمی وفا زاهدی در کوتاه‌ترین زمان پاسخ می‌دهند.
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-1">
                    <label htmlFor="tkt-cat" className="block text-xs text-[#6E645D] mb-1">
                      بخش مربوطه
                    </label>
                    <select
                      id="tkt-cat"
                      value={ticketCategory}
                      onChange={(e) =>
                        setTicketCategory(e.target.value as 'warranty' | 'order' | 'technical')
                      }
                      className="w-full h-10 px-3 rounded-xl bg-white border border-[#DDD5CA] text-xs"
                    >
                      <option value="technical">رفع اشکال دوخت و الگو</option>
                      <option value="warranty">پشتیبانی و مدرک فنی و حرفه‌ای</option>
                      <option value="order">پیگیری ثبت‌نام و برنامه کلاس‌ها</option>
                    </select>
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="tkt-sub" className="block text-xs text-[#6E645D] mb-1">
                      موضوع پرسش یا درخواست
                    </label>
                    <input
                      id="tkt-sub"
                      type="text"
                      value={ticketSubject}
                      onChange={(e) => setTicketSubject(e.target.value)}
                      placeholder="مثلاً سوال درباره لقی‌گیری حلقه آستین یا زمان آزمون فنی و حرفه‌ای"
                      className="w-full h-10 px-3 rounded-xl bg-white border border-[#DDD5CA] text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label htmlFor="tkt-msg" className="block text-xs text-[#6E645D] mb-1">
                    شرح پرسش یا درخواست
                  </label>
                  <textarea
                    id="tkt-msg"
                    rows={3}
                    value={ticketMessage}
                    onChange={(e) => setTicketMessage(e.target.value)}
                    placeholder="سوال خود از استاد یا شماره ثبت‌نام دوره را بنویسید..."
                    className="w-full p-3 rounded-xl bg-white border border-[#DDD5CA] text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="min-h-[42px] px-5 rounded-xl bg-[#231F1E] text-white text-xs font-semibold cursor-pointer"
                >
                  ثبت پرسش و درخواست پشتیبانی
                </button>
              </form>

              <div className="space-y-3">
                {user.tickets.length === 0 ? (
                  <p className="text-sm text-[#6E645D] text-center py-4">
                    درخواست پشتیبانی فعالی وجود ندارد.
                  </p>
                ) : (
                  user.tickets.map((t) => (
                    <div
                      key={t.id}
                      className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] space-y-2"
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#231F1E]">{t.subject}</span>
                        <span className="text-[#7E5F54] font-medium">
                          {t.status === 'answered' ? 'پاسخ داده شده' : 'در حال بررسی'} · {t.createdAt}
                        </span>
                      </div>
                      <p className="text-xs text-[#4A413C] leading-relaxed">{t.message}</p>
                      {t.reply && (
                        <div className="p-3 rounded-xl bg-white border border-[#EAE6DF] text-xs text-[#4A413C]">
                          <span className="font-semibold text-[#5E443B]">پاسخ آکادمی وفا: </span>
                          {t.reply}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === 'profile' && (
            <form
              onSubmit={handleProfileSave}
              className="p-6 rounded-3xl bg-white border border-[#EAE6DF] space-y-4"
            >
              <h2 className="text-lg font-bold text-[#231F1E]">ویرایش پرونده هنرجویی</h2>

              {profErr && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-xl px-3 py-2">
                  {profErr}
                </p>
              )}
              {profMsg && (
                <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 inline-flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{profMsg}</span>
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="prof-name" className="block text-xs text-[#6E645D] mb-1">
                    نام و نام خانوادگی
                  </label>
                  <input
                    id="prof-name"
                    type="text"
                    value={profName}
                    onChange={(e) => setProfName(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm"
                  />
                </div>
                <div>
                  <label htmlFor="prof-email" className="block text-xs text-[#6E645D] mb-1">
                    ایمیل
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={profEmail}
                    onChange={(e) => setProfEmail(e.target.value)}
                    dir="ltr"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm text-left"
                  />
                </div>
                <div>
                  <label htmlFor="prof-national" className="block text-xs text-[#6E645D] mb-1">
                    کد ملی (جهت مدرک فنی و حرفه‌ای)
                  </label>
                  <input
                    id="prof-national"
                    type="text"
                    value={profNational}
                    onChange={(e) => setProfNational(e.target.value)}
                    dir="ltr"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-sm text-left"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#6E645D] mb-1">شماره موبایل</label>
                  <input
                    type="text"
                    readOnly
                    value={toPersianDigits(user.phone)}
                    className="w-full h-11 px-3.5 rounded-xl bg-[#F2EEE8] border border-[#DDD5CA] text-sm text-[#6E645D]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2.5 text-xs text-[#4A413C] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={profNotify}
                  onChange={(e) => setProfNotify(e.target.checked)}
                  className="accent-[#7E5F54] w-4 h-4"
                />
                <span>اطلاع‌رسانی شروع ترم‌های جدید و نکات آموزشی</span>
              </label>

              <button
                type="submit"
                className="min-h-[44px] px-6 rounded-xl bg-[#231F1E] hover:bg-[#3A322E] text-white text-sm font-semibold cursor-pointer"
              >
                ذخیره تغییرات پرونده
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
