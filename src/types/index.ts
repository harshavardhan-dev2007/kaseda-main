// ============================================
// KASEDA — Type Definitions
// ============================================

// --- Database Models ---

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  display_order: number;
  is_visible: boolean;
  created_at: string;
  updated_at: string;
}

export interface Drop {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  banner_url: string | null;
  launch_date: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  short_description: string | null;
  price: number;
  compare_at_price: number | null;
  category_id: string | null;
  drop_id: string | null;
  is_featured: boolean;
  is_active: boolean;
  seo_title: string | null;
  seo_description: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  category?: Category;
  colors?: ProductColor[];
  images?: ProductImage[];
  inventory?: ProductInventory[];
}

export interface ProductColor {
  id: string;
  product_id: string;
  name: string;
  hex_code: string;
  display_order: number;
}

export interface ProductImage {
  id: string;
  product_id: string;
  color_id: string | null;
  url: string;
  alt_text: string | null;
  type: 'main' | 'front' | 'back' | 'detail' | 'texture' | 'label' | 'model' | 'gallery';
  display_order: number;
}

export interface ProductInventory {
  id: string;
  product_id: string;
  color_id: string | null;
  size: 'S' | 'M' | 'L' | 'XL';
  sku: string | null;
  quantity: number;
}

export interface Customer {
  id: string;
  full_name: string | null;
  phone: string | null;
  created_at: string;
  updated_at: string;
}

export interface Address {
  id: string;
  customer_id: string;
  full_name: string;
  phone: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pincode: string;
  is_default: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  order_number: string;
  customer_id: string | null;
  status: OrderStatus;
  subtotal: number;
  discount: number;
  shipping_cost: number;
  total: number;
  shipping_address: Address;
  payment_id: string | null;
  payment_method: string | null;
  cashfree_order_id: string | null;
  cashfree_session_id: string | null;
  cashfree_payment_id: string | null;
  paid_timestamp: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
  // Relations
  items?: OrderItem[];
  customer?: Customer;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'packed'
  | 'shipped'
  | 'delivered'
  | 'cancelled'
  | 'returned';

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  color: string;
  size: string;
  quantity: number;
  price: number;
  created_at: string;
  // Relations
  product?: Product;
}

export interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  min_order_amount: number | null;
  max_discount: number | null;
  usage_limit: number | null;
  used_count: number;
  is_first_order_only: boolean;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export interface Review {
  id: string;
  product_id: string;
  customer_id: string | null;
  rating: number;
  title: string | null;
  body: string | null;
  is_verified: boolean;
  created_at: string;
  // Relations
  customer?: Customer;
}

export interface HomepageContent {
  id: string;
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

export interface SiteSetting {
  id: string;
  key: string;
  value: Record<string, unknown>;
  updated_at: string;
}

// --- Cart ---

export interface CartItem {
  product: Product;
  color: ProductColor;
  size: 'S' | 'M' | 'L' | 'XL';
  quantity: number;
  image_url: string;
}

// --- Checkout ---

export interface CheckoutFormData {
  fullName: string;
  phone: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
  deliveryMethod: 'standard' | 'express';
}

// --- UI State ---

export interface CategoryExplorerItem {
  category: Category;
  image_url: string;
  product_count: number;
}
