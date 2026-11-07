import React, { useState } from 'react';
import { useStore } from '../../services/storeContext';
import { UdhaarCustomer } from '../../types';
import { 
  Users, 
  CreditCard, 
  Share2, 
  Plus, 
  ArrowDownLeft, 
  ArrowUpRight, 
  Phone, 
  History, 
  Search, 
  AlertCircle 
} from 'lucide-react';

export const UdhaarLedger: React.FC = () => {
  const { 
    udhaarCustomers, 
    addUdhaarCredit, 
    receiveUdhaarPayment 
  } = useStore();

  const [search, setSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState<UdhaarCustomer | null>(null);
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState<number>(500);
  const [paymentNote, setPaymentNote] = useState<string>('Cash paid at counter');

  // New customer inputs
  const [newName, setNewName] = useState('');
  const [newPhone, setNewPhone] = useState('');
  const [newAddress, setNewAddress] = useState('');
  const [newLimit, setNewLimit] = useState(5000);

  const totalOutstanding = udhaarCustomers.reduce((acc, c) => acc + c.outstandingBalance, 0);

  const filteredCustomers = udhaarCustomers.filter(c => 
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search) ||
    c.address.toLowerCase().includes(search.toLowerCase())
  );

  const handleSettlePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomer) return;

    receiveUdhaarPayment(selectedCustomer.id, Number(paymentAmount), paymentNote);
    setShowPaymentModal(false);
  };

  const generateWhatsAppReminder = (customer: UdhaarCustomer) => {
    const text = encodeURIComponent(
      `*Namaste ${customer.name} ji,*\n\n` +
      `This is a gentle payment reminder from *Sharma Kirana Store*.\n` +
      `Your current pending Udhaar Khata balance is *₹${customer.outstandingBalance}*.\n\n` +
      `You can pay conveniently via UPI to: *sharmakirana@okhdfcbank* or tap to pay directly:\n` +
      `upi://pay?pa=sharmakirana@okhdfcbank&pn=Sharma+Kirana&am=${customer.outstandingBalance}&cu=INR\n\n` +
      `Or visit our store at Indiranagar 4th Block. Thank you for being a valued neighborhood customer!`
    );
    return `https://wa.me/${customer.phone.replace(/[^0-9]/g, '')}?text=${text}`;
  };

  return (
    <div className="space-y-6">
      {/* Top Ledger Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Total Udhaar Market Credit</p>
          <p className="text-2xl font-bold text-amber-700 mt-1 tabular-nums">
            ₹{totalOutstanding.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">Across {udhaarCustomers.length} registered neighborhood families</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs">
          <p className="text-xs text-slate-500 font-medium">Overdue / High Balance</p>
          <p className="text-2xl font-bold text-red-600 mt-1 tabular-nums">
            {udhaarCustomers.filter(c => c.outstandingBalance > c.creditLimit * 0.7).length} Accounts
          </p>
          <p className="text-[11px] text-red-500 mt-0.5">&gt; 70% credit limit utilized</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-xs flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500 font-medium">WhatsApp Reminders</p>
            <p className="text-sm font-semibold text-slate-900 mt-1">1-Tap UPI Links</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Pre-filled with exact amount</p>
          </div>
          <button
            type="button"
            onClick={() => setShowAddCustomerModal(true)}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Customer</span>
          </button>
        </div>
      </div>

      {/* Customers List & Transactions Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Customer Accounts Table */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl shadow-xs overflow-hidden">
          <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search customer by name, mobile, flat..."
                className="w-full pl-9 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          <div className="divide-y divide-slate-100 max-h-[550px] overflow-y-auto">
            {filteredCustomers.map(customer => {
              const limitUsagePct = Math.min(100, Math.round((customer.outstandingBalance / customer.creditLimit) * 100));
              const isSelected = selectedCustomer?.id === customer.id;

              return (
                <div
                  key={customer.id}
                  onClick={() => setSelectedCustomer(customer)}
                  className={`p-4 cursor-pointer transition-colors flex items-center justify-between gap-4 ${
                    isSelected ? 'bg-indigo-50/60' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-xs text-slate-900 truncate">{customer.name}</p>
                      <span className="text-[11px] font-mono text-slate-500">{customer.phone}</span>
                    </div>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5">{customer.address}</p>

                    <div className="mt-2 flex items-center gap-3 text-[10px] text-slate-500">
                      <span>Limit: ₹{customer.creditLimit}</span>
                      <span>·</span>
                      <span>{limitUsagePct}% used</span>
                      {customer.lastPaymentDate && (
                        <>
                          <span>·</span>
                          <span>Last Paid: {customer.lastPaymentDate}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-sm font-bold text-amber-800 tabular-nums block">
                      ₹{customer.outstandingBalance}
                    </span>
                    <div className="flex items-center justify-end gap-1.5 mt-2">
                      <a
                        href={generateWhatsAppReminder(customer)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={e => e.stopPropagation()}
                        className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 p-1.5 rounded text-[11px] font-medium flex items-center gap-1 transition-colors"
                        title="Send WhatsApp payment link"
                      >
                        <Share2 className="w-3.5 h-3.5 text-emerald-600" />
                        <span className="hidden sm:inline">Remind</span>
                      </a>
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation();
                          setSelectedCustomer(customer);
                          setShowPaymentModal(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-white px-2.5 py-1.5 rounded text-[11px] font-medium transition-colors"
                      >
                        Receive
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Customer Detailed Statement / Passbook */}
        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl shadow-xs p-4 flex flex-col">
          {selectedCustomer ? (
            <>
              <div className="pb-3 border-b border-slate-200 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{selectedCustomer.name}</h3>
                  <p className="text-xs text-slate-500">{selectedCustomer.phone}</p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400">Total Outstanding:</span>
                  <p className="text-lg font-bold text-amber-700 tabular-nums">
                    ₹{selectedCustomer.outstandingBalance}
                  </p>
                </div>
              </div>

              <div className="py-3 flex items-center justify-between gap-2 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-700">Khata Passbook Statement:</span>
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(true)}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3 py-1.5 rounded transition-colors"
                >
                  + Record Payment
                </button>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-100 mt-2 pr-1 max-h-[400px]">
                {selectedCustomer.transactions.length === 0 ? (
                  <p className="text-xs text-slate-400 text-center py-8">No transactions in passbook yet.</p>
                ) : (
                  selectedCustomer.transactions.map(tx => (
                    <div key={tx.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                      <div>
                        <div className="flex items-center gap-1.5">
                          {tx.type === 'CREDIT_GIVEN' ? (
                            <ArrowUpRight className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                          ) : (
                            <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                          )}
                          <span className={`font-semibold ${tx.type === 'CREDIT_GIVEN' ? 'text-amber-800' : 'text-emerald-800'}`}>
                            {tx.type === 'CREDIT_GIVEN' ? 'Credit Purchase' : 'Payment Settled'}
                          </span>
                        </div>
                        <p className="text-slate-600 mt-0.5">{tx.note}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {tx.date} {tx.referenceInvoice && `· Inv #${tx.referenceInvoice}`}
                        </p>
                      </div>

                      <div className="text-right shrink-0 tabular-nums">
                        <span className={`font-bold ${tx.type === 'CREDIT_GIVEN' ? 'text-amber-700' : 'text-emerald-700'}`}>
                          {tx.type === 'CREDIT_GIVEN' ? `+₹${tx.amount}` : `-₹${tx.amount}`}
                        </span>
                        <p className="text-[10px] text-slate-500">Bal: ₹{tx.balanceAfter}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center p-8 text-slate-400 text-xs">
              <Users className="w-8 h-8 text-slate-300 mb-2" />
              <p>Select any customer from the ledger to view their itemized credit passbook & payment history.</p>
            </div>
          )}
        </div>
      </div>

      {/* Record Payment Settle Modal */}
      {showPaymentModal && selectedCustomer && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-900">
                Receive Khata Payment
              </h3>
              <button
                type="button"
                onClick={() => setShowPaymentModal(false)}
                className="text-slate-400 hover:text-slate-600 text-xs"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSettlePayment} className="space-y-3 text-xs">
              <div>
                <p className="text-slate-600">Customer: <strong>{selectedCustomer.name}</strong></p>
                <p className="text-slate-600">Current Balance: <strong className="text-amber-700">₹{selectedCustomer.outstandingBalance}</strong></p>
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Payment Amount Received (₹):</label>
                <input
                  type="number"
                  min="1"
                  max={selectedCustomer.outstandingBalance}
                  value={paymentAmount}
                  onChange={e => setPaymentAmount(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded px-3 py-2 font-mono text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Payment Mode / Remarks:</label>
                <select
                  value={paymentNote}
                  onChange={e => setPaymentNote(e.target.value)}
                  className="w-full border border-slate-300 rounded px-3 py-2 text-xs bg-white"
                >
                  <option value="Cash paid at counter">Cash paid at counter</option>
                  <option value="UPI QR Payment (GPay/PhonePe)">UPI QR Payment (GPay/PhonePe)</option>
                  <option value="Bank Account Transfer">Bank Account Transfer</option>
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="px-3 py-2 border border-slate-300 rounded text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded"
                >
                  Confirm & Update Khata
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
