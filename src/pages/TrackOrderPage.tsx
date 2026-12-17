import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '@clerk/react';
import {
  AlertCircle,
  Check,
  Clock,
  CreditCard,
  MessageCircle,
  Package,
  Search,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { mapDbOrderRow, useStore } from '../context/StoreContext';
import { createClerkSupabaseClient, supabase } from '../lib/supabaseClient';
import { CanonicalOrderStatus, Order } from '../types/store';
import {
  buildConciergeWhatsAppUrl,
  formatDateTime,
  formatNaira,
  formatShortDate,
  formatVariantSize,
  normalizeOrderStatus,
} from '../utils/format';

const TRACKING_TIMELINE_STEPS: CanonicalOrderStatus[] = [
  'Awaiting Payment',
  'Payment Received',
  'Processing',
  'Ready for Dispatch',
  'Dispatched',
  'Delivered',
];

export const TrackOrderPage: React.FC = () => {
  const { products, settings } = useStore();
  const { getToken } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') ?? '';

  const [orderRefInput, setOrderRefInput] = useState(initialRef);
  const [verificationInput, setVerificationInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);

  useEffect(() => {
    const paramRef = searchParams.get('ref');
    if (paramRef && paramRef !== orderRefInput) {
      setOrderRefInput(paramRef);
    }
  }, [searchParams]);

  const handleLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    const refTrimmed = orderRefInput.trim();
    const verTrimmed = verificationInput.trim();

    if (!refTrimmed) {
      setErrorMsg('Please enter your SAGE LUXURIES order reference (e.g. SL-2026-XXXXXX).');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setTrackedOrder(null);

    try {
      const token = await getToken().catch(() => null);
      const client = token ? createClerkSupabaseClient(async () => token) : supabase;

      const { data, error } = await client.functions.invoke('track-order', {
        body: {
          orderNumber: refTrimmed,
          verification: verTrimmed,
        },
      });

      if (error || !data?.success || !data?.order) {
        setErrorMsg(
          data?.error ||
            'No matching order found. Please confirm your order reference and the email or phone number used at checkout.'
        );
        return;
      }

      const mapped = mapDbOrderRow(data.order);
      setTrackedOrder(mapped);
      setSearchParams({ ref: mapped.orderNumber }, { replace: true });
    } catch (err: any) {
      setErrorMsg(
        err?.message ||
          'Unable to verify your order right now. Please retry or contact our WhatsApp concierge.'
      );
    } finally {
      setLoading(false);
    }
  };

  const canonicalStatus = trackedOrder
    ? normalizeOrderStatus(trackedOrder.orderStatus)
    : null;
  const currentStepIndex =
    canonicalStatus && canonicalStatus !== 'Cancelled'
      ? TRACKING_TIMELINE_STEPS.indexOf(canonicalStatus)
      : -1;
  const progressPct =
    canonicalStatus === 'Cancelled'
      ? 0
      : currentStepIndex >= 0
      ? Math.round(((currentStepIndex + 1) / TRACKING_TIMELINE_STEPS.length) * 100)
      : 0;

  return (
    <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-screen">
      <section className="border-b border-white/10 bg-[#0E0E11]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-12 lg:py-16 space-y-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
            Nationwide Dispatch Tracking
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold">
            Track Your Order
          </h1>
          <p className="text-sm text-[#9C978E] max-w-2xl">
            Enter your SAGE LUXURIES order reference along with the email address or phone
            number used at checkout to inspect payment verification, inspection progress, and
            courier dispatch updates.
          </p>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-12 lg:py-16 space-y-10">
        {/* Verified Order Lookup Form */}
        <div className="p-6 sm:p-8 bg-[#131316] border border-white/10 space-y-4">
          <form onSubmit={handleLookup} className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <label htmlFor="track-ref" className="block text-[11px] uppercase tracking-wider text-[#8E897F] mb-1.5">
                Order Reference *
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-[#8E897F] absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="track-ref"
                  type="text"
                  required
                  placeholder="e.g. SL-2026-A1B2C3"
                  value={orderRefInput}
                  onChange={(e) => setOrderRefInput(e.target.value)}
                  className="w-full h-12 pl-10 pr-4 bg-[#0A0A0B] border border-white/15 text-sm font-mono text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none focus:border-[#C9A86A]"
                />
              </div>
            </div>

            <div className="md:col-span-5">
              <label htmlFor="track-verify" className="block text-[11px] uppercase tracking-wider text-[#8E897F] mb-1.5">
                Checkout Email or Phone Number *
              </label>
              <input
                id="track-verify"
                type="text"
                placeholder="Email address or WhatsApp phone used on order"
                value={verificationInput}
                onChange={(e) => setVerificationInput(e.target.value)}
                className="w-full h-12 px-4 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div className="md:col-span-2 flex items-end">
              <button
                type="submit"
                disabled={loading}
                className="w-full h-12 px-5 bg-[#C9A86A] hover:bg-[#E2C994] disabled:opacity-60 text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
              >
                {loading ? 'Checking...' : 'Track Order'}
              </button>
            </div>
          </form>

          <p className="text-xs text-[#8E897F] flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C9A86A] shrink-0" />
            <span>
              Customer privacy protection requires both your order reference and matching checkout email or phone number (or signed-in customer account).
            </span>
          </p>
        </div>

        {/* Error / Not Found Feedback */}
        {errorMsg && (
          <div className="p-8 bg-[#131316] border border-white/10 text-center space-y-3">
            <Package className="w-8 h-8 text-[#C9A86A] mx-auto" />
            <h2 className="font-serif text-2xl">Order Verification Required</h2>
            <p className="text-sm text-[#9C978E] max-w-lg mx-auto">{errorMsg}</p>
          </div>
        )}

        {/* Tracked Order Detail Card */}
        {trackedOrder && (
          <div className="bg-[#131316] border border-white/10 divide-y divide-white/10">
            {/* Summary Header */}
            <div className="p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-mono">
                    {trackedOrder.orderNumber}
                  </p>
                  <span className="text-[11px] uppercase tracking-[0.12em] px-2.5 py-0.5 bg-[#0A0A0B] border border-white/15 text-[#D7D2C8] inline-flex items-center gap-1.5">
                    {trackedOrder.paymentMethod === 'paystack' ? (
                      <CreditCard className="w-3 h-3 text-[#C9A86A]" />
                    ) : (
                      <MessageCircle className="w-3 h-3 text-[#C9A86A]" />
                    )}
                    <span>
                      {trackedOrder.paymentMethod === 'paystack' ? 'Paystack' : 'WhatsApp Order'}
                    </span>
                  </span>
                </div>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium">
                  {canonicalStatus}
                </h2>
                <p className="text-xs text-[#8E897F]">
                  Placed {formatShortDate(trackedOrder.createdAt)} · Last updated{' '}
                  {formatDateTime(trackedOrder.updatedAt || trackedOrder.createdAt)} ·{' '}
                  {trackedOrder.customer.city}, {trackedOrder.customer.state}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row md:flex-col md:items-end gap-3">
                <div className="md:text-right space-y-1">
                  <p className="text-[11px] uppercase tracking-wider text-[#8E897F]">
                    Payment Status
                  </p>
                  <p
                    className={`text-sm font-medium ${
                      trackedOrder.paymentStatus === 'Paid'
                        ? 'text-emerald-400'
                        : trackedOrder.paymentStatus === 'Failed'
                        ? 'text-red-400'
                        : 'text-[#E2C994]'
                    }`}
                  >
                    {trackedOrder.paymentStatus}
                  </p>
                </div>

                {canonicalStatus !== 'Cancelled' && (
                  <div className="md:text-right space-y-1">
                    <p className="text-[11px] uppercase tracking-wider text-[#8E897F]">
                      Delivery Progress
                    </p>
                    <p className="text-xs font-mono text-[#E2C994]">{progressPct}% Complete</p>
                  </div>
                )}
              </div>
            </div>

            {/* 6-Stage Canonical Fulfilment Timeline */}
            <div className="p-6 sm:p-8 space-y-5">
              {canonicalStatus === 'Cancelled' ? (
                <div className="p-4 bg-red-500/10 border border-red-500/30 text-sm text-red-300 flex items-start gap-2.5">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    This order has been cancelled. Contact our concierge below if you need assistance or wish to place a replacement order.
                  </span>
                </div>
              ) : (
                <>
                  <div className="w-full h-1.5 bg-[#0A0A0B] border border-white/10 overflow-hidden">
                    <div
                      className="h-full bg-[#C9A86A] transition-all duration-500"
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                    {TRACKING_TIMELINE_STEPS.map((step, idx) => {
                      const isCompleted = idx < currentStepIndex || canonicalStatus === 'Delivered';
                      const isCurrent = idx === currentStepIndex && canonicalStatus !== 'Delivered';
                      return (
                        <div
                          key={step}
                          className={`p-3 border transition-colors flex sm:flex-col items-center sm:items-start gap-3 ${
                            isCurrent
                              ? 'border-[#C9A86A] bg-[#C9A86A]/10'
                              : isCompleted
                              ? 'border-[#C9A86A]/40 bg-[#0F0F12]'
                              : 'border-white/10 bg-[#0A0A0B]'
                          }`}
                        >
                          <div
                            className={`w-8 h-8 flex items-center justify-center border text-xs font-mono shrink-0 ${
                              isCompleted
                                ? 'border-[#C9A86A] bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                                : isCurrent
                                ? 'border-[#C9A86A] text-[#E2C994] font-semibold'
                                : 'border-white/15 bg-[#0A0A0B] text-[#7D786F]'
                            }`}
                          >
                            {isCompleted ? <Check className="w-4 h-4" /> : idx + 1}
                          </div>
                          <div>
                            <p
                              className={`text-xs leading-snug ${
                                isCompleted || isCurrent
                                  ? 'text-[#F5F2EC] font-medium'
                                  : 'text-[#7D786F]'
                              }`}
                            >
                              {step}
                            </p>
                            <p className="text-[10px] uppercase tracking-wider mt-0.5 font-mono text-[#8E897F]">
                              {isCompleted ? 'Completed' : isCurrent ? 'Current Stage' : 'Pending'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* Chronological Status History Log */}
            {trackedOrder.statusHistory && trackedOrder.statusHistory.length > 0 && (
              <div className="p-6 sm:p-8 space-y-4">
                <h3 className="text-xs uppercase tracking-[0.16em] text-[#8E897F] flex items-center gap-2">
                  <Clock className="w-3.5 h-3.5 text-[#C9A86A]" />
                  <span>Order Activity Timeline</span>
                </h3>
                <div className="space-y-3">
                  {trackedOrder.statusHistory.map((entry) => (
                    <div
                      key={entry.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 pb-3 border-b border-white/8 last:border-b-0 last:pb-0 text-xs"
                    >
                      <div className="space-y-0.5">
                        <p className="text-[#F5F2EC] font-medium">
                          {entry.newStatus}
                          {entry.newPaymentStatus ? (
                            <span className="text-[#9C978E] font-normal">
                              {' '}
                              · Payment: {entry.newPaymentStatus}
                            </span>
                          ) : null}
                        </p>
                        {entry.note && <p className="text-[#9C978E]">{entry.note}</p>}
                      </div>
                      <span className="font-mono text-[11px] text-[#8E897F] shrink-0">
                        {formatDateTime(entry.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Items & Receipt */}
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-[0.16em] text-[#8E897F]">
                  Items Ordered
                </h3>
                <div className="space-y-3">
                  {trackedOrder.items.map((item, i) => {
                    const matchedProd = products.find((p) => p.id === item.productId);
                    return (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm pb-3 border-b border-white/8 last:border-b-0"
                      >
                        <div>
                          <p className="font-medium text-[#F5F2EC]">{item.productName}</p>
                          <p className="text-xs text-[#8E897F] font-mono">
                            {formatVariantSize(item.size, matchedProd?.category)} × {item.quantity}
                          </p>
                        </div>
                        <span className="font-mono tabular-nums text-[#E2C994]">
                          {formatNaira(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-xs uppercase tracking-[0.16em] text-[#8E897F]">
                  Dispatch Destination &amp; Totals
                </h3>
                <div className="text-sm text-[#C7C1B5] space-y-1">
                  <p className="font-medium text-[#F5F2EC]">{trackedOrder.customer.fullName}</p>
                  <p>{trackedOrder.customer.address}</p>
                  <p>
                    {trackedOrder.customer.city}, {trackedOrder.customer.state}
                  </p>
                  <p className="font-mono text-xs text-[#8E897F]">{trackedOrder.customer.phone}</p>
                </div>

                <div className="pt-3 border-t border-white/10 space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#9C978E]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(trackedOrder.subtotal)}
                    </span>
                  </div>
                  {trackedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount ({trackedOrder.discountCode})</span>
                      <span className="font-mono tabular-nums">
                        -{formatNaira(trackedOrder.discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#9C978E]">
                    <span>Delivery Fee</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(trackedOrder.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#F5F2EC] pt-2 border-t border-white/8">
                    <span>Total</span>
                    <span className="font-mono tabular-nums text-[#E2C994]">
                      {formatNaira(trackedOrder.total)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 bg-[#0F0F12] flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-xs text-[#9C978E]">
                <Truck className="w-4 h-4 text-[#C9A86A]" />
                <span>Need courier updates or delivery adjustments?</span>
              </div>
              <a
                href={buildConciergeWhatsAppUrl(
                  settings.whatsappNumber,
                  `Hello SAGE LUXURIES, I am checking on my order ${trackedOrder.orderNumber} (current status: ${canonicalStatus}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="h-10 px-5 border border-[#C9A86A] text-[#E2C994] hover:bg-[#C9A86A] hover:text-[#0A0A0B] text-xs font-semibold inline-flex items-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Message Concierge</span>
              </a>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
