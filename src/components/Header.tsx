import React from 'react';
import { useStore } from '../services/storeContext';
import { ShoppingBag, Store, User, Globe, Wifi, WifiOff } from 'lucide-react';

interface HeaderProps {
  merchantActiveTab?: string;
  setMerchantActiveTab?: (tab: string) => void;
  onOpenCart?: () => void;
  onOpenLiveTracking?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  merchantActiveTab = 'pos',
  setMerchantActiveTab,
  onOpenCart,
  onOpenLiveTracking,
}) => {
  const {
    roleMode,
    setRoleMode,
    language,
    setLanguage,
    t,
    cart,
    orders,
    isOffline,
    setIsOffline,
    pendingSyncCount,
    activeTrackingOrder,
  } = useStore();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const activeDeliveriesCount = orders.filter(
    o => o.status === 'OUT_FOR_DELIVERY' || o.status === 'PACKED' || o.status === 'RECEIVED'
  ).length;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Brand Wordmark */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#"
            onClick={e => {
              e.preventDefault();
              if (roleMode === 'merchant' && setMerchantActiveTab) {
                setMerchantActiveTab('pos');
              }
            }}
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap"
          >
            {roleMode === 'merchant' ? (
              <span className="flex items-center gap-2">
                <Store className="w-5 h-5 text-indigo-600 inline" />
                <span>KiranaPro <span className="text-xs font-semibold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 ml-1">Vyapar</span></span>
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-emerald-600 inline" />
                <span>Basti Mart <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 ml-1">10-Min Delivery</span></span>
              </span>
            )}
          </a>
        </div>

        {/* Zone 2: Navigation Links */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {roleMode === 'merchant' ? (
            <>
              <button
                type="button"
                onClick={() => setMerchantActiveTab && setMerchantActiveTab('pos')}
                className={`transition-colors whitespace-nowrap shrink-0 hover:text-slate-900 ${
                  merchantActiveTab === 'pos' ? 'text-indigo-600 font-semibold' : ''
                }`}
              >
                {t('posBilling')}
              </button>
              <button
                type="button"
                onClick={() => setMerchantActiveTab && setMerchantActiveTab('inventory')}
                className={`transition-colors whitespace-nowrap shrink-0 hover:text-slate-900 ${
                  merchantActiveTab === 'inventory' ? 'text-indigo-600 font-semibold' : ''
                }`}
              >
                {t('inventory')}
              </button>
              <button
                type="button"
                onClick={() => setMerchantActiveTab && setMerchantActiveTab('reorder')}
                className={`transition-colors whitespace-nowrap shrink-0 hover:text-slate-900 ${
                  merchantActiveTab === 'reorder' ? 'text-indigo-600 font-semibold' : ''
                }`}
              >
                {t('predictiveReorder')}
              </button>
              <button
                type="button"
                onClick={() => setMerchantActiveTab && setMerchantActiveTab('udhaar')}
                className={`transition-colors whitespace-nowrap shrink-0 hover:text-slate-900 ${
                  merchantActiveTab === 'udhaar' ? 'text-indigo-600 font-semibold' : ''
                }`}
              >
                {t('udhaarKhata')}
              </button>
              <button
                type="button"
                onClick={() => setMerchantActiveTab && setMerchantActiveTab('reports')}
                className={`transition-colors whitespace-nowrap shrink-0 hover:text-slate-900 ${
                  merchantActiveTab === 'reports' ? 'text-indigo-600 font-semibold' : ''
                }`}
              >
                {t('reports')}
              </button>
            </>
          ) : (
            <>
              <span className="text-slate-500 text-xs hidden lg:inline">
                📍 Indiranagar 4th Block · <span className="text-emerald-600 font-medium">10-15 mins</span>
              </span>
              {activeTrackingOrder && (
                <button
                  type="button"
                  onClick={onOpenLiveTracking}
                  className="text-xs text-indigo-700 bg-indigo-50 hover:bg-indigo-100 px-3 py-1.5 rounded-md font-medium transition-colors whitespace-nowrap"
                >
                  ⚡ Live Track Rider ({activeTrackingOrder.orderNumber})
                </button>
              )}
            </>
          )}
        </nav>

        {/* Zone 3: Primary Actions, Role Switcher & Utilities */}
        <div className="flex items-center gap-3 shrink-0">
          {/* Language Selector */}
          <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-md text-xs">
            <Globe className="w-3.5 h-3.5 text-slate-500 ml-1.5" />
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-2 py-1 rounded transition-colors ${
                language === 'en' ? 'bg-white font-semibold text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('hi')}
              className={`px-2 py-1 rounded transition-colors ${
                language === 'hi' ? 'bg-white font-semibold text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              हिंदी
            </button>
            <button
              type="button"
              onClick={() => setLanguage('mr')}
              className={`px-2 py-1 rounded transition-colors ${
                language === 'mr' ? 'bg-white font-semibold text-slate-900 shadow-xs' : 'text-slate-600'
              }`}
            >
              मराठी
            </button>
          </div>

          {/* Offline Simulation Toggle */}
          <button
            type="button"
            title={isOffline ? `Offline mode (${pendingSyncCount} queued events)` : 'Connected to cloud live'}
            onClick={() => setIsOffline(!isOffline)}
            className={`flex items-center gap-1.5 text-xs px-2.5 py-1.5 rounded-md transition-colors ${
              isOffline
                ? 'bg-amber-100 text-amber-900 font-medium'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {isOffline ? <WifiOff className="w-3.5 h-3.5 text-amber-700" /> : <Wifi className="w-3.5 h-3.5 text-emerald-600" />}
            <span className="hidden sm:inline">{isOffline ? `Offline (${pendingSyncCount})` : 'Online'}</span>
          </button>

          {/* Customer Cart Button (when in customer mode) */}
          {roleMode === 'customer' && (
            <button
              type="button"
              onClick={onOpenCart}
              className="relative flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{t('cart')}</span>
              {totalCartCount > 0 && (
                <span className="bg-white text-emerald-700 text-xs px-1.5 py-0.2 rounded-full font-bold ml-0.5">
                  {totalCartCount}
                </span>
              )}
            </button>
          )}

          {/* Role Mode Switcher CTA */}
          <button
            type="button"
            onClick={() => setRoleMode(roleMode === 'merchant' ? 'customer' : 'merchant')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap shadow-xs ${
              roleMode === 'merchant'
                ? 'bg-slate-900 hover:bg-slate-800 text-white'
                : 'bg-indigo-600 hover:bg-indigo-700 text-white'
            }`}
          >
            {roleMode === 'merchant' ? (
              <>
                <ShoppingBag className="w-4 h-4" />
                <span>Open Customer App</span>
              </>
            ) : (
              <>
                <Store className="w-4 h-4" />
                <span>Open Merchant Vyapar</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
