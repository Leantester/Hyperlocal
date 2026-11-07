import React, { useState, useRef, useEffect } from 'react';
import { useStore } from '../../services/storeContext';
import { Product, Order } from '../../types';
import { sounds } from '../../utils/audio';
import { 
  Scan, 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Printer, 
  Share2, 
  CreditCard, 
  QrCode, 
  CheckCircle2, 
  Camera, 
  Zap, 
  UserPlus, 
  AlertCircle 
} from 'lucide-react';

export const PosBilling: React.FC = () => {
  const { 
    products, 
    processPosSale, 
    udhaarCustomers, 
    t 
  } = useStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [billItems, setBillItems] = useState<{ product: Product; quantity: number }[]>([]);
  const [customerName, setCustomerName] = useState('Walk-in Customer');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'UPI' | 'COD' | 'UDHAAR_CREDIT'>('UPI');
  const [selectedUdhaarCustId, setSelectedUdhaarCustId] = useState<string>('');
  const [barcodeInput, setBarcodeInput] = useState('');
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [showThermalReceipt, setShowThermalReceipt] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  // Auto-match customer phone with existing Udhaar customer
  useEffect(() => {
    if (customerPhone.trim().length >= 10) {
      const match = udhaarCustomers.find(c => c.phone.includes(customerPhone.trim()));
      if (match) {
        setSelectedUdhaarCustId(match.id);
        setCustomerName(match.name);
      }
    }
  }, [customerPhone, udhaarCustomers]);

  // Barcode lookup and instant add
  const handleBarcodeSubmit = (e?: React.FormEvent, codeToUse?: string) => {
    if (e) e.preventDefault();
    const code = (codeToUse || barcodeInput).trim();
    if (!code) return;

    const matchedProduct = products.find(p => p.barcode === code);
    if (matchedProduct) {
      sounds.playBarcodeBeep();
      addItemToBill(matchedProduct);
      setBarcodeInput('');
    } else {
      alert(`Barcode ${code} not found in master catalog. You can add it via inventory.`);
    }
  };

  const addItemToBill = (product: Product) => {
    sounds.playBarcodeBeep();
    setBillItems(prev => {
      const exists = prev.find(item => item.product.id === product.id);
      if (exists) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { product, quantity: 1 }];
    });
  };

  const updateQuantity = (productId: string, delta: number) => {
    setBillItems(prev => {
      return prev
        .map(item => {
          if (item.product.id === productId) {
            const newQty = item.quantity + delta;
            return newQty > 0 ? { ...item, quantity: newQty } : null;
          }
          return item;
        })
        .filter(Boolean) as { product: Product; quantity: number }[];
    });
  };

  const removeItem = (productId: string) => {
    setBillItems(prev => prev.filter(item => item.product.id !== productId));
  };

  const clearBill = () => {
    setBillItems([]);
    setCustomerName('Walk-in Customer');
    setCustomerPhone('');
    setSelectedUdhaarCustId('');
  };

  // Calculate bill totals
  const billSubtotal = billItems.reduce((acc, item) => acc + item.product.sellingPrice * item.quantity, 0);
  const totalMrp = billItems.reduce((acc, item) => acc + item.product.mrp * item.quantity, 0);
  const totalSavings = totalMrp - billSubtotal;
  const billTaxGst = billItems.reduce((acc, item) => {
    const rate = item.product.gstRate / 100;
    return acc + (item.product.sellingPrice * item.quantity * rate) / (1 + rate);
  }, 0);

  const handleCheckout = () => {
    if (billItems.length === 0) return;

    if (paymentMethod === 'UDHAAR_CREDIT' && !selectedUdhaarCustId) {
      alert('Please select or create an Udhaar Khata customer for credit billing.');
      return;
    }

    const order = processPosSale(
      billItems,
      paymentMethod,
      customerName,
      customerPhone,
      paymentMethod === 'UDHAAR_CREDIT' ? selectedUdhaarCustId : undefined
    );

    setCompletedOrder(order);
    setShowThermalReceipt(true);
    setBillItems([]);
  };

  // Filter products for POS quick shelf
  const filteredProducts = products.filter(p => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.barcode.includes(searchQuery) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.hindiName && p.hindiName.includes(searchQuery));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Top Barcode Scanner & Quick Action Bar */}
      <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <form onSubmit={e => handleBarcodeSubmit(e)} className="flex items-center gap-2 w-full md:w-auto flex-1 max-w-xl">
            <div className="relative flex-1">
              <Scan className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={barcodeInput}
                onChange={e => setBarcodeInput(e.target.value)}
                placeholder="Scan or type EAN barcode (e.g. 8901058852312) & Enter..."
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-lg whitespace-nowrap transition-colors"
            >
              Scan In
            </button>
            <button
              type="button"
              onClick={() => setIsCameraActive(!isCameraActive)}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium px-3 py-2.5 rounded-lg flex items-center gap-1.5 whitespace-nowrap transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>{isCameraActive ? 'Close Cam' : 'Camera'}</span>
            </button>
          </form>

          {/* Quick Click Sample Barcodes for instant testing */}
          <div className="flex items-center gap-1.5 flex-wrap text-xs text-slate-500">
            <span className="font-medium text-slate-700">Quick Barcodes:</span>
            {products.slice(0, 4).map(p => (
              <button
                key={p.id}
                type="button"
                onClick={() => handleBarcodeSubmit(undefined, p.barcode)}
                className="bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 px-2 py-1 rounded text-slate-700 font-mono transition-colors"
                title={`Scan ${p.name}`}
              >
                {p.name.split(' ')[0]} ({p.barcode.slice(-4)})
              </button>
            ))}
          </div>
        </div>

        {/* Camera Scanner Simulation View */}
        {isCameraActive && (
          <div className="mt-4 p-4 border border-indigo-200 bg-indigo-50/50 rounded-lg flex flex-col md:flex-row items-center gap-4">
            <div className="relative w-64 h-40 bg-slate-900 rounded-lg overflow-hidden flex items-center justify-center border-2 border-indigo-500">
              <div className="absolute inset-x-4 top-1/2 -translate-y-1/2 h-0.5 bg-red-500 animate-pulse shadow-xs shadow-red-500"></div>
              <p className="text-xs text-slate-300 text-center px-4">
                Point camera at product barcode...
              </p>
            </div>
            <div className="flex-1 text-xs text-slate-600 space-y-2">
              <p className="font-semibold text-slate-900">Live Camera Barcode Scanner Ready</p>
              <p>Supports EAN-13, UPC, Code 128 packaging standards commonly found on Indian FMCG goods.</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleBarcodeSubmit(undefined, '8901058852312');
                    setIsCameraActive(false);
                  }}
                  className="bg-emerald-600 text-white px-3 py-1.5 rounded font-medium hover:bg-emerald-700"
                >
                  Simulate Camera Scan (Maggi)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleBarcodeSubmit(undefined, '8901262010041');
                    setIsCameraActive(false);
                  }}
                  className="bg-emerald-600 text-white px-3 py-1.5 rounded font-medium hover:bg-emerald-700"
                >
                  Simulate Scan (Amul Butter)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Main Billing Grid: Left Shelf / Right Current Bill */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Product Catalog & Quick Touch Grid */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Filter catalog by product name, Hindi or brand..."
                  className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className="text-xs border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-slate-700 focus:outline-none"
              >
                <option value="all">All Categories</option>
                <option value="dairy_bread">Dairy & Bread</option>
                <option value="staples_atta">Staples & Atta</option>
                <option value="snacks_munchies">Snacks & Biscuits</option>
                <option value="spices_masala">Spices & Masala</option>
                <option value="cleaning_home">Cleaning & Detergent</option>
                <option value="personal_care">Personal Care</option>
              </select>
            </div>

            {/* Products Quick Click Tiles */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-h-[500px] overflow-y-auto pr-1">
              {filteredProducts.map(product => {
                const isOutOfStock = product.stock <= 0;
                return (
                  <button
                    key={product.id}
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => addItemToBill(product)}
                    className={`text-left border rounded-lg p-2.5 flex flex-col justify-between transition-all ${
                      isOutOfStock 
                        ? 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed' 
                        : 'bg-white border-slate-200 hover:border-indigo-500 hover:shadow-xs'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                        <span className="font-mono">{product.unit}</span>
                        <span className={`font-medium ${product.stock <= product.minStockAlert ? 'text-amber-600' : 'text-slate-600'}`}>
                          Stock: {product.stock}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-900 line-clamp-2 leading-snug">
                        {product.name}
                      </p>
                      {product.hindiName && (
                        <p className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                          {product.hindiName}
                        </p>
                      )}
                    </div>
                    <div className="mt-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-900 tabular-nums">₹{product.sellingPrice}</span>
                        {product.mrp > product.sellingPrice && (
                          <span className="text-[10px] text-slate-400 line-through ml-1 tabular-nums">₹{product.mrp}</span>
                        )}
                      </div>
                      <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded">
                        + Add
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Active Bill & POS Register */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">Current POS Sale Bill</h3>
              {billItems.length > 0 && (
                <button
                  type="button"
                  onClick={clearBill}
                  className="text-xs text-red-600 hover:text-red-700 font-medium flex items-center gap-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear</span>
                </button>
              )}
            </div>

            {/* Customer Details input */}
            <div className="my-3 space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={customerName}
                  onChange={e => setCustomerName(e.target.value)}
                  placeholder="Customer Name"
                  className="text-xs border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <input
                  type="text"
                  value={customerPhone}
                  onChange={e => setCustomerPhone(e.target.value)}
                  placeholder="Phone (for Udhaar/WhatsApp)"
                  className="text-xs border border-slate-300 rounded px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-indigo-500 font-mono"
                />
              </div>

              {selectedUdhaarCustId && (
                <div className="bg-indigo-50 border border-indigo-200 rounded p-2 text-xs flex items-center justify-between text-indigo-900">
                  <span>Linked Khata: <strong>{customerName}</strong></span>
                  <span className="font-semibold text-amber-700">
                    Due: ₹{udhaarCustomers.find(c => c.id === selectedUdhaarCustId)?.outstandingBalance || 0}
                  </span>
                </div>
              )}
            </div>

            {/* Bill Line Items */}
            <div className="divide-y divide-slate-100 max-h-56 overflow-y-auto pr-1">
              {billItems.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs">
                  Scan a barcode or tap products from the catalog to ring up bill
                </div>
              ) : (
                billItems.map(({ product, quantity }) => (
                  <div key={product.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-slate-900 truncate">{product.name}</p>
                      <p className="text-[11px] text-slate-500">
                        ₹{product.sellingPrice} × {quantity} · <span className="font-mono">HSN: {product.hsnCode} (GST {product.gstRate}%)</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center border border-slate-200 rounded">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, -1)}
                          className="p-1 hover:bg-slate-100 text-slate-600"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold px-2 tabular-nums">{quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.id, 1)}
                          className="p-1 hover:bg-slate-100 text-slate-600"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-xs font-bold text-slate-900 w-14 text-right tabular-nums">
                        ₹{product.sellingPrice * quantity}
                      </span>

                      <button
                        type="button"
                        onClick={() => removeItem(product.id)}
                        className="text-slate-400 hover:text-red-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>

            {/* Bill Summary Breakdown */}
            {billItems.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-200 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Gross Total (MRP):</span>
                  <span className="tabular-nums">₹{totalMrp}</span>
                </div>
                {totalSavings > 0 && (
                  <div className="flex justify-between text-emerald-600 font-medium">
                    <span>Store Discount Savings:</span>
                    <span className="tabular-nums">-₹{totalSavings}</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>GST Included in Price:</span>
                  <span className="tabular-nums font-mono">₹{Math.round(billTaxGst * 10) / 10}</span>
                </div>
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-100">
                  <span>Net Payable Amount:</span>
                  <span className="text-base text-indigo-700 tabular-nums">₹{billSubtotal}</span>
                </div>
              </div>
            )}

            {/* Payment Method Selector */}
            {billItems.length > 0 && (
              <div className="mt-4 pt-3 border-t border-slate-200 space-y-2">
                <p className="text-xs font-semibold text-slate-700">Select Payment Mode:</p>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('UPI')}
                    className={`py-2 px-2 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition-colors ${
                      paymentMethod === 'UPI'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <QrCode className="w-4 h-4 text-indigo-600" />
                    <span>UPI / QR</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('COD')}
                    className={`py-2 px-2 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition-colors ${
                      paymentMethod === 'COD'
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <CreditCard className="w-4 h-4 text-emerald-600" />
                    <span>Cash</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('UDHAAR_CREDIT')}
                    className={`py-2 px-2 rounded-lg text-xs font-medium border flex flex-col items-center gap-1 transition-colors ${
                      paymentMethod === 'UDHAAR_CREDIT'
                        ? 'border-amber-600 bg-amber-50 text-amber-900 font-semibold'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <UserPlus className="w-4 h-4 text-amber-600" />
                    <span>Udhaar Khata</span>
                  </button>
                </div>

                {paymentMethod === 'UDHAAR_CREDIT' && (
                  <div className="pt-2">
                    <label className="text-[11px] font-medium text-slate-600 block mb-1">
                      Choose Registered Udhaar Customer:
                    </label>
                    <select
                      value={selectedUdhaarCustId}
                      onChange={e => {
                        setSelectedUdhaarCustId(e.target.value);
                        const c = udhaarCustomers.find(cust => cust.id === e.target.value);
                        if (c) {
                          setCustomerName(c.name);
                          setCustomerPhone(c.phone);
                        }
                      }}
                      className="w-full text-xs border border-slate-300 rounded px-2.5 py-1.5 bg-white focus:outline-none"
                    >
                      <option value="">-- Select Udhaar Customer --</option>
                      {udhaarCustomers.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({c.phone}) - Bal: ₹{c.outstandingBalance}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Ring Up Sale CTA */}
                <button
                  type="button"
                  onClick={handleCheckout}
                  className="w-full mt-3 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2.5 rounded-lg text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Charge & Print Bill (₹{billSubtotal})</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Thermal Receipt & WhatsApp Share Modal */}
      {showThermalReceipt && completedOrder && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <span className="text-xs font-bold text-slate-700">Tax Invoice Generated</span>
              <button
                type="button"
                onClick={() => setShowThermalReceipt(false)}
                className="text-xs text-slate-400 hover:text-slate-600"
              >
                ✕ Close
              </button>
            </div>

            {/* Thermal Print Slip Preview */}
            <div className="bg-slate-50 border border-dashed border-slate-300 p-4 rounded-lg font-mono text-xs text-slate-800 space-y-2">
              <div className="text-center pb-2 border-b border-dashed border-slate-300">
                <p className="font-bold text-sm">SHARMA GENERAL STORE</p>
                <p className="text-[10px] text-slate-500">14th Main, 4th Block, Indiranagar, BLR</p>
                <p className="text-[10px] text-slate-500">GSTIN: 29ABCDE1234F1Z5 · Ph: 98450 11223</p>
                <p className="text-[10px] mt-1 font-semibold">TAX INVOICE #{completedOrder.orderNumber}</p>
                <p className="text-[10px] text-slate-500">{new Date(completedOrder.createdAt).toLocaleString('en-IN')}</p>
              </div>

              <div>
                <p className="text-[11px]">Customer: {completedOrder.customerName}</p>
                {completedOrder.customerPhone && (
                  <p className="text-[10px] text-slate-500">Phone: {completedOrder.customerPhone}</p>
                )}
                <p className="text-[10px] text-slate-500">Payment: {completedOrder.paymentMethod}</p>
              </div>

              <div className="py-2 border-y border-dashed border-slate-300 space-y-1">
                {completedOrder.items.map(item => (
                  <div key={item.productId} className="flex justify-between text-[11px]">
                    <span className="truncate max-w-[170px]">{item.productName} x{item.quantity}</span>
                    <span>₹{item.price * item.quantity}</span>
                  </div>
                ))}
              </div>

              <div className="space-y-0.5 text-[11px]">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>₹{completedOrder.subtotal}</span>
                </div>
                <div className="flex justify-between text-[10px] text-slate-500">
                  <span>GST Included:</span>
                  <span>₹{completedOrder.taxGst}</span>
                </div>
                <div className="flex justify-between font-bold text-xs pt-1 border-t border-slate-200">
                  <span>TOTAL AMOUNT:</span>
                  <span>₹{completedOrder.total}</span>
                </div>
              </div>

              <div className="text-center pt-2 text-[10px] text-slate-500">
                <p>Thank you for shopping local!</p>
                <p>Order online on Basti Mart for 10-min delivery</p>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 bg-slate-900 text-white text-xs font-semibold py-2 rounded-lg flex items-center justify-center gap-1.5 hover:bg-slate-800"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Thermal Receipt</span>
              </button>
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  `*Invoice from Sharma Kirana Store*\nInvoice #${completedOrder.orderNumber}\nAmount: ₹${completedOrder.total}\nItems: ${completedOrder.items.map(i => `${i.productName} (x${i.quantity})`).join(', ')}\nThank you for your visit!`
                )}`}
                target="_blank"
                rel="noreferrer"
                className="bg-emerald-600 text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center gap-1.5 hover:bg-emerald-700"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>WhatsApp Bill</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
