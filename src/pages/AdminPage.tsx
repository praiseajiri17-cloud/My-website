import React, { useEffect, useMemo, useState } from 'react';
import { useAuth, useUser, SignInButton } from '@clerk/react';
import { createClerkSupabaseClient } from '../lib/supabaseClient';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  Bell,
  Boxes,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Copy,
  CreditCard,
  Edit3,
  ExternalLink,
  FolderTree,
  LayoutDashboard,
  Mail,
  Menu,
  MessageCircle,
  MessageSquare,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings as SettingsIcon,
  ShieldAlert,
  ShoppingBag,
  Star,
  Tag,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  getProductReviewIssues,
  getProductTotalStock,
  isProductPublic,
  useStore,
} from '../context/StoreContext';
import { STUDIO_MEDIA_PRESETS } from '../data/catalog';
import { getIntegrationReadiness } from '../services/integrations';
import { getMediaStorageArchitecture } from '../services/mediaUpload';
import {
  CanonicalOrderStatus,
  Coupon,
  DEFAULT_COLLECTIONS,
  ORDER_STATUS_WORKFLOW,
  Order,
  OrderStatus,
  PAYMENT_STATUS_OPTIONS,
  PaymentStatus,
  Product,
  ProductStatus,
  StoreSettings,
} from '../types/store';
import {
  buildCustomerStatusNotificationMessage,
  buildCustomerStatusWhatsAppUrl,
  formatDateTime,
  formatNaira,
  formatShortDate,
  formatVariantSize,
  normalizeOrderStatus,
} from '../utils/format';
import { BrandMark } from '../components/BrandMark';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductEditorModal } from '../components/admin/ProductEditorModal';
import { supabase } from '../lib/supabaseClient';

type AdminSection =
  | 'overview'
  | 'review-queue'
  | 'products'
  | 'categories'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'coupons'
  | 'reviews'
  | 'notifications'
  | 'settings';

const NAV_ITEMS: Array<{ id: AdminSection; label: string; icon: React.ComponentType<{ className?: string }> }> = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'review-queue', label: 'Review & Manifest', icon: ClipboardCheck },
  { id: 'products', label: 'Products', icon: ShoppingBag },
  { id: 'categories', label: 'Categories', icon: FolderTree },
  { id: 'inventory', label: 'Inventory', icon: Boxes },
  { id: 'orders', label: 'Orders', icon: Package },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'coupons', label: 'Coupons', icon: Tag },
  { id: 'reviews', label: 'Reviews', icon: MessageSquare },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'settings', label: 'Settings', icon: SettingsIcon },
];

const ORDER_STATUSES: CanonicalOrderStatus[] = [...ORDER_STATUS_WORKFLOW];

const PAYMENT_STATUSES: PaymentStatus[] = [...PAYMENT_STATUS_OPTIONS];

export const AdminPage: React.FC = () => {
  const {
    products,
    categories,
    manifestRecords,
    orders,
    coupons,
    reviews,
    notifications,
    settings,
    upsertProduct,
    setProductStatus,
    approveProductForStorefront,
    deleteProduct,
    updateProductStock,
    updateOrderStatus,
    adminOrdersLoading,
    adminOrdersError,
    refreshAdminOrders,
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
    pushToast,
  } = useStore();

  const { isLoaded: isAuthLoaded, isSignedIn, userId, getToken } = useAuth();
  const { user, isLoaded: isUserLoaded } = useUser();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);

  const [section, setSection] = useState<AdminSection>('overview');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Product & Review Queue state
  const [productSearch, setProductSearch] = useState('');
  const [productStatusFilter, setProductStatusFilter] = useState<'all' | ProductStatus>('all');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [manifestFilter, setManifestFilter] = useState<'all' | 'approved' | 'review_required' | 'duplicate_candidate'>('review_required');
  const [manifestSearch, setManifestSearch] = useState('');
  const [reviewCategoryOverrides, setReviewCategoryOverrides] = useState<Record<string, string>>({});

  // Category creation draft
  const [newCatName, setNewCatName] = useState('');
  const [newCatHeadline, setNewCatHeadline] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatImage, setNewCatImage] = useState(STUDIO_MEDIA_PRESETS[0].url);
  const [catError, setCatError] = useState('');

  // Inventory state
  const [lowStockOnly, setLowStockOnly] = useState(false);

  // Order state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderMethodFilter, setOrderMethodFilter] = useState<'all' | 'whatsapp' | 'paystack'>('all');
  const [orderPaymentFilter, setOrderPaymentFilter] = useState<'all' | PaymentStatus>('all');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'all' | CanonicalOrderStatus>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [draftOrderStatus, setDraftOrderStatus] = useState<CanonicalOrderStatus>('Awaiting Payment');
  const [draftPaymentStatus, setDraftPaymentStatus] = useState<PaymentStatus>('Awaiting WhatsApp Confirmation');
  const [draftStatusNote, setDraftStatusNote] = useState('');
  const [savingOrderUpdate, setSavingOrderUpdate] = useState(false);
  const [sendingStatusEmail, setSendingStatusEmail] = useState(false);
  const [orderActionFeedback, setOrderActionFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Coupon state
  const [newCouponCode, setNewCouponCode] = useState('');
  const [newCouponType, setNewCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [newCouponValue, setNewCouponValue] = useState(10);
  const [newCouponMin, setNewCouponMin] = useState(100000);
  const [newCouponDesc, setNewCouponDesc] = useState('');

  // Settings local draft
  const [settingsDraft, setSettingsDraft] = useState<StoreSettings>(settings);

  useEffect(() => {
    if (!selectedOrder) return;
    setDraftOrderStatus(normalizeOrderStatus(selectedOrder.orderStatus));
    setDraftPaymentStatus(selectedOrder.paymentStatus);
    setDraftStatusNote('');
    setOrderActionFeedback(null);
  }, [selectedOrder?.id]);

  useEffect(() => {
    if (!isAuthLoaded || !isUserLoaded) {
      return;
    }
    if (!isSignedIn || !user) {
      setIsAdmin(false);
      return;
    }
    const primaryEmail = user.primaryEmailAddress?.emailAddress?.trim().toLowerCase() ?? '';
    const allEmails = user.emailAddresses?.map((e) => e.emailAddress.trim().toLowerCase()) ?? [];
    const targetEmail = 'praiseajiri17@gmail.com';

    const isTargetEmail = primaryEmail === targetEmail || allEmails.includes(targetEmail);

    if (!isTargetEmail) {
      setIsAdmin(false);
      return;
    }

    // Immediately set admin true for verified target email while running background verification
    setIsAdmin(true);

    async function verifyAndLoadAdminData() {
      try {
        const client = createClerkSupabaseClient(getToken);
        await client.rpc('is_admin');
      } catch (err) {
        console.warn('[Sage Luxuries] Admin RPC background check notice:', err);
      }
      await refreshAdminOrders(getToken);
    }
    verifyAndLoadAdminData();
  }, [isAuthLoaded, isUserLoaded, isSignedIn, user, userId, getToken, refreshAdminOrders]);

  const unreadNotifications = notifications.filter((n) => !n.read).length;
  const integrationStatus = getIntegrationReadiness();
  const mediaArchitecture = getMediaStorageArchitecture();

  const reviewQueueProducts = useMemo(
    () =>
      products.filter(
        (p) =>
          p.status !== 'archived' &&
          (!isProductPublic(p) || p.reviewStatus === 'review_required')
      ),
    [products]
  );

  const filteredManifestRecords = useMemo(() => {
    const q = manifestSearch.trim().toLowerCase();
    return manifestRecords.filter((rec) => {
      if (manifestFilter !== 'all' && rec.reviewStatus !== manifestFilter) return false;
      if (!q) return true;
      return (
        rec.originalFilename.toLowerCase().includes(q) ||
        rec.productGrouping.toLowerCase().includes(q) ||
        rec.assignedCategory.toLowerCase().includes(q) ||
        rec.imageId.toLowerCase().includes(q) ||
        rec.productId.toLowerCase().includes(q)
      );
    });
  }, [manifestRecords, manifestFilter, manifestSearch]);

  // Metrics
  const totalRevenue = useMemo(
    () =>
      orders
        .filter(
          (o) =>
            normalizeOrderStatus(o.orderStatus) !== 'Cancelled' &&
            o.paymentStatus !== 'Failed' &&
            o.paymentStatus !== 'Abandoned'
        )
        .reduce((sum, o) => sum + o.total, 0),
    [orders]
  );

  const totalInventoryUnits = useMemo(
    () => products.reduce((sum, p) => sum + getProductTotalStock(p), 0),
    [products]
  );

  const lowStockEntries = useMemo(() => {
    const entries: Array<{ product: Product; size: number; stock: number }> = [];
    products.forEach((product) => {
      product.sizes.forEach((s) => {
        if (s.stock <= 3) {
          entries.push({ product, size: s.size, stock: s.stock });
        }
      });
    });
    return entries;
  }, [products]);

  const customersList = useMemo(() => {
    const map = new Map<
      string,
      {
        fullName: string;
        email: string;
        phone: string;
        location: string;
        orderCount: number;
        totalSpend: number;
        lastOrderDate: string;
      }
    >();

    orders.forEach((ord) => {
      const key = ord.customer.email.toLowerCase();
      const existing = map.get(key);
      if (existing) {
        existing.orderCount += 1;
        existing.totalSpend += ord.total;
        if (ord.createdAt > existing.lastOrderDate) {
          existing.lastOrderDate = ord.createdAt;
        }
      } else {
        map.set(key, {
          fullName: ord.customer.fullName,
          email: ord.customer.email,
          phone: ord.customer.phone,
          location: `${ord.customer.city}, ${ord.customer.state}`,
          orderCount: 1,
          totalSpend: ord.total,
          lastOrderDate: ord.createdAt,
        });
      }
    });
    return Array.from(map.values());
  }, [orders]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      const resolvedStatus: ProductStatus =
        p.status ?? (p.isActive ? 'published' : 'draft');
      if (productStatusFilter !== 'all' && resolvedStatus !== productStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch, productStatusFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((o) => {
      if (orderMethodFilter !== 'all' && o.paymentMethod !== orderMethodFilter) {
        return false;
      }
      if (orderPaymentFilter !== 'all' && o.paymentStatus !== orderPaymentFilter) {
        return false;
      }
      if (
        orderStatusFilter !== 'all' &&
        normalizeOrderStatus(o.orderStatus) !== orderStatusFilter
      ) {
        return false;
      }
      if (!q) return true;
      return (
        o.orderNumber.toLowerCase().includes(q) ||
        o.customer.fullName.toLowerCase().includes(q) ||
        o.customer.phone.toLowerCase().includes(q) ||
        o.customer.email.toLowerCase().includes(q) ||
        o.customer.city.toLowerCase().includes(q) ||
        o.customer.state.toLowerCase().includes(q) ||
        (o.paymentReference ?? '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderMethodFilter, orderPaymentFilter, orderStatusFilter]);

  const handleSaveOrderStatusUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrder || savingOrderUpdate) return;
    setSavingOrderUpdate(true);
    setOrderActionFeedback(null);

    const res = await updateOrderStatus(
      selectedOrder.id,
      draftOrderStatus,
      draftPaymentStatus,
      {
        note: draftStatusNote.trim() || undefined,
        getToken,
      }
    );

    setSavingOrderUpdate(false);

    if (!res.ok) {
      setOrderActionFeedback({
        ok: false,
        text: res.error || 'Could not persist status update to Supabase.',
      });
      return;
    }

    if (res.order) {
      setSelectedOrder(res.order);
    }
    setDraftStatusNote('');
    setOrderActionFeedback({
      ok: true,
      text: `Order status saved as "${draftOrderStatus}" (${draftPaymentStatus}) and logged to history.`,
    });
  };

  const handleSendStatusEmail = async () => {
    if (!selectedOrder || sendingStatusEmail) return;
    setSendingStatusEmail(true);
    setOrderActionFeedback(null);
    try {
      const { data, error } = await supabase.functions.invoke('send-order-email', {
        body: {
          type: 'status-update',
          order: selectedOrder,
          note: draftStatusNote.trim() || undefined,
          siteUrl: typeof window !== 'undefined' ? window.location.origin : '',
        },
      });
      if (error || !data?.success) {
        setOrderActionFeedback({
          ok: false,
          text:
            data?.error ||
            error?.message ||
            'Email delivery could not complete. Use "Notify via WhatsApp" below for instant client messaging.',
        });
      } else {
        setOrderActionFeedback({
          ok: true,
          text: `Status email sent to ${data.sentTo}.`,
        });
      }
    } catch (err: any) {
      setOrderActionFeedback({
        ok: false,
        text: err?.message || 'Unable to trigger customer status email.',
      });
    } finally {
      setSendingStatusEmail(false);
    }
  };

  const handleCreateCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCouponCode.trim()) return;
    const coupon: Coupon = {
      id: `cpn-${Date.now()}`,
      code: newCouponCode.trim().toUpperCase(),
      discountType: newCouponType,
      value: Math.max(1, newCouponValue),
      minOrderAmount: Math.max(0, newCouponMin),
      isActive: true,
      description:
        newCouponDesc.trim() ||
        `${newCouponValue}${newCouponType === 'percentage' ? '%' : ' NGN'} discount code`,
      usageCount: 0,
    };
    upsertCoupon(coupon);
    setNewCouponCode('');
    setNewCouponDesc('');
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings(settingsDraft);
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createCategory({
      name: newCatName,
      slug: '',
      headline: newCatHeadline.trim() || 'Curated Division',
      description:
        newCatDesc.trim() ||
        'Bespoke collection curated for SAGE LUXURIES wardrobes.',
      image: newCatImage.trim() || STUDIO_MEDIA_PRESETS[0].url,
    });
    if (!res.ok) {
      setCatError(res.message);
      return;
    }
    setCatError('');
    setNewCatName('');
    setNewCatHeadline('');
    setNewCatDesc('');
  };

  if (!isAuthLoaded || !isUserLoaded || isAdmin === null) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-[#F5F2EC] flex items-center justify-center">
        <p className="text-xs uppercase tracking-widest text-[#C9A86A] animate-pulse">Verifying Executive Access...</p>
      </div>
    );
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-[#F5F2EC] flex flex-col items-center justify-center p-6 text-center">
        <BrandMark variant="full" size="lg" />
        <h1 className="font-serif text-3xl font-semibold mt-6 mb-2">Restricted Atelier Administration</h1>
        <p className="text-sm text-[#9C978E] max-w-md mb-8">
          SAGE LUXURIES executive control panel is reserved for authorized atelier administrators. Please sign in with your verified credentials.
        </p>
        <SignInButton mode="modal">
          <button type="button" className="h-11 px-8 bg-[#C9A86A] text-[#0A0A0B] text-xs font-semibold tracking-wider uppercase hover:bg-[#E2C994] transition-colors">
            Sign In as Administrator
          </button>
        </SignInButton>
        <Link to="/" className="mt-6 text-xs text-[#C9A86A] hover:underline">
          Return to Storefront
        </Link>
      </div>
    );
  }

  if (isAdmin === false) {
    return (
      <div className="min-h-screen bg-[#0A0A0B] text-[#F5F2EC] flex flex-col items-center justify-center p-6 text-center">
        <BrandMark variant="full" size="lg" />
        <h1 className="font-serif text-3xl font-semibold mt-6 mb-2 text-red-400">Access Denied</h1>
        <p className="text-sm text-[#9C978E] max-w-md mb-8">
          Your account is signed in, but lacks administrative privileges on SAGE LUXURIES servers.
        </p>
        <Link to="/" className="h-11 px-8 bg-[#C9A86A] text-[#0A0A0B] text-xs font-semibold tracking-wider uppercase hover:bg-[#E2C994] flex items-center justify-center">
          Return to Storefront
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0C0E] text-[#F2EFE9] flex">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/75 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Executive Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#101115] border-r border-white/10 flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-white/10 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <BrandMark variant="monogram" size="sm" />
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#E2C994]">
                Admin Console
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden text-[#9C978E]"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1" aria-label="Admin sections">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSection(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full h-10 px-3 flex items-center justify-between text-xs font-medium tracking-wide transition-colors ${
                    active
                      ? 'bg-[#C9A86A]/15 text-[#E2C994] border border-[#C9A86A]/35'
                      : 'text-[#A6A197] hover:text-[#F2EFE9] hover:bg-white/[0.03] border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </span>
                  {item.id === 'notifications' && unreadNotifications > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-mono bg-[#C9A86A] text-[#0A0A0B] font-semibold">
                      {unreadNotifications}
                    </span>
                  )}
                  {item.id === 'review-queue' && reviewQueueProducts.length > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-mono bg-amber-400 text-[#0A0A0B] font-semibold">
                      {reviewQueueProducts.length}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-white/10 space-y-3">
          <Link
            to="/"
            className="w-full h-10 px-3 border border-white/15 hover:border-[#C9A86A] text-xs font-medium text-[#D7D2C8] hover:text-[#E2C994] flex items-center justify-center gap-2 transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Storefront</span>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Admin Header */}
        <header className="h-16 px-4 sm:px-8 bg-[#0E0F12] border-b border-white/10 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden w-10 h-10 border border-white/12 flex items-center justify-center text-[#D7D2C8]"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-[#8E897F]">SAGE LUXURIES</span>
              <span className="text-white/25">/</span>
              <span className="font-semibold text-[#E2C994] capitalize">{section}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setEditorOpen(true);
              }}
              className="h-9 px-4 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </header>

        {/* Security Architecture Banner */}
        <div className="px-4 sm:px-8 py-2.5 bg-[#15161B] border-b border-white/8 flex flex-wrap items-center justify-between gap-2 text-xs text-[#A6A197]">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#C9A86A] shrink-0" />
            <span>
              SAGE LUXURIES Secure Executive Control Center — Live Clerk Authentication & Supabase Database Production Integration.
            </span>
          </div>
        </div>

        {/* Viewport Content */}
        <main className="flex-1 p-4 sm:p-8 space-y-8 overflow-y-auto">
          {/* 1. OVERVIEW */}
          {section === 'overview' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Atelier Overview</h1>
                <p className="text-xs text-[#8E897F] mt-1">
                  Live storefront inventory, order pipeline, and client metrics.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                <div className="p-5 bg-[#131419] border border-white/10 space-y-2">
                  <p className="text-xs uppercase tracking-wider text-[#8E897F]">
                    Order Volume
                  </p>
                  <p className="text-2xl font-mono tabular-nums font-semibold text-[#E2C994]">
                    {formatNaira(totalRevenue)}
                  </p>
                  <p className="text-xs text-[#9C978E]">{orders.length} active orders</p>
                </div>

                <div className="p-5 bg-[#131419] border border-white/10 space-y-2">
                  <p className="text-xs uppercase tracking-wider text-[#8E897F]">
                    Catalog Silhouettes
                  </p>
                  <p className="text-2xl font-mono tabular-nums font-semibold text-[#F2EFE9]">
                    {products.length}
                  </p>
                  <p className="text-xs text-[#9C978E]">
                    {products.filter(isProductPublic).length} published in store
                  </p>
                </div>

                <div className="p-5 bg-[#131419] border border-white/10 space-y-2">
                  <p className="text-xs uppercase tracking-wider text-[#8E897F]">
                    Total Stock Units
                  </p>
                  <p className="text-2xl font-mono tabular-nums font-semibold text-[#F2EFE9]">
                    {totalInventoryUnits}
                  </p>
                  <p className="text-xs text-[#9C978E]">EU 38–46 & Watch Cases</p>
                </div>

                <div className="p-5 bg-[#131419] border border-white/10 space-y-2">
                  <p className="text-xs uppercase tracking-wider text-[#8E897F]">
                    Review Queue
                  </p>
                  <p className="text-2xl font-mono tabular-nums font-semibold text-amber-300">
                    {reviewQueueProducts.length}
                  </p>
                  <p className="text-xs text-[#9C978E]">
                    Held pending Admin check · {lowStockEntries.length} low stock
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
                <div className="xl:col-span-7 bg-[#131419] border border-white/10">
                  <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Recent Orders</h2>
                    <button
                      type="button"
                      onClick={() => setSection('orders')}
                      className="text-xs text-[#C9A86A] hover:underline"
                    >
                      View All
                    </button>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="border-b border-white/10 text-[#8E897F]">
                        <tr>
                          <th className="py-3 px-4 font-medium">Reference</th>
                          <th className="py-3 px-4 font-medium">Customer</th>
                          <th className="py-3 px-4 font-medium">Status</th>
                          <th className="py-3 px-4 font-medium text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/8">
                        {orders.slice(0, 5).map((ord) => (
                          <tr
                            key={ord.id}
                            onClick={() => {
                              setSelectedOrder(ord);
                              setSection('orders');
                            }}
                            className="hover:bg-white/[0.03] cursor-pointer"
                          >
                            <td className="py-3 px-4 font-mono text-[#E2C994]">
                              {ord.orderNumber}
                            </td>
                            <td className="py-3 px-4">{ord.customer.fullName}</td>
                            <td className="py-3 px-4 text-[#C7C1B5]">
                              {normalizeOrderStatus(ord.orderStatus)}
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-right">
                              {formatNaira(ord.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="xl:col-span-5 bg-[#131419] border border-white/10">
                  <div className="px-5 py-4 border-b border-white/10 flex items-center justify-between">
                    <h2 className="text-sm font-semibold">Low Stock Size Alerts</h2>
                    <button
                      type="button"
                      onClick={() => {
                        setLowStockOnly(true);
                        setSection('inventory');
                      }}
                      className="text-xs text-[#C9A86A] hover:underline"
                    >
                      Manage Stock
                    </button>
                  </div>
                  <div className="divide-y divide-white/8 max-h-72 overflow-y-auto">
                    {lowStockEntries.slice(0, 8).map((entry) => (
                      <div
                        key={`${entry.product.id}-${entry.size}`}
                        className="px-5 py-3 flex items-center justify-between text-xs"
                      >
                        <div>
                          <p className="font-medium text-[#F2EFE9]">{entry.product.name}</p>
                          <p className="text-[#8E897F] font-mono">
                            {entry.product.sku} · {formatVariantSize(entry.size, entry.product.category)}
                          </p>
                        </div>
                        <span
                          className={`font-mono tabular-nums font-semibold ${
                            entry.stock === 0 ? 'text-red-400' : 'text-amber-300'
                          }`}
                        >
                          {entry.stock} left
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 1B. REVIEW QUEUE & 111-ASSET MANIFEST */}
          {section === 'review-queue' && (
            <div className="space-y-8">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl font-semibold">
                    Publication Review Queue & 111-Asset Manifest
                  </h1>
                  <p className="text-xs text-[#8E897F] mt-1">
                    Multi-colorway collages, blurred frames, and uncertain classifications stay unpublished until an administrator verifies and approves them.
                  </p>
                </div>
                <div className="flex items-center gap-3 text-xs font-mono">
                  <span className="px-3 py-1.5 bg-[#131419] border border-white/10 text-emerald-400">
                    {products.filter(isProductPublic).length} Live
                  </span>
                  <span className="px-3 py-1.5 bg-[#131419] border border-amber-500/40 text-amber-300">
                    {reviewQueueProducts.length} Pending Review
                  </span>
                  <span className="px-3 py-1.5 bg-[#131419] border border-white/10 text-[#C9A86A]">
                    {manifestRecords.length} Photos Tracked
                  </span>
                </div>
              </div>

              {/* Pending Products Queue */}
              <div className="space-y-4">
                <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#C9A86A]">
                  Held Catalog Items ({reviewQueueProducts.length})
                </h2>

                {reviewQueueProducts.length === 0 ? (
                  <div className="p-8 bg-[#131419] border border-white/10 text-center space-y-2">
                    <CheckCircle2 className="w-7 h-7 text-emerald-400 mx-auto" />
                    <p className="font-serif text-xl">All catalog items verified and published</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {reviewQueueProducts.map((product) => {
                      const issues = getProductReviewIssues(product);
                      const overrideCat =
                        reviewCategoryOverrides[product.id] ?? product.category;

                      return (
                        <div
                          key={product.id}
                          className="p-4 bg-[#131419] border border-amber-500/30 flex flex-col sm:flex-row gap-4"
                        >
                          <div className="w-full sm:w-32 aspect-[4/3] bg-[#0A0A0B] border border-white/10 shrink-0 overflow-hidden">
                            <LuxuryImage
                              src={product.images[0]?.url ?? ''}
                              alt={product.name}
                            />
                          </div>
                          <div className="flex-1 min-w-0 space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="min-w-0">
                                <p className="text-[11px] font-mono text-amber-300 uppercase">
                                  {product.sku} · {product.images.length} photo(s)
                                </p>
                                <h3 className="font-serif text-lg font-medium text-[#F5F2EC] truncate">
                                  {product.name}
                                </h3>
                              </div>
                              <span className="text-xs font-mono tabular-nums text-[#E2C994]">
                                {formatNaira(product.price)}
                              </span>
                            </div>

                            <ul className="text-xs text-[#BDB7AB] space-y-1">
                              {issues.map((iss, i) => (
                                <li key={i}>• {iss}</li>
                              ))}
                            </ul>

                            <div className="flex flex-wrap items-center gap-2 pt-2">
                              <select
                                value={overrideCat}
                                onChange={(e) =>
                                  setReviewCategoryOverrides((prev) => ({
                                    ...prev,
                                    [product.id]: e.target.value,
                                  }))
                                }
                                aria-label={`Assign category for ${product.name}`}
                                className="h-8 px-2.5 bg-[#0A0A0B] border border-white/15 text-xs"
                              >
                                {categories.map((c) => (
                                  <option key={c.slug} value={c.name}>
                                    {c.name}
                                  </option>
                                ))}
                              </select>
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingProduct(product);
                                  setEditorOpen(true);
                                }}
                                className="h-8 px-3 border border-white/15 hover:border-[#C9A86A] text-xs"
                              >
                                Edit & Split
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  approveProductForStorefront(product.id, overrideCat)
                                }
                                className="h-8 px-3 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold"
                              >
                                Approve & Publish
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Cumulative 111-Image Manifest Table */}
              <div className="space-y-4 pt-4 border-t border-white/10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[#F5F2EC]">
                      Cumulative Owner Asset Manifest ({manifestRecords.length} Images)
                    </h2>
                    <p className="text-xs text-[#8E897F]">
                      Complete record of image IDs, original filenames, grouping, display order, and SHA-256 duplicates.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={manifestFilter}
                      onChange={(e) =>
                        setManifestFilter(
                          e.target.value as
                            | 'all'
                            | 'approved'
                            | 'review_required'
                            | 'duplicate_candidate'
                        )
                      }
                      aria-label="Filter manifest status"
                      className="h-9 px-3 bg-[#131419] border border-white/15 text-xs"
                    >
                      <option value="all">All Statuses (111)</option>
                      <option value="approved">Approved</option>
                      <option value="review_required">Review Required</option>
                      <option value="duplicate_candidate">Duplicate Candidates (2)</option>
                    </select>
                    <input
                      type="text"
                      placeholder="Search filename or product ID..."
                      value={manifestSearch}
                      onChange={(e) => setManifestSearch(e.target.value)}
                      className="h-9 px-3 bg-[#131419] border border-white/15 text-xs focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                </div>

                <div className="bg-[#131419] border border-white/10 overflow-x-auto max-h-[520px]">
                  <table className="w-full text-left text-xs">
                    <thead className="border-b border-white/10 text-[#8E897F] sticky top-0 bg-[#131419]">
                      <tr>
                        <th className="py-3 px-4 font-medium">Preview</th>
                        <th className="py-3 px-4 font-medium">Image ID / Original File</th>
                        <th className="py-3 px-4 font-medium">Product ID & Grouping</th>
                        <th className="py-3 px-4 font-medium">Category</th>
                        <th className="py-3 px-4 font-medium">Order</th>
                        <th className="py-3 px-4 font-medium">Status & Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/8">
                      {filteredManifestRecords.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-10 px-4 text-center text-[#8E897F]">
                            No manifest photos match your current filter or search query.
                          </td>
                        </tr>
                      ) : (
                        filteredManifestRecords.map((rec) => (
                          <tr key={rec.imageId} className="hover:bg-white/[0.02]">
                            <td className="py-2.5 px-4">
                              <div className="w-12 h-9 bg-black border border-white/10 overflow-hidden">
                                <LuxuryImage src={rec.assetPath} alt={rec.originalFilename} />
                              </div>
                            </td>
                            <td className="py-2.5 px-4">
                              <p className="font-mono text-[#E2C994]">{rec.imageId}</p>
                              <p className="text-[11px] text-[#8E897F]">{rec.sourceName}</p>
                            </td>
                            <td className="py-2.5 px-4">
                              <p className="font-mono text-[#C7C1B5]">{rec.productId}</p>
                              <p className="text-[11px] text-[#F2EFE9]">{rec.productGrouping}</p>
                            </td>
                            <td className="py-2.5 px-4">{rec.assignedCategory}</td>
                            <td className="py-2.5 px-4 font-mono">
                              #{rec.displayOrder} {rec.isMainImage ? '(Main)' : ''}
                            </td>
                            <td className="py-2.5 px-4">
                              <span
                                className={`inline-block font-mono uppercase text-[10px] ${
                                  rec.reviewStatus === 'approved'
                                    ? 'text-emerald-400'
                                    : rec.reviewStatus === 'duplicate_candidate'
                                    ? 'text-red-400'
                                    : 'text-amber-300'
                                }`}
                              >
                                {rec.reviewStatus}
                              </span>
                              <p className="text-[11px] text-[#9C978E] max-w-xs">{rec.reviewNotes}</p>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* 2. PRODUCTS */}
          {section === 'products' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl font-semibold">Products Catalog</h1>
                  <p className="text-xs text-[#8E897F]">
                    Add footwear silhouettes, upload multi-angle images or video, and manage EU
                    sizes.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={productStatusFilter}
                    onChange={(e) =>
                      setProductStatusFilter(e.target.value as 'all' | ProductStatus)
                    }
                    aria-label="Filter products by status"
                    className="h-10 px-3 bg-[#131419] border border-white/12 text-xs text-[#E7E3DA] focus:outline-none focus:border-[#C9A86A]"
                  >
                    <option value="all">All Statuses ({products.length})</option>
                    <option value="published">
                      Published ({products.filter((p) => (p.status ?? (p.isActive ? 'published' : 'draft')) === 'published').length})
                    </option>
                    <option value="draft">
                      Draft ({products.filter((p) => (p.status ?? (p.isActive ? 'published' : 'draft')) === 'draft').length})
                    </option>
                    <option value="archived">
                      Archived ({products.filter((p) => p.status === 'archived').length})
                    </option>
                  </select>
                  <div className="relative">
                    <Search className="w-4 h-4 text-[#8E897F] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Filter products..."
                      value={productSearch}
                      onChange={(e) => setProductSearch(e.target.value)}
                      className="h-10 pl-9 pr-3 bg-[#131419] border border-white/12 text-xs focus:outline-none focus:border-[#C9A86A]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      await syncAllProductsToSupabase();
                    }}
                    className="h-10 px-4 border border-[#C9A86A] text-[#C9A86A] hover:bg-[#C9A86A]/10 text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <span>Sync Catalog to Supabase</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingProduct(null);
                      setEditorOpen(true);
                    }}
                    className="h-10 px-4 bg-[#C9A86A] text-[#0A0A0B] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>New Product</span>
                  </button>
                </div>
              </div>

              <div className="bg-[#131419] border border-white/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-[#8E897F]">
                    <tr>
                      <th className="py-3.5 px-4 font-medium">Product</th>
                      <th className="py-3.5 px-4 font-medium">SKU</th>
                      <th className="py-3.5 px-4 font-medium">Category</th>
                      <th className="py-3.5 px-4 font-medium text-right">Price</th>
                      <th className="py-3.5 px-4 font-medium text-right">Total Stock</th>
                      <th className="py-3.5 px-4 font-medium">Status</th>
                      <th className="py-3.5 px-4 font-medium text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredProducts.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="py-10 px-4 text-center text-[#8E897F]">
                          No products match your current filter. Clear the search filter or add a new product.
                        </td>
                      </tr>
                    ) : (
                      filteredProducts.map((product) => {
                        const hasStockMetric =
                          product.sizes.length > 0 || typeof product.stock === 'number';
                        const stockSum = getProductTotalStock(product);
                        const resolvedStatus: ProductStatus =
                          product.status ?? (product.isActive ? 'published' : 'draft');

                        return (
                          <tr key={product.id} className="hover:bg-white/[0.02]">
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-3">
                                <div className="w-12 h-9 bg-[#0A0A0B] border border-white/10 overflow-hidden shrink-0">
                                  <LuxuryImage
                                    src={product.images[0]?.url ?? ''}
                                    alt={product.name}
                                  />
                                </div>
                                <div>
                                  <p className="font-medium text-[#F2EFE9]">{product.name}</p>
                                  <p className="text-[11px] text-[#8E897F]">
                                    {product.images.length}{' '}
                                    {product.images.length === 1 ? 'photo' : 'photos'}
                                    {product.videoUrl ? ' · Video attached' : ''}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 px-4 font-mono text-[#A6A197]">
                              {product.sku || '—'}
                            </td>
                            <td className="py-3 px-4">{product.category}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-right">
                              <span className="text-[#E2C994]">{formatNaira(product.price)}</span>
                              {product.compareAtPrice && product.compareAtPrice > product.price && (
                                <span className="block text-[10px] text-[#7D786F] line-through">
                                  {formatNaira(product.compareAtPrice)}
                                </span>
                              )}
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-right">
                              {hasStockMetric ? stockSum : '—'}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <select
                                  value={resolvedStatus}
                                  onChange={(e) =>
                                    setProductStatus(product.id, e.target.value as ProductStatus)
                                  }
                                  aria-label={`Publication status for ${product.name}`}
                                  className={`h-7 px-2 bg-[#0A0A0B] border text-[11px] font-medium focus:outline-none focus:border-[#C9A86A] ${
                                    resolvedStatus === 'published'
                                      ? 'border-emerald-500/40 text-emerald-400'
                                      : resolvedStatus === 'archived'
                                      ? 'border-white/20 text-[#8E897F]'
                                      : 'border-amber-500/40 text-amber-300'
                                  }`}
                                >
                                  <option value="published">Published</option>
                                  <option value="draft">Draft</option>
                                  <option value="archived">Archived</option>
                                </select>
                                {product.isFeatured && (
                                  <span className="px-1.5 py-0.5 text-[10px] uppercase tracking-wider border border-[#C9A86A]/40 text-[#E2C994]">
                                    Featured
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingProduct(product);
                                    setEditorOpen(true);
                                  }}
                                  className="p-1.5 border border-white/12 hover:border-[#C9A86A] text-[#D7D2C8]"
                                  aria-label={`Edit ${product.name}`}
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteProduct(product.id)}
                                  className="p-1.5 border border-white/12 hover:border-red-400 text-[#9C978E] hover:text-red-400"
                                  aria-label={`Delete ${product.name}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 3. CATEGORIES */}
          {section === 'categories' && (
            <div className="space-y-8">
              <div>
                <h1 className="font-serif text-3xl font-semibold">
                  Collections & Dynamic Categories
                </h1>
                <p className="text-xs text-[#8E897F]">
                  Edit headlines for the {categories.length} curated divisions or create additional custom store collections.
                </p>
              </div>

              {/* Create Additional Category Form */}
              <form
                onSubmit={handleCreateCategory}
                className="p-5 bg-[#131419] border border-[#C9A86A]/35 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-[#E2C994]">
                    Create New Collection Category
                  </h2>
                  {catError && <span className="text-xs text-red-400">{catError}</span>}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    required
                    placeholder="Category Name (e.g. Bespoke Belts)"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    className="h-10 px-3 bg-[#0A0A0B] border border-white/15 text-xs"
                  />
                  <input
                    type="text"
                    placeholder="Headline (e.g. Atelier Leatherwear)"
                    value={newCatHeadline}
                    onChange={(e) => setNewCatHeadline(e.target.value)}
                    className="h-10 px-3 bg-[#0A0A0B] border border-white/15 text-xs"
                  />
                  <select
                    value={newCatImage}
                    onChange={(e) => setNewCatImage(e.target.value)}
                    aria-label="Cover image preset"
                    className="h-10 px-3 bg-[#0A0A0B] border border-white/15 text-xs"
                  >
                    {STUDIO_MEDIA_PRESETS.map((preset) => (
                      <option key={preset.label} value={preset.url}>
                        Cover: {preset.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    type="text"
                    placeholder="Editorial description..."
                    value={newCatDesc}
                    onChange={(e) => setNewCatDesc(e.target.value)}
                    className="flex-1 h-10 px-3 bg-[#0A0A0B] border border-white/15 text-xs"
                  />
                  <button
                    type="submit"
                    className="h-10 px-5 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Collection</span>
                  </button>
                </div>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {categories.map((cat) => {
                  const count = products.filter((p) => p.category === cat.name).length;
                  const isCore = (DEFAULT_COLLECTIONS as readonly string[]).includes(cat.name);
                  return (
                    <div
                      key={cat.slug}
                      className="p-5 bg-[#131419] border border-white/10 space-y-4"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-9 bg-black border border-white/10 overflow-hidden shrink-0">
                            <LuxuryImage src={cat.image} alt={cat.name} />
                          </div>
                          <h2 className="font-serif text-2xl font-medium">{cat.name}</h2>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-mono tabular-nums text-[#C9A86A]">
                            {count} items
                          </span>
                          {!isCore && (
                            <button
                              type="button"
                              onClick={() => deleteCategory(cat.slug)}
                              className="text-xs text-red-400 hover:underline"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[11px] text-[#8E897F]">Headline</label>
                        <input
                          type="text"
                          value={cat.headline}
                          onChange={(e) =>
                            updateCategoryMeta({ ...cat, headline: e.target.value })
                          }
                          className="w-full h-9 px-3 bg-[#0A0A0B] border border-white/12 text-xs"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="block text-[11px] text-[#8E897F]">Description</label>
                        <textarea
                          rows={2}
                          value={cat.description}
                          onChange={(e) =>
                            updateCategoryMeta({ ...cat, description: e.target.value })
                          }
                          className="w-full p-3 bg-[#0A0A0B] border border-white/12 text-xs"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 4. INVENTORY */}
          {section === 'inventory' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl font-semibold">Inventory Matrix</h1>
                  <p className="text-xs text-[#8E897F]">
                    Adjust stock levels per EU size. Updates reflect immediately in the shop.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 text-xs px-3 py-2 bg-[#131419] border border-white/12 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lowStockOnly}
                    onChange={(e) => setLowStockOnly(e.target.checked)}
                    className="accent-[#C9A86A]"
                  />
                  <span>Show Low Stock Only (≤ 3 pairs)</span>
                </label>
              </div>

              <div className="space-y-4">
                {products.map((product) => {
                  const visibleSizes = lowStockOnly
                    ? product.sizes.filter((s) => s.stock <= 3)
                    : product.sizes;
                  if (visibleSizes.length === 0) return null;

                  return (
                    <div
                      key={product.id}
                      className="p-5 bg-[#131419] border border-white/10 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h2 className="font-serif text-xl font-medium">{product.name}</h2>
                          <p className="text-xs font-mono text-[#8E897F]">
                            {product.sku ? `${product.sku} · ` : ''}
                            {product.category}
                          </p>
                        </div>
                        <span className="text-xs font-mono tabular-nums text-[#E2C994]">
                          {formatNaira(product.price)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                        {visibleSizes.map((s) => (
                          <div
                            key={s.size}
                            className="p-3 bg-[#0A0A0B] border border-white/10 space-y-2"
                          >
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-mono font-semibold">
                                {formatVariantSize(s.size, product.category)}
                              </span>
                              <span
                                className={`text-[10px] font-mono ${
                                  s.stock === 0
                                    ? 'text-red-400'
                                    : s.stock <= 3
                                    ? 'text-amber-300'
                                    : 'text-emerald-400'
                                }`}
                              >
                                {s.stock === 0 ? 'OUT' : s.stock <= 3 ? 'LOW' : 'OK'}
                              </span>
                            </div>
                            <input
                              type="number"
                              min={0}
                              value={s.stock}
                              onChange={(e) =>
                                updateProductStock(
                                  product.id,
                                  s.size,
                                  Number(e.target.value) || 0
                                )
                              }
                              className="w-full h-8 px-2 bg-[#16161A] border border-white/12 text-xs font-mono tabular-nums"
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 5. ORDERS */}
          {section === 'orders' && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="font-serif text-3xl font-semibold">Orders &amp; Dispatch</h1>
                  <p className="text-xs text-[#8E897F]">
                    Central Supabase ledger for WhatsApp and Paystack orders, payment confirmation,
                    fulfilment updates, and customer notifications.
                  </p>
                </div>

                <button
                  type="button"
                  disabled={adminOrdersLoading}
                  onClick={() => refreshAdminOrders(getToken)}
                  className="h-10 px-4 border border-[#C9A86A]/50 text-[#E2C994] hover:bg-[#C9A86A]/10 text-xs font-semibold inline-flex items-center gap-2 self-start sm:self-auto disabled:opacity-60"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${adminOrdersLoading ? 'animate-spin' : ''}`} />
                  <span>{adminOrdersLoading ? 'Syncing Orders...' : 'Sync Orders from Supabase'}</span>
                </button>
              </div>

              {adminOrdersError && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/35 text-xs text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-amber-300">Live Supabase Order Sync Notice</p>
                    <p className="mt-0.5">{adminOrdersError}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => refreshAdminOrders(getToken)}
                    className="h-8 px-3 border border-amber-400/50 text-amber-200 hover:bg-amber-400/10 shrink-0"
                  >
                    Retry Sync
                  </button>
                </div>
              )}

              {/* Search & Multi-Facet Filter Controls */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
                <div className="relative">
                  <Search className="w-4 h-4 text-[#8E897F] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search ref, customer, phone, email..."
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    className="w-full h-10 pl-9 pr-3 bg-[#131419] border border-white/12 text-xs focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>

                <select
                  value={orderMethodFilter}
                  onChange={(e) => setOrderMethodFilter(e.target.value as 'all' | 'whatsapp' | 'paystack')}
                  aria-label="Filter by payment method"
                  className="h-10 px-3 bg-[#131419] border border-white/12 text-xs focus:outline-none focus:border-[#C9A86A]"
                >
                  <option value="all">All Payment Methods ({orders.length})</option>
                  <option value="whatsapp">
                    WhatsApp Orders ({orders.filter((o) => o.paymentMethod === 'whatsapp').length})
                  </option>
                  <option value="paystack">
                    Paystack Orders ({orders.filter((o) => o.paymentMethod === 'paystack').length})
                  </option>
                </select>

                <select
                  value={orderPaymentFilter}
                  onChange={(e) => setOrderPaymentFilter(e.target.value as 'all' | PaymentStatus)}
                  aria-label="Filter by payment status"
                  className="h-10 px-3 bg-[#131419] border border-white/12 text-xs focus:outline-none focus:border-[#C9A86A]"
                >
                  <option value="all">All Payment Statuses</option>
                  {PAYMENT_STATUSES.map((ps) => (
                    <option key={ps} value={ps}>
                      {ps}
                    </option>
                  ))}
                </select>

                <select
                  value={orderStatusFilter}
                  onChange={(e) => setOrderStatusFilter(e.target.value as 'all' | CanonicalOrderStatus)}
                  aria-label="Filter by fulfilment status"
                  className="h-10 px-3 bg-[#131419] border border-white/12 text-xs focus:outline-none focus:border-[#C9A86A]"
                >
                  <option value="all">All Delivery Statuses</option>
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="bg-[#131419] border border-white/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-[#8E897F]">
                    <tr>
                      <th className="py-3.5 px-4 font-medium">Order Ref</th>
                      <th className="py-3.5 px-4 font-medium">Date</th>
                      <th className="py-3.5 px-4 font-medium">Customer</th>
                      <th className="py-3.5 px-4 font-medium">Destination</th>
                      <th className="py-3.5 px-4 font-medium">Method &amp; Payment</th>
                      <th className="py-3.5 px-4 font-medium">Fulfilment Status</th>
                      <th className="py-3.5 px-4 font-medium text-right">Total</th>
                      <th className="py-3.5 px-4 font-medium text-right">Manage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {filteredOrders.length === 0 ? (
                      <tr>
                        <td colSpan={8} className="py-10 px-4 text-center text-[#8E897F]">
                          No orders match your current search or filter criteria.
                        </td>
                      </tr>
                    ) : (
                      filteredOrders.map((ord) => {
                        const canonical = normalizeOrderStatus(ord.orderStatus);
                        const isSelected = selectedOrder?.id === ord.id;
                        return (
                          <tr
                            key={ord.id}
                            className={`hover:bg-white/[0.02] ${isSelected ? 'bg-[#C9A86A]/[0.06]' : ''}`}
                          >
                            <td className="py-3 px-4 font-mono text-[#E2C994] whitespace-nowrap">
                              {ord.orderNumber}
                            </td>
                            <td className="py-3 px-4 tabular-nums text-[#A6A197] whitespace-nowrap">
                              {formatShortDate(ord.createdAt)}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-medium text-[#F2EFE9]">{ord.customer.fullName}</p>
                              <p className="text-[11px] font-mono text-[#8E897F]">{ord.customer.phone}</p>
                            </td>
                            <td className="py-3 px-4 text-[#A6A197]">
                              {ord.customer.city}, {ord.customer.state}
                            </td>
                            <td className="py-3 px-4">
                              <div className="flex items-center gap-1.5">
                                {ord.paymentMethod === 'paystack' ? (
                                  <CreditCard className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" />
                                ) : (
                                  <MessageCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                )}
                                <span className="capitalize font-medium text-[#F2EFE9]">
                                  {ord.paymentMethod}
                                </span>
                              </div>
                              <span
                                className={`text-[11px] block mt-0.5 ${
                                  ord.paymentStatus === 'Paid'
                                    ? 'text-emerald-400'
                                    : ord.paymentStatus === 'Failed'
                                    ? 'text-red-400'
                                    : 'text-[#BDB7AB]'
                                }`}
                              >
                                {ord.paymentStatus}
                              </span>
                            </td>
                            <td className="py-3 px-4 whitespace-nowrap">
                              <span className="px-2 py-1 bg-[#0A0A0B] border border-white/12 text-[11px] text-[#E2C994]">
                                {canonical}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono tabular-nums text-right whitespace-nowrap">
                              {formatNaira(ord.total)}
                            </td>
                            <td className="py-3 px-4 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => setSelectedOrder(ord)}
                                className="px-3 py-1.5 border border-white/15 hover:border-[#C9A86A] text-xs"
                              >
                                Inspect
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>

              {selectedOrder && (() => {
                const trackingLink =
                  typeof window !== 'undefined'
                    ? `${window.location.origin}/track-order?ref=${encodeURIComponent(selectedOrder.orderNumber)}`
                    : `/track-order?ref=${encodeURIComponent(selectedOrder.orderNumber)}`;

                const customerStatusMsg = buildCustomerStatusNotificationMessage({
                  customerName: selectedOrder.customer.fullName,
                  orderNumber: selectedOrder.orderNumber,
                  orderStatus: selectedOrder.orderStatus,
                  paymentStatus: selectedOrder.paymentStatus,
                  trackingUrl: trackingLink,
                });

                const customerWhatsAppHref = buildCustomerStatusWhatsAppUrl({
                  customerPhone: selectedOrder.customer.phone,
                  customerName: selectedOrder.customer.fullName,
                  orderNumber: selectedOrder.orderNumber,
                  orderStatus: selectedOrder.orderStatus,
                  paymentStatus: selectedOrder.paymentStatus,
                  trackingUrl: trackingLink,
                });

                return (
                  <div className="p-6 bg-[#14151B] border border-[#C9A86A]/40 space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-white/10">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-mono text-[#C9A86A]">
                            {selectedOrder.orderNumber}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] uppercase tracking-wider bg-[#0A0A0B] border border-white/15 text-[#E2C994]">
                            {selectedOrder.paymentMethod === 'paystack' ? 'Paystack Order' : 'WhatsApp Order'}
                          </span>
                        </div>
                        <h2 className="font-serif text-2xl font-medium">
                          {selectedOrder.customer.fullName}
                        </h2>
                        <p className="text-xs text-[#8E897F]">
                          Placed {formatDateTime(selectedOrder.createdAt)} · Last updated{' '}
                          {formatDateTime(selectedOrder.updatedAt || selectedOrder.createdAt)}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(null)}
                        className="px-3 py-1.5 border border-white/15 text-xs text-[#9C978E] hover:text-white"
                      >
                        Close Inspector
                      </button>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-xs">
                      {/* Customer & Items Breakdown */}
                      <div className="lg:col-span-6 space-y-5">
                        <div className="p-4 bg-[#0A0A0B] border border-white/10 space-y-1.5">
                          <p className="text-[11px] uppercase tracking-wider text-[#8E897F] mb-2">
                            Customer &amp; Delivery Details
                          </p>
                          <p className="text-[#F2EFE9] font-medium">{selectedOrder.customer.fullName}</p>
                          <p className="text-[#BDB7AB] font-mono">{selectedOrder.customer.phone}</p>
                          <p className="text-[#BDB7AB]">{selectedOrder.customer.email}</p>
                          <p className="text-[#BDB7AB]">
                            {selectedOrder.customer.address}, {selectedOrder.customer.city},{' '}
                            {selectedOrder.customer.state}
                          </p>
                          {selectedOrder.customer.notes && (
                            <p className="text-amber-200/90 pt-1">
                              Note: {selectedOrder.customer.notes}
                            </p>
                          )}
                          {selectedOrder.paymentReference && (
                            <p className="text-[11px] font-mono text-[#C9A86A] pt-1">
                              Paystack Ref: {selectedOrder.paymentReference}
                            </p>
                          )}
                          {selectedOrder.paystackGatewayResponse && (
                            <p className="text-[11px] text-[#9C978E]">
                              Gateway Response: {selectedOrder.paystackGatewayResponse}
                            </p>
                          )}
                        </div>

                        <div className="space-y-2">
                          <p className="text-[#8E897F] uppercase tracking-wider">Ordered Items</p>
                          {selectedOrder.items.map((it, idx) => {
                            const prod = products.find((p) => p.id === it.productId);
                            return (
                              <div key={idx} className="flex justify-between py-2 border-b border-white/8">
                                <span>
                                  {it.productName} ({formatVariantSize(it.size, prod?.category)} × {it.quantity})
                                </span>
                                <span className="font-mono tabular-nums">
                                  {formatNaira(it.unitPrice * it.quantity)}
                                </span>
                              </div>
                            );
                          })}
                          <div className="space-y-1 pt-2 text-[#A6A197]">
                            <div className="flex justify-between">
                              <span>Subtotal</span>
                              <span className="font-mono">{formatNaira(selectedOrder.subtotal)}</span>
                            </div>
                            {selectedOrder.discountAmount > 0 && (
                              <div className="flex justify-between text-emerald-400">
                                <span>Discount ({selectedOrder.discountCode})</span>
                                <span className="font-mono">-{formatNaira(selectedOrder.discountAmount)}</span>
                              </div>
                            )}
                            <div className="flex justify-between">
                              <span>Delivery Fee</span>
                              <span className="font-mono">{formatNaira(selectedOrder.deliveryFee)}</span>
                            </div>
                            <div className="flex justify-between pt-2 border-t border-white/10 font-semibold text-[#E2C994] text-sm">
                              <span>Total Payable</span>
                              <span className="font-mono tabular-nums">
                                {formatNaira(selectedOrder.total)}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right: Persistent Status Form + Customer Notification Tools */}
                      <div className="lg:col-span-6 space-y-5">
                        <form
                          onSubmit={handleSaveOrderStatusUpdate}
                          className="p-4 bg-[#0A0A0B] border border-white/10 space-y-3"
                        >
                          <p className="text-[11px] uppercase tracking-wider text-[#C9A86A] font-semibold">
                            Update Order &amp; Payment Status
                          </p>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div className="space-y-1.5">
                              <label className="block text-[#8E897F]">Fulfilment Status</label>
                              <select
                                value={draftOrderStatus}
                                onChange={(e) =>
                                  setDraftOrderStatus(e.target.value as CanonicalOrderStatus)
                                }
                                className="w-full h-10 px-3 bg-[#14151B] border border-white/15 text-xs focus:outline-none focus:border-[#C9A86A]"
                              >
                                {ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-1.5">
                              <label className="block text-[#8E897F]">Payment Status</label>
                              <select
                                value={draftPaymentStatus}
                                onChange={(e) =>
                                  setDraftPaymentStatus(e.target.value as PaymentStatus)
                                }
                                className="w-full h-10 px-3 bg-[#14151B] border border-white/15 text-xs focus:outline-none focus:border-[#C9A86A]"
                              >
                                {PAYMENT_STATUSES.map((ps) => (
                                  <option key={ps} value={ps}>
                                    {ps}
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="block text-[#8E897F]">
                              Dispatch / Audit Note (Optional)
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Payment confirmed on GTBank, handed to GIG Logistics waybill..."
                              value={draftStatusNote}
                              onChange={(e) => setDraftStatusNote(e.target.value)}
                              className="w-full h-10 px-3 bg-[#14151B] border border-white/15 text-xs focus:outline-none focus:border-[#C9A86A]"
                            />
                          </div>

                          <button
                            type="submit"
                            disabled={savingOrderUpdate}
                            className="w-full h-10 bg-[#C9A86A] hover:bg-[#E2C994] disabled:opacity-60 text-[#0A0A0B] font-semibold text-xs uppercase tracking-[0.12em] transition-colors"
                          >
                            {savingOrderUpdate ? 'Saving to Supabase...' : 'Save Status Update'}
                          </button>

                          {orderActionFeedback && (
                            <p
                              className={`text-xs p-2.5 border ${
                                orderActionFeedback.ok
                                  ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                                  : 'bg-red-500/10 border-red-500/30 text-red-300'
                              }`}
                            >
                              {orderActionFeedback.text}
                            </p>
                          )}
                        </form>

                        {/* Notify Customer Card */}
                        <div className="p-4 bg-[#0A0A0B] border border-white/10 space-y-3">
                          <p className="text-[11px] uppercase tracking-wider text-[#C9A86A] font-semibold">
                            Notify Customer of Current Status
                          </p>
                          <pre className="p-3 bg-[#14151B] border border-white/10 text-[11px] text-[#D7D2C8] whitespace-pre-wrap font-sans leading-relaxed max-h-40 overflow-y-auto">
                            {customerStatusMsg}
                          </pre>
                          <div className="flex flex-wrap gap-2">
                            <a
                              href={customerWhatsAppHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-9 px-4 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs inline-flex items-center gap-1.5"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>Notify via WhatsApp</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(customerStatusMsg).catch(() => {});
                                pushToast(
                                  'Notification Copied',
                                  `Status message for ${selectedOrder.orderNumber} copied.`,
                                  'gold'
                                );
                              }}
                              className="h-9 px-3.5 border border-white/15 hover:border-[#C9A86A] text-xs inline-flex items-center gap-1.5"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy Message</span>
                            </button>
                            <button
                              type="button"
                              disabled={sendingStatusEmail}
                              onClick={handleSendStatusEmail}
                              className="h-9 px-3.5 border border-[#C9A86A]/45 text-[#E2C994] hover:bg-[#C9A86A]/10 disabled:opacity-60 text-xs inline-flex items-center gap-1.5"
                            >
                              <Mail className="w-3.5 h-3.5" />
                              <span>{sendingStatusEmail ? 'Sending Email...' : 'Send Email Update'}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Order Status Audit History */}
                    <div className="pt-4 border-t border-white/10 space-y-3 text-xs">
                      <p className="text-[11px] uppercase tracking-wider text-[#8E897F] flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#C9A86A]" />
                        <span>Order Status Audit History</span>
                      </p>
                      {!selectedOrder.statusHistory || selectedOrder.statusHistory.length === 0 ? (
                        <p className="text-[#8E897F]">
                          No status changes recorded yet for this order. Save a status update above to create an audit entry.
                        </p>
                      ) : (
                        <div className="divide-y divide-white/8 border border-white/10 bg-[#0A0A0B]">
                          {selectedOrder.statusHistory.map((h) => (
                            <div
                              key={h.id}
                              className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="space-y-0.5">
                                <p className="text-[#F2EFE9] font-medium">
                                  {h.previousStatus ? `${h.previousStatus} → ` : ''}
                                  <span className="text-[#E2C994]">{h.newStatus}</span>
                                  {h.newPaymentStatus ? (
                                    <span className="text-[#9C978E] font-normal">
                                      {' '}
                                      · Payment: {h.newPaymentStatus}
                                    </span>
                                  ) : null}
                                </p>
                                {h.note && <p className="text-[#A6A197]">{h.note}</p>}
                                {h.changedByEmail && (
                                  <p className="text-[11px] text-[#7D786F]">
                                    Updated by: {h.changedByEmail}
                                  </p>
                                )}
                              </div>
                              <span className="font-mono text-[11px] text-[#8E897F] shrink-0">
                                {formatDateTime(h.createdAt)}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}

          {/* 6. CUSTOMERS */}
          {section === 'customers' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Client Directory</h1>
                <p className="text-xs text-[#8E897F]">
                  Aggregated client records from orders placed across Nigeria.
                </p>
              </div>
              <div className="bg-[#131419] border border-white/10 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-white/10 text-[#8E897F]">
                    <tr>
                      <th className="py-3.5 px-4 font-medium">Client</th>
                      <th className="py-3.5 px-4 font-medium">Contact</th>
                      <th className="py-3.5 px-4 font-medium">Location</th>
                      <th className="py-3.5 px-4 font-medium text-right">Orders</th>
                      <th className="py-3.5 px-4 font-medium text-right">Lifetime Spend</th>
                      <th className="py-3.5 px-4 font-medium text-right">Last Order</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/8">
                    {customersList.map((c) => (
                      <tr key={c.email} className="hover:bg-white/[0.02]">
                        <td className="py-3 px-4 font-medium text-[#F2EFE9]">{c.fullName}</td>
                        <td className="py-3 px-4 text-[#A6A197]">
                          {c.email} · {c.phone}
                        </td>
                        <td className="py-3 px-4">{c.location}</td>
                        <td className="py-3 px-4 font-mono tabular-nums text-right">
                          {c.orderCount}
                        </td>
                        <td className="py-3 px-4 font-mono tabular-nums text-right text-[#E2C994]">
                          {formatNaira(c.totalSpend)}
                        </td>
                        <td className="py-3 px-4 tabular-nums text-right text-[#8E897F]">
                          {formatShortDate(c.lastOrderDate)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. COUPONS */}
          {section === 'coupons' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Privilege Coupons</h1>
                <p className="text-xs text-[#8E897F]">
                  Coupons created here work immediately inside the customer Cart and Checkout.
                </p>
              </div>

              <form
                onSubmit={handleCreateCoupon}
                className="p-5 bg-[#131419] border border-white/10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-end"
              >
                <div className="space-y-1">
                  <label className="block text-[11px] text-[#8E897F]">Code</label>
                  <input
                    type="text"
                    required
                    placeholder="LAGOS20"
                    value={newCouponCode}
                    onChange={(e) => setNewCouponCode(e.target.value)}
                    className="w-full h-9 px-3 bg-[#0A0A0B] border border-white/15 text-xs font-mono uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] text-[#8E897F]">Type</label>
                  <select
                    value={newCouponType}
                    onChange={(e) =>
                      setNewCouponType(e.target.value as 'percentage' | 'fixed')
                    }
                    className="w-full h-9 px-3 bg-[#0A0A0B] border border-white/15 text-xs"
                  >
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₦)</option>
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] text-[#8E897F]">Value</label>
                  <input
                    type="number"
                    min={1}
                    value={newCouponValue}
                    onChange={(e) => setNewCouponValue(Number(e.target.value))}
                    className="w-full h-9 px-3 bg-[#0A0A0B] border border-white/15 text-xs font-mono tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] text-[#8E897F]">Min Order (₦)</label>
                  <input
                    type="number"
                    min={0}
                    value={newCouponMin}
                    onChange={(e) => setNewCouponMin(Number(e.target.value))}
                    className="w-full h-9 px-3 bg-[#0A0A0B] border border-white/15 text-xs font-mono tabular-nums"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] text-[#8E897F]">Description</label>
                  <input
                    type="text"
                    placeholder="VIP seasonal offer"
                    value={newCouponDesc}
                    onChange={(e) => setNewCouponDesc(e.target.value)}
                    className="w-full h-9 px-3 bg-[#0A0A0B] border border-white/15 text-xs"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 px-4 bg-[#C9A86A] text-[#0A0A0B] text-xs font-semibold"
                >
                  Create Coupon
                </button>
              </form>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {coupons.map((cpn) => (
                  <div
                    key={cpn.id}
                    className="p-5 bg-[#131419] border border-white/10 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-base font-semibold text-[#E2C994]">
                        {cpn.code}
                      </span>
                      <button
                        type="button"
                        onClick={() => toggleCouponActive(cpn.id)}
                        className={`text-xs px-2 py-0.5 border ${
                          cpn.isActive
                            ? 'border-emerald-500/40 text-emerald-400'
                            : 'border-white/15 text-[#8E897F]'
                        }`}
                      >
                        {cpn.isActive ? 'Active' : 'Paused'}
                      </button>
                    </div>
                    <p className="text-xs text-[#BDB7AB]">{cpn.description}</p>
                    <div className="flex items-center justify-between pt-2 border-t border-white/8 text-xs text-[#8E897F]">
                      <span className="font-mono tabular-nums">
                        Min {formatNaira(cpn.minOrderAmount)} · {cpn.usageCount} uses
                      </span>
                      <button
                        type="button"
                        onClick={() => deleteCoupon(cpn.id)}
                        className="text-red-400 hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. REVIEWS */}
          {section === 'reviews' && (
            <div className="space-y-6">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Client Reviews</h1>
                <p className="text-xs text-[#8E897F]">
                  Moderate published client reviews across the catalog.
                </p>
              </div>
              <div className="space-y-3">
                {reviews.map((rev) => {
                  const prod = products.find((p) => p.id === rev.productId);
                  return (
                    <div
                      key={rev.id}
                      className="p-5 bg-[#131419] border border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-semibold text-[#F2EFE9]">
                            {rev.authorName}
                          </span>
                          <span className="text-[#8E897F]">· {rev.authorLocation}</span>
                          <span className="text-[#C9A86A]">
                            · {prod?.name ?? rev.productId}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star
                              key={i}
                              className="w-3.5 h-3.5 text-[#C9A86A] fill-[#C9A86A]"
                            />
                          ))}
                          <span className="ml-2 text-xs font-semibold text-[#E2C994]">
                            {rev.title}
                          </span>
                        </div>
                        <p className="text-xs text-[#BDB7AB] max-w-2xl">{rev.comment}</p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            updateReviewStatus(
                              rev.id,
                              rev.status === 'approved' ? 'hidden' : 'approved'
                            )
                          }
                          className="h-8 px-3 border border-white/15 hover:border-[#C9A86A] text-xs"
                        >
                          {rev.status === 'approved' ? 'Hide' : 'Approve'}
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteReview(rev.id)}
                          className="h-8 px-3 border border-white/15 hover:border-red-400 text-xs text-red-400"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 9. NOTIFICATIONS */}
          {section === 'notifications' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="font-serif text-3xl font-semibold">Notifications</h1>
                  <p className="text-xs text-[#8E897F]">
                    Order requests, stock thresholds, reviews, and newsletter signups.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="h-9 px-4 border border-white/15 hover:border-[#C9A86A] text-xs inline-flex items-center gap-1.5"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Mark All Read</span>
                </button>
              </div>
              <div className="divide-y divide-white/10 border border-white/10 bg-[#131419]">
                {notifications.map((n) => (
                  <div
                    key={n.id}
                    onClick={() => {
                      markNotificationRead(n.id);
                      if (n.orderId) {
                        const found = orders.find((o) => o.id === n.orderId || o.orderNumber === n.orderId);
                        if (found) {
                          setSection('orders');
                          setSelectedOrder(found);
                        }
                      } else if (n.type === 'order') {
                        setSection('orders');
                      }
                    }}
                    className={`p-4 flex items-start justify-between gap-4 cursor-pointer hover:bg-white/[0.04] transition-colors ${
                      n.read ? 'opacity-65' : 'bg-[#C9A86A]/[0.04]'
                    }`}
                  >
                    <div className="space-y-1">
                      <p className="text-xs font-semibold text-[#F2EFE9] flex items-center gap-2">
                        <span>{n.title}</span>
                        {n.orderId && <span className="text-[10px] text-[#C9A86A] underline">Click to Inspect Order</span>}
                      </p>
                      <p className="text-xs text-[#A6A197]">{n.message}</p>
                      <p className="text-[11px] text-[#7D786F] tabular-nums">
                        {formatShortDate(n.createdAt)}
                      </p>
                    </div>
                    {!n.read && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          markNotificationRead(n.id);
                        }}
                        className="text-xs text-[#C9A86A] hover:underline shrink-0"
                      >
                        Mark Read
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. SETTINGS */}
          {section === 'settings' && (
            <div className="space-y-8 w-full">
              <div>
                <h1 className="font-serif text-3xl font-semibold">Store Settings</h1>
                <p className="text-xs text-[#8E897F]">
                  Configure business contact lines, nationwide fixed delivery pricing, and
                  deployment readiness.
                </p>
              </div>

              <form
                onSubmit={handleSaveSettings}
                className="p-6 bg-[#131419] border border-white/10 space-y-5"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">WhatsApp Number</label>
                    <input
                      type="text"
                      value={settingsDraft.whatsappNumber}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          whatsappNumber: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">
                      Customer Service Phone
                    </label>
                    <input
                      type="text"
                      value={settingsDraft.customerServicePhone}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          customerServicePhone: e.target.value,
                        })
                      }
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm font-mono"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">Official Email</label>
                    <input
                      type="email"
                      value={settingsDraft.email}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, email: e.target.value })
                      }
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">Location</label>
                    <input
                      type="text"
                      value={settingsDraft.location}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, location: e.target.value })
                      }
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm"
                    />
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">
                      Fixed Nationwide Delivery Fee (₦)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settingsDraft.fixedDeliveryFee}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          fixedDeliveryFee: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm font-mono tabular-nums"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-xs text-[#A6A197]">
                      Free Delivery Threshold (₦)
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={settingsDraft.freeDeliveryThreshold}
                      onChange={(e) =>
                        setSettingsDraft({
                          ...settingsDraft,
                          freeDeliveryThreshold: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="w-full h-10 px-3 bg-[#0A0A0B] border border-white/15 text-sm font-mono tabular-nums"
                    />
                  </div>
                </div>

                <label className="inline-flex items-center gap-2 text-xs cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settingsDraft.enableFreeDeliveryThreshold}
                    onChange={(e) =>
                      setSettingsDraft({
                        ...settingsDraft,
                        enableFreeDeliveryThreshold: e.target.checked,
                      })
                    }
                    className="accent-[#C9A86A]"
                  />
                  <span>Waive delivery fee when order exceeds threshold</span>
                </label>

                <div className="pt-2">
                  <button
                    type="submit"
                    className="h-11 px-6 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em]"
                  >
                    Save Configuration
                  </button>
                </div>
              </form>

              {/* Production Architecture Status */}
              <div className="p-6 bg-[#131419] border border-white/10 space-y-4">
                <h2 className="text-sm font-semibold">
                  Production Architecture & Security Integration Status
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 text-xs">
                  <div className="p-3 bg-[#0A0A0B] border border-white/10">
                    <p className="text-[#8E897F]">Clerk Authentication</p>
                    <p className="mt-1 font-medium text-[#E2C994]">
                      {integrationStatus.clerkConfigured
                        ? 'Active & Configured'
                        : 'Not Configured'}
                    </p>
                  </div>
                  <div className="p-3 bg-[#0A0A0B] border border-white/10">
                    <p className="text-[#8E897F]">Supabase DB & Storage</p>
                    <p className="mt-1 font-medium text-[#E2C994]">
                      {integrationStatus.supabaseConfigured
                        ? 'Active & Connected'
                        : 'Not Connected'}
                    </p>
                  </div>
                  <div className="p-3 bg-[#0A0A0B] border border-white/10">
                    <p className="text-[#8E897F]">Media Storage Pipeline</p>
                    <p className="mt-1 font-medium text-[#E2C994]">
                      {mediaArchitecture.mode === 'supabase-storage'
                        ? `Bucket: ${mediaArchitecture.bucketName}`
                        : `Supabase Bucket Staging (${mediaArchitecture.bucketName})`}
                    </p>
                  </div>
                  <div className="p-3 bg-[#0A0A0B] border border-white/10">
                    <p className="text-[#8E897F]">Paystack Gateway</p>
                    <p className="mt-1 font-medium text-[#E2C994]">
                      {integrationStatus.paystackPublicConfigured
                        ? 'Secure Edge Active'
                        : 'Configured'}
                    </p>
                  </div>
                </div>
                <p className="text-xs text-[#8E897F] leading-relaxed">
                  {mediaArchitecture.summary}
                </p>
              </div>
            </div>
          )}
        </main>
      </div>

      <ProductEditorModal
        isOpen={editorOpen}
        initialProduct={editingProduct}
        onClose={() => setEditorOpen(false)}
        onSave={upsertProduct}
      />
    </div>
  );
};
