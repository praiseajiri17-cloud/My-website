import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Lock,
  MessageCircle,
  ShieldCheck,
  Tag,
} from 'lucide-react';
import { useAuth } from '@clerk/react';
import { NIGERIAN_STATES } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { createClerkSupabaseClient } from '../lib/supabaseClient';
import { CustomerDetails, Order } from '../types/store';
import { formatNaira, formatVariantSize } from '../utils/format';
import { LuxuryImage } from '../components/LuxuryImage';

export const CheckoutPage: React.FC = () => {
  const {
    cart,
    products,
    cartSubtotal,
    cartDiscountAmount,
    cartDeliveryFee,
    cartTotal,
    appliedCouponCode,
    applyCouponCode,
    removeCoupon,
    createWhatsAppOrder,
    settings,
    pushToast,
  } = useStore();

  const { getToken } = useAuth();
  const [searchParams] = useSearchParams();
  const paymentRef = searchParams.get('reference');

  const [paymentMethod, setPaymentMethod] = useState<'whatsapp' | 'paystack'>('whatsapp');
  const [customer, setCustomer] = useState<CustomerDetails>({
    fullName: '',
    email: '',
    phone: '',
    state: 'Lagos',
    city: '',
    address: '',
    notes: '',
  });
  const [formError, setFormError] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const [completedWhatsAppOrder, setCompletedWhatsAppOrder] = useState<{
    order: Order;
    whatsappUrl: string;
    messageText: string;
  } | null>(null);
  const [paystackNotice, setPaystackNotice] = useState<string | null>(null);
  const [paystackLoading, setPaystackLoading] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);
  const [verifiedPaymentResult, setVerifiedPaymentResult] = useState<any>(null);

  useEffect(() => {
    if (paymentRef) {
      verifyPaystackPayment(paymentRef);
    }
  }, [paymentRef]);

  async function verifyPaystackPayment(ref: string) {
    setVerifyingPayment(true);
    try {
      const token = await getToken();
      const supabaseClient = createClerkSupabaseClient(async () => token);
      const { data, error } = await supabaseClient.functions.invoke('verify-payment', {
        body: { reference: ref },
      });
      if (error || !data || !data.success) {
        throw new Error(data?.message || error?.message || 'Payment verification failed');
      }
      setVerifiedPaymentResult(data);
      pushToast('Payment Verified', `Order ${data.orderNumber} successfully paid!`, 'gold');
    } catch (err: any) {
      setPaystackNotice(err.message || 'Payment verification error');
    } finally {
      setVerifyingPayment(false);
    }
  }

  const validateCustomerForm = (): boolean => {
    if (
      !customer.fullName.trim() ||
      !customer.email.trim() ||
      !customer.phone.trim() ||
      !customer.city.trim() ||
      !customer.address.trim()
    ) {
      setFormError('Please complete all required delivery fields before proceeding.');
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email.trim())) {
      setFormError('Please enter a valid email address for your order confirmation.');
      return false;
    }
    if (customer.phone.replace(/[^\d]/g, '').length < 10) {
      setFormError('Please provide a valid Nigerian phone or WhatsApp number.');
      return false;
    }
    setFormError('');
    return true;
  };

  const handleWhatsAppSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCustomerForm()) return;
    const result = createWhatsAppOrder(customer);
    setCompletedWhatsAppOrder(result);
    pushToast('WhatsApp Order Prepared', `Reference ${result.order.orderNumber}`, 'gold');
  };

  const handlePaystackAttempt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateCustomerForm()) return;
    setPaystackLoading(true);
    setPaystackNotice(null);
    try {
      const token = await getToken();
      const supabaseClient = createClerkSupabaseClient(async () => token);
      const { data, error } = await supabaseClient.functions.invoke('initialize-payment', {
        body: { items: cart, customer },
      });

      if (error || !data || !data.status) {
        throw new Error(data?.error || error?.message || 'Paystack initialization failed');
      }

      if (data.authorizationUrl) {
        window.location.href = data.authorizationUrl;
      } else {
        throw new Error('No authorization URL received from Paystack');
      }
    } catch (err: any) {
      setPaystackLoading(false);
      setPaystackNotice(err.message || 'Payment initiation error');
    }
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponMsg({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  if (verifyingPayment) {
    return (
      <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
        <ShieldCheck className="w-10 h-10 text-[#C9A86A] animate-pulse" />
        <h1 className="font-serif text-3xl font-semibold">Verifying Paystack Payment...</h1>
        <p className="text-sm text-[#9C978E]">Please wait while we cryptographically verify your transaction with Paystack and update order status.</p>
      </div>
    );
  }

  if (verifiedPaymentResult) {
    return (
      <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-screen py-14 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto bg-[#131316] border border-[#C9A86A]/40 p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-[#C9A86A] shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#C9A86A] font-mono">
                Order Number: {verifiedPaymentResult.orderNumber}
              </p>
              <h1 className="font-serif text-3xl font-semibold">
                Payment Successful & Confirmed
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#BDB7AB] leading-relaxed">
            Your online payment of <strong className="text-[#F5F2EC]">{formatNaira(verifiedPaymentResult.amount)}</strong> was successfully verified via Paystack and recorded in SAGE LUXURIES.
          </p>

          <div className="p-4 bg-[#0A0A0B] border border-white/10 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-[#9C978E]">Transaction Reference:</span>
              <span className="font-mono text-[#E2C994]">{verifiedPaymentResult.reference}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#9C978E]">Payment Status:</span>
              <span className="text-emerald-400 font-medium">Paid & Processing</span>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs">
            <Link
              to={`/track-order?ref=${encodeURIComponent(verifiedPaymentResult.orderNumber)}`}
              className="text-[#C9A86A] hover:text-[#E2C994] underline"
            >
              Track Order Status
            </Link>
            <Link to="/shop" className="text-[#9C978E] hover:text-[#F5F2EC]">
              Return to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (completedWhatsAppOrder) {
    return (
      <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-screen py-14 px-4 sm:px-6">
        <div className="max-w-2xl mx-auto bg-[#131316] border border-[#C9A86A]/40 p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-[#C9A86A] shrink-0" />
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#C9A86A] font-mono">
                Order Reference: {completedWhatsAppOrder.order.orderNumber}
              </p>
              <h1 className="font-serif text-3xl font-semibold">
                Ready to Finalize on WhatsApp
              </h1>
            </div>
          </div>

          <p className="text-sm text-[#BDB7AB] leading-relaxed">
            Your order summary has been recorded under{' '}
            <strong className="text-[#F5F2EC]">
              {completedWhatsAppOrder.order.orderNumber}
            </strong>
            . Launch WhatsApp below to send your itemized order directly to our Benin City
            concierge ({settings.whatsappNumber}) for dispatch confirmation.
          </p>

          <div className="flex flex-col sm:flex-row gap-3">
            <a
              href={completedWhatsAppOrder.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 h-12 px-6 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Open WhatsApp Order Chat</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(completedWhatsAppOrder.messageText).catch(() => {});
                pushToast('Order Message Copied', 'Paste into WhatsApp anytime.', 'gold');
              }}
              className="h-12 px-5 border border-white/20 hover:border-[#C9A86A] text-xs font-medium inline-flex items-center justify-center gap-2"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Message</span>
            </button>
          </div>

          <div className="p-4 bg-[#0A0A0B] border border-white/10">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8E897F] mb-2">
              Encoded WhatsApp Message Preview
            </p>
            <pre className="text-xs text-[#D7D2C8] whitespace-pre-wrap font-sans leading-relaxed max-h-64 overflow-y-auto">
              {completedWhatsAppOrder.messageText}
            </pre>
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-4 text-xs">
            <Link
              to={`/track-order?ref=${encodeURIComponent(
                completedWhatsAppOrder.order.orderNumber
              )}`}
              className="text-[#C9A86A] hover:text-[#E2C994] underline"
            >
              Track Order {completedWhatsAppOrder.order.orderNumber}
            </Link>
            <Link to="/shop" className="text-[#9C978E] hover:text-[#F5F2EC]">
              Return to Shop
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-[70vh] flex flex-col items-center justify-center px-4 text-center space-y-4">
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold">
          Your Shopping Bag is Empty
        </h1>
        <p className="text-sm text-[#9C978E] max-w-md">
          Select a pair of SAGE LUXURIES footwear before proceeding to checkout.
        </p>
        <Link
          to="/shop"
          className="h-11 px-7 bg-[#C9A86A] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center"
        >
          Browse Collection
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-screen">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-10 lg:py-16 space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div>
            <Link
              to="/shop"
              className="inline-flex items-center gap-1.5 text-xs text-[#C9A86A] hover:text-[#E2C994] mb-2"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Continue Shopping</span>
            </Link>
            <h1 className="font-serif text-3xl sm:text-4xl font-semibold">Checkout</h1>
          </div>
          <p className="text-xs text-[#9C978E]">
            Nationwide Dispatch from {settings.location}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Column: Customer Delivery Details & Payment Selection */}
          <div className="lg:col-span-7 space-y-8">
            <div className="p-6 sm:p-8 bg-[#131316] border border-white/10 space-y-5">
              <h2 className="font-serif text-2xl font-medium">1. Delivery Details</h2>

              {formError && (
                <p className="p-3 bg-red-500/10 border border-red-500/30 text-xs text-red-300">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="chk-name" className="block text-xs text-[#A6A197]">
                    Full Name *
                  </label>
                  <input
                    id="chk-name"
                    type="text"
                    required
                    value={customer.fullName}
                    onChange={(e) => setCustomer({ ...customer, fullName: e.target.value })}
                    placeholder="e.g. Efosa Obaseki"
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="chk-email" className="block text-xs text-[#A6A197]">
                    Email Address *
                  </label>
                  <input
                    id="chk-email"
                    type="email"
                    required
                    value={customer.email}
                    onChange={(e) => setCustomer({ ...customer, email: e.target.value })}
                    placeholder="client@domain.com"
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="chk-phone" className="block text-xs text-[#A6A197]">
                    Phone / WhatsApp Number *
                  </label>
                  <input
                    id="chk-phone"
                    type="tel"
                    required
                    value={customer.phone}
                    onChange={(e) => setCustomer({ ...customer, phone: e.target.value })}
                    placeholder="+234 803 000 0000"
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="chk-state" className="block text-xs text-[#A6A197]">
                    Delivery State (Nigeria) *
                  </label>
                  <select
                    id="chk-state"
                    value={customer.state}
                    onChange={(e) => setCustomer({ ...customer, state: e.target.value })}
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  >
                    {NIGERIAN_STATES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label htmlFor="chk-city" className="block text-xs text-[#A6A197]">
                    City / Area *
                  </label>
                  <input
                    id="chk-city"
                    type="text"
                    required
                    value={customer.city}
                    onChange={(e) => setCustomer({ ...customer, city: e.target.value })}
                    placeholder="e.g. Victoria Island / GRA"
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label htmlFor="chk-address" className="block text-xs text-[#A6A197]">
                    Street Address *
                  </label>
                  <input
                    id="chk-address"
                    type="text"
                    required
                    value={customer.address}
                    onChange={(e) => setCustomer({ ...customer, address: e.target.value })}
                    placeholder="House / Office number and street"
                    className="w-full h-11 px-3.5 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="chk-notes" className="block text-xs text-[#A6A197]">
                  Delivery or Sizing Notes (Optional)
                </label>
                <textarea
                  id="chk-notes"
                  rows={2}
                  value={customer.notes}
                  onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
                  placeholder="Preferred delivery window, gate instructions, or gift note..."
                  className="w-full p-3.5 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            </div>

            {/* 2. Payment Method Selector */}
            <div className="p-6 sm:p-8 bg-[#131316] border border-white/10 space-y-6">
              <h2 className="font-serif text-2xl font-medium">2. Payment Method</h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setPaymentMethod('whatsapp')}
                  className={`p-4 text-left border transition-colors ${
                    paymentMethod === 'whatsapp'
                      ? 'border-[#C9A86A] bg-[#C9A86A]/10'
                      : 'border-white/12 bg-[#0A0A0B] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.14em] text-[#C9A86A] font-semibold">
                      Option A
                    </span>
                    <MessageCircle className="w-4 h-4 text-[#C9A86A]" />
                  </div>
                  <p className="mt-1.5 font-serif text-lg text-[#F5F2EC]">
                    WhatsApp Ordering
                  </p>
                  <p className="mt-1 text-xs text-[#9C978E]">
                    Direct concierge review, stock confirmation, and bank transfer details via{' '}
                    {settings.whatsappNumber}.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setPaymentMethod('paystack')}
                  className={`p-4 text-left border transition-colors ${
                    paymentMethod === 'paystack'
                      ? 'border-[#C9A86A] bg-[#C9A86A]/10'
                      : 'border-white/12 bg-[#0A0A0B] hover:border-white/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-[0.14em] text-[#C9A86A] font-semibold">
                      Option B
                    </span>
                    <CreditCard className="w-4 h-4 text-[#C9A86A]" />
                  </div>
                  <p className="mt-1.5 font-serif text-lg text-[#F5F2EC]">
                    Online Payment (Paystack)
                  </p>
                  <p className="mt-1 text-xs text-[#9C978E]">
                    Cards, USSD, and instant bank transfer securely powered by Paystack.
                  </p>
                </button>
              </div>

              {paymentMethod === 'whatsapp' ? (
                <form onSubmit={handleWhatsAppSubmit} className="space-y-4 pt-2">
                  <div className="p-4 bg-[#0A0A0B] border border-white/10 text-xs text-[#BDB7AB] leading-relaxed">
                    Clicking below will generate a pre-filled WhatsApp order message containing
                    your selected pairs, EU sizes, quantities, delivery fee, and shipping
                    address, and assign an order tracking reference.
                  </div>
                  <button
                    type="submit"
                    className="w-full h-12 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Review & Send Order on WhatsApp ({formatNaira(cartTotal)})</span>
                  </button>
                </form>
              ) : (
                <form onSubmit={handlePaystackAttempt} className="space-y-4 pt-2">
                  <div className="p-4 bg-[#0A0A0B] border border-white/10 space-y-2 text-xs text-[#BDB7AB]">
                    <div className="flex items-center gap-2 text-[#E2C994] font-medium">
                      <Lock className="w-3.5 h-3.5" />
                      <span>Paystack Secure Gateway — 256-Bit Encrypted Checkout</span>
                    </div>
                    <p className="leading-relaxed">
                      Card and automated Paystack bank verification require our secure
                      server-side initialization route. No payment secrets are stored in the
                      browser, and no simulated payment confirmation will be forged.
                    </p>
                  </div>

                  {paystackNotice && (
                    <div className="p-4 bg-amber-500/10 border border-amber-500/35 text-xs text-amber-200 space-y-2">
                      <p>{paystackNotice}</p>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('whatsapp')}
                        className="underline font-semibold text-[#E2C994]"
                      >
                        Switch to WhatsApp Ordering now
                      </button>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={paystackLoading}
                    className="w-full h-12 border border-[#C9A86A] text-[#E2C994] hover:bg-[#C9A86A] hover:text-[#0A0A0B] text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>
                      {paystackLoading
                        ? 'Checking Paystack Gateway...'
                        : `Initialize Paystack Checkout (${formatNaira(cartTotal)})`}
                    </span>
                  </button>
                </form>
              )}
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <aside className="lg:col-span-5">
            <div className="p-6 sm:p-8 bg-[#131316] border border-white/10 space-y-6 lg:sticky lg:top-28">
              <h2 className="font-serif text-2xl font-medium">Order Summary</h2>

              <div className="space-y-4 max-h-80 overflow-y-auto pr-1">
                {cart.map((item) => {
                  const product = products.find((p) => p.id === item.productId);
                  if (!product) return null;
                  const sizeObj = product.sizes.find((s) => s.size === item.size);
                  const unitPrice = sizeObj?.priceOverride ?? product.price;
                  return (
                    <div
                      key={item.id}
                      className="flex items-center gap-3.5 pb-4 border-b border-white/8 last:border-b-0"
                    >
                      <div className="w-16 h-14 bg-[#0A0A0B] border border-white/10 shrink-0 overflow-hidden">
                        <LuxuryImage
                          src={product.images[0]?.url ?? ''}
                          alt={product.name}
                          objectPosition={product.images[0]?.objectPosition}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-serif text-base text-[#F5F2EC] truncate">
                          {product.name}
                        </p>
                        <p className="text-xs font-mono text-[#8E897F]">
                          {formatVariantSize(item.size, product.category)} × {item.quantity}
                        </p>
                      </div>
                      <span className="text-sm font-mono tabular-nums text-[#E2C994]">
                        {formatNaira(unitPrice * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Coupon Application */}
              {appliedCouponCode ? (
                <div className="flex items-center justify-between px-3 py-2.5 bg-[#C9A86A]/10 border border-[#C9A86A]/35 text-xs">
                  <span className="flex items-center gap-2 text-[#E2C994]">
                    <Tag className="w-3.5 h-3.5" />
                    Code <strong>{appliedCouponCode}</strong> applied
                  </span>
                  <button
                    type="button"
                    onClick={removeCoupon}
                    className="underline text-[#D7D2C8]"
                  >
                    Remove
                  </button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Privilege code (SAGE10)"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      className="flex-1 h-10 px-3 bg-[#0A0A0B] border border-white/15 text-xs text-[#F5F2EC] uppercase focus:outline-none focus:border-[#C9A86A]"
                    />
                    <button
                      type="submit"
                      className="h-10 px-4 bg-white/10 hover:bg-white/20 text-xs font-medium"
                    >
                      Apply
                    </button>
                  </div>
                  {couponMsg && (
                    <p
                      className={`text-xs ${
                        couponMsg.ok ? 'text-emerald-400' : 'text-amber-300'
                      }`}
                    >
                      {couponMsg.text}
                    </p>
                  )}
                </form>
              )}

              <div className="space-y-2.5 pt-4 border-t border-white/10 text-sm">
                <div className="flex justify-between text-[#BDB7AB]">
                  <span>Subtotal</span>
                  <span className="font-mono tabular-nums">{formatNaira(cartSubtotal)}</span>
                </div>
                {cartDiscountAmount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Privilege Discount</span>
                    <span className="font-mono tabular-nums">
                      -{formatNaira(cartDiscountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-[#BDB7AB]">
                  <span>Nationwide Delivery ({customer.state})</span>
                  <span className="font-mono tabular-nums">
                    {cartDeliveryFee === 0 ? 'Complimentary' : formatNaira(cartDeliveryFee)}
                  </span>
                </div>
                <div className="flex justify-between pt-3 border-t border-white/10 text-base font-semibold text-[#F5F2EC]">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums text-[#E2C994]">
                    {formatNaira(cartTotal)}
                  </span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
