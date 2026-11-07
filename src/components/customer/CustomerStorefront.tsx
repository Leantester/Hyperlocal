import React, { useState, useMemo } from 'react';
import { useStore } from '../../services/storeContext';
import { ProductCard } from './ProductCard';
import { ProductCategory, Product } from '../../types';
import { 
  Search, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  RotateCcw, 
  Sparkles, 
  ShoppingBag,
  Zap,
  ArrowRight
} from 'lucide-react';

interface CustomerStorefrontProps {
  onOpenCart: () => void;
  onOpenLiveTracking?: () => void;
}

const CATEGORIES: { id: ProductCategory | 'all'; label: string; hindi: string; icon: string }[] = [
  { id: 'all', label: 'All Items', hindi: 'सभी सामान', icon: '🛒' },
  { id: 'dairy_bread', label: 'Dairy & Bread', hindi: 'दूध व ब्रेड', icon: '🥛' },
  { id: 'staples_atta', label: 'Atta, Rice & Oil', hindi: 'आटा, दाल व तेल', icon: '🌾' },
  { id: 'snacks_munchies', label: 'Snacks & Maggi', hindi: 'मैगी व बिस्किट', icon: '🍜' },
  { id: 'spices_masala', label: 'Masala & Spices', hindi: 'मसाले', icon: '🌶️' },
  { id: 'cleaning_home', label: 'Cleaning & Wash', hindi: 'सफाई का सामान', icon: '🧼' },
  { id: 'personal_care', label: 'Personal Care', hindi: 'दैनिक उपयोग', icon: '🪥' },
  { id: 'beverages', label: 'Tea & Coffee', hindi: 'चाय व कॉफी', icon: '☕' },
];

// Multilingual synonym dictionary for typo tolerance & Hindi/English terms
const SYNONYMS: Record<string, string[]> = {
  dhaniya: ['coriander', 'spices', 'masala'],
  coriander: ['dhaniya', 'spices'],
  namak: ['salt', 'tata salt'],
  salt: ['namak', 'tata'],
  aata: ['atta', 'aashirvaad', 'flour'],
  atta: ['aata', 'aashirvaad', 'chakki'],
  doodh: ['milk', 'amul', 'taaza'],
  milk: ['doodh', 'amul', 'dairy'],
  dahi: ['curd', 'dairy', 'amul'],
  makkhan: ['butter', 'amul'],
  butter: ['makkhan', 'amul'],
  tel: ['oil', 'mustard', 'fortune'],
  oil: ['tel', 'mustard', 'fortune'],
  chai: ['tea', 'beverage'],
  biscuit: ['good day', 'parle', 'cookies'],
};

export const CustomerStorefront: React.FC<CustomerStorefrontProps> = ({
  onOpenCart,
  onOpenLiveTracking,
}) => {
  const { 
    products, 
    orders, 
    cart, 
    language, 
    t, 
    activeTrackingOrder,
    addToCart 
  } = useStore();

  const [selectedCategory, setSelectedCategory] = useState<ProductCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Typo-tolerant and synonym-aware search
  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) {
      if (selectedCategory === 'all') return products;
      return products.filter(p => p.category === selectedCategory);
    }

    // Expand search terms with synonyms
    let searchTerms = [q];
    Object.entries(SYNONYMS).forEach(([key, synList]) => {
      if (q.includes(key)) {
        searchTerms = [...searchTerms, ...synList];
      }
    });

    return products.filter(p => {
      if (selectedCategory !== 'all' && p.category !== selectedCategory) {
        return false;
      }

      const matchName = p.name.toLowerCase();
      const matchHindi = (p.hindiName || '').toLowerCase();
      const matchBrand = p.brand.toLowerCase();
      const matchBarcode = p.barcode;

      return searchTerms.some(term => 
        matchName.includes(term) ||
        matchHindi.includes(term) ||
        matchBrand.includes(term) ||
        matchBarcode.includes(term)
      );
    });
  }, [products, selectedCategory, searchQuery]);

  // Find last delivery order for 1-tap "Repeat Last Order"
  const lastOrder = orders.find(o => o.type === 'ONLINE_DELIVERY');

  const handleRepeatOrder = () => {
    if (!lastOrder) return;
    lastOrder.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      if (prod && prod.stock > 0) {
        addToCart(prod, item.quantity);
      }
    });
    onOpenCart();
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Hyperlocal Radius Banner */}
      <div className="bg-gradient-to-r from-emerald-700 via-emerald-600 to-teal-700 text-white rounded-2xl p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-100">
            <span className="w-2 h-2 rounded-full bg-emerald-300 animate-ping"></span>
            <MapPin className="w-4 h-4 text-emerald-200" />
            <span>Delivering to Indiranagar 4th Block, Bengaluru</span>
          </div>
          <h2 className="text-xl md:text-2xl font-bold tracking-tight">
            Order Groceries in 10-15 Minutes
          </h2>
          <p className="text-xs text-emerald-100">
            Sourced directly from verified neighborhood partner: <strong>Sharma General Store</strong>
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          {activeTrackingOrder && (
            <button
              type="button"
              onClick={onOpenLiveTracking}
              className="bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-bold px-4 py-2.5 rounded-xl shadow-xs flex items-center gap-2 transition-colors"
            >
              <Zap className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>Track Active Rider</span>
            </button>
          )}

          {lastOrder && (
            <button
              type="button"
              onClick={handleRepeatOrder}
              className="bg-emerald-800/60 hover:bg-emerald-800 text-white border border-emerald-400/40 text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center gap-1.5 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Repeat Last Order</span>
            </button>
          )}
        </div>
      </div>

      {/* Typo-Tolerant Multilingual Search */}
      <div className="relative max-w-2xl mx-auto">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search by name, Hindi or brand (e.g. 'dhaniya', 'atta', 'maggi', 'amul')..."
          className="w-full pl-11 pr-4 py-3.5 text-sm bg-white border border-slate-300 rounded-xl shadow-xs focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600"
          >
            Clear
          </button>
        )}
      </div>

      {/* Category Pills Slider */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
        {CATEGORIES.map(cat => {
          const isSelected = selectedCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all shrink-0 border ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{language === 'hi' ? cat.hindi : cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Hero Visual Campaign Showcase Card */}
      {selectedCategory === 'all' && !searchQuery && (
        <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-900 text-white aspect-21/9 max-h-64 flex items-center">
          <img
            src="/src/assets/images/basti_hero_groceries_1794047072356.jpg"
            alt="Fresh Groceries Banner"
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-cover opacity-60"
          />
          <div className="relative z-10 p-6 md:p-8 max-w-xl space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
              ⚡ Flash Kirana Deal
            </span>
            <h3 className="text-xl md:text-3xl font-bold tracking-tight">
              Fresh Staples & Dairy Delivered in 10 Mins
            </h3>
            <p className="text-xs text-slate-200">
              No long warehouse trips. Picked directly from the kirana store right down your lane.
            </p>
          </div>
        </div>
      )}

      {/* Product Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900">
            {selectedCategory === 'all' ? 'Neighborhood Essentials' : CATEGORIES.find(c => c.id === selectedCategory)?.label}
            <span className="text-xs text-slate-400 font-normal ml-2">
              ({filteredProducts.length} items available)
            </span>
          </h3>

          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
            <span>Live Inventory Synced with Shopkeeper</span>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-slate-500 space-y-2">
            <ShoppingBag className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="font-semibold text-slate-800">No matching products found</p>
            <p className="text-xs text-slate-500">
              Try searching for &quot;milk&quot;, &quot;atta&quot;, &quot;maggi&quot;, or &quot;oil&quot;
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
