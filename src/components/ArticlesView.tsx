import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookmarkCheck,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  Clock,
  GraduationCap,
  Home,
  ListOrdered,
  MessageSquare,
  Search,
  Send,
  Tag,
  UserCheck,
} from 'lucide-react';
import {
  formatToman,
  toPersianDigits,
  type Article,
  type ArticleComment,
  type Product,
} from '../utils/storeLogic';
import { INITIAL_ARTICLE_COMMENTS } from '../data/articles';
import { storeApi } from '../utils/browserApi';
import { ArticleVisual, ProductVisual } from './ProductVisual';

interface ArticlesArchiveViewProps {
  articles: Article[];
  onSelectArticle: (articleId: string) => void;
}

export const ArticlesArchiveView: React.FC<ArticlesArchiveViewProps> = ({
  articles,
  onSelectArticle,
}) => {
  const [selectedCat, setSelectedCat] = useState<string>('همه');
  const [query, setQuery] = useState('');

  const categories = useMemo(
    () => ['همه', ...Array.from(new Set(articles.map((a) => a.category)))],
    [articles]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return articles.filter((a) => {
      if (selectedCat !== 'همه' && a.category !== selectedCat) return false;
      if (q && !`${a.title} ${a.excerpt} ${a.category}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [articles, selectedCat, query]);

  const leadArticle = filtered.find((a) => a.featured) ?? filtered[0];
  const restArticles = filtered.filter((a) => a.id !== leadArticle?.id);

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EAE6DF] pb-5">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#231F1E]">
          مجله آموزشی آکادمی
        </h1>

        <div className="relative w-full md:w-72">
          <label htmlFor="article-search" className="sr-only">
            جستجو در مقالات
          </label>
          <Search className="w-4 h-4 text-[#7E5F54] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="article-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جستجو در عنوان مقالات..."
            className="w-full h-11 pr-10 pl-4 rounded-xl bg-[#FAF8F5] border border-[#EAE6DF] text-sm focus:outline-none focus:border-[#7E5F54] focus:bg-white"
          />
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {categories.map((cat) => {
          const active = selectedCat === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCat(cat)}
              className={`min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#231F1E] text-white border-[#231F1E]'
                  : 'bg-white text-[#4A413C] border-[#EAE6DF] hover:border-[#7E5F54]'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl bg-[#FAF8F5] border border-[#EAE6DF] p-12 text-center space-y-3">
          <p className="text-base font-semibold text-[#231F1E]">مقاله‌ای با این جستجو یافت نشد.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedCat('همه');
              setQuery('');
            }}
            className="min-h-[42px] px-5 py-2 rounded-xl bg-[#231F1E] text-white text-xs font-semibold cursor-pointer"
          >
            نمایش همه مقالات
          </button>
        </div>
      ) : (
        <>
          {leadArticle && (
            <article className="grid grid-cols-1 lg:grid-cols-12 rounded-3xl bg-white border border-[#EAE6DF] overflow-hidden">
              <button
                type="button"
                onClick={() => onSelectArticle(leadArticle.id)}
                className="lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:min-h-[340px] bg-[#FAF8F5] overflow-hidden block cursor-pointer"
              >
                <ArticleVisual article={leadArticle} className="w-full h-full object-cover" />
              </button>

              <div className="lg:col-span-6 p-6 sm:p-9 flex flex-col justify-center space-y-4">
                <div className="flex items-center gap-2 text-xs text-[#6E645D]">
                  <span className="font-semibold text-[#7E5F54]">{leadArticle.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{leadArticle.publishedAt}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{toPersianDigits(leadArticle.readMinutes)} دقیقه</span>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectArticle(leadArticle.id)}
                  className="text-right cursor-pointer"
                >
                  <h2 className="text-2xl sm:text-3xl font-extrabold text-[#231F1E] hover:text-[#7E5F54] transition-colors leading-snug">
                    {leadArticle.title}
                  </h2>
                </button>

                <p className="text-sm text-[#4A413C] leading-relaxed">{leadArticle.excerpt}</p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onSelectArticle(leadArticle.id)}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] hover:bg-[#7E5F54] hover:text-white text-[#5E443B] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <span>مطالعه کامل مقاله</span>
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          )}

          {restArticles.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {restArticles.map((article) => (
                <article
                  key={article.id}
                  className="group rounded-2xl bg-white border border-[#EAE6DF] hover:border-[#C8B5A8] overflow-hidden transition-all flex flex-col"
                >
                  <button
                    type="button"
                    onClick={() => onSelectArticle(article.id)}
                    className="aspect-[16/10] bg-[#FAF8F5] overflow-hidden block w-full cursor-pointer"
                  >
                    <ArticleVisual
                      article={article}
                      className="group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  </button>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-[#6E645D]">
                        <span>{article.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{article.publishedAt}</span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{toPersianDigits(article.readMinutes)} دقیقه</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onSelectArticle(article.id)}
                        className="mt-2 text-right block w-full cursor-pointer"
                      >
                        <h3 className="text-sm sm:text-base font-bold text-[#231F1E] group-hover:text-[#7E5F54] transition-colors leading-snug line-clamp-2">
                          {article.title}
                        </h3>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onSelectArticle(article.id)}
                      className="text-xs font-semibold text-[#7E5F54] inline-flex items-center gap-1.5 self-start cursor-pointer"
                    >
                      <span>ادامه مطلب</span>
                      <ArrowLeft className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
};

interface ArticleDetailViewProps {
  article: Article;
  relatedArticles: Article[];
  relatedProducts: Product[];
  defaultAuthorName?: string;
  onNavigateHome: () => void;
  onNavigateArticles: () => void;
  onSelectArticle: (articleId: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
}

export const ArticleDetailView: React.FC<ArticleDetailViewProps> = ({
  article,
  relatedArticles,
  relatedProducts,
  defaultAuthorName = '',
  onNavigateHome,
  onNavigateArticles,
  onSelectArticle,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [comments, setComments] = useState<ArticleComment[]>(
    () => INITIAL_ARTICLE_COMMENTS[article.id] ?? []
  );
  const [authorInput, setAuthorInput] = useState(defaultAuthorName);
  const [commentInput, setCommentInput] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);
  const [commentSuccess, setCommentSuccess] = useState<string | null>(null);

  useEffect(() => {
    setComments(INITIAL_ARTICLE_COMMENTS[article.id] ?? []);
    setCommentError(null);
    setCommentSuccess(null);
    let cancelled = false;
    storeApi
      .getArticleComments(article.id)
      .then((list) => {
        if (!cancelled) {
          setComments(list);
        }
      })
      .catch(() => {
        // Ignore transient offline error; seeded comments stay visible
      });
    return () => {
      cancelled = true;
    };
  }, [article.id]);

  useEffect(() => {
    if (defaultAuthorName && !authorInput) {
      setAuthorInput(defaultAuthorName);
    }
  }, [defaultAuthorName]);

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCommentError(null);
    setCommentSuccess(null);
    const trimmedAuthor = authorInput.trim();
    const trimmedText = commentInput.trim();
    if (trimmedAuthor.length < 2) {
      setCommentError('لطفاً نام خود را وارد کنید (حداقل ۲ حرف).');
      return;
    }
    if (trimmedText.length < 5) {
      setCommentError('لطفاً متن نظر خود را کامل‌تر بنویسید (حداقل ۵ حرف).');
      return;
    }
    setSubmittingComment(true);
    try {
      const token = localStorage.getItem('wafa_auth_token');
      const data = await storeApi.submitArticleComment(token, article.id, {
        author: trimmedAuthor,
        comment: trimmedText,
      });
      if (data.error || !data.comments) {
        setCommentError(data.error || 'خطا در ثبت دیدگاه.');
      } else {
        setComments(data.comments);
        setCommentInput('');
        setCommentSuccess('دیدگاه شما با موفقیت ثبت شد و نمایش داده می‌شود.');
      }
    } catch {
      setCommentError('امکان ارسال نظر در حال حاضر وجود ندارد.');
    } finally {
      setSubmittingComment(false);
    }
  };

  const scrollToSection = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-8">
      <nav
        aria-label="مسیر صفحه"
        className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-[#6E645D]"
      >
        <button
          type="button"
          onClick={onNavigateHome}
          className="inline-flex items-center gap-1.5 hover:text-[#7E5F54] transition-colors cursor-pointer"
        >
          <Home className="w-3.5 h-3.5 text-[#7E5F54]" />
          <span>خانه</span>
        </button>
        <ChevronLeft className="w-3.5 h-3.5 text-[#9C8D82] shrink-0" aria-hidden="true" />
        <button
          type="button"
          onClick={onNavigateArticles}
          className="hover:text-[#7E5F54] transition-colors cursor-pointer"
        >
          مجله آموزشی
        </button>
        <ChevronLeft className="w-3.5 h-3.5 text-[#9C8D82] shrink-0" aria-hidden="true" />
        <span className="text-[#4A413C]">{article.category}</span>
        <ChevronLeft className="w-3.5 h-3.5 text-[#9C8D82] shrink-0" aria-hidden="true" />
        <span
          className="font-semibold text-[#231F1E] truncate max-w-[200px] sm:max-w-lg"
          aria-current="page"
        >
          {article.title}
        </span>
      </nav>

      {/* Two-Column Article Layout: Main Article Content + Sticky Sidebar (TOC + Related Articles) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <article className="lg:col-span-8 space-y-7">
          <header>
            <h1 className="text-lg sm:text-2xl font-extrabold text-[#231F1E] leading-snug text-balance">
              {article.title}
            </h1>
          </header>

          {/* Cover Image + Metadata Strip directly underneath */}
          <div className="space-y-3">
            <div className="aspect-[16/9] rounded-3xl overflow-hidden bg-[#FAF8F5] border border-[#EAE6DF]">
              <ArticleVisual article={article} className="w-full h-full object-cover" />
            </div>

            <div
              aria-label="اطلاعات مقاله"
              className="rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] px-4 py-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#4A413C]"
            >
              <span className="inline-flex items-center gap-1.5 font-medium text-[#231F1E]">
                <UserCheck className="w-4 h-4 text-[#7E5F54] shrink-0" />
                <span>نویسنده: {article.author}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[#7E5F54] shrink-0" />
                <span>انتشار: {article.publishedAt}</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-[#7E5F54] shrink-0" />
                <span>دسته: {article.category}</span>
              </span>
              <span className="inline-flex items-center gap-1.5 tabular-nums">
                <Clock className="w-4 h-4 text-[#7E5F54] shrink-0" />
                <span>مطالعه: {toPersianDigits(article.readMinutes)} دقیقه</span>
              </span>
              <button
                type="button"
                onClick={() => scrollToSection('article-comments')}
                className="inline-flex items-center gap-1.5 text-[#7E5F54] font-semibold hover:underline tabular-nums cursor-pointer"
              >
                <MessageSquare className="w-4 h-4 shrink-0" />
                <span>{toPersianDigits(comments.length)} دیدگاه</span>
              </button>
            </div>
          </div>

          {/* Key Takeaways */}
          <section
            id="article-takeaways"
            className="rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF] p-5 sm:p-6 space-y-3 scroll-mt-28"
          >
            <div className="flex items-center gap-2 text-sm font-bold text-[#5E443B]">
              <BookmarkCheck className="w-4 h-4 text-[#7E5F54]" />
              <h2>خلاصه نکات کلیدی آموزش</h2>
            </div>
            <ul className="space-y-2">
              {article.keyTakeaways.map((point) => (
                <li
                  key={point}
                  className="text-xs sm:text-sm text-[#3F3733] leading-relaxed flex items-start gap-2.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7E5F54] mt-2 shrink-0" />
                  <span>{point}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Structured Long-Form Body Sections */}
          <div className="space-y-8">
            {article.sections.map((sec, idx) => {
              const paragraphs = sec.body
                .split(/\n\s*\n/)
                .map((p) => p.trim())
                .filter(Boolean);
              return (
                <section
                  key={sec.heading}
                  id={`article-sec-${idx}`}
                  className="space-y-3 scroll-mt-28"
                >
                  <h2 className="text-base sm:text-xl font-bold text-[#231F1E]">{sec.heading}</h2>
                  <div className="space-y-3.5">
                    {paragraphs.map((para, pIdx) => (
                      <p
                        key={pIdx}
                        className="text-sm sm:text-[15px] text-[#3F3733] leading-[1.95] text-justify"
                      >
                        {para}
                      </p>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>

          {/* Related Courses Referenced in Article */}
          {relatedProducts.length > 0 && (
            <section
              id="article-related-products"
              className="pt-8 border-t border-[#EAE6DF] space-y-4 scroll-mt-28"
            >
              <h2 className="text-lg font-bold text-[#231F1E]">دوره‌های مرتبط با این آموزش</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {relatedProducts.map((product) => (
                  <div
                    key={product.id}
                    className="flex items-center gap-4 p-4 rounded-2xl bg-[#FAF8F5] border border-[#EAE6DF]"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product.id)}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-white border border-[#EAE6DF] shrink-0 cursor-pointer"
                    >
                      <ProductVisual
                        visualType={product.visualType}
                        image={product.image}
                        alt={product.name}
                      />
                    </button>
                    <div className="min-w-0 flex-1 space-y-1">
                      <button
                        type="button"
                        onClick={() => onSelectProduct(product.id)}
                        className="text-right block w-full cursor-pointer"
                      >
                        <h3 className="text-sm font-semibold text-[#231F1E] truncate hover:text-[#7E5F54]">
                          {product.name}
                        </h3>
                      </button>
                      <p className="text-xs font-bold text-[#4A413C] tabular-nums">
                        {formatToman(product.price)}
                      </p>
                      <button
                        type="button"
                        onClick={() => onQuickAdd(product)}
                        className="text-xs font-semibold text-[#7E5F54] inline-flex items-center gap-1 pt-1 cursor-pointer"
                      >
                        <GraduationCap className="w-3.5 h-3.5" />
                        <span>ثبت‌نام در دوره</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Article Reader Comments Section */}
          <section
            id="article-comments"
            className="pt-8 border-t border-[#EAE6DF] space-y-6 scroll-mt-28"
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-[#7E5F54] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#231F1E]">
                    پرسش و دیدگاه هنرجویان
                  </h2>
                  <p className="text-xs text-[#6E645D] tabular-nums">
                    {toPersianDigits(comments.length)} دیدگاه ثبت شده است
                  </p>
                </div>
              </div>
            </div>

            {/* Submit New Comment Form */}
            <form
              onSubmit={handleSubmitComment}
              className="rounded-2xl border border-[#EAE6DF] bg-[#FAF8F5] p-5 sm:p-6 space-y-4"
            >
              <h3 className="text-sm font-bold text-[#231F1E]">ثبت پرسش یا دیدگاه جدید</h3>

              {commentError && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-red-700">
                  {commentError}
                </div>
              )}

              {commentSuccess && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>{commentSuccess}</span>
                </div>
              )}

              <div>
                <label
                  htmlFor="article-comment-author"
                  className="block text-xs font-medium text-[#4A413C] mb-1.5"
                >
                  نام و نام خانوادگی
                </label>
                <input
                  id="article-comment-author"
                  type="text"
                  value={authorInput}
                  onChange={(e) => setAuthorInput(e.target.value)}
                  placeholder="مثلاً: سمانه بهرامی"
                  className="w-full sm:max-w-xs h-11 px-3.5 rounded-xl bg-white border border-[#DDD5CA] text-sm focus:outline-none focus:border-[#7E5F54]"
                />
              </div>

              <div>
                <label
                  htmlFor="article-comment-body"
                  className="block text-xs font-medium text-[#4A413C] mb-1.5"
                >
                  متن دیدگاه یا پرسش شما از مدرس
                </label>
                <textarea
                  id="article-comment-body"
                  rows={3}
                  value={commentInput}
                  onChange={(e) => setCommentInput(e.target.value)}
                  placeholder="تجربه دوخت یا سوال خود درباره این تکنیک را بنویسید..."
                  className="w-full p-3.5 rounded-xl bg-white border border-[#DDD5CA] text-sm focus:outline-none focus:border-[#7E5F54]"
                />
              </div>

              <button
                type="submit"
                disabled={submittingComment}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#231F1E] hover:bg-[#3A322E] disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#E5DDD3]" />
                <span>{submittingComment ? 'در حال ثبت...' : 'ارسال دیدگاه'}</span>
              </button>
            </form>

            {/* Comments List */}
            {comments.length === 0 ? (
              <p className="text-xs text-[#6E645D] text-center py-6 bg-white rounded-2xl border border-[#EAE6DF]">
                هنوز دیدگاهی ثبت نشده است. اولین نفری باشید که نظر می‌دهید.
              </p>
            ) : (
              <div className="space-y-3">
                {comments.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-2xl border border-[#EAE6DF] bg-white p-4 sm:p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="w-8 h-8 rounded-full bg-[#FAF8F5] border border-[#DDD5CA] text-[#7E5F54] text-xs font-bold flex items-center justify-center shrink-0">
                          {c.author.slice(0, 1)}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#231F1E]">
                          {c.author}
                        </span>
                      </div>
                      <span className="text-[11px] text-[#8E7F75] tabular-nums">{c.date}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4A413C] leading-relaxed pr-10">
                      {c.comment}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </article>

        {/* Sticky Article Sidebar: Table of Contents + Related Articles */}
        <aside
          aria-label="فهرست مطالب و مقاله‌های مرتبط"
          className="lg:col-span-4 space-y-6 lg:sticky lg:top-[132px]"
        >
          {/* Table of Contents */}
          <section className="rounded-3xl bg-[#FAF8F5] border border-[#EAE6DF] p-6 space-y-4">
            <div className="flex items-center gap-2">
              <ListOrdered className="w-4 h-4 text-[#7E5F54]" />
              <h2 className="text-base font-bold text-[#231F1E]">فهرست مطالب آموزش</h2>
            </div>

            <nav aria-label="فهرست بخش‌های مقاله">
              <ul className="space-y-2 text-xs">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('article-takeaways')}
                    className="w-full text-right px-3 py-2 rounded-xl bg-white border border-[#EAE6DF] hover:border-[#7E5F54] text-[#231F1E] hover:text-[#7E5F54] font-medium transition-colors cursor-pointer"
                  >
                    خلاصه نکات کلیدی
                  </button>
                </li>
                {article.sections.map((sec, idx) => {
                  const hasLeadingNumber = /^[۰-۹0-9]+\./.test(sec.heading.trim());
                  return (
                    <li key={sec.heading}>
                      <button
                        type="button"
                        onClick={() => scrollToSection(`article-sec-${idx}`)}
                        className="w-full text-right px-3 py-2 rounded-xl bg-white border border-[#EAE6DF] hover:border-[#7E5F54] text-[#4A413C] hover:text-[#7E5F54] transition-colors cursor-pointer flex items-center gap-2"
                      >
                        {!hasLeadingNumber && (
                          <span className="text-[#7E5F54] font-bold tabular-nums shrink-0">
                            {toPersianDigits(idx + 1)}.
                          </span>
                        )}
                        <span className="leading-snug">{sec.heading}</span>
                      </button>
                    </li>
                  );
                })}
                {relatedProducts.length > 0 && (
                  <li>
                    <button
                      type="button"
                      onClick={() => scrollToSection('article-related-products')}
                      className="w-full text-right px-3 py-2 rounded-xl bg-white border border-[#EAE6DF] hover:border-[#7E5F54] text-[#4A413C] hover:text-[#7E5F54] transition-colors cursor-pointer"
                    >
                      دوره‌های مرتبط آکادمی
                    </button>
                  </li>
                )}
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('article-comments')}
                    className="w-full text-right px-3 py-2 rounded-xl bg-white border border-[#EAE6DF] hover:border-[#7E5F54] text-[#4A413C] hover:text-[#7E5F54] transition-colors cursor-pointer flex items-center justify-between"
                  >
                    <span>دیدگاه‌های هنرجویان</span>
                    <span className="text-[11px] font-bold text-[#7E5F54] tabular-nums">
                      {toPersianDigits(comments.length)}
                    </span>
                  </button>
                </li>
              </ul>
            </nav>

            <div className="pt-3 border-t border-[#EAE6DF] flex items-center gap-2 text-xs text-[#6E645D]">
              <UserCheck className="w-4 h-4 text-[#7E5F54] shrink-0" />
              <span>نگارش: {article.author}</span>
            </div>
          </section>

          {/* Related Articles */}
          {relatedArticles.length > 0 && (
            <section className="rounded-3xl bg-white border border-[#EAE6DF] p-6 space-y-4">
              <h2 className="text-base font-bold text-[#231F1E]">مقاله‌های آموزشی مرتبط</h2>
              <div className="space-y-3">
                {relatedArticles.map((rel) => (
                  <button
                    key={rel.id}
                    type="button"
                    onClick={() => onSelectArticle(rel.id)}
                    className="group w-full p-3 rounded-2xl bg-[#FAF8F5] hover:bg-white border border-[#EAE6DF] hover:border-[#7E5F54] flex items-center gap-3 text-right transition-colors cursor-pointer"
                  >
                    <span className="w-16 h-14 rounded-xl overflow-hidden bg-white border border-[#EAE6DF] shrink-0">
                      <ArticleVisual article={rel} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] text-[#7E5F54]">{rel.category}</span>
                      <span className="block text-xs font-bold text-[#231F1E] group-hover:text-[#7E5F54] line-clamp-2 mt-0.5 leading-snug">
                        {rel.title}
                      </span>
                    </span>
                    <ChevronLeft className="w-4 h-4 text-[#9C8D82] group-hover:text-[#7E5F54] shrink-0" />
                  </button>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
};
