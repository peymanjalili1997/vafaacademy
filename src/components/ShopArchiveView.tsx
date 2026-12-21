import React, { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Filter,
  GraduationCap,
  Heart,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  filterAndSortProducts,
  formatToman,
  toPersianDigits,
  type PriceRangeFilter,
  type Product,
  type ProductCategory,
  type SortOption,
} from '../utils/storeLogic';
import { CATEGORY_ITEMS } from '../data/catalog';
import { ProductVisual } from './ProductVisual';

const PAGE_SIZE = 12;

interface ShopArchiveViewProps {
  products: Product[];
  selectedCategory: ProductCategory | 'all';
  searchQuery: string;
  wishlistIds: string[];
  mobileFiltersOpen: boolean;
  onToggleMobileFilters: (open: boolean) => void;
  onCategoryChange: (cat: ProductCategory | 'all') => void;
  onSearchQueryChange: (q: string) => void;
  onSelectProduct: (productId: string) => void;
  onQuickAdd: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

const PRICE_RANGES: { id: PriceRangeFilter; label: string }[] = [
  { id: 'all', label: 'همه شهریه‌ها' },
  { id: 'under-4m', label: 'زیر ۴ میلیون' },
  { id: '4m-8m', label: '۴ تا ۸ میلیون' },
  { id: 'over-8m', label: 'بالای ۸ میلیون' },
];

export const ShopArchiveView: React.FC<ShopArchiveViewProps> = ({
  products,
  selectedCategory,
  searchQuery,
  wishlistIds,
  mobileFiltersOpen,
  onToggleMobileFilters,
  onCategoryChange,
  onSearchQueryChange,
  onSelectProduct,
  onQuickAdd,
  onToggleWishlist,
}) => {
  const [selectedLevels, setSelectedLevels] = useState<string[]>([]);
  const [priceRange, setPriceRange] = useState<PriceRangeFilter>('all');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<SortOption>('featured');
  const [currentPage, setCurrentPage] = useState(1);

  const levelsWithCount = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) {
      map.set(p.brand, (map.get(p.brand) ?? 0) + 1);
    }
    return Array.from(map.entries()).map(([brand, count]) => ({ brand, count }));
  }, [products]);

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: products.length };
    for (const p of products) {
      map[p.category] = (map[p.category] ?? 0) + 1;
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        category: selectedCategory,
        brands: selectedLevels,
        priceRange,
        query: searchQuery,
        sort,
        onlyInStock: onlyAvailable,
      }),
    [products, selectedCategory, selectedLevels, priceRange, searchQuery, sort, onlyAvailable]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedLevels, priceRange, searchQuery, sort, onlyAvailable]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedProducts = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredProducts.slice(start, start + PAGE_SIZE);
  }, [filteredProducts, safePage]);

  const handlePageChange = (page: number) => {
    const next = Math.min(Math.max(1, page), totalPages);
    setCurrentPage(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleLevel = (level: string) => {
    setSelectedLevels((prev) =>
      prev.includes(level) ? prev.filter((b) => b !== level) : [...prev, level]
    );
  };

  const resetFilters = () => {
    onCategoryChange('all');
    setSelectedLevels([]);
    setPriceRange('all');
    onSearchQueryChange('');
    setOnlyAvailable(false);
    setSort('featured');
    setCurrentPage(1);
  };

  const hasActiveFilters =
    selectedCategory !== 'all' ||
    selectedLevels.length > 0 ||
    priceRange !== 'all' ||
    onlyAvailable ||
    searchQuery.trim().length > 0;

  const filterSidebarContent = (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-3 border-b border-[#EFECE6]">
        <div className="flex items-center gap-2 text-sm font-bold text-[#231F1E]">
          <Filter className="w-4 h-4 text-[#7E5F54]" />
          <span>فیلترها</span>
        </div>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetFilters}
            className="text-xs font-medium text-[#7E5F54] hover:text-[#5E443B] inline-flex items-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
            <span>حذف</span>
          </button>
        )}
      </div>

      {/* Filter 1: Search Query */}
      <div className="space-y-2">
        <label htmlFor="sidebar-search" className="block text-xs font-bold text-zinc-800">
          جستجو
        </label>
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            id="sidebar-search"
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            placeholder="نام دوره..."
            className="w-full h-10 pr-9 pl-3 rounded-xl bg-white border border-[#EFECE6] text-xs sm:text-sm text-[#231F1E] placeholder:text-zinc-400 focus:outline-none focus:border-[#7E5F54]"
          />
        </div>
      </div>

      {/* Filter 2: Categories */}
      <div className="space-y-2.5 pt-2 border-t border-[#EFECE6]">
        <p className="text-xs font-bold text-zinc-800">دپارتمان</p>
        <div className="space-y-1">
          {CATEGORY_ITEMS.map((cat) => {
            const active = selectedCategory === cat.id;
            const count = categoryCounts[cat.id] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onCategoryChange(cat.id as ProductCategory | 'all')}
                className={`w-full min-h-[38px] px-3 py-1.5 rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#231F1E] text-white font-semibold'
                    : 'bg-white border border-[#EFECE6] text-zinc-700 hover:border-[#7E5F54]'
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`tabular-nums text-[11px] ${
                    active ? 'text-[#C8B5A8]' : 'text-zinc-400'
                  }`}
                >
                  {toPersianDigits(count)}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter 3: Level / Method Checkboxes */}
      <div className="space-y-2.5 pt-2 border-t border-[#EFECE6]">
        <p className="text-xs font-bold text-zinc-800">سطح دوره</p>
        <div className="space-y-2 max-h-[220px] overflow-y-auto pl-1">
          {levelsWithCount.map(({ brand, count }) => {
            const checked = selectedLevels.includes(brand);
            return (
              <label
                key={brand}
                className="flex items-center justify-between gap-2 text-xs text-zinc-700 cursor-pointer py-1"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleLevel(brand)}
                    className="w-4 h-4 rounded accent-[#7E5F54] cursor-pointer"
                  />
                  <span className={checked ? 'font-semibold text-[#231F1E]' : ''}>{brand}</span>
                </span>
                <span className="text-[11px] text-zinc-400 tabular-nums">
                  ({toPersianDigits(count)})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Filter 4: Tuition Range */}
      <div className="space-y-2.5 pt-2 border-t border-[#EFECE6]">
        <p className="text-xs font-bold text-zinc-800">شهریه دوره</p>
        <div className="space-y-1.5">
          {PRICE_RANGES.map((range) => {
            const active = priceRange === range.id;
            return (
              <button
                key={range.id}
                type="button"
                onClick={() => setPriceRange(range.id)}
                className={`w-full min-h-[36px] px-3 py-1.5 rounded-xl text-xs text-right flex items-center justify-between transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#EAE6DF] border border-[#7E5F54] text-[#4F3931] font-semibold'
                    : 'bg-white border border-[#EFECE6] text-zinc-700 hover:border-[#9C7D70]'
                }`}
              >
                <span>{range.label}</span>
                {active && <Check className="w-3.5 h-3.5 text-[#7E5F54]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter 5: Available Seats Toggle */}
      <div className="pt-2 border-t border-[#EFECE6]">
        <button
          type="button"
          onClick={() => setOnlyAvailable((v) => !v)}
          aria-pressed={onlyAvailable}
          className={`w-full min-h-[42px] px-3.5 rounded-xl border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer ${
            onlyAvailable
              ? 'bg-[#EAE6DF] border-[#7E5F54] text-[#4F3931] font-semibold'
              : 'bg-white border-[#EFECE6] text-zinc-700 hover:border-[#9C7D70]'
          }`}
        >
          <span>دارای ظرفیت</span>
          <span
            className={`w-5 h-5 rounded-md flex items-center justify-center ${
              onlyAvailable ? 'bg-[#7E5F54] text-white' : 'bg-[#F2EEE8] text-zinc-400'
            }`}
          >
            <Check className="w-3.5 h-3.5" />
          </span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#EFECE6] pb-4 md:pb-5">
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#231F1E]">
          دوره‌های آکادمی وفا زاهدی
        </h1>

        <div className="hidden md:flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => onToggleMobileFilters(!mobileFiltersOpen)}
            className="lg:hidden min-h-[40px] px-4 py-2 rounded-xl bg-[#FAF8F5] border border-[#DDD5CA] text-xs font-semibold text-[#5E443B] inline-flex items-center gap-2 cursor-pointer"
          >
            <Filter className="w-3.5 h-3.5" />
            <span>فیلتر</span>
          </button>

          <p className="text-xs text-zinc-500 tabular-nums whitespace-nowrap">
            {toPersianDigits(filteredProducts.length)} دوره
          </p>
        </div>
      </div>

      {mobileFiltersOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-50 lg:hidden flex items-end md:items-center justify-center"
            role="dialog"
            aria-modal="true"
            aria-label="فیلترهای دوره‌ها"
          >
            <div
              className="fixed inset-0 bg-[#231F1E]/45 backdrop-blur-xs"
              onClick={() => onToggleMobileFilters(false)}
            />
            <div className="relative z-10 w-full md:max-w-lg max-h-[84vh] bg-[#FAF8F5] rounded-t-3xl md:rounded-3xl border border-[#EFECE6] shadow-2xl flex flex-col overflow-hidden animate-sheet-up">
              <div className="px-5 py-4 bg-white border-b border-[#EFECE6] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-[#7E5F54]" />
                  <span className="text-sm font-bold text-[#231F1E]">فیلتر دوره‌های آموزشی</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToggleMobileFilters(false)}
                  aria-label="بستن فیلترها"
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-zinc-600 hover:bg-[#FAF8F5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-5">{filterSidebarContent}</div>

              <div className="p-4 bg-white border-t border-[#EFECE6] shrink-0">
                <button
                  type="button"
                  onClick={() => onToggleMobileFilters(false)}
                  className="w-full h-11 rounded-xl bg-[#231F1E] hover:bg-[#5E443B] text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer tabular-nums"
                >
                  مشاهده {toPersianDigits(filteredProducts.length)} دوره
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
        <aside
          aria-label="فیلترهای آرشیو دوره‌ها"
          className="hidden lg:block lg:col-span-3 rounded-2xl bg-[#FAF8F5] border border-[#EFECE6] p-5 sticky top-[132px]"
        >
          {filterSidebarContent}
        </aside>

        <div className="lg:col-span-9 space-y-6">
          <div className="flex items-center justify-between gap-3 rounded-2xl bg-[#FAF8F5] border border-[#EFECE6] px-4 py-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 min-w-0">
              <span className="md:hidden font-semibold text-[#231F1E] tabular-nums whitespace-nowrap">
                {toPersianDigits(filteredProducts.length)} از {toPersianDigits(products.length)}
              </span>

              <span className="hidden md:inline font-medium">
                {selectedCategory === 'all'
                  ? 'همه دوره‌ها'
                  : CATEGORY_ITEMS.find((c) => c.id === selectedCategory)?.label}
              </span>

              {selectedLevels.length > 0 && (
                <span className="hidden sm:inline">· سطح: {selectedLevels.join('، ')}</span>
              )}
              {priceRange !== 'all' && (
                <span className="hidden sm:inline">
                  · {PRICE_RANGES.find((r) => r.id === priceRange)?.label}
                </span>
              )}
              {searchQuery.trim() && (
                <span className="truncate max-w-[140px] sm:max-w-none">
                  · «{searchQuery}»
                </span>
              )}
            </div>

            <div className="flex items-center gap-2 mr-auto shrink-0">
              <SlidersHorizontal className="w-4 h-4 text-[#7E5F54] shrink-0" aria-hidden="true" />
              <select
                id="shop-sort"
                aria-label="مرتب‌سازی دوره‌ها"
                value={sort}
                onChange={(e) => setSort(e.target.value as SortOption)}
                className="h-9 px-3 rounded-xl bg-white border border-[#EFECE6] text-xs font-medium text-[#231F1E] focus:outline-none focus:border-[#7E5F54] cursor-pointer"
              >
                <option value="featured">پیشنهاد استاد وفا</option>
                <option value="price-asc">شهریه کمتر به بیشتر</option>
                <option value="price-desc">شهریه بیشتر به کمتر</option>
                <option value="rating">محبوب‌ترین بین هنرجویان</option>
              </select>
            </div>
          </div>

          {filteredProducts.length === 0 ? (
            <div className="rounded-3xl bg-[#FAF8F5] border border-[#EFECE6] py-16 px-6 text-center space-y-4">
              <p className="text-base font-semibold text-[#231F1E]">
                دوره‌ای پیدا نشد.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[42px] px-5 py-2 rounded-xl bg-[#231F1E] text-white text-xs sm:text-sm font-medium inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>نمایش همه دوره‌ها</span>
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 sm:gap-5">
                {paginatedProducts.map((course) => {
                  const isWish = wishlistIds.includes(course.id);
                  return (
                    <article key={course.id} className="group flex flex-col">
                      <div className="relative aspect-square rounded-2xl bg-white border border-[#EFECE6] group-hover:border-[#9C7D70] transition-colors overflow-hidden p-2.5">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(course.id)}
                          className="w-full h-full rounded-xl overflow-hidden block cursor-pointer bg-[#FAF8F5]"
                          aria-label={`جزئیات ${course.name}`}
                        >
                          <ProductVisual
                            visualType={course.visualType}
                            image={course.image}
                            alt={course.name}
                            className="w-full h-full object-contain group-hover:scale-[1.04] transition-transform duration-300"
                          />
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleWishlist(course.id)}
                          aria-label={
                            isWish
                              ? `حذف ${course.name} از نشان‌شده‌ها`
                              : `افزودن ${course.name} به نشان‌شده‌ها`
                          }
                          className={`absolute top-4 left-4 w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                            isWish
                              ? 'bg-[#7E5F54] border-[#7E5F54] text-white'
                              : 'bg-white/90 border-[#EFECE6] text-zinc-500 hover:text-[#7E5F54]'
                          }`}
                        >
                          <Heart className="w-3.5 h-3.5" fill={isWish ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <div className="pt-3 flex-1 flex flex-col justify-between gap-3 px-0.5">
                        <div>
                          <div className="flex items-center justify-between gap-1.5 text-[11px] text-zinc-500 truncate">
                            <span className="truncate">{course.categoryLabel}</span>
                            <span className="tabular-nums shrink-0">
                              {course.stock > 0 ? `${toPersianDigits(course.stock)} ظرفیت` : 'تکمیل'}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => onSelectProduct(course.id)}
                            className="mt-1 text-right block w-full cursor-pointer"
                          >
                            <h2 className="text-xs sm:text-sm font-semibold text-[#231F1E] group-hover:text-[#5E443B] transition-colors line-clamp-2 leading-snug min-h-[38px]">
                              {course.name}
                            </h2>
                          </button>
                        </div>

                        <div className="space-y-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-xs sm:text-sm font-bold text-[#231F1E] tabular-nums">
                              {formatToman(course.price)}
                            </p>
                            {course.originalPrice && (
                              <p className="text-[11px] text-zinc-400 line-through tabular-nums">
                                {toPersianDigits(course.originalPrice.toLocaleString('en-US'))}
                              </p>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={() => onQuickAdd(course)}
                            disabled={course.stock <= 0}
                            className="w-full h-9 rounded-xl border border-[#DDD5CA] bg-white hover:bg-[#7E5F54] hover:text-white hover:border-[#7E5F54] text-[#5E443B] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            <GraduationCap className="w-3.5 h-3.5" />
                            <span>ثبت‌نام در دوره</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="صفحه‌بندی دوره‌ها"
                  className="pt-4 border-t border-[#EFECE6] flex flex-col sm:flex-row items-center justify-between gap-4"
                >
                  <p className="text-xs text-zinc-500 tabular-nums">
                    صفحه {toPersianDigits(safePage)} از {toPersianDigits(totalPages)}
                  </p>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handlePageChange(safePage - 1)}
                      disabled={safePage === 1}
                      aria-label="صفحه قبلی"
                      className="h-9 px-2.5 rounded-xl border border-[#EFECE6] bg-white hover:border-[#7E5F54] text-zinc-700 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                      <span className="hidden sm:inline">قبلی</span>
                    </button>

                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                      const active = pageNum === safePage;
                      return (
                        <button
                          key={pageNum}
                          type="button"
                          onClick={() => handlePageChange(pageNum)}
                          aria-current={active ? 'page' : undefined}
                          className={`w-9 h-9 rounded-xl text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#7E5F54] text-white shadow-xs'
                              : 'bg-white border border-[#EFECE6] text-zinc-700 hover:border-[#7E5F54] hover:text-[#5E443B]'
                          }`}
                        >
                          {toPersianDigits(pageNum)}
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={() => handlePageChange(safePage + 1)}
                      disabled={safePage === totalPages}
                      aria-label="صفحه بعدی"
                      className="h-9 px-2.5 rounded-xl border border-[#EFECE6] bg-white hover:border-[#7E5F54] text-zinc-700 disabled:opacity-40 disabled:pointer-events-none inline-flex items-center gap-1 text-xs font-medium transition-colors cursor-pointer"
                    >
                      <span className="hidden sm:inline">بعدی</span>
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};
