import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { 
  Product, 
  InventoryMovement, 
  Order, 
  CartItem, 
  UdhaarCustomer, 
  Supplier, 
  Language, 
  RoleMode, 
  MovementType, 
  OrderStatus 
} from '../types';
import { INITIAL_PRODUCTS, INITIAL_SUPPLIERS, INITIAL_UDHAAR_CUSTOMERS } from '../data/masterCatalog';
import { sounds } from '../utils/audio';

interface TranslationMap {
  [key: string]: {
    en: string;
    hi: string;
    mr: string;
  };
}

export const TRANSLATIONS: TranslationMap = {
  appName: { en: 'Basti Mart & KiranaPro', hi: 'बस्ती मार्ट और किराना प्रो', mr: 'वस्ती मार्ट आणि किराणा प्रो' },
  merchantMode: { en: 'Shop Vyapar Hub', hi: 'दुकानदार व्यापार हब', mr: 'दुकानदार व्यापार हब' },
  customerMode: { en: 'Customer 10-Min Store', hi: 'ग्राहक १०-मिनिट स्टोअर', mr: 'ग्राहक १०-मिनिट स्टोअर' },
  posBilling: { en: 'POS Quick Billing', hi: 'पीओएस बिलिंग', mr: 'पीओएस बिलिंग' },
  inventory: { en: 'Stock & Expiry', hi: 'स्टॉक और एक्सपायरी', mr: 'साठा आणि एक्सपायरी' },
  predictiveReorder: { en: 'Smart Reorder', hi: 'स्मार्ट री-ऑर्डर', mr: 'स्मार्ट री-ऑर्डर' },
  udhaarKhata: { en: 'Udhaar Khata (Credit)', hi: 'उधार खाता', mr: 'उधारी खाते' },
  stockAudit: { en: 'Shelf Stock Audit', hi: 'शेल्फ स्टॉक ऑडिट', mr: 'शेल्फ साठा तपासणी' },
  reports: { en: 'GST & Profit Reports', hi: 'जीएसटी व नफा रिपोर्ट्स', mr: 'जीएसटी व नफा अहवाल' },
  aiVoiceOcr: { en: 'Voice & Bill OCR', hi: 'आवाज़ व बिल ओसीआर', mr: 'आवाज व बिल ओसीआर' },
  ondcBadge: { en: 'ONDC Network Ready', hi: 'ओएनडीसी नेटवर्क रेडी', mr: 'ओएनडीसी नेटवर्क रेडी' },
  searchPlaceholder: { en: 'Search milk, atta, maggi, spices...', hi: 'दूध, आटा, मैगी, मसाले खोजें...', mr: 'दूध, पीठ, मॅगी, मसाले शोधा...' },
  deliveringIn: { en: 'Delivering in 12 mins from Sharma Kirana', hi: 'शर्मा किराना से १२ मिनट में डिलीवरी', mr: 'शर्मा किराणा येथून १२ मिनिटांत डिलिव्हरी' },
  inStock: { en: 'In Stock', hi: 'स्टॉक में उपलब्ध', mr: 'साठ्यात उपलब्ध' },
  onlyLeft: { en: 'Only {n} left', hi: 'केवल {n} बचे हैं', mr: 'फक्त {n} शिल्लक' },
  outOfStock: { en: 'Out of Stock', hi: 'स्टॉक समाप्त', mr: 'साठा संपला' },
  addToCart: { en: 'Add to Cart', hi: 'कार्ट में जोड़ें', mr: 'कार्टमध्ये जोडा' },
  cart: { en: 'Shopping Bag', hi: 'शॉपिंग बैग', mr: 'खरेदी बॅग' },
  checkout: { en: 'Proceed to Checkout', hi: 'बिलिंग / चेकआउट करें', mr: 'बिलिंग / चेकआउट करा' },
  total: { en: 'Total Amount', hi: 'कुल राशि', mr: 'एकूण रक्कम' },
  scanBarcode: { en: 'Scan Barcode (Camera / Laser)', hi: 'बारकोड स्कैन करें (कैमरा / लेज़र)', mr: 'बारकोड स्कॅन करा' },
  dailyVelocity: { en: 'Sales Velocity', hi: 'दैनिक बिक्री गति', mr: 'दैनिक विक्री गती' },
  safetyStock: { en: 'Replenishment Threshold', hi: 'पुनर्भरण सीमा', mr: 'पुनर्भरण मर्यादा' },
  whatsappReorder: { en: 'WhatsApp PO', hi: 'व्हाट्सएप री-ऑर्डर', mr: 'व्हॉट्सअ‍ॅप री-ऑर्डर' },
  sendPaymentReminder: { en: 'WhatsApp Payment Link', hi: 'व्हाट्सएप तगादा लिंक', mr: 'व्हॉट्सअ‍ॅप आठवण लिंक' },
  liveRiderTracking: { en: 'Live Delivery Tracker', hi: 'लाइव डिलीवरी ट्रैकिंग', mr: 'थेट डिलिव्हरी ट्रॅकिंग' },
};

interface StoreContextType {
  roleMode: RoleMode;
  setRoleMode: (mode: RoleMode) => void;
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string, replacements?: Record<string, string | number>) => string;
  products: Product[];
  inventoryMovements: InventoryMovement[];
  suppliers: Supplier[];
  udhaarCustomers: UdhaarCustomer[];
  orders: Order[];
  cart: CartItem[];
  reservationExpiresAt: number | null;
  activeTrackingOrder: Order | null;
  setActiveTrackingOrder: (order: Order | null) => void;
  isOffline: boolean;
  setIsOffline: (offline: boolean) => void;
  pendingSyncCount: number;
  // Actions
  recordMovement: (
    productId: string,
    type: MovementType,
    quantityChange: number,
    operator: string,
    referenceId?: string,
    note?: string
  ) => void;
  addProductStock: (
    productId: string,
    quantity: number,
    batchNo: string,
    expiryDate: string,
    costPrice?: number,
    mrp?: number
  ) => void;
  createProduct: (productData: Partial<Product>) => Product;
  processPosSale: (
    items: { product: Product; quantity: number }[],
    paymentMethod: 'UPI' | 'COD' | 'UDHAAR_CREDIT',
    customerName?: string,
    customerPhone?: string,
    udhaarCustomerId?: string
  ) => Order;
  addUdhaarCredit: (customerId: string, amount: number, note: string, invoiceId?: string) => void;
  receiveUdhaarPayment: (customerId: string, amount: number, note: string) => void;
  addToCart: (product: Product, quantity?: number) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  placeCustomerOrder: (
    customerDetails: { name: string; phone: string; address: string },
    paymentMethod: 'UPI' | 'COD' | 'UDHAAR_CREDIT',
    couponCode?: string,
    tip?: number,
    substitutionPref?: 'REPLACE_SIMILAR' | 'REFUND_DIRECT'
  ) => Order;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  performStockAudit: (
    scannedItems: { productId: string; count: number }[]
  ) => { discrepancyCount: number; shrinkageValue: number; adjustedItems: number };
  toggleOndc: (productId: string) => void;
  reorderWhatsAppMessage: (product: Product, quantity: number) => string;
}

const StoreContext = createContext<StoreContextType | null>(null);

const STORAGE_KEYS = {
  PRODUCTS: 'kiranapro_products_v2',
  MOVEMENTS: 'kiranapro_movements_v2',
  UDHAAR: 'kiranapro_udhaar_v2',
  ORDERS: 'kiranapro_orders_v2',
  CART: 'kiranapro_cart_v2',
  LANG: 'kiranapro_lang',
  ROLE: 'kiranapro_role',
};

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [roleMode, setRoleModeState] = useState<RoleMode>(() => {
    return (localStorage.getItem(STORAGE_KEYS.ROLE) as RoleMode) || 'merchant';
  });

  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem(STORAGE_KEYS.LANG) as Language) || 'en';
  });

  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
      return saved ? JSON.parse(saved) : INITIAL_PRODUCTS;
    } catch {
      return INITIAL_PRODUCTS;
    }
  });

  const [inventoryMovements, setMovements] = useState<InventoryMovement[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.MOVEMENTS);
      if (saved) return JSON.parse(saved);
    } catch {
      // Fallback initial movements
    }
    return [
      {
        id: 'mov-init-1',
        timestamp: new Date(Date.now() - 86400000 * 2).toISOString(),
        productId: 'prod-01',
        productName: 'Maggi 2-Minute Masala Instant Noodles',
        type: 'PURCHASE_STOCK_IN',
        quantityChange: 50,
        balanceAfter: 50,
        referenceId: 'PO-2026-90',
        operator: 'Store Manager',
        note: 'Supplier delivery batch MG-2026-N09',
      },
      {
        id: 'mov-init-2',
        timestamp: new Date(Date.now() - 3600000 * 4).toISOString(),
        productId: 'prod-01',
        productName: 'Maggi 2-Minute Masala Instant Noodles',
        type: 'COUNTER_POS_SALE',
        quantityChange: -2,
        balanceAfter: 48,
        referenceId: 'POS-0012',
        operator: 'Counter Cashier',
        note: 'Walk-in cash sale',
      },
    ];
  });

  const [suppliers] = useState<Supplier[]>(INITIAL_SUPPLIERS);

  const [udhaarCustomers, setUdhaarCustomers] = useState<UdhaarCustomer[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.UDHAAR);
      return saved ? JSON.parse(saved) : INITIAL_UDHAAR_CUSTOMERS;
    } catch {
      return INITIAL_UDHAAR_CUSTOMERS;
    }
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ORDERS);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return [
      {
        id: 'ord-101',
        orderNumber: 'ODR-8821',
        type: 'ONLINE_DELIVERY',
        customerName: 'Priya Sundaram',
        customerPhone: '+91 99887 66554',
        customerAddress: 'Flat 401, Nilgiri Heights, 100ft Road',
        items: [
          {
            productId: 'prod-01',
            productName: 'Maggi 2-Minute Masala Instant Noodles',
            quantity: 4,
            price: 13,
            mrp: 14,
            batchNo: 'MG-2026-N09',
            image: '/src/assets/images/basti_hero_groceries_1794047072356.jpg',
          },
          {
            productId: 'prod-02',
            productName: 'Amul Pasteurised Butter',
            quantity: 1,
            price: 56,
            mrp: 58,
            batchNo: 'AM-BT-402',
            image: '/src/assets/images/basti_hero_groceries_1794047072356.jpg',
          },
          {
            productId: 'prod-03',
            productName: 'Tata Salt Vacuum Evaporated Iodised',
            quantity: 1,
            price: 27,
            mrp: 28,
            batchNo: 'TS-2026-V11',
            image: '/src/assets/images/basti_hero_groceries_1794047072356.jpg',
          },
        ],
        subtotal: 135,
        taxGst: 11.2,
        deliveryFee: 15,
        discount: 0,
        tip: 10,
        total: 160,
        status: 'OUT_FOR_DELIVERY',
        paymentMethod: 'UPI',
        paymentStatus: 'PAID',
        createdAt: new Date(Date.now() - 1000 * 60 * 7).toISOString(),
        etaMinutes: 5,
        rider: {
          name: 'Rajesh Kumar',
          phone: '+91 97412 88990',
          vehicleNo: 'KA 03 EQ 4412',
          rating: 4.9,
          currentLat: 12.9716,
          currentLng: 77.5946,
        },
        deliveryOtp: '4821',
        substitutionPreference: 'REPLACE_SIMILAR',
      },
    ];
  });

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CART);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [activeTrackingOrder, setActiveTrackingOrder] = useState<Order | null>(null);
  const [reservationExpiresAt, setReservationExpiresAt] = useState<number | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(false);
  const [pendingSyncCount, setPendingSyncCount] = useState<number>(0);

  // Sync state to local storage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.MOVEMENTS, JSON.stringify(inventoryMovements));
  }, [inventoryMovements]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.UDHAAR, JSON.stringify(udhaarCustomers));
  }, [udhaarCustomers]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
  }, [cart]);

  // Set default tracking order to the active delivery order if available
  useEffect(() => {
    if (!activeTrackingOrder && orders.length > 0) {
      const active = orders.find(o => o.status === 'OUT_FOR_DELIVERY' || o.status === 'PACKED' || o.status === 'RECEIVED');
      if (active) {
        setActiveTrackingOrder(active);
      }
    }
  }, [orders, activeTrackingOrder]);

  // 10-Minute Reservation Timer logic
  useEffect(() => {
    if (cart.length > 0 && !reservationExpiresAt) {
      setReservationExpiresAt(Date.now() + 10 * 60 * 1000);
    } else if (cart.length === 0) {
      setReservationExpiresAt(null);
    }
  }, [cart.length, reservationExpiresAt]);

  const setRoleMode = useCallback((mode: RoleMode) => {
    setRoleModeState(mode);
    localStorage.setItem(STORAGE_KEYS.ROLE, mode);
  }, []);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem(STORAGE_KEYS.LANG, lang);
  }, []);

  const t = useCallback((key: string, replacements?: Record<string, string | number>): string => {
    const entry = TRANSLATIONS[key];
    let text = (entry && entry[language]) || key;
    if (replacements) {
      Object.entries(replacements).forEach(([placeholder, value]) => {
        text = text.replace(new RegExp(`\\{${placeholder}\\}`, 'g'), String(value));
      });
    }
    return text;
  }, [language]);

  // Record an Event in the Ledger & Update Physical Stock
  const recordMovement = useCallback((
    productId: string,
    type: MovementType,
    quantityChange: number,
    operator: string,
    referenceId?: string,
    note?: string
  ) => {
    setProducts(prevProducts => {
      const prodIndex = prevProducts.findIndex(p => p.id === productId);
      if (prodIndex === -1) return prevProducts;

      const currentProd = prevProducts[prodIndex];
      const newStock = Math.max(0, currentProd.stock + quantityChange);

      const newMovement: InventoryMovement = {
        id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        productId,
        productName: currentProd.name,
        type,
        quantityChange,
        balanceAfter: newStock,
        referenceId,
        operator,
        note,
      };

      setMovements(prev => [newMovement, ...prev]);

      const updated = [...prevProducts];
      updated[prodIndex] = {
        ...currentProd,
        stock: newStock,
      };
      return updated;
    });

    if (isOffline) {
      setPendingSyncCount(c => c + 1);
    }
  }, [isOffline]);

  // Add stock to an existing product
  const addProductStock = useCallback((
    productId: string,
    quantity: number,
    batchNo: string,
    expiryDate: string,
    costPrice?: number,
    mrp?: number
  ) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return {
          ...p,
          batchNo: batchNo || p.batchNo,
          expiryDate: expiryDate || p.expiryDate,
          costPrice: costPrice !== undefined ? costPrice : p.costPrice,
          mrp: mrp !== undefined ? mrp : p.mrp,
        };
      }
      return p;
    }));

    recordMovement(
      productId,
      'PURCHASE_STOCK_IN',
      quantity,
      'Store Inward Team',
      batchNo,
      `Inward batch ${batchNo}, Exp: ${expiryDate}`
    );
  }, [recordMovement]);

  // Create new product
  const createProduct = useCallback((productData: Partial<Product>): Product => {
    const newProd: Product = {
      id: `prod-${Date.now()}`,
      barcode: productData.barcode || `890${Math.floor(1000000000 + Math.random() * 9000000000)}`,
      name: productData.name || 'New Product',
      hindiName: productData.hindiName || productData.name,
      marathiName: productData.marathiName || productData.name,
      brand: productData.brand || 'Local Kirana',
      category: productData.category || 'staples_atta',
      mrp: productData.mrp || 100,
      sellingPrice: productData.sellingPrice || productData.mrp || 100,
      costPrice: productData.costPrice || (productData.mrp ? productData.mrp * 0.8 : 80),
      stock: productData.stock || 0,
      reservedStock: 0,
      minStockAlert: productData.minStockAlert || 5,
      unit: productData.unit || '1 unit',
      hsnCode: productData.hsnCode || '2106',
      gstRate: productData.gstRate || 5,
      image: productData.image || '/src/assets/images/basti_hero_groceries_1794047072356.jpg',
      batchNo: productData.batchNo || `BAT-${new Date().getFullYear()}-01`,
      expiryDate: productData.expiryDate || '2027-12-31',
      salesVelocityDaily: 2,
      supplierLeadDays: 2,
      supplierId: productData.supplierId || 'SUP-01',
      ondcEnabled: true,
    };

    setProducts(prev => [newProd, ...prev]);

    if (newProd.stock > 0) {
      recordMovement(
        newProd.id,
        'PURCHASE_STOCK_IN',
        newProd.stock,
        'Manager Onboarding',
        newProd.batchNo,
        'Initial catalog addition'
      );
    }

    return newProd;
  }, [recordMovement]);

  // Process POS Counter Sale
  const processPosSale = useCallback((
    items: { product: Product; quantity: number }[],
    paymentMethod: 'UPI' | 'COD' | 'UDHAAR_CREDIT',
    customerName: string = 'Walk-in Customer',
    customerPhone: string = '',
    udhaarCustomerId?: string
  ): Order => {
    const orderNumber = `POS-${Date.now().toString().slice(-6)}`;
    let subtotal = 0;
    let taxGst = 0;

    const orderItems = items.map(({ product, quantity }) => {
      subtotal += product.sellingPrice * quantity;
      const gstMultiplier = product.gstRate / 100;
      taxGst += (product.sellingPrice * quantity * gstMultiplier) / (1 + gstMultiplier);

      // Decrement inventory via ledger
      recordMovement(
        product.id,
        'COUNTER_POS_SALE',
        -quantity,
        'POS Counter',
        orderNumber,
        `Walk-in Sale to ${customerName}`
      );

      return {
        productId: product.id,
        productName: product.name,
        quantity,
        price: product.sellingPrice,
        mrp: product.mrp,
        batchNo: product.batchNo,
        image: product.image,
      };
    });

    const total = Math.round(subtotal);

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      type: 'COUNTER_POS',
      customerName,
      customerPhone,
      items: orderItems,
      subtotal,
      taxGst: Math.round(taxGst * 10) / 10,
      deliveryFee: 0,
      discount: 0,
      tip: 0,
      total,
      status: 'DELIVERED',
      paymentMethod,
      paymentStatus: paymentMethod === 'UDHAAR_CREDIT' ? 'PENDING' : 'PAID',
      createdAt: new Date().toISOString(),
      etaMinutes: 0,
      deliveryOtp: '0000',
      substitutionPreference: 'REPLACE_SIMILAR',
    };

    setOrders(prev => [newOrder, ...prev]);
    sounds.playSaleChime();

    // If Udhaar Credit, record on customer ledger
    if (paymentMethod === 'UDHAAR_CREDIT' && udhaarCustomerId) {
      addUdhaarCredit(
        udhaarCustomerId,
        total,
        `POS Invoice #${orderNumber} (${orderItems.length} items)`,
        orderNumber
      );
    }

    return newOrder;
  }, [recordMovement]);

  // Udhaar actions
  const addUdhaarCredit = useCallback((customerId: string, amount: number, note: string, invoiceId?: string) => {
    setUdhaarCustomers(prev => prev.map(cust => {
      if (cust.id === customerId) {
        const newBalance = cust.outstandingBalance + amount;
        const newTx = {
          id: `tx-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          type: 'CREDIT_GIVEN' as const,
          amount,
          balanceAfter: newBalance,
          referenceInvoice: invoiceId,
          note,
        };
        return {
          ...cust,
          outstandingBalance: newBalance,
          transactions: [newTx, ...cust.transactions],
        };
      }
      return cust;
    }));
  }, []);

  const receiveUdhaarPayment = useCallback((customerId: string, amount: number, note: string) => {
    setUdhaarCustomers(prev => prev.map(cust => {
      if (cust.id === customerId) {
        const newBalance = Math.max(0, cust.outstandingBalance - amount);
        const newTx = {
          id: `tx-${Date.now()}`,
          date: new Date().toISOString().split('T')[0],
          type: 'PAYMENT_RECEIVED' as const,
          amount,
          balanceAfter: newBalance,
          note,
        };
        return {
          ...cust,
          outstandingBalance: newBalance,
          lastPaymentDate: new Date().toISOString().split('T')[0],
          transactions: [newTx, ...cust.transactions],
        };
      }
      return cust;
    }));
    sounds.playSaleChime();
  }, []);

  // Customer Cart operations
  const addToCart = useCallback((product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existing = prev.find(item => item.product.id === product.id);
      if (existing) {
        return prev.map(item => 
          item.product.id === product.id 
            ? { ...item, quantity: item.quantity + quantity } 
            : item
        );
      }
      return [...prev, { product, quantity }];
    });
  }, []);

  const updateCartQuantity = useCallback((productId: string, quantity: number) => {
    setCart(prev => {
      if (quantity <= 0) {
        return prev.filter(item => item.product.id !== productId);
      }
      return prev.map(item => 
        item.product.id === productId ? { ...item, quantity } : item
      );
    });
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setReservationExpiresAt(null);
  }, []);

  // Customer Place Online Order
  const placeCustomerOrder = useCallback((
    customerDetails: { name: string; phone: string; address: string },
    paymentMethod: 'UPI' | 'COD' | 'UDHAAR_CREDIT',
    couponCode?: string,
    tip: number = 0,
    substitutionPref: 'REPLACE_SIMILAR' | 'REFUND_DIRECT' = 'REPLACE_SIMILAR'
  ): Order => {
    const orderNumber = `BLNK-${Date.now().toString().slice(-6)}`;
    let subtotal = 0;
    let taxGst = 0;

    const orderItems = cart.map(({ product, quantity }) => {
      subtotal += product.sellingPrice * quantity;
      const gstMultiplier = product.gstRate / 100;
      taxGst += (product.sellingPrice * quantity * gstMultiplier) / (1 + gstMultiplier);

      // Deduct stock via movement ledger
      recordMovement(
        product.id,
        'ONLINE_ORDER_FULFILLED',
        -quantity,
        'Customer Online Order',
        orderNumber,
        `Quick-Commerce delivery for ${customerDetails.name}`
      );

      return {
        productId: product.id,
        productName: product.name,
        quantity,
        price: product.sellingPrice,
        mrp: product.mrp,
        batchNo: product.batchNo,
        image: product.image,
      };
    });

    let discount = 0;
    if (couponCode === 'KIRANA50' && subtotal >= 299) {
      discount = 50;
    } else if (couponCode === 'NEIGHBOR10') {
      discount = Math.round(subtotal * 0.1);
    }

    const deliveryFee = subtotal >= 199 ? 0 : 15;
    const total = Math.max(0, Math.round(subtotal - discount + deliveryFee + tip));

    const newOrder: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      type: 'ONLINE_DELIVERY',
      customerName: customerDetails.name,
      customerPhone: customerDetails.phone,
      customerAddress: customerDetails.address,
      items: orderItems,
      subtotal,
      taxGst: Math.round(taxGst * 10) / 10,
      deliveryFee,
      discount,
      couponCode,
      tip,
      total,
      status: 'RECEIVED',
      paymentMethod,
      paymentStatus: paymentMethod === 'COD' ? 'PENDING' : 'PAID',
      createdAt: new Date().toISOString(),
      etaMinutes: 12,
      rider: {
        name: 'Suresh Rathore',
        phone: '+91 98231 77112',
        vehicleNo: 'KA 01 MX 8920',
        rating: 4.88,
        currentLat: 12.9722,
        currentLng: 77.5950,
      },
      deliveryOtp: `${Math.floor(1000 + Math.random() * 9000)}`,
      substitutionPreference: substitutionPref,
    };

    setOrders(prev => [newOrder, ...prev]);
    setActiveTrackingOrder(newOrder);
    clearCart();
    sounds.playOrderAlert();

    return newOrder;
  }, [cart, recordMovement, clearCart]);

  // Update order status (simulate rider progress or merchant packing)
  const updateOrderStatus = useCallback((orderId: string, status: OrderStatus) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return {
          ...o,
          status,
          etaMinutes: status === 'PACKED' ? 9 : status === 'OUT_FOR_DELIVERY' ? 4 : status === 'DELIVERED' ? 0 : o.etaMinutes,
        };
      }
      return o;
    }));

    if (activeTrackingOrder && activeTrackingOrder.id === orderId) {
      setActiveTrackingOrder(prev => prev ? { ...prev, status } : null);
    }
  }, [activeTrackingOrder]);

  // Stock audit / reconciliation
  const performStockAudit = useCallback((scannedItems: { productId: string; count: number }[]) => {
    let discrepancyCount = 0;
    let shrinkageValue = 0;
    let adjustedItems = 0;

    scannedItems.forEach(({ productId, count }) => {
      const prod = products.find(p => p.id === productId);
      if (prod) {
        const diff = count - prod.stock;
        if (diff !== 0) {
          discrepancyCount++;
          if (diff < 0) {
            shrinkageValue += Math.abs(diff) * prod.costPrice;
          }
          adjustedItems++;
          recordMovement(
            productId,
            'STOCK_AUDIT_ADJUSTMENT',
            diff,
            'Store Auditor',
            `AUDIT-${new Date().toISOString().split('T')[0]}`,
            `Physical shelf audit: counted ${count}, system was ${prod.stock} (${diff > 0 ? '+' : ''}${diff})`
          );
        }
      }
    });

    return { discrepancyCount, shrinkageValue, adjustedItems };
  }, [products, recordMovement]);

  // Toggle ONDC export flag
  const toggleOndc = useCallback((productId: string) => {
    setProducts(prev => prev.map(p => {
      if (p.id === productId) {
        return { ...p, ondcEnabled: !p.ondcEnabled };
      }
      return p;
    }));
  }, []);

  // WhatsApp Distributor Purchase Order Generator
  const reorderWhatsAppMessage = useCallback((product: Product, quantity: number): string => {
    const supplier = suppliers.find(s => s.id === product.supplierId) || suppliers[0];
    const text = encodeURIComponent(
      `*PURCHASE ORDER - Sharma Kirana Store*\n` +
      `To: ${supplier.name}\n` +
      `Date: ${new Date().toLocaleDateString('en-IN')}\n\n` +
      `Please dispatch the following items ASAP:\n` +
      `• *Item:* ${product.name}\n` +
      `• *EAN Barcode:* ${product.barcode}\n` +
      `• *Quantity Required:* ${quantity} ${product.unit}\n` +
      `• *Expected Rate/Cost:* ₹${product.costPrice}\n\n` +
      `Delivery Address: Sharma Kirana, 14th Main, 4th Block, Indiranagar, Bengaluru.\n` +
      `Thank you!`
    );
    return `https://wa.me/${supplier.whatsappNumber}?text=${text}`;
  }, [suppliers]);

  const value = useMemo(() => ({
    roleMode,
    setRoleMode,
    language,
    setLanguage,
    t,
    products,
    inventoryMovements,
    suppliers,
    udhaarCustomers,
    orders,
    cart,
    reservationExpiresAt,
    activeTrackingOrder,
    setActiveTrackingOrder,
    isOffline,
    setIsOffline,
    pendingSyncCount,
    recordMovement,
    addProductStock,
    createProduct,
    processPosSale,
    addUdhaarCredit,
    receiveUdhaarPayment,
    addToCart,
    updateCartQuantity,
    clearCart,
    placeCustomerOrder,
    updateOrderStatus,
    performStockAudit,
    toggleOndc,
    reorderWhatsAppMessage,
  }), [
    roleMode,
    setRoleMode,
    language,
    setLanguage,
    t,
    products,
    inventoryMovements,
    suppliers,
    udhaarCustomers,
    orders,
    cart,
    reservationExpiresAt,
    activeTrackingOrder,
    setActiveTrackingOrder,
    isOffline,
    setIsOffline,
    pendingSyncCount,
    recordMovement,
    addProductStock,
    createProduct,
    processPosSale,
    addUdhaarCredit,
    receiveUdhaarPayment,
    addToCart,
    updateCartQuantity,
    clearCart,
    placeCustomerOrder,
    updateOrderStatus,
    performStockAudit,
    toggleOndc,
    reorderWhatsAppMessage,
  ]);

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
