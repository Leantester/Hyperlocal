import React, { useState, useEffect } from 'react';
import { useStore } from '../../services/storeContext';
import { Order, OrderStatus } from '../../types';
import { 
  X, 
  Bike, 
  MapPin, 
  Phone, 
  MessageSquare, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Star, 
  RotateCcw, 
  ChevronRight,
  Store,
  Navigation
} from 'lucide-react';

interface LiveOrderTrackerProps {
  order: Order | null;
  onClose: () => void;
}

export const LiveOrderTracker: React.FC<LiveOrderTrackerProps> = ({
  order,
  onClose,
}) => {
  const { updateOrderStatus, orders } = useStore();
  const [riderProgressPct, setRiderProgressPct] = useState(65);
  const [showRefundModal, setShowRefundModal] = useState(false);
  const [refundReason, setRefundReason] = useState('Damaged packaging during transit');
  const [refundSubmitted, setRefundSubmitted] = useState(false);
  const [rating, setRating] = useState<number>(5);

  const activeOrder = order ? (orders.find(o => o.id === order.id) || order) : null;

  // Animate rider along the route when OUT_FOR_DELIVERY
  useEffect(() => {
    if (!activeOrder || activeOrder.status !== 'OUT_FOR_DELIVERY') return;
    const interval = setInterval(() => {
      setRiderProgressPct(prev => {
        if (prev >= 95) {
          updateOrderStatus(activeOrder.id, 'DELIVERED');
          return 100;
        }
        return prev + 5;
      });
    }, 2500);
    return () => clearInterval(interval);
  }, [activeOrder?.id, activeOrder?.status, updateOrderStatus]);

  if (!activeOrder) return null;

  const STAGES: { key: OrderStatus; label: string; sub: string }[] = [
    { key: 'RECEIVED', label: 'Order Confirmed', sub: 'Sent to Sharma Kirana' },
    { key: 'PACKED', label: 'Packed & Billed', sub: 'Fresh items checked' },
    { key: 'OUT_FOR_DELIVERY', label: 'Rider on Way', sub: 'Electric scooter moving' },
    { key: 'DELIVERED', label: 'Arrived at Doorstep', sub: 'Handed over' },
  ];

  const currentStageIndex = STAGES.findIndex(s => s.key === activeOrder.status);

  const handleSimulateNextStage = () => {
    if (activeOrder.status === 'RECEIVED') {
      updateOrderStatus(activeOrder.id, 'PACKED');
    } else if (activeOrder.status === 'PACKED') {
      updateOrderStatus(activeOrder.id, 'OUT_FOR_DELIVERY');
      setRiderProgressPct(20);
    } else if (activeOrder.status === 'OUT_FOR_DELIVERY') {
      updateOrderStatus(activeOrder.id, 'DELIVERED');
      setRiderProgressPct(100);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl max-w-xl w-full max-h-[92vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 border-b border-slate-200 flex items-center justify-between bg-slate-50">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded font-mono">
                {activeOrder.orderNumber}
              </span>
              <span className="text-xs font-semibold text-slate-800">
                {activeOrder.status === 'DELIVERED' ? 'Delivered' : `Arriving in ~${activeOrder.etaMinutes} mins`}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">
              From Sharma General Store to {activeOrder.customerAddress || 'Indiranagar 4th Block'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5 text-xs">
          {/* Real-time Neighborhood Interactive SVG Map */}
          <div className="relative h-48 bg-slate-100 border border-slate-200 rounded-xl overflow-hidden flex items-center justify-center">
            {/* SVG Neighborhood Street Grid */}
            <svg className="w-full h-full" viewBox="0 0 600 240">
              {/* Street grid background */}
              <rect width="600" height="240" fill="#f8fafc" />
              {/* Roads */}
              <path d="M 0,60 L 600,60" stroke="#e2e8f0" strokeWidth="16" />
              <path d="M 0,160 L 600,160" stroke="#e2e8f0" strokeWidth="20" />
              <path d="M 120,0 L 120,240" stroke="#e2e8f0" strokeWidth="16" />
              <path d="M 320,0 L 320,240" stroke="#e2e8f0" strokeWidth="24" />
              <path d="M 480,0 L 480,240" stroke="#e2e8f0" strokeWidth="16" />

              {/* Delivery Path (Sharma Kirana at 80,60 to Customer at 520,160) */}
              <path
                d="M 80,60 L 320,60 L 320,160 L 520,160"
                fill="none"
                stroke="#10b981"
                strokeWidth="4"
                strokeDasharray="6 4"
                className="animate-pulse"
              />

              {/* Shop Marker */}
              <g transform="translate(80, 60)">
                <circle r="14" fill="#4f46e5" />
                <circle r="6" fill="#ffffff" />
                <text x="0" y="-18" textAnchor="middle" fill="#4338ca" fontSize="10" fontWeight="bold">
                  Sharma Kirana
                </text>
              </g>

              {/* Customer Home Marker */}
              <g transform="translate(520, 160)">
                <circle r="14" fill="#059669" />
                <circle r="6" fill="#ffffff" />
                <text x="0" y="24" textAnchor="middle" fill="#047857" fontSize="10" fontWeight="bold">
                  Your Home (4th Block)
                </text>
              </g>

              {/* Live Moving Scooter Rider Pin */}
              {(() => {
                // Calculate position along path based on riderProgressPct
                let rx = 80;
                let ry = 60;
                if (riderProgressPct < 40) {
                  const t = riderProgressPct / 40;
                  rx = 80 + (320 - 80) * t;
                  ry = 60;
                } else if (riderProgressPct < 70) {
                  const t = (riderProgressPct - 40) / 30;
                  rx = 320;
                  ry = 60 + (160 - 60) * t;
                } else {
                  const t = (riderProgressPct - 70) / 30;
                  rx = 320 + (520 - 320) * t;
                  ry = 160;
                }

                return (
                  <g transform={`translate(${rx}, ${ry})`} className="transition-all duration-700 ease-out">
                    <circle r="18" fill="#10b981" opacity="0.25" className="animate-ping" />
                    <circle r="12" fill="#047857" />
                    <circle r="8" fill="#fbbf24" />
                  </g>
                );
              })()}
            </svg>

            {/* Map Overlay Badge */}
            <div className="absolute top-2 left-2 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-md text-[10px] font-semibold text-slate-700 shadow-xs flex items-center gap-1.5">
              <Navigation className="w-3 h-3 text-emerald-600 animate-spin" />
              <span>Live GPS: Rider Suresh {activeOrder.status === 'DELIVERED' ? 'at doorstep' : 'en route'}</span>
            </div>

            {/* Delivery OTP Badge */}
            <div className="absolute bottom-2 right-2 bg-slate-900 text-white px-3 py-1 rounded-md text-xs font-mono font-bold shadow-xs flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Delivery OTP: {activeOrder.deliveryOtp}</span>
            </div>
          </div>

          {/* Stepper Stages */}
          <div className="grid grid-cols-4 gap-2">
            {STAGES.map((stage, idx) => {
              const isPast = idx < currentStageIndex;
              const isCurrent = idx === currentStageIndex;

              return (
                <div key={stage.key} className="space-y-1 text-center">
                  <div
                    className={`h-1.5 rounded-full transition-all ${
                      isPast || isCurrent ? 'bg-emerald-600' : 'bg-slate-200'
                    }`}
                  />
                  <p className={`font-semibold text-[11px] ${isCurrent ? 'text-emerald-700' : 'text-slate-700'}`}>
                    {stage.label}
                  </p>
                  <p className="text-[9px] text-slate-400 leading-tight hidden sm:block">
                    {stage.sub}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Delivery Partner Profile Card */}
          {activeOrder.rider && (
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/src/assets/images/delivery_partner_rider_1794047074775.jpg"
                  alt={activeOrder.rider.name}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-full object-cover border-2 border-emerald-500 shrink-0"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <p className="font-bold text-xs text-slate-900">{activeOrder.rider.name}</p>
                    <span className="text-[10px] font-semibold text-amber-700 flex items-center">
                      ★ {activeOrder.rider.rating}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 font-mono">
                    Hero EV Scooter · {activeOrder.rider.vehicleNo}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={`tel:${activeOrder.rider.phone}`}
                  className="p-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors"
                  title="Call Delivery Partner"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  onClick={() => alert(`Simulated Chat: Suresh says "Namaste! I am taking the Indiranagar 100ft road and will reach in 4 minutes!"`)}
                  className="p-2 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-lg transition-colors"
                  title="Chat with Rider"
                >
                  <MessageSquare className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Order Itemized Summary */}
          <div className="border border-slate-200 rounded-xl p-3 space-y-2">
            <span className="font-semibold text-slate-800 block">Items in this Delivery:</span>
            <div className="divide-y divide-slate-100 max-h-36 overflow-y-auto pr-1">
              {activeOrder.items.map(item => (
                <div key={item.productId} className="py-1.5 flex justify-between items-center text-[11px]">
                  <span className="text-slate-800">{item.productName} × {item.quantity}</span>
                  <span className="font-bold text-slate-900 tabular-nums">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-100 flex justify-between font-bold text-xs text-slate-900">
              <span>Total Paid via {activeOrder.paymentMethod}:</span>
              <span className="text-emerald-700 tabular-nums">₹{activeOrder.total}</span>
            </div>
          </div>

          {/* Simulation Controls & Returns Flow */}
          <div className="flex items-center justify-between pt-1 gap-2">
            <button
              type="button"
              onClick={handleSimulateNextStage}
              className="bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-[11px] font-semibold px-3 py-1.5 rounded-lg transition-colors"
            >
              Simulate Next Status ({activeOrder.status})
            </button>

            <button
              type="button"
              onClick={() => setShowRefundModal(true)}
              className="text-slate-500 hover:text-red-600 text-[11px] font-medium"
            >
              Need Help / Refund?
            </button>
          </div>
        </div>

        {/* Return / Refund Modal */}
        {showRefundModal && (
          <div className="fixed inset-0 z-60 bg-black/60 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-xl max-w-sm w-full p-5 space-y-3 text-xs">
              <h3 className="font-bold text-slate-900 text-sm">Return or Substitution Request</h3>
              <p className="text-slate-500">
                Sharma Kirana guarantees 100% replacement or instant UPI refund for local neighborhood orders.
              </p>

              <div>
                <label className="block text-slate-700 font-medium mb-1">Select Issue:</label>
                <select
                  value={refundReason}
                  onChange={e => setRefundReason(e.target.value)}
                  className="w-full border border-slate-300 rounded p-2 bg-white"
                >
                  <option value="Damaged packaging during transit">Damaged packaging during transit</option>
                  <option value="Item nearing expiry">Item nearing expiry</option>
                  <option value="Missing item in bag">Missing item in bag</option>
                  <option value="Wrong product delivered">Wrong product delivered</option>
                </select>
              </div>

              {refundSubmitted ? (
                <div className="p-3 bg-emerald-50 text-emerald-800 rounded font-semibold text-center">
                  Refund approved! ₹{activeOrder.total} reversed directly to your UPI ID.
                </div>
              ) : (
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowRefundModal(false)}
                    className="px-3 py-1.5 border border-slate-300 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => setRefundSubmitted(true)}
                    className="px-4 py-1.5 bg-red-600 text-white font-semibold rounded hover:bg-red-700"
                  >
                    Request Instant UPI Refund
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
