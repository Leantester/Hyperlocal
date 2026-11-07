import React, { useState } from 'react';
import { useStore } from '../../services/storeContext';
import { Product } from '../../types';
import { 
  Scan, 
  CheckCircle2, 
  AlertOctagon, 
  RefreshCw, 
  Plus, 
  Minus, 
  ShieldCheck, 
  BarChart2 
} from 'lucide-react';
import { sounds } from '../../utils/audio';

export const StockAuditModal: React.FC = () => {
  const { products, performStockAudit } = useStore();

  const [auditCounts, setAuditCounts] = useState<Record<string, number>>(() => {
    const initial: Record<string, number> = {};
    products.forEach(p => {
      initial[p.id] = p.stock; // default to current system stock
    });
    return initial;
  });

  const [barcodeInput, setBarcodeInput] = useState('');
  const [auditResult, setAuditResult] = useState<{
    discrepancyCount: number;
    shrinkageValue: number;
    adjustedItems: number;
  } | null>(null);

  const handleBarcodeScan = (e: React.FormEvent) => {
    e.preventDefault();
    const code = barcodeInput.trim();
    if (!code) return;

    const matched = products.find(p => p.barcode === code);
    if (matched) {
      sounds.playBarcodeBeep();
      setAuditCounts(prev => ({
        ...prev,
        [matched.id]: (prev[matched.id] || 0) + 1,
      }));
      setBarcodeInput('');
    } else {
      alert(`Barcode ${code} not in catalog`);
    }
  };

  const handleCountChange = (productId: string, val: number) => {
    setAuditCounts(prev => ({
      ...prev,
      [productId]: Math.max(0, val),
    }));
  };

  const handleFinalizeAudit = () => {
    const payload = Object.entries(auditCounts).map(([productId, count]) => ({
      productId,
      count,
    }));

    const result = performStockAudit(payload);
    setAuditResult(result);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Periodic Physical Shelf Stock Audit</h3>
            <p className="text-xs text-slate-500">
              Count items on physical shelves to reconcile with system counts and flag pilferage/shrinkage.
            </p>
          </div>

          <form onSubmit={handleBarcodeScan} className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative">
              <Scan className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={barcodeInput}
                onChange={e => setBarcodeInput(e.target.value)}
                placeholder="Scan shelf item EAN..."
                className="pl-9 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
              />
            </div>
            <button
              type="submit"
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap"
            >
              +1 Count
            </button>
          </form>
        </div>

        {/* Audit Result banner if finalized */}
        {auditResult && (
          <div className="my-4 p-4 bg-indigo-50 border border-indigo-200 rounded-xl text-xs space-y-2 text-indigo-950">
            <div className="flex items-center gap-2 font-bold text-sm">
              <CheckCircle2 className="w-5 h-5 text-indigo-600" />
              <span>Audit Reconciled & Recorded on Ledger</span>
            </div>
            <div className="grid grid-cols-3 gap-3 pt-2 text-slate-700">
              <div>
                <p className="text-[11px] text-slate-500">Items Adjusted:</p>
                <p className="text-base font-bold text-indigo-700">{auditResult.adjustedItems}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Discrepant Lines:</p>
                <p className="text-base font-bold text-amber-700">{auditResult.discrepancyCount}</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Shrinkage Loss:</p>
                <p className="text-base font-bold text-red-600">₹{auditResult.shrinkageValue}</p>
              </div>
            </div>
          </div>
        )}

        {/* Audit Items Table */}
        <div className="overflow-x-auto mt-4">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-3">Product Name</th>
                <th className="py-2.5 px-3">System Stock</th>
                <th className="py-2.5 px-3">Physical Count (Shelf)</th>
                <th className="py-2.5 px-3">Variance</th>
                <th className="py-2.5 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map(p => {
                const physicalCount = auditCounts[p.id] ?? p.stock;
                const variance = physicalCount - p.stock;

                return (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-slate-900">{p.name}</p>
                      <p className="text-[10px] text-slate-400 font-mono">{p.barcode}</p>
                    </td>

                    <td className="py-2.5 px-3 font-mono font-medium text-slate-700 tabular-nums">
                      {p.stock} {p.unit}
                    </td>

                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleCountChange(p.id, physicalCount - 1)}
                          className="p-1 border border-slate-300 rounded hover:bg-slate-100"
                        >
                          <Minus className="w-3 h-3 text-slate-600" />
                        </button>
                        <input
                          type="number"
                          value={physicalCount}
                          onChange={e => handleCountChange(p.id, Number(e.target.value))}
                          className="w-16 border border-slate-300 rounded px-2 py-1 text-center font-mono font-bold"
                        />
                        <button
                          type="button"
                          onClick={() => handleCountChange(p.id, physicalCount + 1)}
                          className="p-1 border border-slate-300 rounded hover:bg-slate-100"
                        >
                          <Plus className="w-3 h-3 text-slate-600" />
                        </button>
                      </div>
                    </td>

                    <td className="py-2.5 px-3 font-mono font-bold tabular-nums">
                      {variance === 0 ? (
                        <span className="text-emerald-600">0</span>
                      ) : variance > 0 ? (
                        <span className="text-blue-600">+{variance}</span>
                      ) : (
                        <span className="text-red-600">{variance}</span>
                      )}
                    </td>

                    <td className="py-2.5 px-3">
                      {variance === 0 ? (
                        <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-medium">
                          Matched
                        </span>
                      ) : variance < 0 ? (
                        <span className="text-[11px] text-red-700 bg-red-50 px-2 py-0.5 rounded font-medium">
                          Shrinkage (-₹{Math.abs(variance) * p.costPrice})
                        </span>
                      ) : (
                        <span className="text-[11px] text-blue-700 bg-blue-50 px-2 py-0.5 rounded font-medium">
                          Surplus
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-4 pt-3 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={handleFinalizeAudit}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Reconcile Ledger & Update Inventory</span>
          </button>
        </div>
      </div>
    </div>
  );
};
