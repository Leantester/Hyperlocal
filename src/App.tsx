import React, { useState } from 'react';
import { StoreProvider, useStore } from './services/storeContext';
import { Header } from './components/Header';
import { MerchantDashboard } from './components/merchant/MerchantDashboard';
import { CustomerStorefront } from './components/customer/CustomerStorefront';
import { CartDrawer } from './components/customer/CartDrawer';
import { LiveOrderTracker } from './components/customer/LiveOrderTracker';
import { 
  Store, 
  ShoppingBag, 
  ShieldCheck, 
  WifiOff, 
  Zap, 
  HelpCircle,
  Truck,
  RotateCcw
} from 'lucide-react';

function AppContent() {
  const { 
    roleMode, 
    setRoleMode, 
    activeTrackingOrder, 
    isOffline, 
    pendingSyncCount 
  } = useStore();

  const [merchantTab, setMerchantTab] = useState('pos');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isTrackingOpen, setIsTrackingOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans selection:bg-emerald-500 selection:text-white">
      {/* Offline Mode Banner */}
      {isOffline && (
        <div className="bg-amber-600 text-white text-xs px-4 py-2 text-center font-medium flex items-center justify-center gap-2 shadow-xs">
          <WifiOff className="w-3.5 h-3.5" />
          <span>
            Offline-First Mode Active — {pendingSyncCount} inventory movements queued locally. Will auto-sync when network reconnects.
          </span>
        </div>
      )}

      {/* Main Top Bar Contract Header */}
      <Header
        merchantActiveTab={merchantTab}
        setMerchantActiveTab={setMerchantTab}
        onOpenCart={() => setIsCartOpen(true)}
        onOpenLiveTracking={() => setIsTrackingOpen(true)}
      />

      {/* Main Body: Switches between Merchant Vyapar Hub and Customer Storefront */}
      <main className="flex-1 pb-16">
        {roleMode === 'merchant' ? (
          <MerchantDashboard
            activeTab={merchantTab}
            setActiveTab={setMerchantTab}
          />
        ) : (
          <CustomerStorefront
            onOpenCart={() => setIsCartOpen(true)}
            onOpenLiveTracking={() => setIsTrackingOpen(true)}
          />
        )}
      </main>

      {/* Customer Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onOrderPlaced={() => setIsTrackingOpen(true)}
      />

      {/* Live Delivery Rider Tracking Modal */}
      {isTrackingOpen && (
        <LiveOrderTracker
          order={activeTrackingOrder}
          onClose={() => setIsTrackingOpen(false)}
        />
      )}

      {/* Persistent Floating Role Mode Switcher for seamless UX testing */}
      <div className="fixed bottom-4 right-4 z-40">
        <button
          type="button"
          onClick={() => setRoleMode(roleMode === 'merchant' ? 'customer' : 'merchant')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-bold text-white shadow-lg transition-transform hover:scale-105 ${
            roleMode === 'merchant'
              ? 'bg-emerald-600 hover:bg-emerald-700'
              : 'bg-indigo-600 hover:bg-indigo-700'
          }`}
        >
          {roleMode === 'merchant' ? (
            <>
              <ShoppingBag className="w-4 h-4" />
              <span>Test Customer App (10-Min Store)</span>
            </>
          ) : (
            <>
              <Store className="w-4 h-4" />
              <span>Back to Merchant Vyapar Hub</span>
            </>
          )}
        </button>
      </div>

      {/* Clean Minimal Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p>
            KiranaPro & Basti Mart · Hyperlocal Commerce Engine for Neighborhood Stores.
          </p>
          <div className="flex items-center gap-4 text-slate-600">
            <span>GST-Compliant Invoicing</span>
            <span>·</span>
            <span>ONDC Beckn Protocol</span>
            <span>·</span>
            <span>Offline-First Ledger</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
