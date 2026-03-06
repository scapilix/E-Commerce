export type Product = {
  id: string;
  sku: string;
  name: string;
  description: string;
  category: string;
  price: number;
  cost_price?: number;
  compare_at_price?: number;
  image_url?: string;
  image_url_2?: string;
  meta_title?: string;
  meta_description?: string;
  created_at: string;
};

export type ProductVariant = {
  id: string;
  product_id: string;
  attribute_name: string;
  attribute_value: string;
  stock_quantity: number;
  created_at: string;
};

export type Order = {
  id: string;
  customer_id?: string;
  status: 'pending' | 'paid' | 'shipped' | 'cancelled';
  total_amount: number;
  payment_method?: string;
  created_at: string;
};

export type InventoryLog = {
  id: string;
  variant_id: string;
  change_amount: number;
  reason: string;
  created_at: string;
};
