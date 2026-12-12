import React, { createContext, useContext, useState, useEffect } from 'react';
import type { Product, CartItem, ShippingAddress } from '../types/database.types';

export interface ShippingOption {
  id: string;
  name: string;
  cost: number;
  estimation: string;
}

export const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: 'regular', name: 'Ekspedisi Reguler (JNE / J&T / SiCepat)', cost: 18000, estimation: '2–3 Hari Kerja' },
  { id: 'b2b_cargo', name: 'Kargo B2B (JTR / Indah Cargo)', cost: 45000, estimation: '3–4 Hari Kerja' },
  { id: 'instant', name: 'Pengiriman Instan / Sameday (GrabExpress / GoSend)', cost: 25000, estimation: 'Pilih Jadwal Kirim (Hari Ini)' },
];

export const DEMO_ADDRESSES: ShippingAddress[] = [
  {
    id: 'addr-1',
    title: 'RUMAH / B2C',
    recipientName: 'Thoriq Haqqi',
    phone: '+62 812-3456-7890',
    address: 'Jl. Merdeka No. 45, RT 03/RW 02',
    city: 'Bandung, Jawa Barat',
    postalCode: '40111',
    customerType: 'B2C'
  },
  {
    id: 'addr-2',
    title: 'KAFE / B2B',
    recipientName: 'Kedai Kopi Kita (Budi S.)',
    phone: '+62 811-9876-5432',
    address: 'Jl. Ahmad Yani No. 128 (Kawasan Niaga)',
    city: 'Jakarta Selatan, DKI Jakarta',
    postalCode: '12190',
    customerType: 'B2B'
  }
];

interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: () => void;
  promoCode: string;
  discountAmount: number;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  b2bMembershipId: string;
  setB2bMembershipId: (id: string) => void;
  addresses: ShippingAddress[];
  selectedAddress: ShippingAddress;
  setSelectedAddress: (addr: ShippingAddress) => void;
  addAddress: (addr: Omit<ShippingAddress, 'id'>) => void;
  shippingOptions: ShippingOption[];
  selectedShipping: ShippingOption;
  setSelectedShipping: (opt: ShippingOption) => void;
  subtotal: number;
  totalAmount: number;
  getItemUnitPrice: (item: CartItem) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('nusaproduce_cart_items');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [promoCode, setPromoCode] = useState<string>('');
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [b2bMembershipId, setB2bMembershipId] = useState<string>('NUSA-B2B-2026-OK');
  
  const [addresses, setAddresses] = useState<ShippingAddress[]>(() => {
    try {
      const saved = localStorage.getItem('nusaproduce_addresses');
      return saved ? JSON.parse(saved) : DEMO_ADDRESSES;
    } catch {
      return DEMO_ADDRESSES;
    }
  });

  const [selectedAddress, setSelectedAddress] = useState<ShippingAddress>(addresses[0] || DEMO_ADDRESSES[0]);
  const [selectedShipping, setSelectedShipping] = useState<ShippingOption>(SHIPPING_OPTIONS[0]);

  useEffect(() => {
    try {
      localStorage.setItem('nusaproduce_cart_items', JSON.stringify(cart));
    } catch (e) {
      console.error('Failed to save cart to localStorage', e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('nusaproduce_addresses', JSON.stringify(addresses));
    } catch (e) {
      console.error('Failed to save addresses to localStorage', e);
    }
  }, [addresses]);

  const getItemUnitPrice = (item: CartItem): number => {
    const qty = item.quantity;
    if (qty >= 20) {
      return Number(item.product.price_b2b_tier2);
    } else if (qty >= 5) {
      return Number(item.product.price_b2b_tier1);
    } else {
      return Number(item.product.price_retail);
    }
  };

  const addToCart = (product: Product, quantity: number = 1) => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id);
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += quantity;
        return updated;
      } else {
        return [...prev, { product, quantity, selectedPackaging: product.packaging_size }];
      }
    });
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.product.id === productId) {
        return { ...item, quantity };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode('');
    setDiscountAmount(0);
  };

  const applyPromoCode = (code: string) => {
    const cleanCode = code.trim().toUpperCase();
    if (cleanCode === 'NUSAFAIR') {
      setPromoCode('NUSAFAIR');
      setDiscountAmount(20000);
      return { success: true, message: 'Kode promo "NUSAFAIR" berhasil digunakan! Potongan Rp20.000 diterapkan.' };
    } else if (cleanCode === '') {
      setPromoCode('');
      setDiscountAmount(0);
      return { success: true, message: 'Kode promo dikosongkan.' };
    } else {
      return { success: false, message: 'Kode promo tidak valid atau telah kedaluwarsa. Gunakan "NUSAFAIR".' };
    }
  };

  const addAddress = (newAddr: Omit<ShippingAddress, 'id'>) => {
    const created: ShippingAddress = {
      ...newAddr,
      id: 'addr-' + Date.now()
    };
    setAddresses(prev => {
      const updated = [...prev, created];
      return updated;
    });
    setSelectedAddress(created);
  };

  const subtotal = cart.reduce((sum, item) => sum + (getItemUnitPrice(item) * item.quantity), 0);
  const totalAmount = Math.max(0, subtotal - discountAmount + selectedShipping.cost);

  return (
    <CartContext.Provider value={{
      cart,
      addToCart,
      removeFromCart,
      updateQuantity,
      clearCart,
      promoCode,
      discountAmount,
      applyPromoCode,
      b2bMembershipId,
      setB2bMembershipId,
      addresses,
      selectedAddress,
      setSelectedAddress,
      addAddress,
      shippingOptions: SHIPPING_OPTIONS,
      selectedShipping,
      setSelectedShipping,
      subtotal,
      totalAmount,
      getItemUnitPrice
    }}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
