export type ProductCategory = 'Blankets' | 'Mittens' | 'Bags' | 'Swaddles';

export type RouteView =
  | 'home'
  | 'catalog'
  | 'product'
  | 'saved'
  | 'bag'
  | 'orders'
  | 'about';

export type OrderStatus =
  | 'placed'
  | 'processing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface ProductSizeOption {
  id: string;
  label: string;
  price: number;
}

export interface ProductGalleryImage {
  src: string;
  alt: string;
}

export interface Product {
  id: string;
  order: number;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  organic: boolean;
  badge?: 'Bestseller' | 'New';
  isBestseller?: boolean;
  rating: number;
  reviewCount: number;
  description: string;
  materialsAndSafety: string;
  careInstructions: string;
  image: string;
  imageAlt: string;
  gallery: ProductGalleryImage[];
  colors: string[];
  sizes: ProductSizeOption[];
}

export interface BagItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  color: string;
  sizeLabel: string;
  unitPrice: number;
  quantity: number;
}

export interface ShippingAddress {
  name: string;
  address: string;
}

export interface OrderConfirmation {
  orderNumber: string;
  total: number;
  itemCount: number;
  giftNote?: string;
  shipTo: ShippingAddress;
  savedToAccount?: boolean;
}

export interface CustomerOrderRecord {
  id: string;
  orderNumber: string;
  userId: string;
  customerEmail: string;
  shipToName: string;
  shipToAddress: string;
  giftNote: string;
  itemsSummary: string[];
  itemCount: number;
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
  status: OrderStatus;
  createdAtMs: number;
}
