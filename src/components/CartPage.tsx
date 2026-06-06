import { useState, useMemo, FormEvent } from 'react';
import { ArrowLeft, ArrowRight, Trash2, ShieldCheck, Tag } from 'lucide-react';
import { CartItem, ScreenType } from '../types';

interface CartPageProps {
  cart: CartItem[];
  setScreen: (screen: ScreenType) => void;
  onUpdateQty: (itemId: string, increment: boolean) => void;
  onRemoveItem: (itemId: string) => void;
  onApplyDiscount: (value: number) => void;
}

export default function CartPage({
  cart,
  setScreen,
  onUpdateQty,
  onRemoveItem,
  onApplyDiscount,
}: CartPageProps) {
  const [promoCode, setPromoCode] = useState('');
  const [couponError, setCouponError] = useState('');
  const [activePromo, setActivePromo] = useState<{ code: string; type: string; amount: number } | null>(null);

  // Compute subtotal list prices
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  // Promo Coupon Engine details
  const appliedDiscount = useMemo(() => {
    if (!activePromo) return 0;
    if (activePromo.type === 'percent') {
      return (subtotal * activePromo.amount) / 100;
    }
    return activePromo.amount;
  }, [subtotal, activePromo]);

  const shipping = subtotal > 50 || subtotal === 0 ? 0 : 9.99;
  const total = Math.max(0, subtotal - appliedDiscount + shipping);

  const handleApplyPromo = (e: FormEvent) => {
    e.preventDefault();
    setCouponError('');
    const code = promoCode.trim().toUpperCase();

    if (!code) return;

    if (code === 'URBAN20') {
      setActivePromo({ code: 'URBAN20', type: 'percent', amount: 20 });
      onApplyDiscount(20); // 20%
    } else if (code === 'WELCOME15') {
      setActivePromo({ code: 'WELCOME15', type: 'percent', amount: 15 });
      onApplyDiscount(15); // 15%
    } else if (code === 'FREE10') {
      setActivePromo({ code: 'FREE10', type: 'fixed', amount: 10 });
      onApplyDiscount(10); // $10 off (handled in parent or local calculation)
    } else {
      setCouponError('Invalid promo code. Try codes like "WELCOM15" or "URBAN20".');
    }
    setPromoCode('');
  };

  const handleRemovePromo = () => {
    setActivePromo(null);
    onApplyDiscount(0);
  };

  return (
    <div className="w-full px-6 md:px-12 lg:px-24 py-10 animate-fade-in pb-24">
      {/* Page header title details */}
      <div className="mb-10 flex items-baseline justify-between border-b border-gray-100 pb-5">
        <h1 className="font-display text-3xl font-extrabold text-gray-900 tracking-tight">Your Cart</h1>
        <span className="text-sm font-semibold text-gray-500 font-sans uppercase tracking-wider">
          {cart.length === 1 ? '1 Item' : `${cart.length} Items`}
        </span>
      </div>

      {cart.length === 0 ? (
        <div className="text-center py-20 bg-gray-50 rounded-3xl border border-dashed border-gray-200 p-8 max-w-xl mx-auto">
          <svg
            className="mx-auto h-12 w-12 text-gray-400 mb-4"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
            />
          </svg>
          <h2 className="font-display text-lg font-bold text-gray-900">Your cart is empty</h2>
          <p className="mt-1 text-sm text-gray-500 leading-relaxed font-sans">
            Explore our curated luxury wardrobe and add your favorites to get started on your style uniform.
          </p>
          <div className="mt-6">
            <button
              onClick={() => setScreen('shop')}
              className="inline-flex items-center gap-2 bg-[#0c1014] text-white text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-lg hover:bg-black transition-colors"
            >
              Continue Shopping <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Left Column: Cart line Items lists */}
          <div className="lg:col-span-7 xl:col-span-8 space-y-8">
            {cart.map((item) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row gap-6 border-b border-gray-100 pb-8 last:border-b-0 group"
              >
                {/* Product thumbnail */}
                <div className="w-full sm:w-40 aspect-[4/5] bg-gray-50 rounded-xl overflow-hidden shrink-0 shadow-sm">
                  <img
                    alt={item.product.name}
                    className="w-full h-full object-cover object-center"
                    src={item.product.imageUrl}
                    referrerPolicy="no-referrer"
                  />
                </div>

                {/* Info and controls */}
                <div className="flex-grow flex flex-col pt-1">
                  <div className="flex justify-between items-start gap-4 mb-2">
                    <div>
                      <h3 className="text-base font-bold text-gray-900 leading-tight">
                        {item.product.name}
                      </h3>
                      <p className="text-sm text-gray-400 font-sans tracking-tight mt-0.5">{item.product.brand}</p>
                    </div>
                    <span className="text-base font-bold text-gray-900">
                      ₹{(item.product.price * item.quantity).toFixed(2)}
                    </span>
                  </div>

                  {/* Config details */}
                  <div className="flex flex-wrap gap-2.5 mt-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-50 text-xs font-sans font-semibold text-gray-600 border border-gray-150">
                      Size: {item.selectedSize}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-50 text-xs font-sans font-semibold text-gray-600 border border-gray-150">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-gray-250"
                        style={{ backgroundColor: item.selectedColor }}
                      />
                      Color Indicator
                    </span>
                  </div>

                  {/* Quantity and Delete Controls footer line */}
                  <div className="flex items-center justify-between mt-auto pt-6 border-t border-gray-50">
                    <div className="flex items-center border border-gray-200 rounded-lg bg-white overflow-hidden shadow-sm">
                      <button
                        onClick={() => onUpdateQty(item.id, false)}
                        className="p-2 w-10 text-gray-500 hover:bg-gray-100 hover:text-black transition-colors flex items-center justify-center outline-none cursor-pointer"
                        disabled={item.quantity <= 1}
                      >
                        -
                      </button>
                      <span className="text-sm font-bold text-gray-900 w-10 text-center select-none font-mono">
                        {item.quantity}
                      </span>
                      <button
                        onClick={() => onUpdateQty(item.id, true)}
                        className="p-2 w-10 text-gray-500 hover:bg-gray-100 hover:text-black transition-colors flex items-center justify-center outline-none cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="text-[#ba1a1a] p-2 hover:bg-red-50 hover:text-red-650 rounded-lg flex items-center gap-1 text-xs font-bold uppercase tracking-wider transition-all"
                      title="Remove product"
                    >
                      <Trash2 className="h-4 w-4" /> Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Right Column: Order Summary Sidebar sticky widget */}
          <div className="lg:col-span-5 xl:col-span-4">
            <div className="bg-white border border-gray-100 rounded-2xl p-6 sm:p-8 sticky top-24 shadow-sm">
              <h2 className="font-display text-xl font-extrabold text-gray-900 mb-6">Order Summary</h2>

              {/* Fee lines breakdown */}
              <div className="space-y-4 mb-6 pb-6 border-b border-gray-100">
                <div className="flex justify-between items-center text-sm font-sans text-gray-500">
                  <span>Subtotal</span>
                  <span className="font-medium text-gray-900">₹{subtotal.toFixed(2)}</span>
                </div>

                {activePromo && (
                  <div className="flex justify-between items-center text-sm font-sans text-green-600 bg-green-50 p-3 rounded-lg border border-green-100">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <Tag className="h-4 w-4" /> Code {activePromo.code} ({activePromo.amount}
                      {activePromo.type === 'percent' ? '%' : '₹'} Off)
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold">-₹{appliedDiscount.toFixed(2)}</span>
                      <button
                        onClick={handleRemovePromo}
                        className="text-xs text-red-500 font-bold uppercase hover:underline"
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex justify-between items-center text-sm font-sans text-gray-500">
                  <span>Shipping Cost</span>
                  <span className="font-medium text-gray-900">
                    {shipping === 0 ? (
                      <span className="text-green-600 font-bold">FREE Delivery</span>
                    ) : (
                      `₹${shipping.toFixed(2)}`
                    )}
                  </span>
                </div>

                <div className="flex justify-between items-center text-sm font-sans text-gray-500">
                  <span>Estimated Taxes</span>
                  <span className="font-medium text-gray-900">₹0.00</span>
                </div>
              </div>

              {/* Total display */}
              <div className="flex justify-between items-baseline mb-8">
                <span className="text-base font-bold text-gray-900">Total</span>
                <div className="text-right">
                  <span className="font-display text-2xl font-black text-gray-900 leading-none">
                    ₹{total.toFixed(2)}
                  </span>
                  <span className="block text-[10px] text-gray-400 uppercase tracking-widest font-bold mt-1">
                    INR Transactions
                  </span>
                </div>
              </div>

              {/* Interactive Coupon Apply form */}
              <form onSubmit={handleApplyPromo} className="mb-6 relative">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={promoCode}
                    onChange={(e) => {
                      setPromoCode(e.target.value);
                      setCouponError('');
                    }}
                    placeholder="Enter Coupon code (e.g. URBAN20)"
                    disabled={activePromo !== null}
                    className="flex-grow bg-gray-50 border border-gray-150 rounded-xl px-4 py-2.5 text-xs font-sans placeholder-gray-400 focus:outline-none focus:border-[#0c1014] disabled:opacity-50"
                  />
                  <button
                    type="submit"
                    disabled={activePromo !== null}
                    className="bg-[#0c1014] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider hover:bg-black transition-all disabled:opacity-40"
                  >
                    Apply
                  </button>
                </div>
                {couponError && <p className="text-xs text-red-550 mt-2 font-medium">{couponError}</p>}
                {!activePromo && !couponError && (
                  <p className="text-[10px] text-gray-400 mt-1.5">
                    💡 Tip: Try code <span className="font-bold underline">URBAN20</span> to save 20% flat.
                  </p>
                )}
              </form>

              {/* Primary Cart actions CTAs */}
              <button
                onClick={() => setScreen('checkout')}
                className="w-full bg-[#0c1014] hover:bg-black text-white h-14 rounded-full font-sans text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 transition-transform active:scale-99 cursor-pointer shadow-sm mb-4"
              >
                Proceed in Standard Checkout <ArrowRight className="h-4 w-4" />
              </button>

              <button
                onClick={() => setScreen('shop')}
                className="w-full bg-transparent text-gray-700 h-12 rounded-full font-sans text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2 hover:bg-gray-50 transition-colors"
              >
                <ArrowLeft className="h-4 w-4" /> Continue Wardrobe Search
              </button>

              {/* Safe Checkout Badging details */}
              <div className="mt-6 pt-5 border-t border-gray-100 flex items-center justify-center gap-2 text-gray-400">
                <ShieldCheck className="h-5 w-5 text-green-500" />
                <span className="text-[10px] uppercase font-bold tracking-widest font-sans">
                  Sovereign SSL Encrypted checkout
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
