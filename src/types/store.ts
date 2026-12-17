export const DEFAULT_COLLECTIONS = [
  'Corporate Shoes',
  'Casual Shoes',
  'Sneakers',
  'Loafers',
  'Boots',
  'Slides / Palm Slippers',
  'Sandals',
  'Watches',
  'Smartwatches',
  'Other Accessories',
] as const;

export type ProductCategory = string;

export type AssetReviewStatus =
  | 'approved'
  | 'review_required'
  | 'duplicate_candidate';

export interface ProductMedia {
  id: string;
  imageId?: string;
  url: string;
  angleLabel: string;
  isMain?: boolean;
  displayOrder?: number;
  mediaSource?: 'owner-asset' | 'device-upload' | 'external-url';
  storageBacked?: boolean;
  objectPosition?: string;
  scale?: number;
}

export interface WatchSpecifications {
  model?: string;
  caseMaterial?: string;
  strapMaterial?: string;
  displayType?: string;
  batteryInfo?: string;
}

export interface ProductSizeStock {
  size: number;
  stock: number;
  priceOverride?: number;
}

export type ProductStatus = 'published' | 'draft' | 'archived';

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  compareAtPrice?: number;
  description: string;
  craftsmanshipNotes: string[];
  material: string;
  soleType: string;
  colorway: string;
  watchSpecs?: WatchSpecifications;
  images: ProductMedia[];
  videoUrl?: string;
  videoLabel?: string;
  sizes: ProductSizeStock[];
  stock?: number;
  status?: ProductStatus;
  isFeatured?: boolean;
  isNewArrival: boolean;
  isBestSeller: boolean;
  isActive: boolean;
  reviewStatus?: AssetReviewStatus;
  reviewIssues?: string[];
  createdAt: string;
}

export interface AssetManifestRecord {
  index: number;
  imageId: string;
  originalFilename: string;
  sourceName: string;
  assetPath: string;
  sha256Prefix?: string;
  productId: string;
  productGrouping: string;
  assignedCategory: ProductCategory;
  displayOrder: number;
  isMainImage: boolean;
  reviewStatus: AssetReviewStatus;
  reviewNotes: string;
}

export interface CartItem {
  id: string;
  productId: string;
  size: number;
  quantity: number;
}

export const ORDER_STATUS_WORKFLOW = [
  'Awaiting Payment',
  'Payment Received',
  'Processing',
  'Ready for Dispatch',
  'Dispatched',
  'Delivered',
  'Cancelled',
] as const;

export type CanonicalOrderStatus = (typeof ORDER_STATUS_WORKFLOW)[number];

export type OrderStatus =
  | CanonicalOrderStatus
  | 'Pending Confirmation'
  | 'Quality Inspection';

export type PaymentMethod = 'whatsapp' | 'paystack';

export const PAYMENT_STATUS_OPTIONS = [
  'Awaiting WhatsApp Confirmation',
  'Pending Verification',
  'Paid',
  'Failed',
  'Abandoned',
  'Unpaid',
] as const;

export type PaymentStatus = (typeof PAYMENT_STATUS_OPTIONS)[number];

export interface OrderItem {
  productId: string;
  productName: string;
  sku: string;
  size: number;
  quantity: number;
  unitPrice: number;
}

export interface CustomerDetails {
  fullName: string;
  email: string;
  phone: string;
  state: string;
  city: string;
  address: string;
  notes?: string;
}

export interface OrderStatusHistoryEntry {
  id: string;
  orderId: string;
  previousStatus: string | null;
  newStatus: string;
  previousPaymentStatus?: string | null;
  newPaymentStatus?: string | null;
  note?: string | null;
  changedByClerkId?: string | null;
  changedByEmail?: string | null;
  createdAt: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  createdAt: string;
  updatedAt?: string;
  customer: CustomerDetails;
  items: OrderItem[];
  subtotal: number;
  discountCode?: string;
  discountAmount: number;
  deliveryFee: number;
  total: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  paymentReference?: string | null;
  paystackGatewayResponse?: string | null;
  idempotencyKey?: string | null;
  statusHistory?: OrderStatusHistoryEntry[];
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  minOrderAmount: number;
  isActive: boolean;
  description: string;
  usageCount: number;
}

export interface ProductReview {
  id: string;
  productId: string;
  authorName: string;
  authorLocation: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  status: 'approved' | 'pending' | 'hidden';
  createdAt: string;
}

export interface AdminNotification {
  id: string;
  type: 'order' | 'stock' | 'review' | 'newsletter';
  title: string;
  message: string;
  createdAt: string;
  read: boolean;
  orderId?: string;
}

export interface StoreSettings {
  brandName: string;
  tagline: string;
  whatsappNumber: string;
  customerServicePhone: string;
  email: string;
  location: string;
  currencySymbol: string;
  fixedDeliveryFee: number;
  freeDeliveryThreshold: number;
  enableFreeDeliveryThreshold: boolean;
}

export interface CategoryMeta {
  name: ProductCategory;
  slug: string;
  headline: string;
  description: string;
  image: string;
}
