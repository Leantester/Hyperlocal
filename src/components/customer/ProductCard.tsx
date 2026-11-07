import React from 'react';
import { Product } from '../../types';
import { useStore } from '../../services/storeContext';
import { Plus, Minus, Check } from 'lucide-react';
import { sounds } from '../../utils/audio';

interface ProductCardProps {
  product: Product;
  onAddToCart?: () => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { cart, addToCart, updateCartQuantity, language, t } = useStore();

  const cartItem = cart.find(item => item.product.id === product.id);
  const quantityInCart = cartItem ? cartItem.quantity : 0;
  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 3;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    sounds.playBarcodeBeep();
    addToCart(product, 1);
  };

  const handleIncrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (quantityInCart < product.stock) {
      updateCartQuantity(product.id, quantityInCart + 1);
    }
  };

  const handleDecrement = (e: React.MouseEvent) => {
    e.stopPropagation();
    updateCartQuantity(product.id, quantityInCart - 1);
  };

  const discountPercent = product.mrp > product.sellingPrice 
    ? Math.round(((product.mrp - product.sellingPrice) / product.mrp) * 100) 
    : 0;

  const displayName = language === 'hi' && product.hindiName 
    ? product.hindiName 
    : language === 'mr' && product.marathiName 
    ? product.marathiName 
    : product.name;

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group">
      {/* Product Image Area */}
      <div className="relative aspect-4/3 bg-slate-50 overflow-hidden flex items-center justify-center p-3">
        <img
          src={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />

        {/* Discount Badge */}
        {discountPercent > 0 && (
          <span className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded shadow-xs">
            {discountPercent}% OFF
          </span>
        )}

        {/* Live Stock Availability Badge */}
        <div className="absolute bottom-2 left-2 right-2 flex justify-between items-center pointer-events-none">
          {isOutOfStock ? (
            <span className="bg-slate-900/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
              {t('outOfStock')}
            </span>
          ) : isLowStock ? (
            <span className="bg-amber-600/90 text-white text-[10px] font-semibold px-2 py-0.5 rounded backdrop-blur-xs">
              {t('onlyLeft', { n: product.stock })}
            </span>
          ) : (
            <span className="bg-slate-900/60 text-white text-[10px] font-medium px-1.5 py-0.5 rounded backdrop-blur-xs">
              ⚡ 10 mins
            </span>
          )}
        </div>
      </div>

      {/* Product Info & Action */}
      <div className="p-3 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-[11px] text-slate-500 mb-0.5">
            <span className="font-medium text-slate-600">{product.brand}</span>
            <span className="font-mono">{product.unit}</span>
          </div>

          <h3 className="text-xs font-semibold text-slate-900 line-clamp-2 leading-snug">
            {displayName}
          </h3>
        </div>

        <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
          <div>
            <div className="flex items-baseline gap-1">
              <span className="text-sm font-bold text-slate-900 tabular-nums">
                ₹{product.sellingPrice}
              </span>
              {product.mrp > product.sellingPrice && (
                <span className="text-[10px] text-slate-400 line-through tabular-nums">
                  ₹{product.mrp}
                </span>
              )}
            </div>
          </div>

          {/* Add / Stepper Button */}
          {isOutOfStock ? (
            <button
              disabled
              className="text-xs font-semibold text-slate-400 bg-slate-100 px-3 py-1.5 rounded-lg cursor-not-allowed"
            >
              Sold Out
            </button>
          ) : quantityInCart === 0 ? (
            <button
              type="button"
              onClick={handleAdd}
              className="bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-600 text-xs font-bold px-3 py-1.5 rounded-lg transition-colors whitespace-nowrap"
            >
              {t('addToCart')}
            </button>
          ) : (
            <div className="flex items-center bg-emerald-600 text-white rounded-lg shadow-xs overflow-hidden">
              <button
                type="button"
                onClick={handleDecrement}
                className="p-1 px-2 hover:bg-emerald-700 transition-colors"
                aria-label="Decrease quantity"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-xs font-bold px-2 tabular-nums">
                {quantityInCart}
              </span>
              <button
                type="button"
                onClick={handleIncrement}
                disabled={quantityInCart >= product.stock}
                className={`p-1 px-2 transition-colors ${
                  quantityInCart >= product.stock ? 'opacity-50 cursor-not-allowed' : 'hover:bg-emerald-700'
                }`}
                aria-label="Increase quantity"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
