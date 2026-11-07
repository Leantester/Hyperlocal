import React, { useState } from 'react';
import { useStore } from '../../services/storeContext';
import { 
  DollarSign, 
  TrendingUp, 
  Percent, 
  FileSpreadsheet, 
  Calendar, 
  AlertCircle, 
  ArrowUpRight 
} from 'lucide-react';

export const GstAnalyticsReport: React.FC = () => {
  const { products, orders, inventoryMovements } = useStore();

  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month'>('today');

  // Compute metrics from orders and product costs
  const totalSalesRevenue = orders.reduce((acc, o) => acc + o.total, 0);
  const totalGstCollected = orders.reduce((acc, o) => acc + o.taxGst, 0);
  const totalOrdersCount = orders.length;

  // Approximate gross profit: selling price minus cost price
  let totalProfit = 0;
  orders.forEach(order => {
    order.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      const cost = prod ? prod.costPrice : item.price * 0.8;
      totalProfit += (item.price - cost) * item.quantity;
    });
  });

  const overallProfitMargin = totalSalesRevenue > 0 ? Math.round((totalProfit / totalSalesRevenue) * 100) : 0;

  // Fast-moving vs Dead/Slow stock
  const sortedByVelocity = [...products].sort((a, b) => (b.salesVelocityDaily || 0) - (a.salesVelocityDaily || 0));
  const topMoving = sortedByVelocity.slice(0, 4);
  const deadStock = sortedByVelocity.slice(-4).reverse();

  // GST HSN Summary Breakdown
  const gstHsnBreakdown: Record<string, { hsn: string; rate: number; taxable: number; tax: number }> = {};
  products.forEach(p => {
    const key = `${p.hsnCode}-${p.gstRate}`;
    if (!gstHsnBreakdown[key]) {
      gstHsnBreakdown[key] = { hsn: p.hsnCode, rate: p.gstRate, taxable: 0, tax: 0 };
    }
  });

  orders.forEach(o => {
    o.items.forEach(item => {
      const prod = products.find(p => p.id === item.productId);
      if (prod) {
        const key = `${prod.hsnCode}-${prod.gstRate}`;
        const itemTotal = item.price * item.quantity;
        const taxRate = prod.gstRate / 100;
        const taxVal = (itemTotal * taxRate) / (1 + taxRate);
        const taxableVal = itemTotal - taxVal;

        if (gstHsnBreakdown[key]) {
          gstHsnBreakdown[key].taxable += taxableVal;
          gstHsnBreakdown[key].tax += taxVal;
        }
      }
    });
  });

  return (
    <div className="space-y-6">
      {/* Metric Highlights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Gross Sales Revenue</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            ₹{totalSalesRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">{totalOrdersCount} Completed Transactions</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Estimated Gross Profit</p>
          <p className="text-2xl font-bold text-emerald-700 mt-1 tabular-nums">
            ₹{Math.round(totalProfit).toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-emerald-600 mt-0.5">Average Margin: {overallProfitMargin}%</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Total GST Collected</p>
          <p className="text-2xl font-bold text-indigo-700 mt-1 tabular-nums">
            ₹{Math.round(totalGstCollected).toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">B2C Local Kirana Turnover</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Inventory Asset Value</p>
          <p className="text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            ₹{products.reduce((acc, p) => acc + p.stock * p.costPrice, 0).toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Wholesale cost base on shelves</p>
        </div>
      </div>

      {/* Top Velocity vs Dead Stock Split */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Fast Moving Items */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span>Fast Moving / Star Items</span>
            <span className="text-[11px] font-normal text-emerald-600">High Turnover</span>
          </h4>
          <div className="divide-y divide-slate-100">
            {topMoving.map(item => (
              <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Margin: ₹{item.sellingPrice - item.costPrice} ({Math.round(((item.sellingPrice - item.costPrice) / item.sellingPrice) * 100)}%)
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <span className="font-bold text-slate-900">{item.salesVelocityDaily} units/day</span>
                  <p className="text-[10px] text-slate-500">Stock: {item.stock}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Dead Stock / Slow Movers */}
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center justify-between">
            <span>Slow Moving / Dead Stock Risk</span>
            <span className="text-[11px] font-normal text-amber-600">Discount Suggested</span>
          </h4>
          <div className="divide-y divide-slate-100">
            {deadStock.map(item => (
              <div key={item.id} className="py-2.5 flex items-center justify-between text-xs">
                <div>
                  <p className="font-semibold text-slate-900">{item.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Locked Capital: ₹{item.stock * item.costPrice}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <span className="font-semibold text-amber-700">{item.salesVelocityDaily} units/day</span>
                  <p className="text-[10px] text-slate-400">Exp: {item.expiryDate}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* GST HSN Summary Table */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h4 className="text-sm font-bold text-slate-900">GST Filing-Ready Summary (GSTR-1 / GSTR-3B)</h4>
            <p className="text-xs text-slate-500">B2C Small Invoices grouped by HSN Chapter & Tax Slab</p>
          </div>
          <button
            type="button"
            onClick={() => alert('GST Report Exported as CSV for Tally / ClearTax!')}
            className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center gap-1.5 transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">HSN Code</th>
                <th className="py-3 px-3">Tax Slab</th>
                <th className="py-3 px-3">Taxable Value</th>
                <th className="py-3 px-3">CGST Amount</th>
                <th className="py-3 px-3">SGST Amount</th>
                <th className="py-3 px-4 text-right">Total Invoice Value</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {Object.values(gstHsnBreakdown).map((entry, idx) => {
                const cgst = entry.tax / 2;
                const sgst = entry.tax / 2;
                const total = entry.taxable + entry.tax;

                return (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="py-3 px-4 font-mono font-semibold text-slate-900">
                      {entry.hsn}
                    </td>
                    <td className="py-3 px-3 font-medium">
                      {entry.rate}%
                    </td>
                    <td className="py-3 px-3 tabular-nums">
                      ₹{Math.round(entry.taxable)}
                    </td>
                    <td className="py-3 px-3 tabular-nums text-slate-600">
                      ₹{Math.round(cgst * 10) / 10} ({entry.rate / 2}%)
                    </td>
                    <td className="py-3 px-3 tabular-nums text-slate-600">
                      ₹{Math.round(sgst * 10) / 10} ({entry.rate / 2}%)
                    </td>
                    <td className="py-3 px-4 text-right font-bold text-slate-900 tabular-nums">
                      ₹{Math.round(total)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
