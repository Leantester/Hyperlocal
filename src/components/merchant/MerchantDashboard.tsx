import React, { useState } from 'react';
import { useStore } from '../../services/storeContext';
import { PosBilling } from './PosBilling';
import { InventoryManager } from './InventoryManager';
import { PredictiveReorder } from './PredictiveReorder';
import { UdhaarLedger } from './UdhaarLedger';
import { VoiceAndOcrModal } from './VoiceAndOcrModal';
import { StockAuditModal } from './StockAuditModal';
import { GstAnalyticsReport } from './GstAnalyticsReport';
import { OndcSyncModal } from './OndcSyncModal';
import { 
  Scan, 
  Package, 
  TrendingUp, 
  BookOpen, 
  Mic, 
  ClipboardCheck, 
  BarChart3, 
  Globe2 
} from 'lucide-react';

interface MerchantDashboardProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const MerchantDashboard: React.FC<MerchantDashboardProps> = ({
  activeTab,
  setActiveTab,
}) => {
  const { t, products, orders, udhaarCustomers } = useStore();

  const lowStockCount = products.filter(p => p.stock <= p.minStockAlert).length;
  const pendingOrdersCount = orders.filter(o => o.status === 'RECEIVED' || o.status === 'PACKED').length;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
      {/* Sub-Header Tabs & Quick Alerts */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-3 rounded-xl border border-slate-200 shadow-xs">
        <div className="flex items-center gap-1.5 overflow-x-auto w-full md:w-auto pb-1 md:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setActiveTab('pos')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'pos'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Scan className="w-3.5 h-3.5" />
            <span>{t('posBilling')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('inventory')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'inventory'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>{t('inventory')}</span>
            {lowStockCount > 0 && (
              <span className="bg-amber-100 text-amber-800 text-[10px] px-1.5 py-0.2 rounded-full font-bold ml-1">
                {lowStockCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reorder')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'reorder'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>{t('predictiveReorder')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('udhaar')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'udhaar'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>{t('udhaarKhata')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('voice_ocr')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'voice_ocr'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Mic className="w-3.5 h-3.5" />
            <span>{t('aiVoiceOcr')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stock_audit')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'stock_audit'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ClipboardCheck className="w-3.5 h-3.5" />
            <span>{t('stockAudit')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('reports')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'reports'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>{t('reports')}</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('ondc')}
            className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              activeTab === 'ondc'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Globe2 className="w-3.5 h-3.5" />
            <span>ONDC</span>
          </button>
        </div>

        {/* Live Incoming Order Banner Alert */}
        {pendingOrdersCount > 0 && (
          <div className="flex items-center gap-2 text-xs bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1.5 rounded-lg shrink-0">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="font-semibold">{pendingOrdersCount} Online Delivery Order to Pack</span>
          </div>
        )}
      </div>

      {/* Render Active Merchant Tab */}
      {activeTab === 'pos' && <PosBilling />}
      {activeTab === 'inventory' && <InventoryManager />}
      {activeTab === 'reorder' && <PredictiveReorder />}
      {activeTab === 'udhaar' && <UdhaarLedger />}
      {activeTab === 'voice_ocr' && <VoiceAndOcrModal />}
      {activeTab === 'stock_audit' && <StockAuditModal />}
      {activeTab === 'reports' && <GstAnalyticsReport />}
      {activeTab === 'ondc' && <OndcSyncModal />}
    </div>
  );
};
