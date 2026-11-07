import React, { useState, useEffect } from 'react';
import { useStore } from '../../services/storeContext';
import { 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  Clock, 
  ShieldCheck, 
  Tag, 
  Heart, 
  QrCode, 
  CreditCard, 
  CheckCircle2, 
  ChevronRight,
  AlertCircle
} from 'lucide-react';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOrderPlaced?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onOrderPlaced,
}) => {
  const { 
    cart, 
    updateCartQuantity, 
    clearCart, 
    placeCustomerOrder, 
    reservationExpiresAt,
    udhaarCustomers 
  } = useStore();

  const [customerName, setCustomerName] = useState('Ananya Sen');
  const [customerPhone, setCustomerPhone] = useState('+91 98450 99881');
  const [customerAddress, setCustomerAddress] = useState('Flat 204, Green View Apts, 12th Cross, Indiranagar');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'COD' | 'UDHAAR_CREDIT'>('UPI');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
  const [tipAmount, setTipAmount] = useState<number>(10);
  const [substitutionPref, setSubstitutionPref] = useState<'REPLACE_SIMILAR' | 'REFUND_DIRECT'>('REPLACE_SIMILAR');
  const [isPlacing, setIsPlacing] = useState(false);
  const [timeLeftString, setTimeLeftString] = useState('10:00');

  // 10-Minute Stock Reservation Countdown
  useEffect(() => {
    if (!reservationExpiresAt) return;
    const interval = setInterval(() => {
      const remaining = Math.max(0, reservationExpiresAt - Date.now());
      const mins = Math.floor(remaining / 60000);
      const secs = Math.floor((remaining % 60000) / 1000);
      setTimeLeftString(`${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`);
      if (remaining <= 0) {
        clearInterval(interval);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [reservationExpiresAt]);

  if (!isOpen) return null;

  const subtotal = cart.reduce((acc, item) => acc + item.product.sellingPrice * item.quantity, 0);
  const mrpTotal = cart.reduce((acc, item) => acc + item.product.mrp * item.quantity, 0);
  const savings = mrpTotal - subtotal;
  const deliveryFee = subtotal >= 199 || subtotal === 0 ? 0 : 15;

  let couponDiscount = 0;
  if (appliedCoupon === 'KIRANA50' && subtotal >= 299) {
    couponDiscount = 50;
  } else if (appliedCoupon === 'NEIGHBOR10') {
    couponDiscount = Math.round(subtotal * 0.1);
  }

  const grandTotal = Math.max(0, Math.round(subtotal - couponDiscount + deliveryFee + tipAmount));

  const handleApplyCoupon = (codeToApply?: string) => {
    const code = (codeToApply || couponInput).trim().toUpperCase();
    if (code === 'KIRANA50' || code === 'NEIGHBOR10') {
      setAppliedCoupon(code);
      setCouponInput('');
    } else {
      alert('Invalid coupon. Try KIRANA50 (for orders > ₹299) or NEIGHBOR10');
    }
  };

  const handleCheckout = () => {
    if (cart.length === 0) return;
    setIsPlacing(true);

    setTimeout(() => {
      placeCustomerOrder(
        { name: customerName, phone: customerPhone, address: customerAddress },
        paymentMethod,
        appliedCoupon || undefined,
        tipAmount,
        substitutionPref
      );
      setIsPlacing(false);
      onClose();
      if (onOrderPlaced) onOrderPlaced();
    }, 400);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-opacity"
        onClick={onClose}
      />

      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-white shadow-2xl flex flex-col">
          {/* Header */}
          <div className="p-4 border-b border-slate-200 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Neighborhood Shopping Cart</h2>
              <p className="text-[11px] text-slate-500">Sharma Kirana Store · 10-15 Min Delivery</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-100"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Reserved Stock Timer Banner */}
          {cart.length > 0 && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between text-xs text-amber-900">
              <div className="flex items-center gap-1.5 font-medium">
                <Clock className="w-4 h-4 text-amber-600 animate-pulse" />
                <span>Stock reserved for you:</span>
              </div>
              <span className="font-mono font-bold text-amber-950 bg-amber-200/70 px-2 py-0.5 rounded">
                {timeLeftString}
              </span>
            </div>
          )}

          {/* Scrollable Cart Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {cart.length === 0 ? (
              <div className="py-16 text-center text-slate-400 text-xs space-y-2">
                <p className="text-base font-semibold text-slate-700">Your basket is empty</p>
                <p>Add fresh groceries, staples, or dairy from the neighborhood store.</p>
              </div>
            ) : (
              <>
                {/* Cart Items List */}
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {cart.map(({ product, quantity }) => (
                    <div key={product.id} className="p-3 flex items-center gap-3 bg-white">
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-12 h-12 object-cover rounded-lg border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-slate-900 truncate">{product.name}</p>
                        <p className="text-[11px] text-slate-500">{product.unit}</p>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-xs font-bold text-slate-900 tabular-nums">
                            ₹{product.sellingPrice * quantity}
                          </span>
                          {product.mrp > product.sellingPrice && (
                            <span className="text-[10px] text-slate-400 line-through tabular-nums">
                              ₹{product.mrp * quantity}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Stepper */}
                      <div className="flex items-center border border-slate-200 rounded-lg">
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity - 1)}
                          className="p-1 hover:bg-slate-100 text-slate-600"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="text-xs font-bold px-2 tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateCartQuantity(product.id, quantity + 1)}
                          disabled={quantity >= product.stock}
                          className="p-1 hover:bg-slate-100 text-slate-600 disabled:opacity-40"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Delivery Address & Contact info */}
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-2 text-xs">
                  <span className="font-semibold text-slate-800 block">Delivery Address (Indiranagar):</span>
                  <input
                    type="text"
                    value={customerName}
                    onChange={e => setCustomerName(e.target.value)}
                    placeholder="Recipient Name"
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={customerAddress}
                    onChange={e => setCustomerAddress(e.target.value)}
                    placeholder="Flat / Building / Street address"
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                  />
                  <input
                    type="text"
                    value={customerPhone}
                    onChange={e => setCustomerPhone(e.target.value)}
                    placeholder="Phone number for delivery OTP"
                    className="w-full bg-white border border-slate-300 rounded px-2.5 py-1.5 font-mono text-xs"
                  />
                </div>

                {/* Coupons */}
                <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                      <Tag className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Discount Coupons:</span>
                    </span>
                    {appliedCoupon && (
                      <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
                        {appliedCoupon} Applied!
                      </span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value)}
                      placeholder="Enter promo code (KIRANA50)"
                      className="flex-1 uppercase border border-slate-300 rounded px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon()}
                      className="bg-slate-900 text-white font-semibold px-3 py-1.5 rounded text-xs hover:bg-slate-800"
                    >
                      Apply
                    </button>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon('KIRANA50')}
                      className="text-[11px] bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 px-2 py-1 rounded text-slate-700"
                    >
                      Use <strong>KIRANA50</strong> (₹50 off &gt; ₹299)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApplyCoupon('NEIGHBOR10')}
                      className="text-[11px] bg-slate-100 hover:bg-emerald-50 hover:text-emerald-800 px-2 py-1 rounded text-slate-700"
                    >
                      Use <strong>NEIGHBOR10</strong> (10% off)
                    </button>
                  </div>
                </div>

                {/* Tip Delivery Partner */}
                <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-2 text-xs">
                  <span className="font-semibold text-slate-800 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                    <span>Tip your Delivery Partner:</span>
                  </span>
                  <div className="flex gap-2">
                    {[0, 10, 20, 30].map(tip => (
                      <button
                        key={tip}
                        type="button"
                        onClick={() => setTipAmount(tip)}
                        className={`flex-1 py-1.5 rounded text-xs font-bold border transition-colors ${
                          tipAmount === tip
                            ? 'bg-emerald-50 border-emerald-600 text-emerald-800'
                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        {tip === 0 ? 'No tip' : `₹${tip}`}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Substitution Preferences */}
                <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-2 text-xs">
                  <span className="font-semibold text-slate-800">If item becomes unavailable:</span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setSubstitutionPref('REPLACE_SIMILAR')}
                      className={`p-2 rounded text-[11px] text-left border ${
                        substitutionPref === 'REPLACE_SIMILAR'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      ✓ Replace with similar brand
                    </button>
                    <button
                      type="button"
                      onClick={() => setSubstitutionPref('REFUND_DIRECT')}
                      className={`p-2 rounded text-[11px] text-left border ${
                        substitutionPref === 'REFUND_DIRECT'
                          ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      ✕ Refund directly to UPI
                    </button>
                  </div>
                </div>

                {/* Payment Option */}
                <div className="border border-slate-200 rounded-xl p-3 bg-white space-y-2 text-xs">
                  <span className="font-semibold text-slate-800">Select Payment:</span>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('UPI')}
                      className={`p-2 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 ${
                        paymentMethod === 'UPI' ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <QrCode className="w-4 h-4 text-emerald-600" />
                      <span>UPI (GPay/PhonePe)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-2 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 ${
                        paymentMethod === 'COD' ? 'border-emerald-600 bg-emerald-50 text-emerald-900 font-bold' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-slate-700" />
                      <span>Cash on Delivery</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setPaymentMethod('UDHAAR_CREDIT')}
                      className={`p-2 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 ${
                        paymentMethod === 'UDHAAR_CREDIT' ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-600" />
                      <span>Shop Khata</span>
                    </button>
                  </div>
                </div>

                {/* Bill Breakdown */}
                <div className="border border-slate-200 rounded-xl p-3 bg-slate-50 space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-600">
                    <span>Items Subtotal:</span>
                    <span className="tabular-nums">₹{subtotal}</span>
                  </div>
                  {savings > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Store Discount Savings:</span>
                      <span className="tabular-nums">-₹{savings}</span>
                    </div>
                  )}
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-emerald-600 font-medium">
                      <span>Coupon Discount:</span>
                      <span className="tabular-nums">-₹{couponDiscount}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600">
                    <span>Delivery Fee (10 Mins):</span>
                    <span className="tabular-nums">{deliveryFee === 0 ? <strong className="text-emerald-600">FREE</strong> : `₹${deliveryFee}`}</span>
                  </div>
                  {tipAmount > 0 && (
                    <div className="flex justify-between text-slate-600">
                      <span>Rider Tip:</span>
                      <span className="tabular-nums">₹{tipAmount}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-sm text-slate-900 pt-2 border-t border-slate-200">
                    <span>To Pay:</span>
                    <span className="text-emerald-700 text-base tabular-nums">₹{grandTotal}</span>
                  </div>
                </div>
              </>
            )}
          </div>

          {/* Checkout Footer CTA */}
          {cart.length > 0 && (
            <div className="p-4 border-t border-slate-200 bg-white">
              <button
                type="button"
                disabled={isPlacing}
                onClick={handleCheckout}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm flex items-center justify-between px-4 shadow-sm transition-colors"
              >
                <span>₹{grandTotal} · Place 10-Min Order</span>
                <span className="flex items-center gap-1 text-xs font-semibold bg-emerald-800/40 px-2.5 py-1 rounded-md">
                  <span>Confirm</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
