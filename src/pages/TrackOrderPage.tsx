import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, MessageCircle, Package, Search, Truck } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderStatus } from '../types/store';
import { buildConciergeWhatsAppUrl, formatNaira, formatShortDate, formatVariantSize } from '../utils/format';

const TIMELINE_STEPS: OrderStatus[] = [
  'Pending Confirmation',
  'Processing',
  'Quality Inspection',
  'Dispatched',
  'Delivered',
];

export const TrackOrderPage: React.FC = () => {
  const { orders, products, settings } = useStore();
  const [searchParams] = useSearchParams();
  const initialRef = searchParams.get('ref') ?? '';

  const [query, setQuery] = useState(initialRef);
  const [submittedQuery, setSubmittedQuery] = useState(initialRef);

  const matchedOrder = useMemo(() => {
    const q = submittedQuery.trim().toLowerCase();
    if (!q) return null;
    return (
      orders.find(
        (o) =>
          o.orderNumber.toLowerCase() === q ||
          o.customer.email.toLowerCase() === q ||
          o.customer.phone.replace(/\s+/g, '').toLowerCase() === q.replace(/\s+/g, '')
      ) ?? null
    );
  }, [orders, submittedQuery]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittedQuery(query);
  };

  const currentStepIndex = matchedOrder
    ? TIMELINE_STEPS.indexOf(matchedOrder.orderStatus)
    : -1;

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
          <p className="text-sm text-[#9C978E] max-w-xl">
            Enter your SAGE LUXURIES order reference (e.g. SL-2026-1042) or email address to
            inspect live inspection and courier status.
          </p>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-12 lg:py-16 space-y-10">
        {/* Search Form */}
        <div className="p-6 bg-[#131316] border border-white/10 space-y-4">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#8E897F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Order reference (e.g. SL-2026-1048) or email"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-12 pl-10 pr-4 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>
            <button
              type="submit"
              className="h-12 px-7 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em] transition-colors whitespace-nowrap"
            >
              Locate Order
            </button>
          </form>

          {/* Quick-Test References */}
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#8E897F]">
            <span>Sample References:</span>
            {orders.slice(0, 3).map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => {
                  setQuery(o.orderNumber);
                  setSubmittedQuery(o.orderNumber);
                }}
                className="px-2.5 py-1 bg-[#1A1A1F] border border-white/10 hover:border-[#C9A86A] font-mono text-[#E2C994] transition-colors"
              >
                {o.orderNumber}
              </button>
            ))}
          </div>
        </div>

        {/* Result Area */}
        {submittedQuery.trim() !== '' && !matchedOrder && (
          <div className="p-8 bg-[#131316] border border-white/10 text-center space-y-3">
            <Package className="w-8 h-8 text-[#8E897F] mx-auto" />
            <h2 className="font-serif text-2xl">Order Not Found</h2>
            <p className="text-sm text-[#9C978E] max-w-md mx-auto">
              We could not locate an order matching "{submittedQuery}". Please verify your
              reference or reach our Benin City concierge on WhatsApp.
            </p>
          </div>
        )}

        {matchedOrder && (
          <div className="bg-[#131316] border border-white/10 divide-y divide-white/10">
            {/* Summary Header */}
            <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-mono">
                  {matchedOrder.orderNumber}
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium">
                  {matchedOrder.orderStatus}
                </h2>
                <p className="text-xs text-[#8E897F]">
                  Placed on {formatShortDate(matchedOrder.createdAt)} ·{' '}
                  {matchedOrder.customer.city}, {matchedOrder.customer.state}
                </p>
              </div>
              <div className="text-left sm:text-right space-y-1">
                <p className="text-xs text-[#8E897F]">Payment Status</p>
                <p className="text-sm font-medium text-[#E2C994]">
                  {matchedOrder.paymentStatus}
                </p>
              </div>
            </div>

            {/* Timeline */}
            <div className="p-6 sm:p-8">
              {matchedOrder.orderStatus === 'Cancelled' ? (
                <div className="p-4 bg-red-500/10 border border-red-500/30 text-sm text-red-300">
                  This order has been cancelled. Contact customer care for assistance.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
                  {TIMELINE_STEPS.map((step, idx) => {
                    const completed = idx <= currentStepIndex;
                    return (
                      <div key={step} className="flex sm:flex-col items-center sm:items-start gap-3">
                        <div
                          className={`w-8 h-8 flex items-center justify-center border text-xs font-mono shrink-0 ${
                            completed
                              ? 'border-[#C9A86A] bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                              : 'border-white/15 bg-[#0A0A0B] text-[#7D786F]'
                          }`}
                        >
                          {completed ? <Check className="w-4 h-4" /> : idx + 1}
                        </div>
                        <span
                          className={`text-xs leading-snug ${
                            completed ? 'text-[#F5F2EC] font-medium' : 'text-[#7D786F]'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Items & Receipt */}
            <div className="p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-3">
                <h3 className="text-xs uppercase tracking-[0.16em] text-[#8E897F]">
                  Items Ordered
                </h3>
                <div className="space-y-3">
                  {matchedOrder.items.map((item, i) => {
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
                  Dispatch Destination & Totals
                </h3>
                <div className="text-sm text-[#C7C1B5] space-y-1">
                  <p className="font-medium text-[#F5F2EC]">{matchedOrder.customer.fullName}</p>
                  <p>{matchedOrder.customer.address}</p>
                  <p>
                    {matchedOrder.customer.city}, {matchedOrder.customer.state}
                  </p>
                  <p className="font-mono text-xs text-[#8E897F]">{matchedOrder.customer.phone}</p>
                </div>

                <div className="pt-3 border-t border-white/10 space-y-1.5 text-sm">
                  <div className="flex justify-between text-[#9C978E]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(matchedOrder.subtotal)}
                    </span>
                  </div>
                  {matchedOrder.discountAmount > 0 && (
                    <div className="flex justify-between text-emerald-400">
                      <span>Discount ({matchedOrder.discountCode})</span>
                      <span className="font-mono tabular-nums">
                        -{formatNaira(matchedOrder.discountAmount)}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#9C978E]">
                    <span>Delivery Fee</span>
                    <span className="font-mono tabular-nums">
                      {formatNaira(matchedOrder.deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between font-semibold text-[#F5F2EC] pt-2 border-t border-white/8">
                    <span>Total</span>
                    <span className="font-mono tabular-nums text-[#E2C994]">
                      {formatNaira(matchedOrder.total)}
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
                  `Hello SAGE LUXURIES, I am checking on my order ${matchedOrder.orderNumber}.`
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
