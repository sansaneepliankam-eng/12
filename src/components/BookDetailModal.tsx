import { useState, useEffect } from 'react';
import { X, Minus, Plus, ShoppingBag, Check, ExternalLink } from 'lucide-react';
import type { Book, BookFormat } from '../data/books';
import { formatBaht } from '../data/books';
import { BookCover } from './BookCover';

interface BookDetailModalProps {
  book: Book | null;
  onClose: () => void;
  onAddToCart: (bookId: string, format: BookFormat, quantity: number) => void;
}

export function BookDetailModal({ book, onClose, onAddToCart }: BookDetailModalProps) {
  const [format, setFormat] = useState<BookFormat>('print');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setFormat('print');
    setQuantity(1);
    setAddedFeedback(false);
  }, [book?.id]);

  useEffect(() => {
    if (!book) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [book, onClose]);

  if (!book) return null;

  const hasEbook = typeof book.ebookPrice === 'number';
  const effectiveFormat: BookFormat = hasEbook ? format : 'print';
  const unitPrice =
    effectiveFormat === 'print' ? book.printPrice : (book.ebookPrice ?? book.printPrice);

  const handleAdd = () => {
    onAddToCart(book.id, effectiveFormat, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/55 p-4 sm:p-6 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="book-detail-title"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-canvas border border-hairline shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="ปิดหน้าต่างรายละเอียดหนังสือ"
          className="sticky top-4 float-right mr-4 z-20 flex h-10 w-10 items-center justify-center bg-canvas/95 border border-hairline text-ink hover:bg-surface transition-colors cursor-pointer"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-[320px_1fr] gap-8 p-6 sm:p-8 lg:p-10 clear-both md:clear-none">
          {/* Left column: Cover + Quick Spec */}
          <div className="flex flex-col gap-5">
            <div className="border border-hairline overflow-hidden bg-surface">
              <BookCover book={book} />
            </div>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 text-xs border-t border-hairline pt-4">
              <div>
                <dt className="text-ink-muted">ISBN</dt>
                <dd className="font-mono mt-0.5 text-ink tabular-nums">{book.isbn}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">ปีพิมพ์</dt>
                <dd className="font-mono mt-0.5 text-ink tabular-nums">พ.ศ. {book.year}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">จำนวนหน้า</dt>
                <dd className="mt-0.5 text-ink tabular-nums">{book.pagesLabel}</dd>
              </div>
              <div>
                <dt className="text-ink-muted">พิมพ์ครั้งที่</dt>
                <dd className="mt-0.5 text-ink">{book.edition}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-ink-muted">สำนักพิมพ์ / หน่วยงานจัดพิมพ์</dt>
                <dd className="mt-0.5 text-ink leading-relaxed">{book.publisher}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-ink-muted">รูปเล่ม</dt>
                <dd className="mt-0.5 text-ink">{book.binding}</dd>
              </div>
            </dl>

            <a
              href={book.chulabookSearchUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 border border-hairline bg-surface hover:border-lavender-deep text-xs font-medium text-ink inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>ตรวจสอบที่ศูนย์หนังสือจุฬาฯ</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Right column: Contiguous Purchase Module + Synopsis + TOC */}
          <div className="flex flex-col gap-6 min-w-0">
            <div>
              <p className="text-xs text-ink-muted">
                <span>{book.category}</span>
                <span className="mx-2" aria-hidden="true">·</span>
                <span>พ.ศ. {book.year}</span>
              </p>
              <h2
                id="book-detail-title"
                className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-ink mt-2 text-balance"
              >
                {book.title}
              </h2>
              <p className="text-sm text-ink-muted mt-1.5">{book.englishTitle}</p>
              <p className="text-sm font-medium text-ink mt-3">{book.author}</p>
              <p className="text-xs text-ink-muted mt-1">{book.department}</p>
            </div>

            {/* Format selector + Price + Add to Cart */}
            <div className="bg-surface p-5 border border-hairline flex flex-col gap-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <span className="font-mono text-3xl font-semibold text-ink tabular-nums">
                    {formatBaht(unitPrice * quantity)}
                  </span>
                  {quantity > 1 && (
                    <span className="ml-2 text-xs text-ink-muted font-mono tabular-nums">
                      ({formatBaht(unitPrice)} / เล่ม)
                    </span>
                  )}
                </div>
                <span className="text-xs font-medium text-lavender-deep">
                  {effectiveFormat === 'print' ? book.stockStatus : 'ดาวน์โหลดได้ทันทีหลังยืนยัน'}
                </span>
              </div>

              {book.priceNote && (
                <p className="text-xs text-ink-muted leading-relaxed">{book.priceNote}</p>
              )}

              {hasEbook && (
                <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="เลือกรูปแบบหนังสือ">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={effectiveFormat === 'print'}
                    onClick={() => setFormat('print')}
                    className={`px-3 py-2.5 text-left text-xs border transition-colors cursor-pointer ${
                      effectiveFormat === 'print'
                        ? 'bg-lavender-soft border-lavender-deep text-ink font-semibold'
                        : 'bg-canvas border-hairline text-ink-muted hover:text-ink'
                    }`}
                  >
                    <div className="whitespace-nowrap">ฉบับพิมพ์</div>
                    <div className="font-mono mt-0.5 tabular-nums text-ink">
                      {formatBaht(book.printPrice)}
                    </div>
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={effectiveFormat === 'ebook'}
                    onClick={() => setFormat('ebook')}
                    className={`px-3 py-2.5 text-left text-xs border transition-colors cursor-pointer ${
                      effectiveFormat === 'ebook'
                        ? 'bg-lavender-soft border-lavender-deep text-ink font-semibold'
                        : 'bg-canvas border-hairline text-ink-muted hover:text-ink'
                    }`}
                  >
                    <div className="whitespace-nowrap">E-Book (PDF/EPUB)</div>
                    <div className="font-mono mt-0.5 tabular-nums text-ink">
                      {formatBaht(book.ebookPrice!)}
                    </div>
                  </button>
                </div>
              )}

              <div className="flex items-center gap-3">
                <div className="flex items-center border border-hairline bg-canvas h-11">
                  <button
                    type="button"
                    aria-label="ลดจำนวน"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="h-full w-10 flex items-center justify-center text-ink hover:bg-surface transition-colors cursor-pointer"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-9 text-center font-mono text-sm tabular-nums text-ink">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="เพิ่มจำนวน"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="h-full w-10 flex items-center justify-center text-ink hover:bg-surface transition-colors cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleAdd}
                  className="flex-1 h-11 px-5 bg-lavender-deep hover:bg-lavender-hover text-canvas text-sm font-medium inline-flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
                >
                  {addedFeedback ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>เพิ่มลงตะกร้าแล้ว</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4" />
                      <span>เพิ่มลงตะกร้า</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Synopsis */}
            <div>
              <h3 className="text-sm font-semibold text-ink">เกี่ยวกับตำราเล่มนี้</h3>
              <p className="mt-2 text-sm leading-7 text-ink-muted">{book.synopsis}</p>
              <p className="mt-2 text-xs text-ink-muted">
                <span className="font-medium text-ink">เหมาะสำหรับ:</span> {book.audience}
              </p>
            </div>

            {/* Table of Contents / Structure Overview */}
            <div className="border-t border-hairline pt-5">
              <h3 className="text-sm font-semibold text-ink">โครงสร้างเนื้อหาโดยสังเขป</h3>
              <ul className="mt-3 divide-y divide-hairline">
                {book.tableOfContents.map((chapter, idx) => (
                  <li
                    key={chapter}
                    className="py-2.5 text-sm text-ink-muted flex items-baseline gap-3"
                  >
                    <span className="font-mono text-xs text-ink-muted/80 tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span>{chapter}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
