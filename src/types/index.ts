export type Gender = 'men' | 'women' | 'unisex';

export type Category = {
  id: string;
  name: string;
  slug: string;
  gender: Gender | null;
  created_at: string;
};

export type Product = {
  id: string;
  name: string;
  slug: string;
  description: string;
  category_id: string | null;
  gender: Gender | null;
  price: number;
  original_price: number | null;
  is_featured: boolean;
  is_available: boolean;
  created_at: string;
  updated_at: string;
  category?: Category;
  images?: ProductImage[];  // included in list endpoints for card display
};

export type ProductImage = {
  id: string;
  product_id: string;
  image_url: string;
  display_order: number;
  is_primary: boolean;
  created_at: string;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  sku: string | null;
  size: string;
  color: string;
  price?: number;         // optional — not in DB, derived from product.price
  stock_quantity: number;
  is_available: boolean;
  created_at: string;
  updated_at: string;
};

export type ProductWithDetails = Product & {
  images: ProductImage[];
  variants: ProductVariant[];
  available_sizes: string[];
  available_colors: string[];
};

export type CartItem = {
  id: string;
  session_id: string;
  product_id: string;
  variant_id: string;
  quantity: number;
  created_at: string;
  updated_at: string;
  product: Product & { images: ProductImage[] };
  variant: ProductVariant;
};

export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export type Order = {
  id: string;
  order_number: string;
  customer_name: string;
  customer_phone: string;
  customer_email: string | null;
  delivery_address: string;
  city: string;
  notes: string | null;
  status: OrderStatus;
  payment_method: string;
  total_price: number;
  created_at: string;
  updated_at: string;
};

export type OrderItem = {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name: string;
  selected_size: string;
  selected_color: string;
  sku: string | null;
  unit_price: number;
  quantity: number;
  subtotal: number;
};

export type OrderWithItems = Order & {
  order_items: OrderItem[];
};

