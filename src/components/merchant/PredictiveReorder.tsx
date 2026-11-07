import React, { useState } from 'react';
import { useStore } from '../../services/storeContext';
import { Product, Supplier } from '../../types';
import { 
  TrendingDown, 
  Share2, 
  Truck, 
  CheckCircle2, 
  Calendar, 
  PackageCheck, 
  Clock, 
  PhoneCall, 
  ExternalLink 
} from 'lucide-react';

export const PredictiveReorder: React.FC = () => {
  const { 
    products, 
    suppliers, 
    addProductStock, 
    reorderWhatsAppMessage 
  } = useStore();

  const [selectedSupplierId, setSelectedSupplierId] = useState<string>('all');
  const [poSentSuccess, setPoSentSuccess] = useState<string | null>(null);

  // Group and calculate replenishment metrics
  const analyzedProducts = products.map(product => {
    const dailyVelocity = product.salesVelocityDaily || 2;
    const leadDays = product.supplierLeadDays || 2;
    const safetyStock = product.minStockAlert || 5;
    const daysOfStockLeft = product.stock > 0 ? Math.round((product.stock / dailyVelocity) * 10) / 10 : 0;
    const reorderQuantity = Math.max(0, Math.ceil((dailyVelocity * leadDays + safetyStock) - product.stock));
    const urgency = 
      product.stock === 0 ? 'CRITICAL' : 
      daysOfStockLeft <= leadDays ? 'HIGH' : 
      daysOfStockLeft <= leadDays * 1.5 ? 'MEDIUM' : 'NORMAL';

    return {
      product,
      dailyVelocity,
      leadDays,
      safetyStock,
      daysOfStockLeft,
      reorderQuantity,
      urgency,
      estimatedPurchaseCost: reorderQuantity * product.costPrice,
    };
  });

  const needsReorder = analyzedProducts.filter(item => item.reorderQuantity > 0);

  const filteredItems = selectedSupplierId === 'all'
    ? needsReorder
    : needsReorder.filter(item => item.product.supplierId === selectedSupplierId);

  const totalReorderCost = filteredItems.reduce((acc, item) => acc + item.estimatedPurchaseCost, 0);

  const handleSimulateInwardArrival = (product: Product, quantity: number) => {
    addProductStock(
      product.id,
      quantity,
      `PO-REC-${new Date().toISOString().slice(5, 10)}`,
      product.expiryDate
    );
    setPoSentSuccess(`Received ${quantity} units of ${product.name} into inventory.`);
    setTimeout(() => setPoSentSuccess(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Header Metric Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Items Requiring Reorder</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{needsReorder.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Based on velocity × lead days</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Critical Stock-Outs</p>
          <p className="text-2xl font-bold text-red-600 mt-1 tabular-nums">
            {needsReorder.filter(i => i.urgency === 'CRITICAL' || i.urgency === 'HIGH').length}
          </p>
          <p className="text-[11px] text-red-500 mt-0.5">Will exhaust before delivery</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Active Suppliers</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">{suppliers.length}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Direct WhatsApp dispatch</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Estimated PO Cost</p>
          <p className="text-2xl font-bold text-indigo-700 mt-1 tabular-nums">₹{totalReorderCost.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">Wholesale working capital</p>
        </div>
      </div>

      {poSentSuccess && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-lg text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>{poSentSuccess}</span>
          </div>
          <button type="button" onClick={() => setPoSentSuccess(null)} className="text-emerald-600 font-bold">
            ✕
          </button>
        </div>
      )}

      {/* Supplier Filter & Reorder Engine Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Predictive Replenishment Recommendations</h3>
            <p className="text-xs text-slate-500">
              Formula: (Daily Sales Velocity × Supplier Lead Days) + Safety Buffer - Current Physical Count
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">Filter Distributor:</span>
            <select
              value={selectedSupplierId}
              onChange={e => setSelectedSupplierId(e.target.value)}
              className="text-xs border border-slate-300 rounded-lg px-3 py-1.5 bg-white text-slate-700 focus:outline-none"
            >
              <option value="all">All Distributors ({suppliers.length})</option>
              {suppliers.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.leadTimeDays}d lead)
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Item & Brand</th>
                <th className="py-3 px-3">Current Stock</th>
                <th className="py-3 px-3">Daily Velocity</th>
                <th className="py-3 px-3">Stock Runout</th>
                <th className="py-3 px-3">Suggested Reorder</th>
                <th className="py-3 px-3">Wholesale PO Cost</th>
                <th className="py-3 px-4 text-right">Instant Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    All inventory levels are currently above reorder thresholds!
                  </td>
                </tr>
              ) : (
                filteredItems.map(({ product, dailyVelocity, leadDays, daysOfStockLeft, reorderQuantity, urgency, estimatedPurchaseCost }) => {
                  const supplier = suppliers.find(s => s.id === product.supplierId) || suppliers[0];

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div>
                          <p className="font-semibold text-slate-900">{product.name}</p>
                          <p className="text-[11px] text-slate-500">
                            Distributor: <strong>{supplier.name}</strong> · Lead: {leadDays} days
                          </p>
                        </div>
                      </td>

                      <td className="py-3 px-3 tabular-nums">
                        <span className={`font-bold ${product.stock === 0 ? 'text-red-600' : product.stock <= product.minStockAlert ? 'text-amber-600' : 'text-slate-800'}`}>
                          {product.stock} {product.unit}
                        </span>
                      </td>

                      <td className="py-3 px-3 tabular-nums text-slate-700">
                        {dailyVelocity} units/day
                      </td>

                      <td className="py-3 px-3 tabular-nums">
                        <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                          urgency === 'CRITICAL' ? 'bg-red-100 text-red-800' :
                          urgency === 'HIGH' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'
                        }`}>
                          {daysOfStockLeft} days left
                        </span>
                      </td>

                      <td className="py-3 px-3 tabular-nums">
                        <span className="font-bold text-indigo-700 text-sm">
                          +{reorderQuantity} units
                        </span>
                      </td>

                      <td className="py-3 px-3 tabular-nums font-semibold text-slate-900">
                        ₹{estimatedPurchaseCost}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <a
                            href={reorderWhatsAppMessage(product, reorderQuantity)}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-3 py-1.5 rounded text-[11px] flex items-center gap-1.5 transition-colors"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            <span>WhatsApp PO</span>
                          </a>

                          <button
                            type="button"
                            onClick={() => handleSimulateInwardArrival(product, reorderQuantity)}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors"
                            title="Mark PO as arrived and stock-in"
                          >
                            Mark Arrived
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
