export interface Product {
  id: string;
  sku: string;
  name: string;
  category: string;
  cooperative_name: string;
  origin_region: string;
  packaging_size: string;
  roast_level?: string | null;
  price_retail: number;
  price_b2b_tier1: number; // 5 - 19 pack
  price_b2b_tier2: number; // >= 20 pack
  stock: number;
  image_url: string;
  description?: string | null;
  traceability_specs?: Record<string, any>;
  created_at?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedPackaging?: string;
}

export interface ShippingAddress {
  id: string;
  title: string;
  recipientName: string;
  phone: string;
  address: string;
  city: string;
  postalCode: string;
  customerType: 'B2C' | 'B2B';
}

export interface Order {
  id?: string;
  order_number: string;
  customer_name: string;
  customer_type: string;
  shipping_address: string;
  shipping_method: string;
  shipping_cost: number;
  payment_method: string;
  needs_tax_invoice: boolean;
  items: CartItem[];
  subtotal: number;
  discount_amount: number;
  total_amount: number;
  status?: string;
  created_at?: string;
}