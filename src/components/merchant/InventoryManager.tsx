import React, { useState } from 'react';
import { useStore } from '../../services/storeContext';
import { Product } from '../../types';
import { 
  Package, 
  AlertTriangle, 
  Clock, 
  Plus, 
  ArrowUpRight, 
  TrendingUp, 
  History, 
  Search, 
  Share2, 
  CheckCircle,
  Percent,
  SlidersHorizontal
} from 'lucide-react';

export const InventoryManager: React.FC = () => {
  const { 
    products, 
    inventoryMovements, 
    addProductStock, 
    createProduct, 
    toggleOndc, 
    reorderWhatsAppMessage 
  } = useStore();

  const [search, setSearch] = useState('');
  const [filterMode, setFilterMode] = useState<'all' | 'low_stock' | 'expiring_soon' | 'ondc'>('all');
  const [selectedProductForHistory, setSelectedProductForHistory] = useState<Product | null>(null);
  const [selectedProductForInward, setSelectedProductForInward] = useState<Product | null>(null);
  const [inwardQuantity, setInwardQuantity] = useState<number>(10);
  const [inwardBatch, setInwardBatch] = useState<string>('');
  const [inwardExpiry, setInwardExpiry] = useState<string>('');
  const [showAddProductModal, setShowAddProductModal] = useState<boolean>(false);

  // New product form states
  const [newName, setNewName] = useState('');
  const [newBarcode, setNewBarcode] = useState('');
  const [newMrp, setNewMrp] = useState(100);
  const [newCost, setNewCost] = useState(80);
  const [newStock, setNewStock] = useState(20);
  const [newUnit, setNewUnit] = useState('1 unit');
  const [newCategory, setNewCategory] = useState<any>('staples_atta');
  const [newHsn, setNewHsn] = useState('2106');
  const [newGst, setNewGst] = useState(5);

  const today = new Date();
  const next7Days = new Date(today.getTime() + 7 * 86400000);

  // Calculate items expiring within 14 days
  const expiringItems = products.filter(p => {
    if (!p.expiryDate) return false;
    const exp = new Date(p.expiryDate);
    return exp <= next7Days;
  });

  // Calculate items below safety stock
  const lowStockItems = products.filter(p => p.stock <= p.minStockAlert);

  const filteredProducts = products.filter(p => {
    const matchesSearch = 
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.barcode.includes(search) ||
      p.brand.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;

    if (filterMode === 'low_stock') return p.stock <= p.minStockAlert;
    if (filterMode === 'expiring_soon') {
      const exp = new Date(p.expiryDate);
      return exp <= next7Days;
    }
    if (filterMode === 'ondc') return p.ondcEnabled;
    return true;
  });

  const handleStockInwardSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductForInward) return;

    addProductStock(
      selectedProductForInward.id,
      Number(inwardQuantity),
      inwardBatch || selectedProductForInward.batchNo,
      inwardExpiry || selectedProductForInward.expiryDate
    );

    setSelectedProductForInward(null);
  };

  const handleCreateProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    createProduct({
      name: newName,
      barcode: newBarcode || `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      mrp: Number(newMrp),
      sellingPrice: Number(newMrp),
      costPrice: Number(newCost),
      stock: Number(newStock),
      unit: newUnit,
      category: newCategory,
      hsnCode: newHsn,
      gstRate: Number(newGst),
    });
    setShowAddProductModal(false);
    setNewName('');
    setNewBarcode('');
  };

  return (
    <div className="space-y-6">
      {/* Alert Banners: Shelf-Life Expiry & Replenishment Warnings */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-amber-800 text-xs font-semibold">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>Expiry Risk Alerts</span>
            </div>
            <p className="text-xl font-bold text-amber-950 tabular-nums">
              {expiringItems.length} Products
            </p>
            <p className="text-[11px] text-amber-700">Expiring in next 7-14 days</p>
          </div>
          <button
            type="button"
            onClick={() => setFilterMode('expiring_soon')}
            className="text-xs bg-white text-amber-800 border border-amber-300 font-medium px-3 py-1.5 rounded-lg hover:bg-amber-100 transition-colors"
          >
            Review Items
          </button>
        </div>

        <div className="bg-red-50 border border-red-200 rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-red-800 text-xs font-semibold">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span>Low-Stock Alerts</span>
            </div>
            <p className="text-xl font-bold text-red-950 tabular-nums">
              {lowStockItems.length} Items Below Reorder
            </p>
            <p className="text-[11px] text-red-700">Daily velocity × lead time warning</p>
          </div>
          <button
            type="button"
            onClick={() => setFilterMode('low_stock')}
            className="text-xs bg-white text-red-800 border border-red-300 font-medium px-3 py-1.5 rounded-lg hover:bg-red-100 transition-colors"
          >
            View Needed
          </button>
        </div>

        <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 flex items-center justify-between">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-indigo-800 text-xs font-semibold">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <span>ONDC Network Sync</span>
            </div>
            <p className="text-xl font-bold text-indigo-950 tabular-nums">
              {products.filter(p => p.ondcEnabled).length} / {products.length} Synced
            </p>
            <p className="text-[11px] text-indigo-700">Live on Buyer Apps (Paytm, etc.)</p>
          </div>
          <button
            type="button"
            onClick={() => setFilterMode('ondc')}
            className="text-xs bg-white text-indigo-800 border border-indigo-300 font-medium px-3 py-1.5 rounded-lg hover:bg-indigo-100 transition-colors"
          >
            Manage Feed
          </button>
        </div>
      </div>

      {/* Main Stock Table Header & Controls */}
      <div className="bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 w-full md:w-auto flex-1 max-w-md">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search products by title, barcode, brand..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg text-xs">
              <button
                type="button"
                onClick={() => setFilterMode('all')}
                className={`px-3 py-1 rounded font-medium transition-colors ${
                  filterMode === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                All ({products.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('low_stock')}
                className={`px-3 py-1 rounded font-medium transition-colors ${
                  filterMode === 'low_stock' ? 'bg-white text-red-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Low Stock ({lowStockItems.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('expiring_soon')}
                className={`px-3 py-1 rounded font-medium transition-colors ${
                  filterMode === 'expiring_soon' ? 'bg-white text-amber-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                Expiring ({expiringItems.length})
              </button>
              <button
                type="button"
                onClick={() => setFilterMode('ondc')}
                className={`px-3 py-1 rounded font-medium transition-colors ${
                  filterMode === 'ondc' ? 'bg-white text-indigo-700 shadow-xs' : 'text-slate-600'
                }`}
              >
                ONDC
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowAddProductModal(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3.5 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Custom Product</span>
            </button>
          </div>
        </div>

        {/* Product Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-4">Item & EAN Barcode</th>
                <th className="py-3 px-3">Batch & Expiry</th>
                <th className="py-3 px-3">Rates (Cost/Sell)</th>
                <th className="py-3 px-3">Physical Stock</th>
                <th className="py-3 px-3">Velocity & Safety</th>
                <th className="py-3 px-3">ONDC</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.map(product => {
                const isLow = product.stock <= product.minStockAlert;
                const isExpiring = new Date(product.expiryDate) <= next7Days;
                const dailyVelocity = product.salesVelocityDaily || 2;
                const leadDays = product.supplierLeadDays || 2;
                const recommendedReorder = Math.max(0, (dailyVelocity * leadDays + product.minStockAlert) - product.stock);

                return (
                  <tr key={product.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt={product.name}
                          referrerPolicy="no-referrer"
                          className="w-10 h-10 rounded-md object-cover border border-slate-200 shrink-0 bg-slate-100"
                        />
                        <div>
                          <p className="font-semibold text-slate-900 line-clamp-1">{product.name}</p>
                          <div className="flex items-center gap-2 text-[11px] text-slate-500 font-mono">
                            <span>{product.barcode}</span>
                            <span>·</span>
                            <span>{product.unit}</span>
                            <span>·</span>
                            <span>HSN {product.hsnCode} (GST {product.gstRate}%)</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <div className="space-y-0.5">
                        <span className="font-mono text-[11px] text-slate-700 block">{product.batchNo}</span>
                        <span className={`text-[11px] font-medium ${isExpiring ? 'text-amber-700 font-semibold' : 'text-slate-500'}`}>
                          {product.expiryDate} {isExpiring && '(Soon)'}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-3 tabular-nums">
                      <div className="space-y-0.5 text-[11px]">
                        <p className="text-slate-600">Cost: <strong>₹{product.costPrice}</strong></p>
                        <p className="text-slate-900">Sell: <strong>₹{product.sellingPrice}</strong> <span className="text-slate-400 line-through">₹{product.mrp}</span></p>
                      </div>
                    </td>

                    <td className="py-3 px-3 tabular-nums">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-bold ${isLow ? 'text-red-600' : 'text-slate-900'}`}>
                          {product.stock}
                        </span>
                        {isLow && (
                          <span className="text-[10px] bg-red-100 text-red-800 px-1.5 py-0.5 rounded font-semibold">
                            Low
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3 tabular-nums">
                      <div className="text-[11px] space-y-0.5 text-slate-600">
                        <p>{dailyVelocity}/day · {leadDays}d lead</p>
                        {recommendedReorder > 0 ? (
                          <span className="text-amber-700 font-semibold">Reorder: +{recommendedReorder}</span>
                        ) : (
                          <span className="text-emerald-700 font-medium">Stock Healthy</span>
                        )}
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => toggleOndc(product.id)}
                        className={`text-[10px] font-semibold px-2 py-1 rounded transition-colors ${
                          product.ondcEnabled 
                            ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' 
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        {product.ondcEnabled ? 'Synced' : 'Disabled'}
                      </button>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedProductForInward(product);
                            setInwardBatch(product.batchNo);
                            setInwardExpiry(product.expiryDate);
                          }}
                          className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-2.5 py-1 rounded font-medium text-[11px] transition-colors"
                        >
                          + Stock In
                        </button>
                        <a
                          href={reorderWhatsAppMessage(product, recommendedReorder > 0 ? recommendedReorder : 20)}
                          target="_blank"
                          rel="noreferrer"
                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded font-medium text-[11px] flex items-center gap-1 transition-colors"
                          title="Send pre-filled WhatsApp PO to distributor"
                        >
                          <Share2 className="w-3 h-3 text-emerald-600" />
                          <span>WhatsApp PO</span>
                        </a>
                        <button
                          type="button"
                          onClick={() => setSelectedProductForHistory(product)}
                          className="text-slate-400 hover:text-slate-700 p-1"
                          title="View Ledger Audit Movements"
                        >
                          <History className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Stock Inward Modal */}
      {selectedProductForInward && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                Inward Stock Entry: {selectedProductForInward.name}
              </h3>
              <button
                type="button"
                onClick={() => setSelectedProductForInward(null)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleStockInwardSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">
                  Quantity Received (Units):
                </label>
                <input
                  type="number"
                  min="1"
                  value={inwardQuantity}
                  onChange={e => setInwardQuantity(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded px-3 py-2 font-mono text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Batch Number:</label>
                  <input
                    type="text"
                    value={inwardBatch}
                    onChange={e => setInwardBatch(e.target.value)}
                    placeholder="e.g. BAT-2026-X01"
                    className="w-full border border-slate-300 rounded px-3 py-2 font-mono"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Expiry Date:</label>
                  <input
                    type="date"
                    value={inwardExpiry}
                    onChange={e => setInwardExpiry(e.target.value)}
                    className="w-full border border-slate-300 rounded px-3 py-2 font-mono"
                    required
                  />
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded border border-slate-200 text-slate-600 space-y-1">
                <p>Current Stock: <strong>{selectedProductForInward.stock} units</strong></p>
                <p>New Balance After Inward: <strong className="text-emerald-700">{selectedProductForInward.stock + inwardQuantity} units</strong></p>
                <p className="text-[11px] text-slate-400">
                  This transaction will be recorded on the tamper-evident inventory movement ledger.
                </p>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedProductForInward(null)}
                  className="px-3 py-2 border border-slate-300 rounded text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded"
                >
                  Confirm Inward Entry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Movement Ledger Audit Drawer / Modal */}
      {selectedProductForHistory && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full p-5 space-y-4 max-h-[85vh] flex flex-col">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Event Movement Ledger: {selectedProductForHistory.name}
                </h3>
                <p className="text-[11px] text-slate-500 font-mono">
                  EAN: {selectedProductForHistory.barcode} · Current Balance: {selectedProductForHistory.stock} units
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedProductForHistory(null)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕ Close
              </button>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-slate-100 pr-1 text-xs">
              {inventoryMovements.filter(m => m.productId === selectedProductForHistory.id).length === 0 ? (
                <div className="py-8 text-center text-slate-400">
                  No movement events recorded yet.
                </div>
              ) : (
                inventoryMovements
                  .filter(m => m.productId === selectedProductForHistory.id)
                  .map(movement => (
                    <div key={movement.id} className="py-2.5 flex items-start justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`font-semibold ${movement.quantityChange > 0 ? 'text-emerald-700' : 'text-slate-900'}`}>
                            {movement.type.replace(/_/g, ' ')}
                          </span>
                          <span className="text-[10px] text-slate-400 font-mono">
                            {new Date(movement.timestamp).toLocaleString('en-IN')}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-0.5">{movement.note || 'Regular operation'}</p>
                        <p className="text-[11px] text-slate-400 font-mono">
                          Operator: {movement.operator} {movement.referenceId && `· Ref: ${movement.referenceId}`}
                        </p>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <span className={`text-sm font-bold ${movement.quantityChange > 0 ? 'text-emerald-600' : 'text-slate-900'}`}>
                          {movement.quantityChange > 0 ? `+${movement.quantityChange}` : movement.quantityChange}
                        </span>
                        <p className="text-[10px] text-slate-500">Balance: {movement.balanceAfter}</p>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add Custom Product Modal */}
      {showAddProductModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-lg w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">Add New Master Catalog Product</h3>
              <button
                type="button"
                onClick={() => setShowAddProductModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCreateProductSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 font-medium mb-1">Product Name (Brand & Description):</label>
                <input
                  type="text"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  placeholder="e.g. Parle-G Glucose Biscuits 250g"
                  className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Barcode (EAN-13):</label>
                  <input
                    type="text"
                    value={newBarcode}
                    onChange={e => setNewBarcode(e.target.value)}
                    placeholder="Scan or leave auto"
                    className="w-full border border-slate-300 rounded px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Pack Size / Unit:</label>
                  <input
                    type="text"
                    value={newUnit}
                    onChange={e => setNewUnit(e.target.value)}
                    placeholder="e.g. 500 gm / 1 L"
                    className="w-full border border-slate-300 rounded px-3 py-2 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Cost Price (₹):</label>
                  <input
                    type="number"
                    value={newCost}
                    onChange={e => setNewCost(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded px-3 py-2 tabular-nums text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Selling MRP (₹):</label>
                  <input
                    type="number"
                    value={newMrp}
                    onChange={e => setNewMrp(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded px-3 py-2 tabular-nums text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Initial Stock:</label>
                  <input
                    type="number"
                    value={newStock}
                    onChange={e => setNewStock(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded px-3 py-2 tabular-nums text-xs"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 font-medium mb-1">Category:</label>
                  <select
                    value={newCategory}
                    onChange={e => setNewCategory(e.target.value)}
                    className="w-full border border-slate-300 rounded px-2.5 py-2 text-xs bg-white"
                  >
                    <option value="staples_atta">Staples & Atta</option>
                    <option value="dairy_bread">Dairy & Bread</option>
                    <option value="snacks_munchies">Snacks & Biscuits</option>
                    <option value="spices_masala">Spices & Masala</option>
                    <option value="cleaning_home">Cleaning & Detergent</option>
                    <option value="personal_care">Personal Care</option>
                  </select>
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">HSN Code:</label>
                  <input
                    type="text"
                    value={newHsn}
                    onChange={e => setNewHsn(e.target.value)}
                    className="w-full border border-slate-300 rounded px-3 py-2 font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block text-slate-700 font-medium mb-1">GST Rate (%):</label>
                  <select
                    value={newGst}
                    onChange={e => setNewGst(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded px-2.5 py-2 text-xs bg-white"
                  >
                    <option value={0}>0% (Exempt)</option>
                    <option value={5}>5%</option>
                    <option value={12}>12%</option>
                    <option value={18}>18%</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddProductModal(false)}
                  className="px-3 py-2 border border-slate-300 rounded text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-semibold rounded"
                >
                  Add Product to Inventory
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
