import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  BadgeCheck,
  CheckCircle2,
  ChevronDown,
  Clock,
  GraduationCap,
  HelpCircle,
  Instagram,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Scissors,
  Search,
  Send,
  Sparkles,
  Users,
} from 'lucide-react';
import { resolveAssetPath } from '../utils/assetPath';
import { ACADEMY_ASSETS, INSTRUCTOR_INFO, STORE_INFO } from '../data/storeInfo';
import { storeApi } from '../utils/browserApi';
import type { AppPage } from './HeaderAndMobileNav';

interface PageNavProps {
  onNavigate: (page: AppPage) => void;
}

export const AboutPageView: React.FC<PageNavProps> = ({ onNavigate }) => {
  const pillars = [
    {
      icon: <Scissors className="w-5 h-5 text-[#7E5F54]" />,
      title: 'الگوسازی بدون پرو',
      desc: 'ترکیب متد متریک و مولر متناسب با اندام بانوان ایرانی.',
    },
    {
      icon: <Award className="w-5 h-5 text-[#7E5F54]" />,
      title: 'مدرک رسمی فنی و حرفه‌ای',
      desc: 'معرفی به آزمون رسمی برای دریافت گواهینامه معتبر.',
    },
    {
      icon: <Users className="w-5 h-5 text-[#7E5F54]" />,
      title: 'رفع اشکال مستقیم',
      desc: 'بررسی گام‌به‌گام برش و دوخت در گروه هنرجویان.',
    },
    {
      icon: <GraduationCap className="w-5 h-5 text-[#7E5F54]" />,
      title: 'حضوری اهواز و آنلاین 4K',
      desc: 'کارگاه کیانپارس اهواز و پکیج‌های ضبط‌شده مادام‌العمر.',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-12">
      {/* Instructor & Brand Spotlight */}
      <section className="rounded-3xl border border-[#EAE6DF] wafa-window-light p-7 sm:p-11 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-7 space-y-5">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#7E5F54]">
              مدرس و بنیان‌گذار آکادمی
            </p>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#231F1E] leading-tight text-balance">
              {INSTRUCTOR_INFO.fullTitle}
            </h1>
          </div>

          <p className="text-xs sm:text-sm text-[#3F3733] leading-[1.9]">
            {INSTRUCTOR_INFO.bio}
          </p>

          <blockquote className="rounded-2xl bg-white/90 border border-[#DDD5CA] p-4 space-y-1.5">
            <p className="text-xs sm:text-sm text-[#4A413C] leading-relaxed font-medium">
              «{INSTRUCTOR_INFO.quote}»
            </p>
            <footer className="text-[11px] text-[#7E5F54] font-bold">
              {STORE_INFO.mottoEn}
            </footer>
          </blockquote>

          <div className="pt-1 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('shop')}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-[#7E5F54] hover:bg-[#5E443B] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <span>مشاهده دوره‌ها</span>
              <ArrowLeft className="w-4 h-4 text-[#E5DDD3]" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('contact')}
              className="min-h-[42px] px-5 py-2 rounded-xl bg-white border border-[#DDD5CA] hover:border-[#7E5F54] text-[#231F1E] text-xs sm:text-sm font-medium cursor-pointer"
            >
              مشاوره ثبت‌نام
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-2 gap-3.5">
            <div className="aspect-square rounded-2xl overflow-hidden border border-[#DDD5CA] bg-[#EAE6DF]">
              <img
                src={resolveAssetPath(ACADEMY_ASSETS.logo)}
                alt="لوگوی آکادمی تخصصی خیاطی وفا زاهدی"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="aspect-square rounded-2xl overflow-hidden border border-[#DDD5CA] bg-[#EAE6DF]">
              <img
                src={resolveAssetPath(ACADEMY_ASSETS.editorialBrand)}
                alt="Unique and Beautiful - شعار آکادمی وفا زاهدی"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {INSTRUCTOR_INFO.achievements.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl bg-white border border-[#EAE6DF] p-4 text-center space-y-1"
              >
                <p className="text-lg sm:text-xl font-extrabold text-[#7E5F54] tabular-nums">
                  {m.value}
                </p>
                <p className="text-[11px] sm:text-xs text-[#4A413C] font-medium">{m.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Instructor Teaching Specialties */}
      <section className="rounded-3xl bg-white border border-[#EAE6DF] p-6 sm:p-8 space-y-5">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-lg font-bold text-[#231F1E]">تخصص‌های تدریس</h2>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7E5F54]">
            <Sparkles className="w-4 h-4" />
            <span>{STORE_INFO.mottoAr}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {INSTRUCTOR_INFO.specialties.map((item) => (
            <div
              key={item}
              className="rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] px-4 py-3 flex items-center gap-3"
            >
              <BadgeCheck className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-[#231F1E]">{item}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Core Pillars */}
      <section className="space-y-5">
        <h2 className="text-lg font-bold text-[#231F1E]">مزایای آموزش در آکادمی</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {pillars.map((v) => (
            <article
              key={v.title}
              className="rounded-2xl border border-[#EAE6DF] bg-white p-5 flex items-start gap-4"
            >
              <span className="w-10 h-10 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] flex items-center justify-center shrink-0">
                {v.icon}
              </span>
              <div className="space-y-1">
                <h3 className="text-sm font-bold text-[#231F1E]">{v.title}</h3>
                <p className="text-xs text-[#4A413C] leading-relaxed">{v.desc}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Ahvaz Atelier Location */}
      <section className="rounded-3xl bg-[#FAF8F5] border border-[#EAE6DF] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8 space-y-2.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#7E5F54]">
            <GraduationCap className="w-4 h-4" />
            <span>کارگاه مرکزی اهواز</span>
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-[#231F1E]">
            آموزشگاه حضوری در کیانپارس اهواز
          </h2>
          <p className="text-xs sm:text-sm text-[#4A413C] leading-relaxed">
            کارگاه مجهز به چرخ‌های صنعتی و مانکن‌های مولاژ، همه‌روزه به‌جز جمعه‌ها میزبان هنرجویان حضوری است.
          </p>
        </div>
        <div className="md:col-span-4 flex flex-col gap-2.5 text-xs text-[#4A413C] bg-white border border-[#EAE6DF] rounded-2xl p-5">
          <p className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-[#7E5F54] shrink-0 mt-0.5" />
            <span>{STORE_INFO.address}</span>
          </p>
          <p className="flex items-center gap-2 tabular-nums">
            <Phone className="w-4 h-4 text-[#7E5F54] shrink-0" />
            <a href={`tel:${STORE_INFO.phoneLandlineRaw}`} dir="ltr" className="font-semibold hover:text-[#7E5F54]">
              {STORE_INFO.phoneLandlineDisplay}
            </a>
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
          <p className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#7E5F54] shrink-0" />
            <span>{STORE_INFO.hours}</span>
          </p>
        </div>
      </section>
    </div>
  );
};

export const ContactPageView: React.FC<PageNavProps> = ({ onNavigate }) => {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('مشاوره تعیین سطح و انتخاب دوره');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedId, setSubmittedId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    try {
      const data = await storeApi.submitContactMessage({ name, phone, subject, message });
      if (data.error || !data.id) {
        setErrorMsg(data.error || 'خطا در ارسال پیام.');
      } else {
        setSubmittedId(data.id);
        setName('');
        setPhone('');
        setMessage('');
      }
    } catch {
      setErrorMsg('امکان برقراری ارتباط با سرور وجود ندارد.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-8">
      <div className="border-b border-[#EAE6DF] pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#231F1E]">
          تماس و مشاوره ثبت‌نام آکادمی وفا زاهدی
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Right Column: Direct Contact Channels */}
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl border border-[#EAE6DF] bg-[#FAF8F5] p-6 space-y-5">
            <h2 className="text-base font-bold text-[#231F1E]">راه‌های ارتباطی سریع</h2>

            <div className="space-y-4 text-xs sm:text-sm text-[#4A413C]">
              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#EAE6DF] text-[#7E5F54] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#231F1E]">تلفن مشاوره و ثبت‌نام دوره‌ها</p>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-0.5">
                    <a
                      href={`tel:${STORE_INFO.phoneLandlineRaw}`}
                      dir="ltr"
                      className="text-[#4A413C] hover:text-[#7E5F54] font-medium tabular-nums"
                    >
                      {STORE_INFO.phoneLandlineDisplay}
                    </a>
                    <span className="text-[#DDD5CA]">·</span>
                    <a
                      href={`tel:${STORE_INFO.phoneMobilePrimaryRaw}`}
                      dir="ltr"
                      className="text-[#4A413C] hover:text-[#7E5F54] font-medium tabular-nums"
                    >
                      {STORE_INFO.phoneMobilePrimaryDisplay}
                    </a>
                    <span className="text-[#DDD5CA]">·</span>
                    <a
                      href={`tel:${STORE_INFO.phoneMobileSecondaryRaw}`}
                      dir="ltr"
                      className="text-[#4A413C] hover:text-[#7E5F54] font-medium tabular-nums"
                    >
                      {STORE_INFO.phoneMobileSecondaryDisplay}
                    </a>
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#EAE6DF] text-emerald-700 flex items-center justify-center shrink-0">
                  <MessageCircle className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#231F1E]">مشاوره آنلاین واتساپ</p>
                  <a
                    href={STORE_INFO.whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    dir="ltr"
                    className="text-[#4A413C] hover:text-[#7E5F54] tabular-nums inline-block mt-0.5"
                  >
                    {STORE_INFO.phoneMobilePrimaryDisplay}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#EAE6DF] text-[#7E5F54] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#231F1E]">پست الکترونیک آکادمی</p>
                  <span dir="ltr" className="text-[#4A413C] inline-block mt-0.5">
                    {STORE_INFO.email}
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#EAE6DF] text-[#7E5F54] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#231F1E]">نشانی آموزشگاه حضوری</p>
                  <p className="text-[#4A413C] leading-relaxed mt-0.5">
                    {STORE_INFO.address}
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="w-10 h-10 rounded-xl bg-white border border-[#EAE6DF] text-[#7E5F54] flex items-center justify-center shrink-0">
                  <Clock className="w-4 h-4" />
                </span>
                <div>
                  <p className="font-semibold text-[#231F1E]">ساعات پاسخگویی و کلاس‌ها</p>
                  <p className="text-[#4A413C] mt-0.5">{STORE_INFO.hours}</p>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-[#EAE6DF] flex items-center justify-between text-xs">
              <span className="text-[#6E645D]">صفحه رسمی اینستاگرام آکادمی:</span>
              <a
                href={STORE_INFO.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                dir="ltr"
                className="font-semibold text-[#7E5F54] hover:underline inline-flex items-center gap-1.5"
              >
                <Instagram className="w-3.5 h-3.5" />
                {STORE_INFO.instagramHandle}
              </a>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE6DF] bg-white p-4 flex items-center justify-between gap-3">
            <p className="text-xs font-bold text-[#231F1E]">سوالی درباره دوره‌ها دارید؟</p>
            <button
              type="button"
              onClick={() => onNavigate('faq')}
              className="min-h-[36px] px-3.5 rounded-xl border border-[#DDD5CA] hover:border-[#7E5F54] text-xs font-semibold text-[#5E443B] whitespace-nowrap cursor-pointer"
            >
              سوالات متداول
            </button>
          </div>
        </div>

        {/* Left Column: Persistent Interactive Contact Form */}
        <div className="lg:col-span-7 rounded-3xl border border-[#EAE6DF] bg-white p-6 sm:p-8 space-y-5">
          <h2 className="text-lg font-bold text-[#231F1E]">درخواست مشاوره و تعیین سطح</h2>

          {submittedId && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex items-start gap-3 text-xs sm:text-sm text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">درخواست مشاوره شما با موفقیت ثبت شد.</p>
                <p className="text-xs text-emerald-800 mt-1">
                  کد پیگیری: <span dir="ltr" className="font-semibold">{submittedId}</span> · همکاران آکادمی وفا زاهدی به‌زودی با شما تماس می‌گیرند.
                </p>
              </div>
            </div>
          )}

          {errorMsg && (
            <p className="rounded-xl bg-red-50 border border-red-200 px-4 py-2.5 text-xs text-red-700">
              {errorMsg}
            </p>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="contact-name" className="block text-xs font-medium text-[#4A413C] mb-1.5">
                  نام و نام خانوادگی
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="مثلاً سارا کاظمی"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-sm focus:outline-none focus:border-[#7E5F54] focus:bg-white"
                />
              </div>

              <div>
                <label htmlFor="contact-phone" className="block text-xs font-medium text-[#4A413C] mb-1.5">
                  شماره موبایل جهت تماس
                </label>
                <input
                  id="contact-phone"
                  type="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09161234567"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-sm text-left focus:outline-none focus:border-[#7E5F54] focus:bg-white"
                />
              </div>
            </div>

            <div>
              <label htmlFor="contact-subject" className="block text-xs font-medium text-[#4A413C] mb-1.5">
                موضوع درخواست
              </label>
              <select
                id="contact-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-sm focus:outline-none focus:border-[#7E5F54] focus:bg-white"
              >
                <option value="مشاوره تعیین سطح و انتخاب دوره">مشاوره تعیین سطح و انتخاب دوره</option>
                <option value="ثبت‌نام کلاس‌های حضوری اهواز">ثبت‌نام کلاس‌های حضوری اهواز</option>
                <option value="پشتیبانی پکیج‌های آنلاین و دسترسی ویدئوها">پشتیبانی پکیج‌های آنلاین و دسترسی ویدئوها</option>
                <option value="دریافت مدرک فنی و حرفه‌ای">اطلاعات آزمون و مدرک فنی و حرفه‌ای</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-xs font-medium text-[#4A413C] mb-1.5">
                متن پیام یا پرسش شما
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="سطح فعلی خود در خیاطی و دوره مورد نظرتان را بنویسید..."
                className="w-full p-3.5 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-sm focus:outline-none focus:border-[#7E5F54] focus:bg-white"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#231F1E] hover:bg-[#3A322E] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
            >
              <Send className="w-4 h-4 text-[#E5DDD3]" />
              <span>{submitting ? 'در حال ارسال...' : 'ثبت و ارسال درخواست'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

interface FaqEntry {
  category: 'ثبت‌نام و شهریه' | 'کلاس‌های حضوری و آنلاین' | 'مدرک فنی و حرفه‌ای' | 'پنل هنرجو';
  q: string;
  a: string;
}

const FULL_FAQS: FaqEntry[] = [
  {
    category: 'ثبت‌نام و شهریه',
    q: 'آیا برای دوره نازک‌دوزی به پیش‌زمینه نیاز است؟',
    a: 'خیر؛ آموزش از شناخت چرخ تا رسم الگو و دوخت کامل به صورت گام‌به‌گام از صفر است.',
  },
  {
    category: 'ثبت‌نام و شهریه',
    q: 'چطور از کد تخفیف هنرجویی استفاده کنم؟',
    a: 'در صفحه تکمیل ثبت‌نام کد WAFA10 را وارد کنید تا ۱۰٪ تخفیف روی شهریه اعمال شود.',
  },
  {
    category: 'کلاس‌های حضوری و آنلاین',
    q: 'تفاوت پکیج مجازی و کلاس حضوری اهواز چیست؟',
    a: 'سرفصل هر دو یکسان است؛ در دوره مجازی ویدئوهای 4K مادام‌العمر و جزوه PDF دارید و در حضوری تمرین کارگاهی در کیانپارس اهواز.',
  },
  {
    category: 'کلاس‌های حضوری و آنلاین',
    q: 'آیا دسترسی به دوره مجازی محدودیت زمانی دارد؟',
    a: 'خیر؛ لینک ویدئوها بلافاصله پس از ثبت‌نام با دسترسی دائمی و بدون محدودیت زمانی فعال می‌شود.',
  },
  {
    category: 'مدرک فنی و حرفه‌ای',
    q: 'آیا مدرک معتبر فنی و حرفه‌ای صادر می‌شود؟',
    a: 'بله؛ هنرجویان پس از پایان دوره برای آزمون رسمی سازمان فنی و حرفه‌ای معرفی می‌شوند.',
  },
  {
    category: 'مدرک فنی و حرفه‌ای',
    q: 'رفع اشکال دوره‌های مجازی چگونه انجام می‌شود؟',
    a: 'در گروه تخصصی تلگرام عکس برش و دوخت خود را ارسال می‌کنید تا مستقیماً توسط استاد زاهدی بررسی شود.',
  },
  {
    category: 'پنل هنرجو',
    q: 'چطور وضعیت ثبت‌نام و پرسش‌ها را پیگیری کنم؟',
    a: 'از منوی بالای سایت وارد «پنل هنرجو» شوید تا دوره‌های ثبت‌نامی و تیکت‌های خود را ببینید.',
  },
];

export const FaqPageView: React.FC<PageNavProps> = ({ onNavigate }) => {
  const [selectedCat, setSelectedCat] = useState<string>('همه');
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const cats = ['همه', 'ثبت‌نام و شهریه', 'کلاس‌های حضوری و آنلاین', 'مدرک فنی و حرفه‌ای', 'پنل هنرجو'];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FULL_FAQS.filter((item) => {
      if (selectedCat !== 'همه' && item.category !== selectedCat) return false;
      if (q && !`${item.q} ${item.a}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [selectedCat, query]);

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EAE6DF] pb-5">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-[#231F1E]">
          سوالات متداول آکادمی وفا زاهدی
        </h1>

        <div className="relative w-full md:w-72">
          <label htmlFor="faq-search" className="sr-only">
            جستجو در سوالات متداول
          </label>
          <Search className="w-4 h-4 text-[#7E5F54] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="faq-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در پرسش‌ها..."
            className="w-full h-11 pr-10 pl-4 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-sm focus:outline-none focus:border-[#7E5F54] focus:bg-white"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {cats.map((c) => {
          const active = selectedCat === c;
          return (
            <button
              key={c}
              type="button"
              onClick={() => {
                setSelectedCat(c);
                setOpenIdx(0);
              }}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#231F1E] text-white border-[#231F1E]'
                  : 'bg-white text-[#4A413C] border-[#EAE6DF] hover:border-[#7E5F54]'
              }`}
            >
              {c}
            </button>
          );
        })}
      </div>

      {/* FAQ Accordions */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE6DF] bg-[#FAF8F5] p-10 text-center space-y-2">
            <HelpCircle className="w-7 h-7 text-[#7E5F54] mx-auto" />
            <p className="text-sm font-semibold text-[#231F1E]">پرسشی با این عبارت پیدا نشد.</p>
            <p className="text-xs text-[#6E645D]">فیلتر را تغییر دهید یا مستقیم از پشتیبانی بپرسید.</p>
          </div>
        ) : (
          filtered.map((item, idx) => {
            const isOpen = openIdx === idx;
            return (
              <div
                key={item.q}
                className="rounded-2xl border border-[#EAE6DF] bg-white overflow-hidden"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  onClick={() => setOpenIdx(isOpen ? null : idx)}
                  className="w-full min-h-[56px] px-5 py-4 flex items-center justify-between gap-4 text-right hover:bg-[#FAF8F5] transition-colors cursor-pointer"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-medium text-[#7E5F54] block">
                      {item.category}
                    </span>
                    <span className="text-sm font-bold text-[#231F1E] block">{item.q}</span>
                  </div>
                  <ChevronDown
                    className={`w-4 h-4 text-[#7E5F54] shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-4 pt-2 text-xs sm:text-sm text-[#4A413C] leading-relaxed border-t border-[#F2EEE8]">
                    {item.a}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Support CTA Box */}
      <div className="rounded-2xl border border-[#DDD5CA] bg-[#FAF8F5] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm sm:text-base font-bold text-[#231F1E]">
            پاسخ سوال خود را پیدا نکردید؟
          </h2>
          <p className="text-xs text-[#4A413C]">
            واحد مشاوره آموزشی آکادمی وفا زاهدی آماده پاسخگویی به پرسش‌های شماست (<span dir="ltr">{STORE_INFO.phoneLandlineDisplay}</span>).
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('contact')}
          className="min-h-[42px] px-5 py-2 rounded-xl bg-[#231F1E] text-white text-xs font-semibold inline-flex items-center gap-2 whitespace-nowrap cursor-pointer"
        >
          <span>ارسال پیام به مشاوره</span>
          <ArrowLeft className="w-3.5 h-3.5 text-[#E5DDD3]" />
        </button>
      </div>
    </div>
  );
};
