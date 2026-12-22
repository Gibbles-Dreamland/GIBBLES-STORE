export type ProductCategory = 'Blankets' | 'Mittens' | 'Bags' | 'Swaddles';

export type ProductBadge = 'Bestseller' | 'New' | 'Sale' | 'Limited';

export type CurrencyCode = 'USD' | 'INR' | 'EUR' | 'GBP';
export type CurrencySymbol = '$' | '₹' | '€' | '£';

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
  active?: boolean;
  name: string;
  subtitle: string;
  category: ProductCategory;
  price: number;
  organic: boolean;
  badge?: ProductBadge;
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

export interface StoreSettings {
  currencySymbol: CurrencySymbol;
  currencyCode: CurrencyCode;
  announcementText: string;
  freeShippingThreshold: number;
  flatShippingFee: number;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroImageUrl: string;
  contactEmail: string;
}

export type PolicySectionId =
  | 'shipping'
  | 'returns'
  | 'privacy'
  | 'terms'
  | 'safety'
  | 'grievance';

export interface StorePolicies {
  brandLegalName: string;
  aboutStory: string;
  shippingCardTitle: string;
  shippingCardText: string;
  returnsCardTitle: string;
  returnsCardText: string;
  careCardTitle: string;
  careCardText: string;
  supportPhone: string;
  supportHours: string;
  businessAddress: string;
  returnAddress: string;
  taxOrRegistrationId: string;
  shippingPolicy: string;
  returnRefundPolicy: string;
  privacyPolicy: string;
  termsConditions: string;
  safetyDisclaimer: string;
  footerTagline: string;
  footerShopHeading: string;
  footerPoliciesHeading: string;
  footerTrustText: string;
  grievanceOfficerName: string;
  grievanceOfficerContact: string;
  countryOfOrigin: string;
  grievancePolicy: string;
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
