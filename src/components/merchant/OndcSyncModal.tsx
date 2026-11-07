import React, { useState } from 'react';
import { useStore } from '../../services/storeContext';
import { 
  Globe2, 
  CheckCircle, 
  ExternalLink, 
  Copy, 
  Check, 
  Code2, 
  Zap, 
  Share2 
} from 'lucide-react';

export const OndcSyncModal: React.FC = () => {
  const { products, toggleOndc } = useStore();
  const [copied, setCopied] = useState(false);

  const ondcProducts = products.filter(p => p.ondcEnabled);

  // Beckn Protocol ON_SEARCH catalog sample schema
  const becknCatalogSchema = {
    context: {
      domain: 'nic2004:52110', // Retail grocery
      country: 'IND',
      city: 'std:080', // Bengaluru
      action: 'on_search',
      core_version: '1.2.0',
      bap_id: 'buyer-app.ondc.org',
      bpp_id: 'sharmakirana.seller-network.in',
    },
    message: {
      catalog: {
        'bpp/descriptor': {
          name: 'Sharma Kirana Store',
          symbol: 'https://sharmakirana.seller-network.in/logo.png',
          short_desc: 'Neighborhood Fresh Grocery & Staples Store',
        },
        'bpp/providers': [
          {
            id: 'PROV-SHARMA-01',
            descriptor: { name: 'Sharma General Store Indiranagar' },
            items: ondcProducts.slice(0, 5).map(p => ({
              id: p.id,
              descriptor: { name: p.name, code: p.barcode, images: [p.image] },
              price: { currency: 'INR', value: String(p.sellingPrice), maximum_value: String(p.mrp) },
              category_id: p.category,
              quantity: { available: { count: p.stock }, maximum: { count: Math.min(10, p.stock) } },
              matched: true,
            })),
          },
        ],
      },
    },
  };

  const copyBecknJson = () => {
    navigator.clipboard.writeText(JSON.stringify(becknCatalogSchema, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <div className="flex items-center gap-2">
              <Globe2 className="w-5 h-5 text-indigo-600" />
              <h3 className="text-sm font-bold text-slate-900">ONDC Network Gateway (Beckn Protocol)</h3>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Publish your local inventory directly to government-backed open commerce network so customers on Paytm, PhonePe Pincode, and Magicpin can find and buy from you.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
              ● Network Live & Discoverable
            </span>
          </div>
        </div>

        {/* Enabled stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-xs text-slate-500">Live Published Items</p>
            <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
              {ondcProducts.length} / {products.length} Items
            </p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-xs text-slate-500">Buyer Apps Connected</p>
            <p className="text-xl font-bold text-indigo-700 mt-1">Paytm, Pincode, Tata Neu</p>
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg">
            <p className="text-xs text-slate-500">Settlement Cycle</p>
            <p className="text-xl font-bold text-emerald-700 mt-1">T+1 via Node Bank</p>
          </div>
        </div>

        {/* Beckn JSON Preview */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Code2 className="w-4 h-4 text-slate-500" />
              <span>Beckn v1.2.0 on_search Catalog Payload</span>
            </span>
            <button
              type="button"
              onClick={copyBecknJson}
              className="text-xs text-slate-600 hover:text-slate-900 flex items-center gap-1"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy JSON'}</span>
            </button>
          </div>

          <pre className="bg-slate-900 text-slate-200 p-4 rounded-lg text-[11px] font-mono overflow-x-auto max-h-56 leading-relaxed">
            {JSON.stringify(becknCatalogSchema, null, 2)}
          </pre>
        </div>
      </div>
    </div>
  );
};
