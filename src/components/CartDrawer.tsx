import { useState, useEffect } from 'react';
import { X, Minus, Plus, Trash2, CheckCircle2, ShoppingBag, ArrowLeft } from 'lucide-react';
import type { Book, BookFormat, CartItem, OrderRecord } from '../data/books';
import {
  BUNDLES,
  PROMO_CODES,
  FREE_SHIPPING_THRESHOLD,
  FLAT_SHIPPING_FEE,
  formatBaht,
} from '../data/books';
import { BookCover } from './BookCover';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  books: Book[];
  cart: CartItem[];
  orders: OrderRecord[];
  onUpdateQty: (bookId: string, format: BookFormat, delta: number) => void;
  onRemoveItem: (bookId: string, format: BookFormat) => void;
  onPlaceOrder: (order: OrderRecord) => void;
}

type DrawerView = 'cart' | 'checkout' | 'confirmed' | 'history';

export function CartDrawer({
  open,
  onClose,
  books,
  cart,
  orders,
  onUpdateQty,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [view, setView] = useState<DrawerView>('cart');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [promoError, setPromoError] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<'shipping' | 'pickup'>('shipping');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'promptpay' | 'cod'>('promptpay');
  const [formError, setFormError] = useState('');
  const [latestOrder, setLatestOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  useEffect(() => {
    if (open && view === 'confirmed' && cart.length > 0) {
      setView('cart');
    }
  }, [open, cart.length, view]);

  if (!open) return null;

  const detailedItems = cart
    .map((item) => {
      const book = books.find((b) => b.id === item.bookId);
      if (!book) return null;
      const unitPrice =
        item.format === 'print' ? book.printPrice : (book.ebookPrice ?? book.printPrice);
      return { ...item, book, unitPrice, lineTotal: unitPrice * item.quantity };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const hasPrintBook = detailedItems.some((i) => i.format === 'print');
  const subtotal = detailedItems.reduce((sum, i) => sum + i.lineTotal, 0);

  // Automatic bundle savings when every book in a curated bundle is in the cart (print format)
  const printQtyById = new Map<string, number>();
  for (const i of detailedItems) {
    if (i.format === 'print') {
      printQtyById.set(i.bookId, (printQtyById.get(i.bookId) ?? 0) + i.quantity);
    }
  }
  const bundleSavings = BUNDLES.reduce((totalSaving, bundle) => {
    const sets = Math.min(...bundle.bookIds.map((id) => printQtyById.get(id) ?? 0));
    if (sets <= 0) return totalSaving;
    for (const id of bundle.bookIds) {
      printQtyById.set(id, (printQtyById.get(id) ?? 0) - sets);
    }
    return totalSaving + sets * (bundle.originalPrice - bundle.bundlePrice);
  }, 0);

  const afterBundle = Math.max(0, subtotal - bundleSavings);
  const promoMeta = appliedPromo ? PROMO_CODES[appliedPromo] : undefined;
  const promoDiscount = promoMeta ? Math.round(afterBundle * promoMeta.rate) : 0;
  const discount = bundleSavings + promoDiscount;
  const afterDiscount = Math.max(0, subtotal - discount);
  const shippingFee =
    !hasPrintBook || deliveryMethod === 'pickup' || afterDiscount >= FREE_SHIPPING_THRESHOLD
      ? 0
      : FLAT_SHIPPING_FEE;
  const total = afterDiscount + shippingFee;
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - afterDiscount);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    if (PROMO_CODES[code]) {
      setAppliedPromo(code);
      setPromoError('');
    } else {
      setAppliedPromo(null);
      setPromoError('ไม่พบโค้ดส่วนลดนี้ (ลองใช้ COMMARTS10 หรือ CHULA15)');
    }
  };

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || !phone.trim() || !email.trim()) {
      setFormError('กรุณากรอกชื่อ-นามสกุล เบอร์โทรศัพท์ และอีเมลให้ครบถ้วน');
      return;
    }
    if (hasPrintBook && deliveryMethod === 'shipping' && !address.trim()) {
      setFormError('กรุณากรอกที่อยู่สำหรับจัดส่งหนังสือ');
      return;
    }
    setFormError('');
    const orderNum = String(Math.floor(1000 + Math.random() * 9000));
    const newOrder: OrderRecord = {
      orderId: `CUCA-2026-${orderNum}`,
      createdAt: new Date().toLocaleString('th-TH', {
        dateStyle: 'medium',
        timeStyle: 'short',
      }),
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim(),
      deliveryMethod: hasPrintBook ? deliveryMethod : 'pickup',
      address:
        hasPrintBook && deliveryMethod === 'shipping'
          ? address.trim()
          : hasPrintBook
            ? 'รับด้วยตนเองที่ศูนย์หนังสือ คณะนิเทศศาสตร์ จุฬาลงกรณ์มหาวิทยาลัย'
            : 'จัดส่งลิงก์ดาวน์โหลด E-Book ทางอีเมล',
      paymentMethod,
      promoCode: appliedPromo,
      subtotal,
      discount,
      shippingFee,
      total,
      items: detailedItems.map((i) => ({
        title: i.book.title,
        format: i.format,
        quantity: i.quantity,
        unitPrice: i.unitPrice,
      })),
    };
    onPlaceOrder(newOrder);
    setLatestOrder(newOrder);
    setAppliedPromo(null);
    setPromoInput('');
    setView('confirmed');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-ink/45 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="ตะกร้าสินค้าและการสั่งซื้อ"
      onClick={onClose}
    >
      <aside
        className="w-full max-w-md bg-canvas h-full flex flex-col border-l border-hairline shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-hairline flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            {(view === 'checkout' || view === 'history') && (
              <button
                type="button"
                aria-label="กลับไปยังตะกร้า"
                onClick={() => setView('cart')}
                className="p-1.5 -ml-1.5 text-ink-muted hover:text-ink transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
            <h2 className="font-display text-lg font-semibold text-ink truncate">
              {view === 'cart' && `ตะกร้าสินค้า (${cart.reduce((s, i) => s + i.quantity, 0)})`}
              {view === 'checkout' && 'กรอกข้อมูลสั่งซื้อ'}
              {view === 'confirmed' && 'ยืนยันคำสั่งซื้อ'}
              {view === 'history' && `ประวัติคำสั่งซื้อ (${orders.length})`}
            </h2>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {view === 'cart' && orders.length > 0 && (
              <button
                type="button"
                onClick={() => setView('history')}
                className="text-xs text-lavender-deep hover:underline whitespace-nowrap cursor-pointer"
              >
                ประวัติ ({orders.length})
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="ปิดตะกร้าสินค้า"
              className="h-9 w-9 flex items-center justify-center text-ink-muted hover:text-ink hover:bg-surface transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {view === 'cart' && (
            <>
              {detailedItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <ShoppingBag className="h-10 w-10 text-ink-muted/40 mb-4" />
                  <p className="font-medium text-ink">ยังไม่มีหนังสือในตะกร้า</p>
                  <p className="text-sm text-ink-muted mt-1 max-w-xs">
                    เลือกชมตำราเรียนและอีบุ๊กจากโครงการจัดพิมพ์ตำรา คณะนิเทศศาสตร์ จุฬาฯ ได้เลย
                  </p>
                  <button
                    type="button"
                    onClick={onClose}
                    className="mt-6 px-5 py-2.5 bg-lavender-deep text-canvas text-sm font-medium hover:bg-lavender-hover transition-colors cursor-pointer"
                  >
                    เลือกชมหนังสือ
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-5">
                  {hasPrintBook && deliveryMethod === 'shipping' && (
                    <div className="bg-surface px-4 py-3 border border-hairline text-xs text-ink-muted">
                      {remainingForFreeShip === 0 ? (
                        <span className="text-lavender-deep font-medium">
                          คำสั่งซื้อนี้ได้รับสิทธิ์จัดส่งฟรีแล้ว
                        </span>
                      ) : (
                        <span>
                          เพิ่มอีก{' '}
                          <strong className="font-mono text-ink tabular-nums">
                            {formatBaht(remainingForFreeShip)}
                          </strong>{' '}
                          เพื่อรับสิทธิ์จัดส่งฟรี หรือเลือกรับที่คณะนิเทศศาสตร์ฟรี
                        </span>
                      )}
                    </div>
                  )}

                  <ul className="divide-y divide-hairline">
                    {detailedItems.map((entry) => (
                      <li
                        key={`${entry.bookId}-${entry.format}`}
                        className="py-4 first:pt-0 flex gap-4"
                      >
                        <div className="w-16 shrink-0 border border-hairline overflow-hidden bg-surface">
                          <BookCover book={entry.book} />
                        </div>
                        <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                          <div>
                            <div className="flex items-start justify-between gap-2">
                              <p className="text-sm font-medium text-ink leading-snug line-clamp-2">
                                {entry.book.title}
                              </p>
                              <button
                                type="button"
                                aria-label={`ลบ ${entry.book.title}`}
                                onClick={() => onRemoveItem(entry.bookId, entry.format)}
                                className="text-ink-muted hover:text-ink p-0.5 shrink-0 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                            <p className="text-xs text-ink-muted mt-0.5">
                              {entry.format === 'print' ? 'ฉบับพิมพ์' : 'E-Book (PDF/EPUB)'}
                              <span className="mx-1.5" aria-hidden="true">·</span>
                              <span className="font-mono tabular-nums">
                                {formatBaht(entry.unitPrice)}
                              </span>
                            </p>
                          </div>

                          <div className="flex items-center justify-between gap-3">
                            <div className="inline-flex items-center border border-hairline h-8">
                              <button
                                type="button"
                                aria-label="ลดจำนวน"
                                onClick={() => onUpdateQty(entry.bookId, entry.format, -1)}
                                className="h-full w-7 flex items-center justify-center text-ink hover:bg-surface cursor-pointer"
                              >
                                <Minus className="h-3 w-3" />
                              </button>
                              <span className="w-8 text-center font-mono text-xs tabular-nums">
                                {entry.quantity}
                              </span>
                              <button
                                type="button"
                                aria-label="เพิ่มจำนวน"
                                onClick={() => onUpdateQty(entry.bookId, entry.format, 1)}
                                className="h-full w-7 flex items-center justify-center text-ink hover:bg-surface cursor-pointer"
                              >
                                <Plus className="h-3 w-3" />
                              </button>
                            </div>
                            <span className="font-mono text-sm font-medium text-ink tabular-nums">
                              {formatBaht(entry.lineTotal)}
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  {/* Promo Code */}
                  <form onSubmit={handleApplyPromo} className="pt-3 border-t border-hairline">
                    <label
                      htmlFor="promo-input"
                      className="block text-xs font-medium text-ink mb-2"
                    >
                      โค้ดส่วนลด
                    </label>
                    <div className="flex gap-2">
                      <input
                        id="promo-input"
                        type="text"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        placeholder="เช่น COMMARTS10"
                        className="flex-1 h-10 px-3 bg-surface border border-hairline text-sm text-ink placeholder:text-ink-muted/60 focus:outline-none focus:border-lavender-deep uppercase"
                      />
                      <button
                        type="submit"
                        className="h-10 px-4 border border-ink text-xs font-medium text-ink hover:bg-ink hover:text-canvas transition-colors whitespace-nowrap cursor-pointer"
                      >
                        ใช้โค้ด
                      </button>
                    </div>
                    {promoError && (
                      <p className="mt-1.5 text-xs text-red-700">{promoError}</p>
                    )}
                    {appliedPromo && promoMeta && (
                      <div className="mt-2 flex items-center justify-between text-xs text-lavender-deep">
                        <span>
                          ใช้โค้ด <strong>{appliedPromo}</strong> — {promoMeta.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => setAppliedPromo(null)}
                          className="underline cursor-pointer"
                        >
                          ยกเลิก
                        </button>
                      </div>
                    )}
                  </form>
                </div>
              )}
            </>
          )}

          {view === 'checkout' && (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="flex flex-col gap-5">
              <div>
                <label htmlFor="co-name" className="block text-xs font-medium text-ink mb-1.5">
                  ชื่อ-นามสกุลผู้สั่งซื้อ *
                </label>
                <input
                  id="co-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="เช่น ณัฐธิดา ศรีวัฒนา"
                  className="w-full h-11 px-3 bg-surface border border-hairline text-sm text-ink focus:outline-none focus:border-lavender-deep"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="co-phone" className="block text-xs font-medium text-ink mb-1.5">
                    เบอร์โทรศัพท์ *
                  </label>
                  <input
                    id="co-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="08X-XXX-XXXX"
                    className="w-full h-11 px-3 bg-surface border border-hairline text-sm text-ink focus:outline-none focus:border-lavender-deep"
                  />
                </div>
                <div>
                  <label htmlFor="co-email" className="block text-xs font-medium text-ink mb-1.5">
                    อีเมลรับใบเสร็จ / E-Book *
                  </label>
                  <input
                    id="co-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@chula.ac.th"
                    className="w-full h-11 px-3 bg-surface border border-hairline text-sm text-ink focus:outline-none focus:border-lavender-deep"
                  />
                </div>
              </div>

              {hasPrintBook && (
                <div>
                  <span className="block text-xs font-medium text-ink mb-2">วิธีรับหนังสือ</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('shipping')}
                      className={`px-3 py-2.5 text-xs text-left border transition-colors cursor-pointer ${
                        deliveryMethod === 'shipping'
                          ? 'bg-lavender-soft border-lavender-deep text-ink font-semibold'
                          : 'bg-canvas border-hairline text-ink-muted hover:text-ink'
                      }`}
                    >
                      <div>จัดส่งพัสดุทั่วประเทศ</div>
                      <div className="font-mono mt-0.5">
                        {afterDiscount >= FREE_SHIPPING_THRESHOLD ? 'ฟรี' : formatBaht(FLAT_SHIPPING_FEE)}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeliveryMethod('pickup')}
                      className={`px-3 py-2.5 text-xs text-left border transition-colors cursor-pointer ${
                        deliveryMethod === 'pickup'
                          ? 'bg-lavender-soft border-lavender-deep text-ink font-semibold'
                          : 'bg-canvas border-hairline text-ink-muted hover:text-ink'
                      }`}
                    >
                      <div>รับที่คณะนิเทศศาสตร์</div>
                      <div className="font-mono mt-0.5">ฟรี</div>
                    </button>
                  </div>
                </div>
              )}

              {hasPrintBook && deliveryMethod === 'shipping' && (
                <div>
                  <label htmlFor="co-address" className="block text-xs font-medium text-ink mb-1.5">
                    ที่อยู่จัดส่งและรหัสไปรษณีย์ *
                  </label>
                  <textarea
                    id="co-address"
                    rows={3}
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="บ้านเลขที่ ถนน แขวง/ตำบล เขต/อำเภอ จังหวัด รหัสไปรษณีย์"
                    className="w-full p-3 bg-surface border border-hairline text-sm text-ink focus:outline-none focus:border-lavender-deep resize-none"
                  />
                </div>
              )}

              <div>
                <span className="block text-xs font-medium text-ink mb-2">ช่องทางชำระเงิน</span>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('promptpay')}
                    className={`px-3 py-2.5 text-xs text-left border transition-colors cursor-pointer ${
                      paymentMethod === 'promptpay'
                        ? 'bg-lavender-soft border-lavender-deep text-ink font-semibold'
                        : 'bg-canvas border-hairline text-ink-muted hover:text-ink'
                    }`}
                  >
                    โอนเงิน / PromptPay
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cod')}
                    className={`px-3 py-2.5 text-xs text-left border transition-colors cursor-pointer ${
                      paymentMethod === 'cod'
                        ? 'bg-lavender-soft border-lavender-deep text-ink font-semibold'
                        : 'bg-canvas border-hairline text-ink-muted hover:text-ink'
                    }`}
                  >
                    เก็บเงินปลายทาง (COD)
                  </button>
                </div>
              </div>

              {formError && <p className="text-xs text-red-700">{formError}</p>}

              <div className="bg-surface p-4 border border-hairline text-xs text-ink-muted leading-relaxed">
                คำสั่งซื้อนี้จะถูกบันทึกไว้ในประวัติบนเบราว์เซอร์ของคุณ พร้อมหมายเลขใบสั่งซื้อเพื่อใช้ติดต่อยืนยันการจัดส่งหรือรับหนังสือที่โครงการจัดพิมพ์ตำราฯ
              </div>
            </form>
          )}

          {view === 'confirmed' && latestOrder && (
            <div className="flex flex-col gap-5 py-2">
              <div className="bg-lavender-soft border border-lavender p-5">
                <div className="flex items-center gap-2.5 text-lavender-deep">
                  <CheckCircle2 className="h-5 w-5 shrink-0" />
                  <span className="text-sm font-semibold">บันทึกคำสั่งซื้อเรียบร้อยแล้ว</span>
                </div>
                <p className="font-mono text-xl font-semibold text-ink mt-3 tabular-nums">
                  {latestOrder.orderId}
                </p>
                <p className="text-xs text-ink-muted mt-1">{latestOrder.createdAt}</p>
              </div>

              <div className="text-sm space-y-2 border-b border-hairline pb-4">
                <p>
                  <span className="text-ink-muted">ผู้สั่งซื้อ:</span>{' '}
                  <span className="text-ink font-medium">{latestOrder.customerName}</span>
                </p>
                <p>
                  <span className="text-ink-muted">ติดต่อ:</span>{' '}
                  <span className="text-ink">{latestOrder.phone} · {latestOrder.email}</span>
                </p>
                <p>
                  <span className="text-ink-muted">การจัดส่ง:</span>{' '}
                  <span className="text-ink">{latestOrder.address}</span>
                </p>
                <p>
                  <span className="text-ink-muted">ชำระเงิน:</span>{' '}
                  <span className="text-ink">
                    {latestOrder.paymentMethod === 'promptpay'
                      ? 'โอนเงิน / PromptPay'
                      : 'เก็บเงินปลายทาง (COD)'}
                  </span>
                </p>
              </div>

              <ul className="divide-y divide-hairline text-sm">
                {latestOrder.items.map((item, idx) => (
                  <li key={`${item.title}-${idx}`} className="py-2.5 flex justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-ink truncate">{item.title}</p>
                      <p className="text-xs text-ink-muted">
                        {item.format === 'print' ? 'ฉบับพิมพ์' : 'E-Book'} × {item.quantity}
                      </p>
                    </div>
                    <span className="font-mono tabular-nums text-ink shrink-0">
                      {formatBaht(item.unitPrice * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>

              <div className="flex justify-between text-base font-semibold text-ink pt-3 border-t border-hairline">
                <span>ยอดชำระสุทธิ</span>
                <span className="font-mono tabular-nums">{formatBaht(latestOrder.total)}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setView('cart');
                  onClose();
                }}
                className="w-full h-11 bg-ink text-canvas text-sm font-medium hover:bg-lavender-deep transition-colors cursor-pointer"
              >
                กลับไปเลือกชมหนังสือต่อ
              </button>
            </div>
          )}

          {view === 'history' && (
            <div className="flex flex-col gap-4">
              {orders.length === 0 ? (
                <p className="text-sm text-ink-muted text-center py-12">ยังไม่มีประวัติคำสั่งซื้อ</p>
              ) : (
                orders.map((order) => (
                  <div key={order.orderId} className="border border-hairline bg-surface p-4 text-sm">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-mono font-semibold text-ink tabular-nums">
                        {order.orderId}
                      </span>
                      <span className="font-mono font-medium text-lavender-deep tabular-nums">
                        {formatBaht(order.total)}
                      </span>
                    </div>
                    <p className="text-xs text-ink-muted mt-1">{order.createdAt}</p>
                    <ul className="mt-3 pt-2 border-t border-hairline space-y-1 text-xs text-ink-muted">
                      {order.items.map((item, idx) => (
                        <li key={idx} className="flex justify-between gap-2">
                          <span className="truncate">
                            {item.title} ({item.format === 'print' ? 'พิมพ์' : 'E-Book'}) ×{' '}
                            {item.quantity}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        {/* Drawer Footer (Summary + Primary Action) */}
        {(view === 'cart' || view === 'checkout') && detailedItems.length > 0 && (
          <div className="px-6 py-5 border-t border-hairline bg-surface shrink-0 flex flex-col gap-3">
            <dl className="space-y-1.5 text-sm">
              <div className="flex justify-between text-ink-muted">
                <dt>ยอดรวมหนังสือ</dt>
                <dd className="font-mono tabular-nums">{formatBaht(subtotal)}</dd>
              </div>
              {bundleSavings > 0 && (
                <div className="flex justify-between text-lavender-deep">
                  <dt>ส่วนลดชุดหนังสือแนะนำ</dt>
                  <dd className="font-mono tabular-nums">-{formatBaht(bundleSavings)}</dd>
                </div>
              )}
              {promoDiscount > 0 && (
                <div className="flex justify-between text-lavender-deep">
                  <dt>ส่วนลด ({appliedPromo})</dt>
                  <dd className="font-mono tabular-nums">-{formatBaht(promoDiscount)}</dd>
                </div>
              )}
              <div className="flex justify-between text-ink-muted">
                <dt>ค่าจัดส่ง</dt>
                <dd className="font-mono tabular-nums">
                  {shippingFee === 0 ? 'ฟรี' : formatBaht(shippingFee)}
                </dd>
              </div>
              <div className="flex justify-between text-base font-semibold text-ink pt-2 border-t border-hairline">
                <dt>ยอดชำระสุทธิ</dt>
                <dd className="font-mono tabular-nums">{formatBaht(total)}</dd>
              </div>
            </dl>

            {view === 'cart' ? (
              <button
                type="button"
                onClick={() => setView('checkout')}
                className="w-full h-11 bg-lavender-deep hover:bg-lavender-hover text-canvas text-sm font-medium transition-colors cursor-pointer"
              >
                ดำเนินการสั่งซื้อ
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full h-11 bg-lavender-deep hover:bg-lavender-hover text-canvas text-sm font-medium transition-colors cursor-pointer"
              >
                ยืนยันคำสั่งซื้อ · {formatBaht(total)}
              </button>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}
