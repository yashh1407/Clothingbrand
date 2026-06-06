import { useState, useMemo, FormEvent } from 'react';
import { ArrowLeft, ArrowRight, ShieldCheck, CreditCard, ChevronRight, CheckCircle2, Ticket, Printer } from 'lucide-react';
import { CartItem, ScreenType, Order } from '../types';

interface CheckoutPageProps {
  cart: CartItem[];
  setScreen: (screen: ScreenType) => void;
  discountPercent: number; // e.g. 20 for 20%
  onClearCart: () => void;
  onPlaceOrder: (order: Order) => void;
  userEmail: string;
}

export default function CheckoutPage({
  cart,
  setScreen,
  discountPercent,
  onClearCart,
  onPlaceOrder,
  userEmail
}: CheckoutPageProps) {
  // Step navigation: 1 = Contact, 2 = Shipping, 3 = Payment, 4 = Complete
  const [activeStep, setActiveStep] = useState<1 | 2 | 3>(1);
  const [formCompletedSteps, setFormCompletedSteps] = useState<{1: boolean; 2: boolean; 3: boolean}>({
    1: false,
    2: false,
    3: false
  });

  // Contact States
  const [email, setEmail] = useState(userEmail || '');
  const [phone, setPhone] = useState('');

  // Shipping States
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [zipCode, setZipCode] = useState('');
  const [country, setCountry] = useState('United States');

  // Payment States
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCVC, setCardCVC] = useState('');

  // Local Order Confirmation State
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  // Compute Cart Prices
  const subtotal = useMemo(() => {
    return cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  }, [cart]);

  const discountAmount = useMemo(() => {
    return (subtotal * discountPercent) / 100;
  }, [subtotal, discountPercent]);

  const shipping = subtotal > 50 ? 0 : 9.99;
  const total = Math.max(0, subtotal - discountAmount + shipping);

  // Form Validation logic
  const handleContactSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      alert('Please enter a valid email address.');
      return;
    }
    setFormCompletedSteps(prev => ({ ...prev, 1: true }));
    setActiveStep(2);
  };

  const handleShippingSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim() || !address.trim() || !city.trim() || !zipCode.trim()) {
      alert('Please fill out all required shipping fields.');
      return;
    }
    setFormCompletedSteps(prev => ({ ...prev, 2: true }));
    setActiveStep(3);
  };

  const handlePaymentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!cardName.trim() || !cardNumber.trim() || !cardExpiry.trim() || !cardCVC.trim()) {
      alert('Please fill out all payment details.');
      return;
    }
    
    // Success Transaction! Generate Mock Receipt
    const orderId = `ORD-${Math.floor(100 + Math.random() * 900)}`;
    const newOrder: Order = {
      id: orderId,
      date: 'Just now',
      status: 'Pending',
      amount: total,
      email: email,
      phone: phone || undefined,
      items: cart.map(item => ({
        productId: item.product.id,
        name: item.product.name,
        price: item.product.price,
        quantity: item.quantity,
        color: item.selectedColor,
        size: item.selectedSize
      }))
    };

    onPlaceOrder(newOrder);
    setConfirmedOrder(newOrder);
    onClearCart(); // empties active shopping cart
  };

  // If order is completed, show gorgeous confirmation receipt!
  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-16 animate-fade-in text-center">
        <div className="bg-white border border-gray-150 rounded-2xl p-8 shadow-md">
          <div className="h-16 w-16 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6 text-green-500">
            <CheckCircle2 className="h-8 w-8" />
          </div>

          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-gray-900 mb-2">
            Order Dispatched!
          </h1>
          <p className="text-sm font-sans text-gray-500 max-w-md mx-auto mb-8">
            Thank you for purchasing with UrbanThread. Your payment was verified, and your custom garment builds have entered manufacturing.
          </p>

          {/* Receipt details */}
          <div className="bg-gray-50 rounded-xl p-6 text-left border border-gray-100 divide-y divide-gray-150 mb-8 font-sans">
            <div className="pb-4 flex justify-between items-center text-sm">
              <span className="text-gray-400">Order ID Record:</span>
              <span className="font-mono font-bold text-gray-900">{confirmedOrder.id}</span>
            </div>
            <div className="py-4 flex justify-between items-center text-sm">
              <span className="text-gray-400">Confirmation Recipient:</span>
              <span className="font-semibold text-gray-800">{confirmedOrder.email}</span>
            </div>
            <div className="py-4 flex justify-between items-center text-sm">
              <span className="text-gray-400">Est. Arrival window:</span>
              <span className="font-semibold text-gray-800">3 - 5 business days</span>
            </div>
            <div className="pt-4 flex justify-between items-center text-sm font-bold text-[#0c1014]">
              <span>Total charged (INR):</span>
              <span className="text-base">₹{confirmedOrder.amount.toFixed(2)}</span>
            </div>
          </div>

          {/* Action links */}
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => window.print()}
              className="flex-1 flex items-center justify-center gap-2 border border-gray-200 hover:bg-gray-50 px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest text-[#0c1014] transition-colors"
            >
              <Printer className="h-4 w-4" /> Print Invoice
            </button>
            <button
              onClick={() => setScreen('home')}
              className="flex-1 flex items-center justify-center gap-2 bg-[#0c1014] hover:bg-black text-white px-6 py-3.5 rounded-full text-xs font-bold uppercase tracking-widest transition-all"
            >
              Return Home Lobby <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full px-6 md:px-12 lg:px-24 py-10 animate-fade-in pb-24">
      {/* Back button */}
      <div className="mb-8">
        <button
          onClick={() => setScreen('cart')}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-gray-500 hover:text-black transition-colors"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
        {/* Left Side: Accordion flow stages */}
        <div className="lg:col-span-7 space-y-5">
          <h1 className="font-display text-4xl font-extrabold text-gray-900 tracking-tight mb-8">Checkout</h1>

          {/* Accordion 1: Contact Information */}
          <div className={`bg-white border rounded-2xl p-6 shadow-sm transition-all ${
            activeStep === 1 ? 'border-gray-900 ring-1 ring-gray-100' : 'border-gray-150 opacity-90'
          }`}>
            <button
              onClick={() => setActiveStep(1)}
              className="w-full flex items-center justify-between font-display text-lg font-bold text-[#0c1014] text-left outline-none"
            >
              <span className="flex items-center gap-3">
                <span className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-mono text-white ${
                  formCompletedSteps[1] ? 'bg-green-600' : 'bg-[#0c1014]'
                }`}>
                  {formCompletedSteps[1] ? '✓' : '1'}
                </span>
                Contact Information
              </span>
              <ChevronRight className={`h-5 w-5 transform transition-transform ${activeStep === 1 ? 'rotate-90' : ''}`} />
            </button>

            {activeStep === 1 && (
              <form onSubmit={handleContactSubmit} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
                <div className="space-y-1.5Col">
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter email e.g. guest@urbanthread.com"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
                <div className="space-y-1.5Col">
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Phone Number (Optional)</label>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="Enter phone digits"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
                <div className="sm:col-span-2 pt-4">
                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-[#0c1014] text-white text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-lg hover:bg-black transition-all cursor-pointer shadow-sm"
                  >
                    Continue to Shipping
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Accordion 2: Shipping Address */}
          <div className={`bg-white border rounded-2xl p-6 shadow-sm transition-all ${
            activeStep === 2 ? 'border-gray-900 ring-1 ring-gray-100' : 'border-gray-150'
          } ${!formCompletedSteps[1] ? 'opacity-50 pointer-events-none' : 'opacity-95'}`}>
            <button
              onClick={() => { if (formCompletedSteps[1]) setActiveStep(2); }}
              className="w-full flex items-center justify-between font-display text-lg font-bold text-[#0c1014] text-left outline-none"
            >
              <span className="flex items-center gap-3">
                <span className={`h-6 w-6 rounded-full flex items-center justify-center text-xs font-mono text-white ${
                  formCompletedSteps[2] ? 'bg-green-600' : 'bg-[#0c1014]'
                }`}>
                  {formCompletedSteps[2] ? '✓' : '2'}
                </span>
                Shipping Address
              </span>
              <ChevronRight className={`h-5 w-5 transform transition-transform ${activeStep === 2 ? 'rotate-90' : ''}`} />
            </button>

            {activeStep === 2 && (
              <form onSubmit={handleShippingSubmit} className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 animate-fade-in">
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">First Name</label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="e.g. Liam"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Last Name</label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="e.g. Carter"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Street Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Street, Studio suite or house number"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="e.g. Manhattan"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">ZIP / Postal Code</label>
                  <input
                    type="text"
                    required
                    value={zipCode}
                    onChange={(e) => setZipCode(e.target.value)}
                    placeholder="e.g. 10001"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-[#0c1014] text-white text-xs font-bold uppercase tracking-widest px-6 py-3 rounded-lg hover:bg-black transition-all cursor-pointer"
                  >
                    Continue to Payment
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Accordion 3: Payment Method */}
          <div className={`bg-white border rounded-2xl p-6 shadow-sm transition-all ${
            activeStep === 3 ? 'border-gray-900 ring-1 ring-gray-100' : 'border-gray-150'
          } ${!formCompletedSteps[2] ? 'opacity-50 pointer-events-none' : 'opacity-95'}`}>
            <button
              onClick={() => { if (formCompletedSteps[2]) setActiveStep(3); }}
              className="w-full flex items-center justify-between font-display text-lg font-bold text-[#0c1014] text-left outline-none"
            >
              <span className="flex items-center gap-3">
                <span className="h-6 w-6 rounded-full bg-[#0c1014] flex items-center justify-center text-xs font-mono text-white">
                  3
                </span>
                Payment Method
              </span>
              <ChevronRight className={`h-5 w-5 transform transition-transform ${activeStep === 3 ? 'rotate-90' : ''}`} />
            </button>

            {activeStep === 3 && (
              <form onSubmit={handlePaymentSubmit} className="mt-6 space-y-4 animate-fade-in text-left">
                <div className="bg-blue-50/50 border border-blue-100 rounded-xl p-4 flex items-center gap-3 mb-2">
                  <CreditCard className="h-5 w-5 text-brand-secondary" />
                  <span className="text-xs font-sans text-brand-secondary font-semibold">
                    Simulate secure checkout card payment easily with dummy details.
                  </span>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Card Holder Name</label>
                  <input
                    type="text"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="Name exactly as printed on plastic"
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Card Number</label>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="16 digit code (xxxx xxxx xxxx xxxx)"
                    maxLength={19}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white font-mono"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">Expiry Date (MM/YY)</label>
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      maxLength={5}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold uppercase text-gray-500 mb-1">CVC Code</label>
                    <input
                      type="password"
                      required
                      value={cardCVC}
                      onChange={(e) => setCardCVC(e.target.value)}
                      placeholder="3 digit security code"
                      maxLength={3}
                      className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-black focus:bg-white font-mono"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <span className="text-xs text-gray-500 flex items-center gap-1">
                    <ShieldCheck className="h-4 w-4 text-green-550" /> Fully Encrypted SSL Security Bank Gateway active.
                  </span>
                  <button
                    type="submit"
                    className="w-full sm:w-auto bg-[#0c1014] text-white text-xs font-bold uppercase tracking-widest px-8 py-4 rounded-xl hover:bg-black transition-all cursor-pointer shadow-md"
                  >
                    Place Payment &amp; Complete Order (₹{total.toFixed(2)})
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        {/* Right Side: Order Summary Sidebar static details review */}
        <div className="lg:col-span-5 bg-gray-100 rounded-2xl p-6 sm:p-8 space-y-6">
          <h3 className="font-display text-lg font-bold text-gray-900 border-b border-gray-200 pb-3">
            Review Order Items
          </h3>

          {/* Cart item grids list previews */}
          <div className="space-y-4 max-h-[290px] overflow-y-auto no-scrollbar">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center gap-4">
                <div
                  className="w-12 h-16 bg-gray-200 rounded-lg shrink-0 bg-cover bg-center shadow-sm"
                  style={{ backgroundImage: `url('${item.product.imageUrl}')` }}
                />
                <div className="flex-grow min-w-0 font-sans">
                  <h4 className="text-xs font-bold text-gray-800 truncate mb-0.5">{item.product.name}</h4>
                  <div className="flex text-[10px] text-gray-500 font-medium">
                    <span>Size: {item.selectedSize}</span>
                    <span className="mx-2">|</span>
                    <span>Qty: {item.quantity}</span>
                  </div>
                </div>
                <span className="font-sans text-xs font-bold text-gray-800">
                  ₹{(item.product.price * item.quantity).toFixed(2)}
                </span>
              </div>
            ))}
          </div>

          <hr className="border-gray-200" />

          {/* Applied discount info panel if applicable */}
          {discountPercent > 0 && (
            <div className="flex items-center justify-between text-xs font-semibold text-green-700 bg-green-50 px-3 py-2 border border-green-100 rounded-lg">
              <span className="flex items-center gap-1.5 uppercase tracking-wide">
                <Ticket className="h-3.5 w-3.5" /> Coupon Saved!
              </span>
              <span>{discountPercent}% saved (-₹{discountAmount.toFixed(2)} INR)</span>
            </div>
          )}

          {/* Fee lines block totals */}
          <div className="space-y-2.5 font-sans text-xs text-gray-500">
            <div className="flex justify-between">
              <span>Subtotal price:</span>
              <span className="font-semibold text-gray-800">₹{subtotal.toFixed(2)}</span>
            </div>
            {discountPercent > 0 && (
              <div className="flex justify-between text-green-600">
                <span>Coupon discount:</span>
                <span className="font-semibold">-₹{discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span>Shipping delivery fee:</span>
              <span className="font-semibold text-gray-800">
                {shipping === 0 ? 'FREE express shipping' : `₹${shipping.toFixed(2)}`}
              </span>
            </div>
            <hr className="border-gray-200 my-2" />
            <div className="flex justify-between text-sm font-bold text-[#0c1014] pt-1">
              <span>Grand Total:</span>
              <span className="text-base">₹{total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
