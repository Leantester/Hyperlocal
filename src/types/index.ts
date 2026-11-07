export type Language = 'en' | 'hi' | 'mr';

export type RoleMode = 'merchant' | 'customer';

export type ProductCategory = 
  | 'dairy_bread' 
  | 'staples_atta' 
  | 'snacks_munchies' 
  | 'spices_masala' 
  | 'cleaning_home' 
  | 'personal_care'
  | 'beverages';

export interface Product {
  id: string;
  barcode: string; // EAN-13 code
  name: string;
  hindiName?: string;
  marathiName?: string;
  brand: string;
  category: ProductCategory;
  mrp: number; // Maximum Retail Price in ₹
  sellingPrice: number; // Discounted/Current Price in ₹
  costPrice: number; // Wholesale Purchase Cost in ₹
  stock: number; // Current physical count
  reservedStock: number; // Temporarily locked in active customer checkouts
  minStockAlert: number; // Reorder threshold
  unit: string; // e.g., '1 kg', '500 gm', '70 gm', '1 L'
  hsnCode: string; // Indian GST HSN code
  gstRate: number; // GST percentage (0, 5, 12, 18)
  image: string; // Image URL
  batchNo: string;
  expiryDate: string; // YYYY-MM-DD
  salesVelocityDaily: number; // Avg units sold per day
  supplierLeadDays: number; // Days supplier takes to deliver
  supplierId: string;
  ondcEnabled: boolean;
}

export type MovementType = 
  | 'PURCHASE_STOCK_IN' 
  | 'COUNTER_POS_SALE' 
  | 'ONLINE_ORDER_FULFILLED' 
  | 'STOCK_AUDIT_ADJUSTMENT' 
  | 'DAMAGE_WASTAGE' 
  | 'CUSTOMER_RETURN';

export interface InventoryMovement {
  id: string;
  timestamp: string;
  productId: string;
  productName: string;
  type: MovementType;
  quantityChange: number; // + or -
  balanceAfter: number;
  referenceId?: string; // invoice # or order #
  operator: string;
  note?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus = 
  | 'RECEIVED' 
  | 'PACKED' 
  | 'OUT_FOR_DELIVERY' 
  | 'DELIVERED' 
  | 'CANCELLED';

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  mrp: number;
  batchNo: string;
  image?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  type: 'ONLINE_DELIVERY' | 'COUNTER_POS';
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  items: OrderItem[];
  subtotal: number;
  taxGst: number;
  deliveryFee: number;
  discount: number;
  couponCode?: string;
  tip: number;
  total: number;
  status: OrderStatus;
  paymentMethod: 'UPI' | 'COD' | 'UDHAAR_CREDIT';
  paymentStatus: 'PAID' | 'PENDING';
  createdAt: string;
  etaMinutes: number;
  rider?: {
    name: string;
    phone: string;
    vehicleNo: string;
    rating: number;
    currentLat: number;
    currentLng: number;
  };
  deliveryOtp: string;
  substitutionPreference: 'REPLACE_SIMILAR' | 'REFUND_DIRECT';
}

export interface UdhaarTransaction {
  id: string;
  date: string;
  type: 'CREDIT_GIVEN' | 'PAYMENT_RECEIVED';
  amount: number;
  balanceAfter: number;
  referenceInvoice?: string;
  note: string;
}

export interface UdhaarCustomer {
  id: string;
  name: string;
  phone: string;
  address: string;
  creditLimit: number;
  outstandingBalance: number;
  lastPaymentDate?: string;
  transactions: UdhaarTransaction[];
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  whatsappNumber: string;
  category: string;
  leadTimeDays: number;
  outstandingBalance: number;
}
