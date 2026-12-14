import { useState, useMemo, useEffect } from 'react';
import {
  ShoppingBag,
  Search,
  X,
  ArrowRight,
  Check,
  BookOpen,
} from 'lucide-react';
import {
  BOOKS,
  BUNDLES,
  BOOK_CATEGORIES,
  formatBaht,
  type Book,
  type BookCategory,
  type BookFormat,
  type CartItem,
  type OrderRecord,
} from './data/books';
import { BookCover } from './components/BookCover';
import { BookDetailModal } from './components/BookDetailModal';
import { CartDrawer } from './components/CartDrawer';

const CART_STORAGE_KEY = 'commarts_press_cart_v1';
const ORDERS_STORAGE_KEY = 'commarts_press_orders_v1';
const FACULTY_LOGO = '/assets/aistudio/NITADE_85a16625.jpg';

type SortOption = 'featured' | 'price_asc' | 'price_desc' | 'year_desc';

function loadStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [bannerVisible, setBannerVisible] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<BookCategory>('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => loadStoredJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadStoredJson<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota issues
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // Ignore storage quota issues
    }
  }, [orders]);

  const totalCartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const yearRangeLabel = useMemo(() => {
    const years = BOOKS.map((b) => b.year);
    const minYear = Math.min(...years);
    const maxYear = Math.max(...years);
    return minYear === maxYear ? `พ.ศ. ${minYear}` : `${minYear}–${maxYear}`;
  }, []);

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = BOOKS.filter((book) => {
      const matchesCat = selectedCategory === 'ทั้งหมด' || book.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        book.title.toLowerCase().includes(q) ||
        book.englishTitle.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q) ||
        book.category.toLowerCase().includes(q) ||
        book.department.toLowerCase().includes(q) ||
        book.isbn.toLowerCase().includes(q)
      );
    });

    switch (sortBy) {
      case 'price_asc':
        return [...list].sort((a, b) => a.printPrice - b.printPrice);
      case 'price_desc':
        return [...list].sort((a, b) => b.printPrice - a.printPrice);
      case 'year_desc':
        return [...list].sort((a, b) => b.year - a.year || a.printPrice - b.printPrice);
      default:
        return list;
    }
  }, [selectedCategory, searchQuery, sortBy]);

  const handleAddToCart = (bookId: string, format: BookFormat = 'print', quantity = 1) => {
    setCart((prev) => {
      const idx = prev.findIndex((i) => i.bookId === bookId && i.format === format);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx]!, quantity: Math.min(20, next[idx]!.quantity + quantity) };
        return next;
      }
      return [...prev, { bookId, format, quantity }];
    });
    setJustAddedId(bookId);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === bookId ? null : curr));
    }, 1200);
  };

  const handleAddBundle = (bookIds: string[]) => {
    setCart((prev) => {
      const next = [...prev];
      for (const id of bookIds) {
        const idx = next.findIndex((i) => i.bookId === id && i.format === 'print');
        if (idx >= 0) {
          next[idx] = { ...next[idx]!, quantity: Math.min(20, next[idx]!.quantity + 1) };
        } else {
          next.push({ bookId: id, format: 'print', quantity: 1 });
        }
      }
      return next;
    });
    setCartOpen(true);
  };

  const handleUpdateQty = (bookId: string, format: BookFormat, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.bookId === bookId && item.format === format
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (bookId: string, format: BookFormat) => {
    setCart((prev) => prev.filter((item) => !(item.bookId === bookId && item.format === format)));
  };

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      {/* Slim Dismissible Announcement Bar */}
      {bannerVisible && (
        <div className="bg-lavender-deep text-canvas text-xs px-4 py-2 flex items-center justify-center relative">
          <p className="text-center pr-6 leading-snug">
            ใช้โค้ด <strong className="font-mono font-semibold">COMMARTS10</strong> ลด 10%
            หรือ <strong className="font-mono font-semibold">CHULA15</strong> สำหรับนิสิตและบุคลากร · จัดส่งฟรีเมื่อสั่งครบ ฿1,000
          </p>
          <button
            type="button"
            aria-label="ปิดแถบประกาศโปรโมชัน"
            onClick={() => setBannerVisible(false)}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-canvas/80 hover:text-canvas cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-canvas/95 backdrop-blur-sm border-b border-hairline">
        <div className="mx-auto max-w-[1200px] px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#top"
            className="flex items-center gap-3 whitespace-nowrap shrink-0"
            aria-label="CommArts Press หน้าแรก"
          >
            <img
              src={FACULTY_LOGO}
              alt="Faculty of Communication Arts, Chulalongkorn University"
              className="h-12 w-auto object-contain mix-blend-multiply shrink-0"
            />
            <span className="hidden sm:block h-6 w-px bg-hairline" aria-hidden="true" />
            <span className="hidden sm:inline font-display text-base font-semibold tracking-tight text-ink">
              CommArts Press
            </span>
          </a>

          <nav
            aria-label="เมนูหลัก"
            className="hidden md:flex items-center gap-7 text-sm text-ink-muted"
          >
            <a
              href="#top"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              หน้าแรก
            </a>
            <a
              href="#catalog"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              แค็ตตาล็อก
            </a>
            <a
              href="#bundles"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              ชุดหนังสือแนะนำ
            </a>
            <a
              href="#about"
              className="hover:text-ink transition-colors whitespace-nowrap shrink-0"
            >
              เกี่ยวกับโครงการ
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setCartOpen(true)}
            className="px-4 py-2 bg-lavender-deep hover:bg-lavender-hover text-canvas text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span className="tabular-nums">ตะกร้า ({totalCartCount})</span>
          </button>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Section 1: Storefront Hero */}
        <section className="border-b border-hairline">
          <div className="mx-auto max-w-[1200px] px-6 py-12 lg:py-16">
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-10 lg:gap-12 items-center">
              <div className="py-2">
                <p className="text-xs font-medium text-lavender-deep tracking-[0.04em]">
                  Faculty of Communication Arts · Chulalongkorn University
                </p>
                <h1 className="font-display text-[clamp(2rem,3.6vw,3.1rem)] font-semibold leading-[1.12] tracking-tight text-ink mt-4 text-balance">
                  Textbook Publication Project of the Faculty of Communication Arts, Chulalongkorn University
                </h1>
                <p className="text-[15px] sm:text-base leading-relaxed text-ink-muted mt-5 max-w-xl">
                  คลังตำราเรียนคุณภาพจากคณาจารย์คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย
                  พร้อมข้อมูลบรรณานุกรมจริงและลิงก์ตรวจสอบกับศูนย์หนังสือจุฬาฯ
                  เลือกสั่งซื้อได้ทั้งจัดส่งพัสดุทั่วประเทศหรือรับด้วยตนเองที่คณะฯ
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-5">
                  <a
                    href="#catalog"
                    className="px-6 py-3 bg-lavender-deep hover:bg-lavender-hover text-canvas text-sm font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                  >
                    <span>เลือกชมหนังสือ</span>
                    <ArrowRight className="h-4 w-4" />
                  </a>
                  <a
                    href="#bundles"
                    className="text-sm font-medium text-ink hover:text-lavender-deep underline underline-offset-4 transition-colors whitespace-nowrap"
                  >
                    ดูชุดหนังสือราคาพิเศษ
                  </a>
                </div>
              </div>

              <div className="flex items-center justify-center py-4 lg:py-0">
                <img
                  src={FACULTY_LOGO}
                  alt="ตราสัญลักษณ์คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย Communicate Betterverse for All"
                  className="w-full max-w-[440px] h-auto object-contain mix-blend-multiply"
                />
              </div>
            </div>

            {/* Quiet 4-Column Publication Summary Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 border-t border-hairline mt-12 pt-8">
              <div>
                <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
                  {BOOKS.length} เล่ม
                </p>
                <p className="text-xs text-ink-muted mt-1">ตำราจริงในแค็ตตาล็อกปัจจุบัน</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-ink tabular-nums">
                  {yearRangeLabel}
                </p>
                <p className="text-xs text-ink-muted mt-1">ปีที่พิมพ์ (พ.ศ.) อ้างอิงตามเล่มจริง</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-ink tabular-nums">ISBN ครบ</p>
                <p className="text-xs text-ink-muted mt-1">ลิงก์ตรวจสอบกับศูนย์หนังสือจุฬาฯ</p>
              </div>
              <div>
                <p className="font-mono text-2xl font-semibold text-ink tabular-nums">฿1,000+</p>
                <p className="text-xs text-ink-muted mt-1">ส่งฟรีทั่วประเทศ หรือรับฟรีที่คณะฯ</p>
              </div>
            </div>
          </div>
        </section>

        {/* Section 2: Featured Textbook Catalog */}
        <section id="catalog" className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                แค็ตตาล็อกตำราเรียนในโครงการ
              </h2>
              <p className="text-sm text-ink-muted mt-2">
                แสดง {filteredBooks.length} จาก {BOOKS.length} รายการ · กดที่ปกหรือชื่อหนังสือเพื่อดูข้อมูล ISBN รายละเอียด และลิงก์ศูนย์หนังสือจุฬาฯ
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative">
                <Search className="h-4 w-4 text-ink-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="ค้นหาชื่อหนังสือ ผู้แต่ง ISBN"
                  aria-label="ค้นหาหนังสือ"
                  className="h-10 pl-9 pr-3 w-full sm:w-64 bg-surface border border-hairline text-sm text-ink placeholder:text-ink-muted/70 focus:outline-none focus:border-lavender-deep"
                />
              </div>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="เรียงลำดับหนังสือ"
                className="h-10 px-3 bg-surface border border-hairline text-sm text-ink focus:outline-none focus:border-lavender-deep cursor-pointer"
              >
                <option value="featured">เรียงตามแนะนำ</option>
                <option value="price_asc">ราคาต่ำไปสูง</option>
                <option value="price_desc">ราคาสูงไปต่ำ</option>
                <option value="year_desc">ปีพิมพ์ล่าสุด</option>
              </select>
            </div>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div
            className="mt-8 flex items-center gap-2 overflow-x-auto pb-2"
            role="tablist"
            aria-label="กรองตามสาขาวิชา"
          >
            {BOOK_CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors border cursor-pointer ${
                    active
                      ? 'bg-ink text-canvas border-ink'
                      : 'bg-surface text-ink-muted border-hairline hover:text-ink hover:border-ink/40'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Book Grid */}
          {filteredBooks.length === 0 ? (
            <div className="mt-10 py-16 text-center bg-surface border border-hairline">
              <BookOpen className="h-9 w-9 text-ink-muted/40 mx-auto mb-3" />
              <p className="text-base font-medium text-ink">ไม่พบหนังสือที่ตรงกับคำค้นหา</p>
              <p className="text-sm text-ink-muted mt-1">ลองเปลี่ยนคำค้นหาหรือเลือกดูทุกสาขาวิชา</p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('ทั้งหมด');
                  setSearchQuery('');
                }}
                className="mt-5 px-4 py-2 border border-ink text-xs font-medium text-ink hover:bg-ink hover:text-canvas transition-colors cursor-pointer"
              >
                ล้างตัวกรอง
              </button>
            </div>
          ) : (
            <div
              className={`mt-8 grid gap-x-6 gap-y-10 ${
                filteredBooks.length <= 2
                  ? 'grid-cols-1 sm:grid-cols-2 max-w-4xl'
                  : filteredBooks.length === 4
                    ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4'
                    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
              }`}
            >
              {filteredBooks.map((book) => {
                const isAdded = justAddedId === book.id;
                return (
                  <article
                    key={book.id}
                    className="group flex flex-col bg-canvas border border-hairline transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <button
                      type="button"
                      onClick={() => setActiveBook(book)}
                      className="block w-full text-left overflow-hidden cursor-pointer border-b border-hairline"
                      aria-label={`ดูรายละเอียดหนังสือ ${book.title}`}
                    >
                      <BookCover book={book} />
                    </button>

                    <div className="p-5 flex-1 flex flex-col">
                      <p className="text-xs text-ink-muted truncate">
                        <span>{book.category}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{book.year}</span>
                        {book.featuredLabel && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span className="text-lavender-deep font-medium">
                              {book.featuredLabel}
                            </span>
                          </>
                        )}
                      </p>

                      <button
                        type="button"
                        onClick={() => setActiveBook(book)}
                        className="mt-2 text-left cursor-pointer"
                      >
                        <h3 className="font-display text-lg font-semibold leading-snug text-ink group-hover:text-lavender-deep transition-colors">
                          {book.title}
                        </h3>
                      </button>

                      <p className="text-xs text-ink-muted mt-1.5 truncate">{book.author}</p>
                      <p className="text-[11px] font-mono text-ink-muted/80 mt-1 tabular-nums">
                        ISBN {book.isbn}
                      </p>

                      <div className="mt-auto pt-4 flex flex-col gap-3 border-t border-hairline/80">
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="font-mono text-lg font-semibold text-ink tabular-nums">
                            {formatBaht(book.printPrice)}
                          </p>
                          <p className="text-[11px] text-ink-muted truncate">
                            {typeof book.ebookPrice === 'number'
                              ? `E-Book ${formatBaht(book.ebookPrice)}`
                              : 'ฉบับพิมพ์ (ราคาประมาณ)'}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setActiveBook(book)}
                            className="h-9 px-3 border border-hairline text-xs font-medium text-ink hover:border-ink transition-colors whitespace-nowrap cursor-pointer"
                          >
                            รายละเอียด
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAddToCart(book.id, 'print', 1)}
                            className="h-9 px-3 bg-lavender-deep hover:bg-lavender-hover text-canvas text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {isAdded ? (
                              <>
                                <Check className="h-3.5 w-3.5" />
                                <span>เพิ่มแล้ว</span>
                              </>
                            ) : (
                              <span>ใส่ตะกร้า</span>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Section 3: Curated Bundles */}
        <section id="bundles" className="bg-surface border-y border-hairline">
          <div className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink">
                ชุดหนังสือแนะนำสำหรับนิสิตและองค์กร
              </h2>
              <p className="text-sm text-ink-muted mt-2">
                จัดชุดตำราเรียนยอดนิยมเพื่อการอ่านที่ต่อเนื่อง สามารถกดเพิ่มทั้งชุดลงตะกร้าและใช้โค้ดส่วนลดเพิ่มเติมได้
              </p>
            </div>

            <div
              className={`mt-10 grid gap-8 ${
                BUNDLES.length === 1 ? 'grid-cols-1 max-w-2xl' : 'grid-cols-1 lg:grid-cols-2'
              }`}
            >
              {BUNDLES.map((bundle) => {
                const saving = bundle.originalPrice - bundle.bundlePrice;
                const bundleBooks = bundle.bookIds
                  .map((id) => BOOKS.find((b) => b.id === id))
                  .filter((b): b is Book => Boolean(b));

                return (
                  <div
                    key={bundle.id}
                    className="bg-canvas border border-hairline p-6 sm:p-8 flex flex-col justify-between gap-6"
                  >
                    <div>
                      <p className="text-xs text-lavender-deep font-medium">
                        ประหยัด {formatBaht(saving)} จากราคาปกติ {formatBaht(bundle.originalPrice)}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-ink mt-2">
                        {bundle.title}
                      </h3>
                      <p className="text-sm text-ink-muted mt-1">{bundle.subtitle}</p>
                      <p className="text-sm text-ink-muted leading-relaxed mt-3">
                        {bundle.description}
                      </p>

                      <div
                        className={`mt-6 grid gap-3 ${
                          bundleBooks.length === 2 ? 'grid-cols-2 max-w-[260px]' : 'grid-cols-3 max-w-sm'
                        }`}
                      >
                        {bundleBooks.map((b) => (
                          <button
                            key={b.id}
                            type="button"
                            onClick={() => setActiveBook(b)}
                            className="border border-hairline overflow-hidden bg-surface cursor-pointer hover:border-lavender-deep transition-colors"
                            aria-label={`ดูรายละเอียด ${b.title}`}
                          >
                            <BookCover book={b} />
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="pt-5 border-t border-hairline flex flex-wrap items-center justify-between gap-4">
                      <div className="flex items-baseline gap-3">
                        <span className="font-mono text-2xl font-semibold text-ink tabular-nums">
                          {formatBaht(bundle.bundlePrice)}
                        </span>
                        <span className="font-mono text-sm text-ink-muted line-through tabular-nums">
                          {formatBaht(bundle.originalPrice)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddBundle(bundle.bookIds)}
                        className="px-5 py-2.5 bg-ink hover:bg-lavender-deep text-canvas text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
                      >
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>เพิ่มทั้งชุดลงตะกร้า</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Section 4: About the Textbook Publication Project */}
        <section id="about" className="mx-auto max-w-[1200px] px-6 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="text-xs font-medium text-lavender-deep">เกี่ยวกับโครงการ</p>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink mt-2 text-balance">
                ส่งเสริมองค์ความรู้นิเทศศาสตร์ไทยสู่มาตรฐานสากล
              </h2>
            </div>

            <div className="lg:col-span-7 space-y-5 text-[15px] leading-relaxed text-ink-muted">
              <p>
                โครงการจัดพิมพ์ตำรา คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย (Textbook Publication Project)
                จัดตั้งขึ้นเพื่อสนับสนุนคณาจารย์และนักวิชาการในการผลิตตำราและเอกสารคำสอนที่มีคุณภาพ
                ผ่านกระบวนการประเมินจากผู้ทรงคุณวุฒิ เพื่อให้เป็นแหล่งอ้างอิงสำคัญสำหรับนิสิต นักวิจัย
                และผู้ปฏิบัติงานด้านการสื่อสารทั่วประเทศ
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-hairline text-sm">
                <div>
                  <h3 className="font-semibold text-ink">สถานที่รับหนังสือ</h3>
                  <p className="text-ink-muted mt-1 leading-relaxed">
                    อาคารมงกุฎสมมติวงศ์ คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย
                    วันจันทร์–ศุกร์ 09:00–16:30 น.
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-ink">การจัดส่งพัสดุ</h3>
                  <p className="text-ink-muted mt-1 leading-relaxed">
                    จัดส่งผ่านไปรษณีย์ EMS ทุกวันทำการ ภายใน 1–2 วันหลังยืนยันยอด
                    ส่งฟรีเมื่อครบ ฿1,000
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-ink">สั่งซื้อจำนวนมาก</h3>
                  <p className="text-ink-muted mt-1 leading-relaxed">
                    สำหรับห้องสมุด สถาบันการศึกษา หรือรายวิชา ติดต่อรับใบเสนอราคาได้ทางอีเมลโครงการ
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-hairline bg-surface">
        <div className="mx-auto max-w-[1200px] px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-ink-muted">
          <div className="flex items-center gap-4">
            <img
              src={FACULTY_LOGO}
              alt="Faculty of Communication Arts, Chulalongkorn University"
              className="h-14 w-auto object-contain mix-blend-multiply shrink-0"
            />
            <div>
              <p className="font-display text-sm font-semibold text-ink">CommArts Press</p>
              <p className="mt-0.5">
                Textbook Publication Project of the Faculty of Communication Arts, Chulalongkorn University
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-6">
            <a href="#catalog" className="hover:text-ink transition-colors">แค็ตตาล็อก</a>
            <a href="#bundles" className="hover:text-ink transition-colors">ชุดสุดคุ้ม</a>
            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="hover:text-ink transition-colors cursor-pointer"
            >
              ตะกร้าสินค้า ({totalCartCount})
            </button>
            <span className="font-mono">© 2569 CommArts CU</span>
          </div>
        </div>
      </footer>

      {/* Product Detail Modal */}
      <BookDetailModal
        book={activeBook}
        onClose={() => setActiveBook(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart & Checkout Slide-Over Drawer */}
      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        books={BOOKS}
        cart={cart}
        orders={orders}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}
