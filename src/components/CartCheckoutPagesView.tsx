import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  CreditCard,
  GraduationCap,
  MapPin,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  Store,
  Tag,
  Trash2,
  User,
} from 'lucide-react';
import {
  calculateCartSummary,
  DELIVERY_DAYS,
  DELIVERY_TIME_WINDOWS,
  detectModeFromStorage,
  formatModeStorageLabel,
  formatToman,
  SHIPPING_METHODS,
  toPersianDigits,
  validateEmail,
  validateIranMobile,
  type Address,
  type CartItem,
  type Order,
  type Product,
  type ShippingMethodId,
  type UserProfile,
} from '../utils/storeLogic';
import { STORE_INFO } from '../data/storeInfo';
import { ProductVisual } from './ProductVisual';

const EnrollmentStepper: React.FC<{ activeStep: 1 | 2 }> = ({ activeStep }) => {
  const steps = [
    { num: 1 as const, label: 'انتخاب دوره و ثبت‌نام' },
    { num: 2 as const, label: 'تایید نهایی' },
  ];

  return (
    <nav aria-label="مراحل ثبت‌نام دوره" className="mb-8">
      <ol className="flex items-center justify-center gap-3 sm:gap-6 flex-wrap">
        {steps.map((s, idx) => {
          const isCompleted = activeStep > s.num || activeStep === 2;
          const isCurrent = activeStep === s.num && activeStep !== 2;

          return (
            <React.Fragment key={s.num}>
              <li className="flex items-center gap-2.5">
                <span
                  className={`w-8 h-8 rounded-xl text-xs font-bold flex items-center justify-center transition-colors ${
                    isCompleted
                      ? 'bg-emerald-700 text-white'
                      : isCurrent
                        ? 'bg-[#7E5F54] text-white'
                        : 'bg-[#FAF8F5] border border-[#DDD5CA] text-[#6E645D]'
                  }`}
                >
                  {isCompleted ? <Check className="w-4 h-4" /> : toPersianDigits(s.num)}
                </span>
                <span
                  className={`text-xs sm:text-sm font-semibold ${
                    isCurrent || isCompleted ? 'text-[#231F1E]' : 'text-[#6E645D]'
                  }`}
                >
                  {s.label}
                </span>
              </li>
              {idx < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`hidden sm:block w-12 h-px ${
                    activeStep > s.num ? 'bg-emerald-500' : 'bg-[#DDD5CA]'
                  }`}
                />
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};

interface EnrollmentPageViewProps {
  items: CartItem[];
  products: Product[];
  promoCode: string;
  user: UserProfile | null;
  onPromoCodeChange: (code: string) => void;
  onUpdatePackage: (packageName: string) => void;
  onUpdateMode: (modeLabel: string) => void;
  onRemoveItem: () => void;
  onGoToShop: () => void;
  onSelectProduct: (id: string) => void;
  onGoToDashboard: () => void;
  onPlaceOrder: (payload: {
    promoCode: string;
    paymentMethod: 'online' | 'cod';
    shippingMethod: ShippingMethodId;
    deliveryDateLabel: string;
    deliveryTimeSlot: string;
    address: Partial<Address>;
  }) => Promise<{ order?: Order; error?: string }>;
  onOrderSuccess: (order: Order) => void;
}

export const EnrollmentPageView: React.FC<EnrollmentPageViewProps> = ({
  items,
  products,
  promoCode,
  user,
  onPromoCodeChange,
  onUpdatePackage,
  onUpdateMode,
  onRemoveItem,
  onGoToShop,
  onSelectProduct,
  onGoToDashboard,
  onPlaceOrder,
  onOrderSuccess,
}) => {
  const selectedCourseItem = items[0] ?? null;
  const catalogCourse = selectedCourseItem
    ? products.find((p) => p.id === selectedCourseItem.productId)
    : undefined;

  const [courseMode, setCourseMode] = useState<ShippingMethodId>(() =>
    detectModeFromStorage(selectedCourseItem?.storage)
  );
  const [selectedDayId, setSelectedDayId] = useState<string>(DELIVERY_DAYS[0].id);
  const [selectedWindowId, setSelectedWindowId] = useState<string>(DELIVERY_TIME_WINDOWS[0].id);
  const [paymentMethod, setPaymentMethod] = useState<'online' | 'cod'>('online');

  // Unified Student Fields (adapted cleanly by courseMode)
  const [studentName, setStudentName] = useState(user?.name ?? '');
  const [studentPhone, setStudentPhone] = useState(user?.phone ?? '');
  const [studentEmail, setStudentEmail] = useState(user?.email ?? '');
  const [nationalCode, setNationalCode] = useState(user?.nationalCode ?? '');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Sync course mode whenever a new course is selected
  useEffect(() => {
    if (selectedCourseItem?.storage) {
      setCourseMode(detectModeFromStorage(selectedCourseItem.storage));
    }
  }, [selectedCourseItem?.productId, selectedCourseItem?.storage]);

  // Pre-fill authenticated student info when available
  useEffect(() => {
    if (user) {
      setStudentName((prev) => prev || user.name);
      setStudentPhone((prev) => prev || user.phone);
      setStudentEmail((prev) => prev || user.email);
      setNationalCode((prev) => prev || user.nationalCode || '');
    }
  }, [user]);

  // Virtual courses always require online payment
  useEffect(() => {
    if (courseMode === 'online-instant' && paymentMethod === 'cod') {
      setPaymentMethod('online');
    }
  }, [courseMode, paymentMethod]);

  const handleSelectMode = (nextMode: ShippingMethodId) => {
    setCourseMode(nextMode);
    setFormError(null);
    onUpdateMode(formatModeStorageLabel(nextMode));
  };

  const summary = calculateCartSummary(
    selectedCourseItem ? [{ ...selectedCourseItem, quantity: 1 }] : [],
    promoCode,
    courseMode
  );
  const activeModeConfig =
    SHIPPING_METHODS.find((m) => m.id === courseMode) ?? SHIPPING_METHODS[0];
  const activeDay = DELIVERY_DAYS.find((d) => d.id === selectedDayId) ?? DELIVERY_DAYS[0];
  const activeWindow =
    DELIVERY_TIME_WINDOWS.find((w) => w.id === selectedWindowId) ?? DELIVERY_TIME_WINDOWS[0];

  const handleSubmitEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedCourseItem) {
      setFormError('ابتدا یک دوره آموزشی را انتخاب کنید.');
      return;
    }

    if (studentName.trim().length < 2) {
      setFormError('لطفاً نام و نام خانوادگی هنرجو را به‌درستی وارد کنید.');
      return;
    }

    if (!validateIranMobile(studentPhone)) {
      setFormError('شماره موبایل معتبر وارد کنید (مثال: 09161234567).');
      return;
    }

    if (courseMode === 'online-instant' && studentEmail.trim() && !validateEmail(studentEmail)) {
      setFormError('فرمت ایمیل واردشده معتبر نیست.');
      return;
    }

    const isInPerson = courseMode === 'inperson-ahvaz';

    setSubmitting(true);
    const res = await onPlaceOrder({
      promoCode,
      paymentMethod: isInPerson ? paymentMethod : 'online',
      shippingMethod: courseMode,
      deliveryDateLabel: isInPerson
        ? activeDay.label
        : 'دسترسی فوری بلافاصله پس از ثبت‌نام',
      deliveryTimeSlot: isInPerson
        ? `${activeWindow.label} · ${activeWindow.range}`
        : 'تماشای نامحدود ۲۴ ساعته',
      address: {
        title: isInPerson ? 'ثبت‌نام کلاس حضوری اهواز' : 'ثبت‌نام دوره مجازی',
        recipient: studentName.trim(),
        phone: studentPhone.trim(),
        city: isInPerson ? 'اهواز (کیانپارس)' : 'مجازی (ویدئو ضبط‌شده)',
        postalCode: nationalCode.trim(),
        street: isInPerson
          ? STORE_INFO.address
          : studentEmail.trim()
            ? `دسترسی آنلاین (ایمیل: ${studentEmail.trim()})`
            : 'دسترسی آنلاین به ویدئوهای ضبط‌شده و گروه رفع اشکال تلگرام',
      },
    });
    setSubmitting(false);

    if (res.error) {
      setFormError(res.error);
    } else if (res.order) {
      onOrderSuccess(res.order);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <EnrollmentStepper activeStep={1} />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#EAE6DF] pb-4 mb-7">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#231F1E]">
          تکمیل ثبت‌نام دوره
        </h1>

        <button
          type="button"
          onClick={onGoToShop}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E443B] hover:text-[#7E5F54] cursor-pointer self-start sm:self-auto whitespace-nowrap"
        >
          <span>{selectedCourseItem ? 'تغییر دوره' : 'مشاهده دوره‌ها'}</span>
          <ArrowLeft className="w-4 h-4" />
        </button>
      </div>

      {!selectedCourseItem ? (
        <div className="rounded-3xl bg-[#FAF8F5] border border-[#EAE6DF] py-16 px-6 text-center max-w-2xl mx-auto space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-white border border-[#DDD5CA] text-[#7E5F54] flex items-center justify-center mx-auto">
            <GraduationCap className="w-7 h-7" strokeWidth={1.7} />
          </div>
          <h2 className="text-lg font-bold text-[#231F1E]">هنوز دوره‌ای انتخاب نکرده‌اید</h2>
          <p className="text-xs sm:text-sm text-[#4A413C] leading-relaxed max-w-md mx-auto">
            ابتدا دوره دلخواه خود را از آکادمی انتخاب کنید.
          </p>
          <button
            type="button"
            onClick={onGoToShop}
            className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#231F1E] hover:bg-[#3A322E] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <span>انتخاب دوره</span>
            <ArrowLeft className="w-4 h-4 text-[#E5DDD3]" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Right Column: Selected Course + Format Selector + Conditional Form */}
          <form
            id="unified-enrollment-form"
            onSubmit={handleSubmitEnrollment}
            className="lg:col-span-8 space-y-6"
          >
            {formError && (
              <p
                role="alert"
                className="text-xs sm:text-sm text-red-700 bg-red-50 border border-red-200 rounded-2xl px-4 py-3"
              >
                {formError}
              </p>
            )}

            {/* 1. Selected Single Course Card (Zero Quantity Controls) */}
            <section
              aria-label="دوره انتخاب‌شده برای ثبت‌نام"
              className="rounded-3xl bg-white border border-[#EAE6DF] p-5 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3 pb-3 border-b border-[#F2EEE8]">
                <div className="flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-[#7E5F54]" />
                  <h2 className="text-base font-bold text-[#231F1E]">دوره انتخاب‌شده</h2>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onGoToShop}
                    className="px-3 py-1.5 rounded-xl border border-[#DDD5CA] bg-[#FAF8F5] hover:border-[#7E5F54] text-xs font-semibold text-[#5E443B] transition-colors cursor-pointer"
                  >
                    تغییر دوره
                  </button>
                  <button
                    type="button"
                    onClick={onRemoveItem}
                    aria-label={`حذف انتخاب ${selectedCourseItem.name}`}
                    className="w-9 h-9 rounded-xl border border-[#EFECE6] hover:border-red-200 hover:bg-red-50 flex items-center justify-center text-[#8E7F75] hover:text-red-600 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4 min-w-0">
                  <button
                    type="button"
                    onClick={() => onSelectProduct(selectedCourseItem.productId)}
                    className="w-24 h-24 rounded-2xl overflow-hidden bg-[#FAF8F5] border border-[#EAE6DF] shrink-0 cursor-pointer"
                  >
                    <ProductVisual
                      visualType={selectedCourseItem.visualType}
                      image={selectedCourseItem.image}
                      alt={selectedCourseItem.name}
                    />
                  </button>

                  <div className="min-w-0 space-y-1.5">
                    <button
                      type="button"
                      onClick={() => onSelectProduct(selectedCourseItem.productId)}
                      className="text-right cursor-pointer"
                    >
                      <h3 className="text-sm sm:text-base font-bold text-[#231F1E] hover:text-[#7E5F54] transition-colors leading-snug">
                        {selectedCourseItem.name}
                      </h3>
                    </button>
                    <p className="text-xs text-[#6E645D]">
                      {selectedCourseItem.colorName} · {formatModeStorageLabel(courseMode)}
                    </p>
                  </div>
                </div>

                <div className="sm:text-left shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F2EEE8]">
                  <p className="text-[11px] text-[#6E645D]">شهریه دوره</p>
                  <p className="text-base sm:text-lg font-extrabold text-[#231F1E] tabular-nums mt-0.5">
                    {formatToman(selectedCourseItem.price)}
                  </p>
                </div>
              </div>

              {/* Inline Package Selector if the course has multiple packages */}
              {catalogCourse && catalogCourse.colors.length > 1 && (
                <div className="pt-3 border-t border-[#F2EEE8] flex flex-wrap items-center gap-2">
                  <span className="text-xs font-medium text-[#6E645D] ml-1">پکیج:</span>
                  {catalogCourse.colors.map((pkg) => {
                    const active = selectedCourseItem.colorName === pkg.name;
                    return (
                      <button
                        key={pkg.name}
                        type="button"
                        onClick={() => onUpdatePackage(pkg.name)}
                        aria-pressed={active}
                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#FAF8F5] border-[#7E5F54] text-[#4F3931]'
                            : 'bg-white border-[#EAE6DF] text-zinc-600 hover:border-[#C8B5A8]'
                        }`}
                      >
                        {pkg.name}
                      </button>
                    );
                  })}
                </div>
              )}
            </section>

            {/* 2. Course Mode Selector (Strictly 2 Formats: Virtual Recorded OR In-Person Ahvaz) */}
            <section className="rounded-3xl bg-white border border-[#EAE6DF] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2 border-b border-[#F2EEE8] pb-3">
                <Sparkles className="w-4 h-4 text-[#7E5F54]" />
                <h2 className="text-base font-bold text-[#231F1E]">
                  نوع دوره (مجازی یا حضوری)
                </h2>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {SHIPPING_METHODS.map((method) => {
                  const selected = courseMode === method.id;
                  const isInPerson = method.id === 'inperson-ahvaz';

                  return (
                    <label
                      key={method.id}
                      className={`p-4 rounded-2xl border cursor-pointer transition-colors flex flex-col justify-between gap-2.5 ${
                        selected
                          ? 'bg-[#FAF8F5] border-[#7E5F54] ring-1 ring-[#7E5F54]/20'
                          : 'bg-white border-[#EAE6DF] hover:border-[#C8B5A8]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2.5">
                          <input
                            type="radio"
                            name="courseFormatMode"
                            checked={selected}
                            onChange={() => handleSelectMode(method.id)}
                            className="accent-[#7E5F54] mt-1 shrink-0"
                          />
                          <div>
                            <p className="text-xs sm:text-sm font-bold text-[#231F1E] inline-flex items-center gap-1.5">
                              {isInPerson ? (
                                <Store className="w-3.5 h-3.5 text-[#7E5F54]" />
                              ) : (
                                <MonitorPlay className="w-3.5 h-3.5 text-[#7E5F54]" />
                              )}
                              <span>{method.label}</span>
                            </p>
                            <p className="text-[11px] font-medium text-[#7E5F54] mt-0.5">
                              {method.etaText}
                            </p>
                          </div>
                        </div>
                      </div>
                      <p className="text-[11px] text-[#6E645D] pr-5 leading-relaxed">
                        {method.description}
                      </p>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* 3. Dynamic Conditional Form Based on Course Mode */}
            {!user && (
              <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3 text-xs text-[#4A413C]">
                  <span className="w-8 h-8 rounded-xl bg-white border border-[#DDD5CA] text-[#7E5F54] flex items-center justify-center shrink-0">
                    <User className="w-4 h-4" />
                  </span>
                  <span>حساب هنرجویی دارید؟ برای ذخیره در پنل وارد شوید.</span>
                </div>
                <button
                  type="button"
                  onClick={onGoToDashboard}
                  className="min-h-[36px] px-4 rounded-xl bg-white border border-[#DDD5CA] hover:border-[#7E5F54] text-xs font-semibold text-[#5E443B] whitespace-nowrap cursor-pointer"
                >
                  ورود به پنل
                </button>
              </div>
            )}

            {courseMode === 'online-instant' ? (
              /* ---- VIRTUAL MODE ONLY FIELDS ---- */
              <section
                aria-label="فرم ثبت‌نام دوره مجازی"
                className="rounded-3xl bg-white border border-[#EAE6DF] p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#F2EEE8] pb-3">
                  <div className="flex items-center gap-2">
                    <MonitorPlay className="w-4 h-4 text-[#7E5F54]" />
                    <h2 className="text-base font-bold text-[#231F1E]">
                      مشخصات هنرجو · دوره مجازی
                    </h2>
                  </div>
                  <span className="text-[11px] font-medium text-emerald-700">
                    فعال‌سازی فوری
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="enroll-name" className="block text-xs text-[#6E645D] mb-1.5">
                      نام و نام خانوادگی *
                    </label>
                    <input
                      id="enroll-name"
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="مثال: سارا محمدی"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-xs sm:text-sm focus:outline-none focus:border-[#7E5F54]"
                    />
                  </div>
                  <div>
                    <label htmlFor="enroll-phone" className="block text-xs text-[#6E645D] mb-1.5">
                      شماره موبایل (ارسال لینک ویدئوها) *
                    </label>
                    <input
                      id="enroll-phone"
                      type="tel"
                      required
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      placeholder="09161234567"
                      dir="ltr"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-xs sm:text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                    />
                  </div>
                  <div>
                    <label htmlFor="enroll-email" className="block text-xs text-[#6E645D] mb-1.5">
                      ایمیل (اختیاری)
                    </label>
                    <input
                      id="enroll-email"
                      type="email"
                      value={studentEmail}
                      onChange={(e) => setStudentEmail(e.target.value)}
                      placeholder="name@example.com"
                      dir="ltr"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-xs sm:text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                    />
                  </div>
                  <div>
                    <label htmlFor="enroll-national" className="block text-xs text-[#6E645D] mb-1.5">
                      کد ملی (اختیاری · مدرک فنی و حرفه‌ای)
                    </label>
                    <input
                      id="enroll-national"
                      type="text"
                      value={nationalCode}
                      onChange={(e) => setNationalCode(e.target.value)}
                      placeholder="1750000000"
                      dir="ltr"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-xs sm:text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                    />
                  </div>
                </div>

                {/* Payment Method for Virtual */}
                <div className="pt-2 border-t border-[#F2EEE8] space-y-3">
                  <p className="text-xs font-bold text-[#231F1E] flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#7E5F54]" />
                    <span>روش پرداخت</span>
                  </p>
                  <div className="p-4 rounded-2xl bg-[#FAF8F5] border border-[#7E5F54] flex items-start gap-3">
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked
                      readOnly
                      className="accent-[#7E5F54] mt-1"
                    />
                    <div>
                      <p className="text-xs sm:text-sm font-bold text-[#231F1E]">
                        پرداخت آنلاین (شتاب)
                      </p>
                      <p className="text-[11px] text-[#6E645D] mt-0.5">
                        ارسال فوری لینک ویدئوها و گروه رفع اشکال
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            ) : (
              /* ---- IN-PERSON AHVAZ MODE ONLY FIELDS ---- */
              <section
                aria-label="فرم ثبت‌نام دوره حضوری اهواز"
                className="rounded-3xl bg-white border border-[#EAE6DF] p-5 sm:p-6 space-y-5"
              >
                <div className="flex items-center justify-between gap-2 border-b border-[#F2EEE8] pb-3">
                  <div className="flex items-center gap-2">
                    <Store className="w-4 h-4 text-[#7E5F54]" />
                    <h2 className="text-base font-bold text-[#231F1E]">
                      مشخصات هنرجو · کلاس حضوری
                    </h2>
                  </div>
                  <span className="text-[11px] font-medium text-[#7E5F54]">
                    کیانپارس اهواز
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="enroll-name" className="block text-xs text-[#6E645D] mb-1.5">
                      نام و نام خانوادگی *
                    </label>
                    <input
                      id="enroll-name"
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="مثال: سارا محمدی"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-xs sm:text-sm focus:outline-none focus:border-[#7E5F54]"
                    />
                  </div>
                  <div>
                    <label htmlFor="enroll-phone" className="block text-xs text-[#6E645D] mb-1.5">
                      شماره موبایل *
                    </label>
                    <input
                      id="enroll-phone"
                      type="tel"
                      required
                      value={studentPhone}
                      onChange={(e) => setStudentPhone(e.target.value)}
                      placeholder="09161234567"
                      dir="ltr"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-xs sm:text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                    />
                  </div>
                  <div>
                    <label htmlFor="enroll-national" className="block text-xs text-[#6E645D] mb-1.5">
                      کد ملی (اختیاری)
                    </label>
                    <input
                      id="enroll-national"
                      type="text"
                      value={nationalCode}
                      onChange={(e) => setNationalCode(e.target.value)}
                      placeholder="1750000000"
                      dir="ltr"
                      className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-xs sm:text-sm text-left focus:outline-none focus:border-[#7E5F54]"
                    />
                  </div>
                </div>

                {/* In-Person Days */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#4A413C] flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-[#7E5F54]" />
                    <span>روزهای کلاس</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {DELIVERY_DAYS.map((day) => {
                      const active = selectedDayId === day.id;
                      return (
                        <button
                          key={day.id}
                          type="button"
                          onClick={() => setSelectedDayId(day.id)}
                          aria-pressed={active}
                          className={`p-3 rounded-2xl border text-right transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FAF8F5] border-[#7E5F54] text-[#231F1E]'
                              : 'bg-white border-[#EAE6DF] text-[#4A413C] hover:border-[#C8B5A8]'
                          }`}
                        >
                          <p className="text-xs font-bold tabular-nums">{day.label}</p>
                          <p className="text-[11px] text-[#6E645D] mt-0.5">{day.sub}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* In-Person Time Shifts */}
                <div className="space-y-2.5">
                  <p className="text-xs font-semibold text-[#4A413C] flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-[#7E5F54]" />
                    <span>شیفت کلاس</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {DELIVERY_TIME_WINDOWS.map((slot) => {
                      const active = selectedWindowId === slot.id;
                      return (
                        <button
                          key={slot.id}
                          type="button"
                          onClick={() => setSelectedWindowId(slot.id)}
                          aria-pressed={active}
                          className={`p-3 rounded-2xl border flex items-center justify-between transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#FAF8F5] border-[#7E5F54] text-[#231F1E]'
                              : 'bg-white border-[#EAE6DF] text-[#4A413C] hover:border-[#C8B5A8]'
                          }`}
                        >
                          <span className="text-xs font-bold">{slot.label}</span>
                          <span className="text-xs font-semibold text-[#7E5F54] tabular-nums">
                            {slot.range}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Venue Info Line */}
                <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] px-4 py-3 flex items-center gap-2.5 text-xs text-[#4A413C]">
                  <MapPin className="w-4 h-4 text-[#7E5F54] shrink-0" />
                  <span>{STORE_INFO.address}</span>
                </div>

                {/* Payment Method for In-Person */}
                <div className="pt-2 border-t border-[#F2EEE8] space-y-3">
                  <p className="text-xs font-bold text-[#231F1E] flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-[#7E5F54]" />
                    <span>روش پرداخت</span>
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-colors flex items-start gap-3 ${
                        paymentMethod === 'online'
                          ? 'bg-[#FAF8F5] border-[#7E5F54]'
                          : 'bg-white border-[#EAE6DF] hover:border-[#C8B5A8]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'online'}
                        onChange={() => setPaymentMethod('online')}
                        className="accent-[#7E5F54] mt-1"
                      />
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#231F1E]">
                          پرداخت آنلاین (شتاب)
                        </p>
                        <p className="text-[11px] text-[#6E645D] mt-0.5">
                          ثبت قطعی صندلی در کارگاه
                        </p>
                      </div>
                    </label>

                    <label
                      className={`p-3.5 rounded-2xl border cursor-pointer transition-colors flex items-start gap-3 ${
                        paymentMethod === 'cod'
                          ? 'bg-[#FAF8F5] border-[#7E5F54]'
                          : 'bg-white border-[#EAE6DF] hover:border-[#C8B5A8]'
                      }`}
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                        className="accent-[#7E5F54] mt-1"
                      />
                      <div>
                        <p className="text-xs sm:text-sm font-bold text-[#231F1E]">
                          تسویه در آموزشگاه اهواز
                        </p>
                        <p className="text-[11px] text-[#6E645D] mt-0.5">
                          رزرو آنلاین و پرداخت حضوری
                        </p>
                      </div>
                    </label>
                  </div>
                </div>
              </section>
            )}
          </form>

          {/* Left Sticky Merged Summary & Promo & Final Submit */}
          <aside className="lg:col-span-4 lg:sticky lg:top-28 space-y-4">
            <div className="rounded-3xl bg-[#FAF8F5] border border-[#EAE6DF] p-5 sm:p-6 space-y-4">
              <h2 className="text-base font-bold text-[#231F1E] pb-3 border-b border-[#EAE6DF]">
                خلاصه ثبت‌نام
              </h2>

              <div className="rounded-2xl bg-white border border-[#EAE6DF] p-3.5 space-y-2 text-xs">
                <p className="font-bold text-[#231F1E] leading-snug">{selectedCourseItem.name}</p>
                <div className="flex justify-between text-[#6E645D] pt-1 border-t border-[#F2EEE8]">
                  <span>پکیج:</span>
                  <span className="font-semibold text-[#231F1E]">{selectedCourseItem.colorName}</span>
                </div>
                <div className="flex justify-between text-[#6E645D]">
                  <span>نوع دوره:</span>
                  <span className="font-semibold text-[#7E5F54]">
                    {activeModeConfig.shortLabel}
                  </span>
                </div>
                {courseMode === 'inperson-ahvaz' ? (
                  <div className="flex justify-between text-[#6E645D]">
                    <span>زمان کلاس:</span>
                    <span className="font-semibold text-[#231F1E] tabular-nums">
                      {activeDay.label} · {activeWindow.range}
                    </span>
                  </div>
                ) : (
                  <div className="flex justify-between text-[#6E645D]">
                    <span>زمان دسترسی:</span>
                    <span className="font-semibold text-emerald-700">فوری و نامحدود</span>
                  </div>
                )}
              </div>

              {/* Promo Code Input Integrated into Merged Page */}
              <div className="space-y-2">
                <label
                  htmlFor="enroll-promo-input"
                  className="text-xs font-medium text-[#4A413C] flex items-center gap-1.5"
                >
                  <Tag className="w-3.5 h-3.5 text-[#7E5F54]" />
                  <span>کد تخفیف (WAFA10)</span>
                </label>
                <input
                  id="enroll-promo-input"
                  type="text"
                  value={promoCode}
                  onChange={(e) => onPromoCodeChange(e.target.value)}
                  placeholder="WAFA10"
                  dir="ltr"
                  className="w-full h-11 px-3.5 rounded-xl bg-white border border-[#DDD5CA] text-xs text-left focus:outline-none focus:border-[#7E5F54]"
                />
                {summary.promoApplied && (
                  <p className="text-xs text-emerald-700 font-medium">
                    ۱۰٪ تخفیف اعمال شد.
                  </p>
                )}
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm pt-3 border-t border-[#EAE6DF]">
                <div className="flex justify-between text-[#4A413C]">
                  <span>شهریه دوره:</span>
                  <span className="tabular-nums font-medium">{formatToman(summary.subtotal)}</span>
                </div>
                {summary.discount > 0 && (
                  <div className="flex justify-between text-emerald-700">
                    <span>تخفیف ({promoCode.trim().toUpperCase()}):</span>
                    <span className="tabular-nums font-semibold">
                      - {formatToman(summary.discount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#4A413C]">
                  <span>رفع اشکال:</span>
                  <span className="font-medium text-emerald-700">رایگان</span>
                </div>
                <div className="flex justify-between text-base font-extrabold text-[#231F1E] pt-3 border-t border-[#EAE6DF]">
                  <span>قابل پرداخت:</span>
                  <span className="tabular-nums text-[#7E5F54]">{formatToman(summary.total)}</span>
                </div>
              </div>

              <button
                type="submit"
                form="unified-enrollment-form"
                disabled={submitting}
                className="w-full min-h-[48px] rounded-xl bg-[#7E5F54] hover:bg-[#5E443B] text-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
              >
                <span>
                  {submitting
                    ? 'در حال ثبت...'
                    : courseMode === 'inperson-ahvaz' && paymentMethod === 'cod'
                      ? 'تایید رزرو حضوری'
                      : 'نهایی‌سازی ثبت‌نام'}
                </span>
                <CheckCircle2 className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
};

interface ThankYouPageViewProps {
  order: Order | null;
  user: UserProfile | null;
  onGoToDashboard: () => void;
  onGoToShop: () => void;
  onGoHome: () => void;
}

export const ThankYouPageView: React.FC<ThankYouPageViewProps> = ({
  order,
  user,
  onGoToDashboard,
  onGoToShop,
  onGoHome,
}) => {
  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 md:px-6 py-14 text-center space-y-4">
        <h1 className="text-xl font-bold text-[#231F1E]">اطلاعات ثبت‌نامی برای نمایش یافت نشد</h1>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={onGoToShop}
            className="min-h-[44px] px-6 rounded-xl bg-[#231F1E] text-white text-xs sm:text-sm font-semibold cursor-pointer"
          >
            مشاهده دوره‌های آموزشی
          </button>
          <button
            type="button"
            onClick={onGoHome}
            className="min-h-[44px] px-5 rounded-xl border border-[#DDD5CA] bg-white text-xs sm:text-sm font-medium text-[#4A413C] cursor-pointer"
          >
            صفحه اصلی
          </button>
        </div>
      </div>
    );
  }

  const isInPerson = order.shippingMethod === 'inperson-ahvaz';

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
      <EnrollmentStepper activeStep={2} />

      <div className="rounded-3xl bg-white border border-[#EAE6DF] shadow-[0_18px_50px_-24px_rgba(79,57,49,0.12)] overflow-hidden">
        {/* Celebration Banner */}
        <div className="bg-gradient-to-l from-[#FFFFFF] via-[#FAF8F5] to-[#F2EEE8] border-b border-[#EAE6DF] px-6 py-9 sm:px-10 text-center space-y-3">
          <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" strokeWidth={1.8} />
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#231F1E]">
            ثبت‌نام شما با موفقیت انجام شد
          </h1>

          <div className="pt-2 inline-flex flex-wrap items-center justify-center gap-3">
            <span className="px-4 py-2 rounded-xl bg-white border border-[#DDD5CA] text-xs sm:text-sm text-[#4A413C]">
              کد ثبت‌نام:{' '}
              <strong dir="ltr" className="text-[#5E443B] font-extrabold tabular-nums">
                {order.code}
              </strong>
            </span>
            <span className="px-4 py-2 rounded-xl bg-white border border-[#EAE6DF] text-xs sm:text-sm text-[#4A413C] tabular-nums">
              {order.createdAt}
            </span>
          </div>
        </div>

        {/* Enrollment Details Body */}
        <div className="p-6 sm:p-9 space-y-7">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs sm:text-sm">
            <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] p-4 space-y-1.5">
              <p className="text-[11px] font-semibold text-[#6E645D] flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#7E5F54]" />
                <span>مشخصات هنرجو</span>
              </p>
              <p className="font-bold text-[#231F1E]">
                {order.address.recipient}
              </p>
              <p className="text-xs text-[#4A413C] tabular-nums">
                {toPersianDigits(order.address.phone)}
              </p>
              <p className="text-[11px] text-[#6E645D] leading-relaxed">{order.address.street}</p>
            </div>

            <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] p-4 space-y-1.5">
              <p className="text-[11px] font-semibold text-[#6E645D] flex items-center gap-1.5">
                <CreditCard className="w-3.5 h-3.5 text-[#7E5F54]" />
                <span>پرداخت</span>
              </p>
              <p className="font-bold text-[#231F1E]">
                {order.paymentMethod === 'online'
                  ? 'پرداخت آنلاین موفق'
                  : 'تسویه در آموزشگاه اهواز'}
              </p>
              <p className="text-xs text-[#7E5F54] font-semibold">
                {isInPerson
                  ? 'صندلی کارگاه اهواز رزرو شد'
                  : 'دسترسی به ویدئوها فعال است'}
              </p>
            </div>

            <div className="rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] p-4 space-y-1.5">
              <p className="text-[11px] font-semibold text-[#6E645D] flex items-center gap-1.5">
                <GraduationCap className="w-3.5 h-3.5 text-[#7E5F54]" />
                <span>برنامه دوره</span>
              </p>
              <p className="font-bold text-[#231F1E]">
                {order.shippingMethodLabel || 'دوره مجازی'}
              </p>
              <p className="text-xs text-[#7E5F54] font-medium tabular-nums">
                {order.deliveryDateLabel}
                {order.deliveryTimeSlot ? ` · ${order.deliveryTimeSlot}` : ''}
              </p>
            </div>
          </div>

          {user && (
            <div className="rounded-2xl bg-[#FAF8F5] border border-[#DDD5CA] p-4 flex items-center gap-3 text-xs sm:text-sm text-[#5E443B]">
              <Award className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <span>دوره در پنل هنرجویی شما ({user.name}) ثبت شد.</span>
            </div>
          )}

          {/* Enrolled Course Card */}
          <div className="space-y-3">
            <h2 className="text-sm sm:text-base font-bold text-[#231F1E]">دوره ثبت‌نام‌شده</h2>
            <div className="divide-y divide-[#F2EEE8] rounded-2xl border border-[#EAE6DF] overflow-hidden">
              {order.items.map((item) => (
                <div
                  key={`${item.productId}-${item.colorName}-${item.storage ?? ''}`}
                  className="p-4 bg-white flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="w-14 h-14 rounded-xl overflow-hidden bg-[#FAF8F5] border border-[#EAE6DF] shrink-0">
                      <ProductVisual
                        visualType={item.visualType}
                        image={item.image}
                        alt={item.name}
                      />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs sm:text-sm font-bold text-[#231F1E] truncate">
                        {item.name}
                      </p>
                      <p className="text-[11px] text-[#6E645D] mt-0.5">
                        {item.colorName}
                        {item.storage ? ` · ${item.storage}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="text-xs sm:text-sm font-bold text-[#231F1E] tabular-nums shrink-0">
                    {formatToman(item.price)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Totals Breakdown & Actions */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pt-4 border-t border-[#EAE6DF]">
            <div className="space-y-1.5 text-xs sm:text-sm min-w-[260px]">
              <div className="flex justify-between text-[#4A413C]">
                <span>شهریه مصوب دوره:</span>
                <span className="tabular-nums">{formatToman(order.subtotal)}</span>
              </div>
              {order.discount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>تخفیف اعمال‌شده:</span>
                  <span className="tabular-nums">- {formatToman(order.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4A413C]">
                <span>پشتیبانی و رفع اشکال:</span>
                <span className="font-medium text-emerald-700">رایگان (دائمی)</span>
              </div>
              <div className="flex justify-between text-base font-extrabold text-[#231F1E] pt-2 border-t border-[#F2EEE8]">
                <span>مبلغ نهایی:</span>
                <span className="tabular-nums text-[#7E5F54]">{formatToman(order.total)}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {user && (
                <button
                  type="button"
                  onClick={onGoToDashboard}
                  className="min-h-[46px] px-6 rounded-xl bg-[#231F1E] hover:bg-[#3A322E] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>ورود به پنل هنرجو</span>
                  <ArrowLeft className="w-4 h-4 text-[#E5DDD3]" />
                </button>
              )}
              <button
                type="button"
                onClick={onGoToShop}
                className="min-h-[46px] px-5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] hover:border-[#7E5F54] text-xs sm:text-sm font-semibold text-[#231F1E] cursor-pointer"
              >
                مشاهده سایر دوره‌ها
              </button>
              <button
                type="button"
                onClick={onGoHome}
                className="min-h-[46px] px-5 rounded-xl bg-white border border-[#EAE6DF] hover:border-[#7E5F54] text-xs sm:text-sm font-medium text-[#4A413C] cursor-pointer"
              >
                بازگشت به خانه
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
