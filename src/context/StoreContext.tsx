import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { createClerkSupabaseClient, supabase } from '../lib/supabaseClient';
import {
  ASSET_MANIFEST,
  CATEGORIES_META,
  DEFAULT_SETTINGS,
  INITIAL_COUPONS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
} from '../data/catalog';
import {
  AdminNotification,
  AssetManifestRecord,
  CartItem,
  CategoryMeta,
  Coupon,
  CustomerDetails,
  DEFAULT_COLLECTIONS,
  Order,
  OrderStatus,
  OrderStatusHistoryEntry,
  PaymentStatus,
  Product,
  ProductReview,
  ProductStatus,
  StoreSettings,
} from '../types/store';
import {
  buildWhatsAppOrderMessage,
  buildWhatsAppOrderUrl,
  formatVariantSize,
  normalizeOrderStatus,
} from '../utils/format';

export function mapDbOrderRow(row: any): Order {
  const historyRows: OrderStatusHistoryEntry[] = Array.isArray(row?.status_history)
    ? row.status_history.map((h: any) => ({
        id: String(h.id ?? `hist-${Math.random()}`),
        orderId: String(h.order_id ?? row.id ?? ''),
        previousStatus: h.previous_status ? normalizeOrderStatus(h.previous_status) : null,
        newStatus: normalizeOrderStatus(h.new_status ?? row?.order_status ?? 'Awaiting Payment'),
        previousPaymentStatus: h.previous_payment_status ?? null,
        newPaymentStatus: h.new_payment_status ?? null,
        note: h.note ?? null,
        changedByClerkId: h.changed_by_clerk_id ?? null,
        changedByEmail: h.changed_by_email ?? null,
        createdAt: String(h.created_at ?? row?.created_at ?? new Date().toISOString()),
      }))
    : [];

  return {
    id: String(row.id),
    orderNumber: String(row.order_number),
    createdAt: String(row.created_at ?? new Date().toISOString()),
    updatedAt: row.updated_at ? String(row.updated_at) : String(row.created_at ?? new Date().toISOString()),
    customer: {
      fullName: String(row.customer?.fullName ?? ''),
      email: String(row.customer?.email ?? ''),
      phone: String(row.customer?.phone ?? ''),
      state: String(row.customer?.state ?? ''),
      city: String(row.customer?.city ?? ''),
      address: String(row.customer?.address ?? ''),
      notes: typeof row.customer?.notes === 'string' ? row.customer.notes : '',
    },
    items: Array.isArray(row.items)
      ? row.items.map((it: any) => ({
          productId: String(it.productId ?? ''),
          productName: String(it.productName ?? it.name ?? ''),
          sku: String(it.sku ?? ''),
          size: Number(it.size ?? -1),
          quantity: Number(it.quantity ?? 1),
          unitPrice: Number(it.unitPrice ?? 0),
        }))
      : [],
    subtotal: Number(row.subtotal ?? 0),
    discountCode: row.discount_code ?? undefined,
    discountAmount: Number(row.discount_amount ?? 0),
    deliveryFee: Number(row.delivery_fee ?? 0),
    total: Number(row.total ?? 0),
    paymentMethod: row.payment_method === 'paystack' ? 'paystack' : 'whatsapp',
    paymentStatus: (row.payment_status ?? 'Awaiting WhatsApp Confirmation') as PaymentStatus,
    orderStatus: normalizeOrderStatus(row.order_status ?? 'Awaiting Payment'),
    paymentReference: row.payment_reference ?? null,
    paystackGatewayResponse: row.paystack_gateway_response ?? null,
    idempotencyKey: row.idempotency_key ?? null,
    statusHistory: historyRows,
  };
}

export function isProductPublic(product: Product): boolean {
  if (!product.isActive) return false;
  if (product.status === 'draft' || product.status === 'archived') return false;
  return true;
}

export function getProductTotalStock(product: Product): number {
  if (product.sizes && product.sizes.length > 0) {
    return product.sizes.reduce((sum, s) => sum + s.stock, 0);
  }
  return typeof product.stock === 'number' ? Math.max(0, product.stock) : 0;
}

export function getProductReviewIssues(product: Product): string[] {
  const issues: string[] = [...(product.reviewIssues ?? [])];
  if (!product.name.trim()) issues.push('Missing product title');
  if (product.brand.trim().toUpperCase() === 'UNASSIGNED') {
    issues.push('Unverified brand label');
  }
  if (!product.price || product.price <= 0) issues.push('Missing valid NGN price');
  if (!product.images || product.images.length === 0) issues.push('No product imagery attached');
  if (product.reviewStatus === 'review_required' && issues.length === 0) {
    issues.push('Flagged for administrator verification before publishing');
  }
  return Array.from(new Set(issues));
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): { ok: boolean; error?: string } {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return { ok: true };
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.code === 22);
    return {
      ok: false,
      error: isQuota
        ? 'Browser local storage limit reached. Reduce uploaded image sizes or delete unused draft photos until Supabase Storage is connected.'
        : 'Unable to persist changes to browser storage.',
    };
  }
}

function migrateStoredCategories(stored: CategoryMeta[]): CategoryMeta[] {
  const hasSmartwatches = stored.some(
    (c) => c.name.toLowerCase() === 'smartwatches' || c.slug === 'smartwatches'
  );
  if (hasSmartwatches) return stored;
  const smartMeta = CATEGORIES_META.find((c) => c.name === 'Smartwatches');
  if (!smartMeta) return stored;
  const watchesIdx = stored.findIndex((c) => c.name === 'Watches');
  if (watchesIdx >= 0) {
    const next = [...stored];
    next.splice(watchesIdx + 1, 0, smartMeta);
    return next;
  }
  return [...stored, smartMeta];
}

function migrateStoredProducts(stored: Product[]): Product[] {
  const initialMap = new Map(INITIAL_PRODUCTS.map((p) => [p.id, p]));
  return stored.map((item) => {
    const normalizedStatus: ProductStatus =
      item.status ?? (item.isActive ? 'published' : 'draft');
    // Migrate untouched smartwatch collector sets from Watches -> Smartwatches
    if ((item.id === 'sl-wat-048' || item.id === 'sl-wat-049') && item.category === 'Watches') {
      const fresh = initialMap.get(item.id);
      if (fresh) {
        return {
          ...item,
          category: 'Smartwatches',
          watchSpecs: item.watchSpecs ?? fresh.watchSpecs,
          sizes:
            item.sizes.length === 1 && item.sizes[0]?.size === 45
              ? []
              : item.sizes,
          stock:
            item.stock ??
            (item.sizes.length === 1 && item.sizes[0]?.size === 45
              ? item.sizes[0].stock
              : fresh.stock),
          status: normalizedStatus,
          isActive: normalizedStatus === 'published',
        };
      }
    }
    return {
      ...item,
      status: normalizedStatus,
      isActive: normalizedStatus === 'published',
    };
  });
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone?: 'gold' | 'neutral' | 'error';
}

interface StoreContextValue {
  products: Product[];
  categories: CategoryMeta[];
  manifestRecords: AssetManifestRecord[];
  orders: Order[];
  coupons: Coupon[];
  reviews: ProductReview[];
  notifications: AdminNotification[];
  settings: StoreSettings;
  newsletterEmails: string[];

  cart: CartItem[];
  appliedCouponCode: string | null;
  wishlist: string[];
  recentlyViewed: string[];

  cartSubtotal: number;
  cartDiscountAmount: number;
  cartDeliveryFee: number;
  cartTotal: number;
  cartItemCount: number;

  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  isSearchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  activeModalProductId: string | null;
  openProductModal: (productId: string) => void;
  closeProductModal: () => void;

  toasts: ToastMessage[];
  pushToast: (title: string, detail?: string, tone?: 'gold' | 'neutral' | 'error') => void;
  dismissToast: (id: string) => void;

  addToCart: (productId: string, size: number, quantity?: number, openDrawer?: boolean) => void;
  removeFromCart: (cartItemId: string) => void;
  updateCartQuantity: (cartItemId: string, quantity: number) => void;
  updateCartSize: (cartItemId: string, newSize: number) => void;
  clearCart: () => void;

  applyCouponCode: (code: string) => { ok: boolean; message: string };
  removeCoupon: () => void;

  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;

  createWhatsAppOrder: (
    customer: CustomerDetails,
    options?: {
      idempotencyKey?: string;
      getToken?: () => Promise<string | null>;
    }
  ) => Promise<{
    ok: boolean;
    order?: Order;
    whatsappUrl?: string;
    messageText?: string;
    duplicatePrevented?: boolean;
    error?: string;
  }>;

  adminOrdersLoading: boolean;
  adminOrdersError: string | null;
  refreshAdminOrders: (getToken: () => Promise<string | null>) => Promise<{ ok: boolean; error?: string }>;

  addReview: (review: Omit<ProductReview, 'id' | 'createdAt' | 'status'>) => void;
  subscribeNewsletter: (email: string) => { ok: boolean; message: string };

  // Admin actions
  upsertProduct: (product: Product) => { ok: boolean; error?: string };
  setProductStatus: (productId: string, status: ProductStatus) => void;
  approveProductForStorefront: (productId: string, categoryOverride?: string) => void;
  deleteProduct: (productId: string) => void;
  updateProductStock: (productId: string, size: number, stock: number) => void;
  updateOrderStatus: (
    orderId: string,
    orderStatus: OrderStatus,
    paymentStatus?: PaymentStatus,
    options?: { note?: string; getToken?: () => Promise<string | null> }
  ) => Promise<{ ok: boolean; order?: Order; error?: string }>;
  upsertCoupon: (coupon: Coupon) => void;
  toggleCouponActive: (couponId: string) => void;
  deleteCoupon: (couponId: string) => void;
  updateReviewStatus: (reviewId: string, status: ProductReview['status']) => void;
  deleteReview: (reviewId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (next: StoreSettings) => void;
  updateCategoryMeta: (next: CategoryMeta) => void;
  createCategory: (category: CategoryMeta) => { ok: boolean; message: string };
  deleteCategory: (slug: string) => { ok: boolean; message: string };
  syncAllProductsToSupabase: () => Promise<{ ok: boolean; error?: string }>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const INITIAL_NOTIFICATIONS: AdminNotification[] = [
  {
    id: 'notif-1',
    type: 'order',
    title: 'New WhatsApp Order SL-2026-1055',
    message: 'Ifeanyi Nwosu requested Obsidian Horsebit Velvet Loafer (EU 44) in Benin City.',
    createdAt: '2026-11-30T11:20:00Z',
    read: false,
  },
  {
    id: 'notif-2',
    type: 'stock',
    title: 'Low Stock Notice: Edo Double Monk-Strap',
    message: 'Size EU 45 is currently out of stock; Size EU 40 has 2 pairs remaining.',
    createdAt: '2026-11-29T09:10:00Z',
    read: false,
  },
  {
    id: 'notif-3',
    type: 'review',
    title: 'New 5-Star Client Review',
    message: 'Damilola Fashola reviewed Igun Minimalist Court Sneaker.',
    createdAt: '2026-11-24T11:10:00Z',
    read: true,
  },
];

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>(() =>
    migrateStoredProducts(readStorage('sage_products_v2', INITIAL_PRODUCTS))
  );
  const [categories, setCategories] = useState<CategoryMeta[]>(() =>
    migrateStoredCategories(readStorage('sage_categories_v2', CATEGORIES_META))
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage('sage_orders_v2', INITIAL_ORDERS)
  );
  const [coupons, setCoupons] = useState<Coupon[]>(() =>
    readStorage('sage_coupons_v1', INITIAL_COUPONS)
  );
  const [reviews, setReviews] = useState<ProductReview[]>(() =>
    readStorage('sage_reviews_v2', INITIAL_REVIEWS)
  );
  const [notifications, setNotifications] = useState<AdminNotification[]>(() =>
    readStorage('sage_notifications_v2', INITIAL_NOTIFICATIONS)
  );
  const [settings, setSettings] = useState<StoreSettings>(() => {
    const v2 = readStorage<StoreSettings | null>('sage_settings_v2', null);
    if (v2) return v2;
    const v1 = readStorage<StoreSettings | null>('sage_settings_v1', null);
    if (v1) {
      return {
        ...DEFAULT_SETTINGS,
        ...v1,
        fixedDeliveryFee: 4000,
      };
    }
    return DEFAULT_SETTINGS;
  });
  const [newsletterEmails, setNewsletterEmails] = useState<string[]>(() =>
    readStorage('sage_newsletter_v1', [])
  );

  const [cart, setCart] = useState<CartItem[]>(() => readStorage('sage_cart_v2', []));
  const [appliedCouponCode, setAppliedCouponCode] = useState<string | null>(() =>
    readStorage('sage_coupon_v1', null)
  );
  const [wishlist, setWishlist] = useState<string[]>(() =>
    readStorage('sage_wishlist_v2', [])
  );
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(() =>
    readStorage('sage_recent_v2', [])
  );

  const [isCartOpen, setCartOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [activeModalProductId, setActiveModalProductId] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [adminOrdersLoading, setAdminOrdersLoading] = useState(false);
  const [adminOrdersError, setAdminOrdersError] = useState<string | null>(null);

  useEffect(() => {
    writeStorage('sage_products_v2', products);
  }, [products]);
  useEffect(() => {
    writeStorage('sage_categories_v2', categories);
  }, [categories]);
  useEffect(() => {
    writeStorage('sage_orders_v2', orders);
  }, [orders]);
  useEffect(() => {
    writeStorage('sage_coupons_v1', coupons);
  }, [coupons]);
  useEffect(() => {
    writeStorage('sage_reviews_v2', reviews);
  }, [reviews]);
  useEffect(() => {
    writeStorage('sage_notifications_v2', notifications);
  }, [notifications]);
  useEffect(() => {
    writeStorage('sage_settings_v2', settings);
  }, [settings]);
  useEffect(() => {
    writeStorage('sage_newsletter_v1', newsletterEmails);
  }, [newsletterEmails]);
  useEffect(() => {
    writeStorage('sage_cart_v2', cart);
  }, [cart]);
  useEffect(() => {
    writeStorage('sage_coupon_v1', appliedCouponCode);
  }, [appliedCouponCode]);
  useEffect(() => {
    writeStorage('sage_wishlist_v2', wishlist);
  }, [wishlist]);
  useEffect(() => {
    writeStorage('sage_recent_v2', recentlyViewed);
  }, [recentlyViewed]);

  useEffect(() => {
    const onStorageSync = (e: StorageEvent) => {
      if (e.key === 'sage_products_v2' && e.newValue) {
        try {
          setProducts(migrateStoredProducts(JSON.parse(e.newValue) as Product[]));
        } catch {
          // ignore invalid JSON
        }
      } else if (e.key === 'sage_categories_v2' && e.newValue) {
        try {
          setCategories(migrateStoredCategories(JSON.parse(e.newValue) as CategoryMeta[]));
        } catch {
          // ignore
        }
      } else if (e.key === 'sage_settings_v2' && e.newValue) {
        try {
          setSettings(JSON.parse(e.newValue) as StoreSettings);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener('storage', onStorageSync);
    return () => window.removeEventListener('storage', onStorageSync);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (title: string, detail?: string, tone: 'gold' | 'neutral' | 'error' = 'gold') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { id, title, detail, tone }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 3600);
    },
    [dismissToast]
  );

  const getProductUnitPrice = useCallback((product: Product, size: number) => {
    const sizeEntry = product.sizes.find((s) => s.size === size);
    return sizeEntry?.priceOverride ?? product.price;
  }, []);

  const cartSubtotal = useMemo(() => {
    return cart.reduce((sum, item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return sum;
      return sum + getProductUnitPrice(product, item.size) * item.quantity;
    }, 0);
  }, [cart, products, getProductUnitPrice]);

  const activeCoupon = useMemo(() => {
    if (!appliedCouponCode) return null;
    return (
      coupons.find(
        (c) =>
          c.code.toUpperCase() === appliedCouponCode.toUpperCase() &&
          c.isActive &&
          cartSubtotal >= c.minOrderAmount
      ) ?? null
    );
  }, [appliedCouponCode, coupons, cartSubtotal]);

  const cartDiscountAmount = useMemo(() => {
    if (!activeCoupon || cartSubtotal === 0) return 0;
    if (activeCoupon.discountType === 'percentage') {
      return Math.round((cartSubtotal * activeCoupon.value) / 100);
    }
    return Math.min(activeCoupon.value, cartSubtotal);
  }, [activeCoupon, cartSubtotal]);

  const cartDeliveryFee = useMemo(() => {
    if (cart.length === 0) return 0;
    if (
      settings.enableFreeDeliveryThreshold &&
      cartSubtotal - cartDiscountAmount >= settings.freeDeliveryThreshold
    ) {
      return 0;
    }
    return settings.fixedDeliveryFee;
  }, [cart.length, cartSubtotal, cartDiscountAmount, settings]);

  const cartTotal = useMemo(() => {
    return Math.max(0, cartSubtotal - cartDiscountAmount + cartDeliveryFee);
  }, [cartSubtotal, cartDiscountAmount, cartDeliveryFee]);

  const cartItemCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const openProductModal = useCallback((productId: string) => {
    setActiveModalProductId(productId);
    setRecentlyViewed((prev) => {
      const next = [productId, ...prev.filter((id) => id !== productId)];
      return next.slice(0, 8);
    });
  }, []);

  const closeProductModal = useCallback(() => {
    setActiveModalProductId(null);
  }, []);

  const addToCart = useCallback(
    (productId: string, size: number, quantity = 1, openDrawer = true) => {
      const product = products.find((p) => p.id === productId);
      if (!product) return;
      const isUnsized = size < 0 || product.sizes.length === 0;
      const sizeRecord = isUnsized
        ? undefined
        : product.sizes.find((s) => s.size === size);
      const availableStock = isUnsized
        ? product.stock ?? 0
        : sizeRecord?.stock ?? 0;
      const sizeLabel = formatVariantSize(size, product.category);
      if (availableStock <= 0) {
        pushToast('Stock Unavailable', `${sizeLabel} is currently out of stock.`, 'error');
        return;
      }

      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.productId === productId && item.size === size
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          const nextQty = Math.min(availableStock, updated[existingIndex].quantity + quantity);
          updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty };
          return updated;
        }
        return [
          ...prev,
          {
            id: `${productId}-${size}-${Date.now()}`,
            productId,
            size,
            quantity: Math.min(quantity, availableStock),
          },
        ];
      });

      pushToast('Added to Bag', `${product.name}${isUnsized ? '' : ` · ${sizeLabel}`}`, 'gold');
      if (openDrawer) {
        setCartOpen(true);
      }
    },
    [products, pushToast]
  );

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  }, []);

  const updateCartQuantity = useCallback(
    (cartItemId: string, quantity: number) => {
      if (quantity <= 0) {
        removeFromCart(cartItemId);
        return;
      }
      setCart((prev) =>
        prev.map((item) => {
          if (item.id !== cartItemId) return item;
          const product = products.find((p) => p.id === item.productId);
          const stock =
            item.size < 0
              ? product?.stock ?? 10
              : product?.sizes.find((s) => s.size === item.size)?.stock ?? 10;
          return { ...item, quantity: Math.min(quantity, Math.max(1, stock)) };
        })
      );
    },
    [products, removeFromCart]
  );

  const updateCartSize = useCallback(
    (cartItemId: string, newSize: number) => {
      setCart((prev) => {
        const target = prev.find((i) => i.id === cartItemId);
        if (!target) return prev;
        const product = products.find((p) => p.id === target.productId);
        const sizeStock = product?.sizes.find((s) => s.size === newSize)?.stock ?? 0;
        if (sizeStock <= 0) return prev;

        const duplicate = prev.find(
          (i) => i.id !== cartItemId && i.productId === target.productId && i.size === newSize
        );
        if (duplicate) {
          return prev
            .filter((i) => i.id !== cartItemId)
            .map((i) =>
              i.id === duplicate.id
                ? { ...i, quantity: Math.min(sizeStock, i.quantity + target.quantity) }
                : i
            );
        }

        return prev.map((i) =>
          i.id === cartItemId
            ? { ...i, size: newSize, quantity: Math.min(i.quantity, sizeStock) }
            : i
        );
      });
    },
    [products]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedCouponCode(null);
  }, []);

  const applyCouponCode = useCallback(
    (code: string): { ok: boolean; message: string } => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: 'Enter a privilege code to apply.' };
      }
      const found = coupons.find((c) => c.code.toUpperCase() === normalized);
      if (!found || !found.isActive) {
        return { ok: false, message: 'This privilege code is invalid or expired.' };
      }
      if (cartSubtotal < found.minOrderAmount) {
        return {
          ok: false,
          message: `Minimum order of ₦${found.minOrderAmount.toLocaleString('en-NG')} required for ${found.code}.`,
        };
      }
      setAppliedCouponCode(found.code);
      pushToast('Privilege Code Applied', found.description, 'gold');
      return { ok: true, message: `${found.code} applied successfully.` };
    },
    [coupons, cartSubtotal, pushToast]
  );

  const removeCoupon = useCallback(() => {
    setAppliedCouponCode(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      const product = products.find((p) => p.id === productId);
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          pushToast('Removed from Wishlist', product?.name, 'neutral');
          return prev.filter((id) => id !== productId);
        }
        pushToast('Saved to Wishlist', product?.name, 'gold');
        return [productId, ...prev];
      });
    },
    [products, pushToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const createWhatsAppOrder = useCallback(
    async (
      customer: CustomerDetails,
      options?: {
        idempotencyKey?: string;
        getToken?: () => Promise<string | null>;
      }
    ) => {
      const detailedItems = cart
        .map((ci) => {
          const product = products.find((p) => p.id === ci.productId);
          if (!product) return null;
          return {
            productId: product.id,
            name: product.name,
            category: product.category,
            sku: product.sku,
            size: ci.size,
            quantity: ci.quantity,
            unitPrice: getProductUnitPrice(product, ci.size),
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null);

      if (detailedItems.length === 0) {
        return {
          ok: false,
          error: 'Your shopping bag is empty. Add items before placing a WhatsApp order.',
        };
      }

      try {
        const token = options?.getToken ? await options.getToken().catch(() => null) : null;
        const client = token ? createClerkSupabaseClient(async () => token) : supabase;

        const { data, error } = await client.functions.invoke('create-whatsapp-order', {
          body: {
            items: detailedItems.map((d) => ({
              productId: d.productId,
              productName: d.name,
              sku: d.sku,
              size: d.size,
              quantity: d.quantity,
              unitPrice: d.unitPrice,
            })),
            customer,
            couponCode: activeCoupon?.code ?? null,
            idempotencyKey: options?.idempotencyKey ?? null,
            deliveryFeeOverride: cartDeliveryFee,
          },
        });

        if (error || !data?.success || !data?.order) {
          const message =
            data?.error ||
            error?.message ||
            'Unable to save your order right now. Please check your connection and retry.';
          pushToast('Order Save Failed', message, 'error');
          return { ok: false, error: message };
        }

        const persistedOrder = mapDbOrderRow(data.order);
        const duplicatePrevented = Boolean(data.duplicatePrevented);

        const whatsappPayload = {
          orderNumber: persistedOrder.orderNumber,
          whatsappBusinessNumber: settings.whatsappNumber,
          items: detailedItems.map((d) => ({
            name: d.name,
            category: d.category,
            size: d.size,
            quantity: d.quantity,
            unitPrice: d.unitPrice,
          })),
          subtotal: persistedOrder.subtotal,
          discountCode: persistedOrder.discountCode,
          discountAmount: persistedOrder.discountAmount,
          deliveryFee: persistedOrder.deliveryFee,
          total: persistedOrder.total,
          customer: persistedOrder.customer,
        };

        const whatsappUrl = buildWhatsAppOrderUrl(whatsappPayload);
        const messageText = buildWhatsAppOrderMessage(whatsappPayload);

        setOrders((prev) => {
          const withoutDup = prev.filter(
            (o) => o.id !== persistedOrder.id && o.orderNumber !== persistedOrder.orderNumber
          );
          return [persistedOrder, ...withoutDup];
        });

        if (!duplicatePrevented) {
          // Notify admin via email best-effort after order is safely stored in Supabase
          supabase.functions
            .invoke('send-order-email', {
              body: {
                type: 'new-order',
                order: persistedOrder,
                siteUrl: typeof window !== 'undefined' ? window.location.origin : '',
              },
            })
            .then(({ error: mailErr }) => {
              if (mailErr) console.warn('[Admin Email Notification Notice]:', mailErr.message);
            });

          if (activeCoupon) {
            setCoupons((prev) =>
              prev.map((c) =>
                c.id === activeCoupon.id ? { ...c, usageCount: c.usageCount + 1 } : c
              )
            );
          }

          setNotifications((prev) => [
            {
              id: `notif-${Date.now()}`,
              type: 'order',
              title: `New WhatsApp Order ${persistedOrder.orderNumber}`,
              message: `${customer.fullName} (${customer.city}, ${customer.state}) — ₦${persistedOrder.total.toLocaleString('en-NG')}`,
              createdAt: persistedOrder.createdAt,
              read: false,
              orderId: persistedOrder.id,
            },
            ...prev,
          ]);
        }

        clearCart();
        return {
          ok: true,
          order: persistedOrder,
          whatsappUrl,
          messageText,
          duplicatePrevented,
        };
      } catch (err: any) {
        const message = err?.message || 'Unable to save order to database. Please retry.';
        pushToast('Order Save Failed', message, 'error');
        return { ok: false, error: message };
      }
    },
    [
      cart,
      products,
      getProductUnitPrice,
      activeCoupon,
      cartDeliveryFee,
      settings.whatsappNumber,
      clearCart,
      pushToast,
    ]
  );

  const addReview = useCallback(
    (review: Omit<ProductReview, 'id' | 'createdAt' | 'status'>) => {
      const next: ProductReview = {
        ...review,
        id: `rev-${Date.now()}`,
        createdAt: new Date().toISOString(),
        status: 'approved',
      };
      setReviews((prev) => [next, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          type: 'review',
          title: `New Client Review (${review.rating}/5)`,
          message: `${review.authorName} reviewed a product: "${review.title}"`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev,
      ]);
      pushToast('Review Published', 'Thank you for sharing your experience.', 'gold');
    },
    [pushToast]
  );

  const subscribeNewsletter = useCallback(
    (email: string): { ok: boolean; message: string } => {
      const trimmed = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
        return { ok: false, message: 'Please enter a valid email address.' };
      }
      if (newsletterEmails.includes(trimmed)) {
        return { ok: true, message: 'You are already subscribed to SAGE LUXURIES dispatches.' };
      }
      setNewsletterEmails((prev) => [trimmed, ...prev]);
      setNotifications((prev) => [
        {
          id: `notif-${Date.now()}`,
          type: 'newsletter',
          title: 'New Private List Subscriber',
          message: `${trimmed} joined the SAGE LUXURIES dispatch list.`,
          createdAt: new Date().toISOString(),
          read: false,
        },
        ...prev,
      ]);
      return { ok: true, message: 'Welcome to the SAGE LUXURIES Private Dispatch.' };
    },
    [newsletterEmails]
  );

  // Admin handlers
  const upsertProduct = useCallback(
    (product: Product): { ok: boolean; error?: string } => {
      const resolvedStatus: ProductStatus =
        product.status ?? (product.isActive ? 'published' : 'draft');
      const isPublished = resolvedStatus === 'published';

      const nextProduct: Product = {
        ...product,
        status: resolvedStatus,
        isActive: isPublished,
        reviewStatus: isPublished
          ? 'approved'
          : product.reviewStatus ?? 'review_required',
        reviewIssues: isPublished ? undefined : product.reviewIssues,
      };

      const exists = products.some((p) => p.id === nextProduct.id);
      const nextProducts = exists
        ? products.map((p) => (p.id === nextProduct.id ? nextProduct : p))
        : [nextProduct, ...products];

      const persisted = writeStorage('sage_products_v2', nextProducts);
      if (!persisted.ok) {
        pushToast('Save Failed', persisted.error, 'error');
        return persisted;
      }

      setProducts(nextProducts);

      // Upsert into Supabase database table 'products'
      supabase.from('products').upsert([
        {
          id: nextProduct.id,
          sku: nextProduct.sku,
          name: nextProduct.name,
          brand: nextProduct.brand,
          category: nextProduct.category,
          price: nextProduct.price,
          compare_at_price: nextProduct.compareAtPrice,
          stock: getProductTotalStock(nextProduct),
          sizes: nextProduct.sizes,
          images: nextProduct.images,
          status: nextProduct.status,
          is_active: nextProduct.isActive,
          is_featured: nextProduct.isFeatured,
          review_status: nextProduct.reviewStatus,
          review_issues: nextProduct.reviewIssues,
          watch_specs: nextProduct.watchSpecs,
        }
      ]).then(({ error }) => {
        if (error) console.warn('[Supabase Product Upsert Notice]:', error.message);
      });

      const statusLabel =
        resolvedStatus === 'published'
          ? 'Published to storefront'
          : resolvedStatus === 'archived'
          ? 'Saved as archived (hidden from storefront)'
          : 'Saved as draft (hidden from storefront)';
      pushToast('Catalog Updated', `${nextProduct.name} · ${statusLabel}.`, 'gold');
      return { ok: true };
    },
    [products, pushToast]
  );

  const syncAllProductsToSupabase = useCallback(async () => {
    try {
      const payload = products.map((p) => ({
        id: p.id,
        sku: p.sku,
        name: p.name,
        brand: p.brand,
        category: p.category,
        price: p.price,
        compare_at_price: p.compareAtPrice,
        stock: getProductTotalStock(p),
        sizes: p.sizes,
        images: p.images,
        status: p.status,
        is_active: p.isActive,
        is_featured: p.isFeatured,
        review_status: p.reviewStatus,
        review_issues: p.reviewIssues,
        watch_specs: p.watchSpecs,
      }));

      const { error } = await supabase.from('products').upsert(payload);
      if (error) {
        pushToast('Sync Failed', error.message, 'error');
        return { ok: false, error: error.message };
      }
      pushToast('Catalog Synced', `${products.length} products synchronized to Supabase DB.`, 'gold');
      return { ok: true };
    } catch (err: any) {
      pushToast('Sync Failed', err.message || 'Unknown error', 'error');
      return { ok: false, error: err.message };
    }
  }, [products, pushToast]);

  const setProductStatus = useCallback(
    (productId: string, status: ProductStatus) => {
      let targetName = '';
      const nextProducts = products.map((p) => {
        if (p.id !== productId) return p;
        targetName = p.name;
        const isPublished = status === 'published';
        return {
          ...p,
          status,
          isActive: isPublished,
          reviewStatus: isPublished ? ('approved' as const) : p.reviewStatus,
          reviewIssues: isPublished ? undefined : p.reviewIssues,
        };
      });
      const persisted = writeStorage('sage_products_v2', nextProducts);
      if (!persisted.ok) {
        pushToast('Update Failed', persisted.error, 'error');
        return;
      }
      setProducts(nextProducts);
      if (targetName) {
        const label =
          status === 'published'
            ? 'Published'
            : status === 'archived'
            ? 'Archived'
            : 'Moved to Draft';
        pushToast(label, `${targetName} status updated to ${status}.`, status === 'published' ? 'gold' : 'neutral');
      }
    },
    [products, pushToast]
  );

  const approveProductForStorefront = useCallback(
    (productId: string, categoryOverride?: string) => {
      let approvedName = '';
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== productId) return p;
          approvedName = p.name;
          return {
            ...p,
            category: categoryOverride?.trim() ? categoryOverride.trim() : p.category,
            reviewStatus: 'approved',
            reviewIssues: undefined,
            status: 'published',
            isActive: true,
          };
        })
      );
      if (approvedName) {
        pushToast('Approved & Published', `${approvedName} is now live in the storefront.`, 'gold');
      }
    },
    [pushToast]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setProducts((prev) => prev.filter((p) => p.id !== productId));
      pushToast('Product Removed', 'Catalog item deleted.', 'neutral');
    },
    [pushToast]
  );

  const updateProductStock = useCallback((productId: string, size: number, stock: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== productId) return p;
        return {
          ...p,
          sizes: p.sizes.map((s) => (s.size === size ? { ...s, stock: Math.max(0, stock) } : s)),
        };
      })
    );
  }, []);

  const refreshAdminOrders = useCallback(
    async (getToken: () => Promise<string | null>): Promise<{ ok: boolean; error?: string }> => {
      setAdminOrdersLoading(true);
      setAdminOrdersError(null);
      try {
        const token = await getToken();
        if (!token) {
          const msg = 'Administrator authentication token unavailable. Please sign in again.';
          setAdminOrdersError(msg);
          return { ok: false, error: msg };
        }
        const client = createClerkSupabaseClient(async () => token);
        const { data, error } = await client.functions.invoke('admin-orders', {
          body: { action: 'list' },
        });

        if (error || !data?.success) {
          const msg = data?.error || error?.message || 'Unable to load orders from Supabase.';
          setAdminOrdersError(msg);
          return { ok: false, error: msg };
        }

        const liveOrders = Array.isArray(data.orders) ? data.orders.map(mapDbOrderRow) : [];
        setOrders(liveOrders);
        return { ok: true };
      } catch (err: any) {
        const msg = err?.message || 'Failed to load orders from Supabase.';
        setAdminOrdersError(msg);
        return { ok: false, error: msg };
      } finally {
        setAdminOrdersLoading(false);
      }
    },
    []
  );

  const updateOrderStatus = useCallback(
    async (
      orderId: string,
      orderStatus: OrderStatus,
      paymentStatus?: PaymentStatus,
      options?: { note?: string; getToken?: () => Promise<string | null> }
    ): Promise<{ ok: boolean; order?: Order; error?: string }> => {
      const normalizedStatus = normalizeOrderStatus(orderStatus);

      if (options?.getToken) {
        try {
          const token = await options.getToken();
          if (!token) {
            const msg = 'Administrator session expired. Please sign in again.';
            pushToast('Update Failed', msg, 'error');
            return { ok: false, error: msg };
          }
          const client = createClerkSupabaseClient(async () => token);
          const { data, error } = await client.functions.invoke('admin-orders', {
            body: {
              action: 'update-status',
              orderId,
              orderStatus: normalizedStatus,
              paymentStatus,
              note: options.note,
            },
          });

          if (error || !data?.success || !data?.order) {
            const msg = data?.error || error?.message || 'Failed to update order status in Supabase.';
            pushToast('Update Failed', msg, 'error');
            return { ok: false, error: msg };
          }

          const updatedOrder = mapDbOrderRow(data.order);
          setOrders((prev) =>
            prev.map((o) => (o.id === updatedOrder.id ? updatedOrder : o))
          );
          pushToast('Order Saved in Supabase', `${updatedOrder.orderNumber} updated to ${updatedOrder.orderStatus}.`, 'gold');
          return { ok: true, order: updatedOrder };
        } catch (err: any) {
          const msg = err?.message || 'Failed to update order status in Supabase.';
          pushToast('Update Failed', msg, 'error');
          return { ok: false, error: msg };
        }
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
                ...o,
                orderStatus: normalizedStatus,
                paymentStatus: paymentStatus ?? o.paymentStatus,
                updatedAt: new Date().toISOString(),
              }
            : o
        )
      );
      pushToast('Order Status Updated', `Order updated to ${normalizedStatus}.`, 'gold');
      return { ok: true };
    },
    [pushToast]
  );

  const upsertCoupon = useCallback(
    (coupon: Coupon) => {
      setCoupons((prev) => {
        const exists = prev.some((c) => c.id === coupon.id);
        if (exists) return prev.map((c) => (c.id === coupon.id ? coupon : c));
        return [coupon, ...prev];
      });
      pushToast('Coupon Saved', `Code ${coupon.code} is active.`, 'gold');
    },
    [pushToast]
  );

  const toggleCouponActive = useCallback((couponId: string) => {
    setCoupons((prev) =>
      prev.map((c) => (c.id === couponId ? { ...c, isActive: !c.isActive } : c))
    );
  }, []);

  const deleteCoupon = useCallback((couponId: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== couponId));
  }, []);

  const updateReviewStatus = useCallback(
    (reviewId: string, status: ProductReview['status']) => {
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, status } : r)));
    },
    []
  );

  const deleteReview = useCallback((reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateSettings = useCallback(
    (next: StoreSettings) => {
      setSettings(next);
      pushToast('Store Settings Saved', 'Delivery and brand configurations updated.', 'gold');
    },
    [pushToast]
  );

  const updateCategoryMeta = useCallback(
    (next: CategoryMeta) => {
      setCategories((prev) => prev.map((c) => (c.slug === next.slug ? next : c)));
      pushToast('Category Updated', `${next.name} details updated.`, 'gold');
    },
    [pushToast]
  );

  const createCategory = useCallback(
    (category: CategoryMeta): { ok: boolean; message: string } => {
      const cleanName = category.name.trim();
      if (!cleanName) {
        return { ok: false, message: 'Category name is required.' };
      }
      const slug = (category.slug.trim() || cleanName)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      const exists = categories.some(
        (c) => c.name.toLowerCase() === cleanName.toLowerCase() || c.slug === slug
      );
      if (exists) {
        return { ok: false, message: 'A collection with that name already exists.' };
      }
      const created: CategoryMeta = {
        ...category,
        name: cleanName,
        slug,
      };
      setCategories((prev) => [...prev, created]);
      pushToast('Collection Created', `${cleanName} added to store collections.`, 'gold');
      return { ok: true, message: `${cleanName} created.` };
    },
    [categories, pushToast]
  );

  const deleteCategory = useCallback(
    (slug: string): { ok: boolean; message: string } => {
      const target = categories.find((c) => c.slug === slug);
      if (!target) return { ok: false, message: 'Category not found.' };
      if ((DEFAULT_COLLECTIONS as readonly string[]).includes(target.name)) {
        return { ok: false, message: 'Core collections cannot be deleted.' };
      }
      const assignedCount = products.filter((p) => p.category === target.name).length;
      if (assignedCount > 0) {
        return {
          ok: false,
          message: `Reassign the ${assignedCount} product(s) inside "${target.name}" before removing it.`,
        };
      }
      setCategories((prev) => prev.filter((c) => c.slug !== slug));
      pushToast('Collection Removed', `${target.name} removed.`, 'neutral');
      return { ok: true, message: `${target.name} removed.` };
    },
    [categories, products, pushToast]
  );

  const value: StoreContextValue = {
    products,
    categories,
    manifestRecords: ASSET_MANIFEST,
    orders,
    coupons,
    reviews,
    notifications,
    settings,
    newsletterEmails,
    cart,
    appliedCouponCode: activeCoupon?.code ?? null,
    wishlist,
    recentlyViewed,
    cartSubtotal,
    cartDiscountAmount,
    cartDeliveryFee,
    cartTotal,
    cartItemCount,
    isCartOpen,
    setCartOpen,
    isSearchOpen,
    setSearchOpen,
    activeModalProductId,
    openProductModal,
    closeProductModal,
    toasts,
    pushToast,
    dismissToast,
    addToCart,
    removeFromCart,
    updateCartQuantity,
    updateCartSize,
    clearCart,
    applyCouponCode,
    removeCoupon,
    toggleWishlist,
    isWishlisted,
    createWhatsAppOrder,
    adminOrdersLoading,
    adminOrdersError,
    refreshAdminOrders,
    addReview,
    subscribeNewsletter,
    upsertProduct,
    setProductStatus,
    approveProductForStorefront,
    deleteProduct,
    updateProductStock,
    updateOrderStatus,
    upsertCoupon,
    toggleCouponActive,
    deleteCoupon,
    updateReviewStatus,
    deleteReview,
    markNotificationRead,
    markAllNotificationsRead,
    updateSettings,
    updateCategoryMeta,
    createCategory,
    deleteCategory,
    syncAllProductsToSupabase,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return ctx;
}
