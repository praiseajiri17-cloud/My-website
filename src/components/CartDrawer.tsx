import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatNaira, formatVariantSize } from '../utils/format';
import { LuxuryImage } from './LuxuryImage';

export const CartDrawer: React.FC = () => {
  const {
    isCartOpen,
    setCartOpen,
    cart,
    products,
    cartSubtotal,
    cartDiscountAmount,
    cartDeliveryFee,
    cartTotal,
    appliedCouponCode,
    applyCouponCode,
    removeCoupon,
    updateCartQuantity,
    updateCartSize,
    removeFromCart,
    openProductModal,
  } = useStore();

  const navigate = useNavigate();
  const [couponInput, setCouponInput] = useState('');
  const [couponFeedback, setCouponFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  if (!isCartOpen) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const res = applyCouponCode(couponInput);
    setCouponFeedback({ ok: res.ok, text: res.message });
    if (res.ok) setCouponInput('');
  };

  const handleProceedToCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm"
        onClick={() => setCartOpen(false)}
      />

      <aside className="relative w-full max-w-md bg-[#0F0F12] border-l border-white/12 text-[#F5F2EC] h-full flex flex-col justify-between shadow-2xl">
        {/* Header */}
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#C9A86A]" strokeWidth={1.6} />
            <h2 className="font-serif text-2xl font-medium">Your Bag</h2>
            <span className="text-xs font-mono tabular-nums text-[#9C978E]">
              ({cart.reduce((s, i) => s + i.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={() => setCartOpen(false)}
            className="w-10 h-10 inline-flex items-center justify-center text-[#D7D2C8] hover:text-[#C9A86A]"
            aria-label="Close bag"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12 space-y-4">
              <div className="w-14 h-14 border border-white/12 flex items-center justify-center text-[#C9A86A]">
                <ShoppingBag className="w-6 h-6" strokeWidth={1.5} />
              </div>
              <div className="space-y-1.5">
                <p className="font-serif text-xl text-[#F5F2EC]">Your bag is empty</p>
                <p className="text-sm text-[#8E897F] max-w-xs">
                  Explore our corporate Oxfords, velvet loafers, and minimalist leather sneakers.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCartOpen(false);
                  navigate('/shop');
                }}
                className="h-11 px-6 bg-[#C9A86A] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em] hover:bg-[#E2C994] transition-colors"
              >
                Explore Shop
              </button>
            </div>
          ) : (
            cart.map((item) => {
              const product = products.find((p) => p.id === item.productId);
              if (!product) return null;
              const sizeEntry = product.sizes.find((s) => s.size === item.size);
              const unitPrice = sizeEntry?.priceOverride ?? product.price;
              const availableSizes = product.sizes.filter((s) => s.stock > 0);
              const isUnsized = item.size < 0 || product.sizes.length === 0;
              const maxStock = isUnsized ? product.stock ?? 10 : sizeEntry?.stock ?? 1;

              return (
                <div
                  key={item.id}
                  className="flex gap-4 pb-5 border-b border-white/8 last:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCartOpen(false);
                      openProductModal(product.id);
                    }}
                    className="w-24 h-20 shrink-0 bg-[#17171B] border border-white/10 overflow-hidden"
                  >
                    <LuxuryImage
                      src={product.images[0]?.url ?? ''}
                      alt={product.name}
                      objectPosition={product.images[0]?.objectPosition}
                    />
                  </button>

                  <div className="flex-1 min-w-0 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#8E897F]">
                          {product.category}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setCartOpen(false);
                            openProductModal(product.id);
                          }}
                          className="font-serif text-base text-[#F5F2EC] hover:text-[#C9A86A] text-left truncate block w-full"
                        >
                          {product.name}
                        </button>
                      </div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="p-1 text-[#7D786F] hover:text-red-400 transition-colors"
                        aria-label={`Remove ${product.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Size Switcher + Quantity Stepper + Line Price */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2">
                        {!isUnsized && availableSizes.length > 0 && (
                          <>
                            <label className="sr-only" htmlFor={`size-${item.id}`}>
                              Size
                            </label>
                            <select
                              id={`size-${item.id}`}
                              value={item.size}
                              onChange={(e) => updateCartSize(item.id, Number(e.target.value))}
                              className="h-8 px-2 bg-[#17171B] border border-white/12 text-xs font-mono tabular-nums text-[#E7E3DA] focus:outline-none focus:border-[#C9A86A]"
                            >
                              {availableSizes.map((s) => (
                                <option key={s.size} value={s.size}>
                                  {formatVariantSize(s.size, product.category)}
                                </option>
                              ))}
                            </select>
                          </>
                        )}

                        <div className="flex items-center border border-white/12 bg-[#17171B] h-8">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                            className="w-7 h-full flex items-center justify-center text-[#D7D2C8] hover:text-[#C9A86A]"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center text-xs font-mono tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                            disabled={item.quantity >= maxStock}
                            className="w-7 h-full flex items-center justify-center text-[#D7D2C8] hover:text-[#C9A86A] disabled:opacity-35"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>

                      <span className="text-sm font-mono tabular-nums font-medium text-[#F5F2EC]">
                        {formatNaira(unitPrice * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary & Checkout Footer */}
        {cart.length > 0 && (
          <div className="p-6 border-t border-white/10 bg-[#131317] space-y-4">
            {/* Coupon Box */}
            {appliedCouponCode ? (
              <div className="flex items-center justify-between px-3 py-2 bg-[#C9A86A]/10 border border-[#C9A86A]/35 text-xs">
                <div className="flex items-center gap-2 text-[#E2C994]">
                  <Tag className="w-3.5 h-3.5" />
                  <span>
                    Code <strong>{appliedCouponCode}</strong> applied
                  </span>
                </div>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="text-[#D7D2C8] hover:text-white underline"
                >
                  Remove
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="space-y-1.5">
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Privilege code (e.g. SAGE10)"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    className="flex-1 h-10 px-3 bg-[#0A0A0B] border border-white/12 text-xs text-[#F5F2EC] placeholder:text-[#7D786F] uppercase focus:outline-none focus:border-[#C9A86A]"
                  />
                  <button
                    type="submit"
                    className="h-10 px-4 bg-white/10 hover:bg-white/20 text-xs font-medium tracking-wide"
                  >
                    Apply
                  </button>
                </div>
                {couponFeedback && (
                  <p
                    className={`text-xs ${
                      couponFeedback.ok ? 'text-emerald-400' : 'text-amber-300'
                    }`}
                  >
                    {couponFeedback.text}
                  </p>
                )}
              </form>
            )}

            {/* Totals Breakdown */}
            <div className="space-y-2 text-sm pt-1">
              <div className="flex items-center justify-between text-[#BDB7AB]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatNaira(cartSubtotal)}</span>
              </div>
              {cartDiscountAmount > 0 && (
                <div className="flex items-center justify-between text-emerald-400">
                  <span>Privilege Discount</span>
                  <span className="font-mono tabular-nums">
                    -{formatNaira(cartDiscountAmount)}
                  </span>
                </div>
              )}
              <div className="flex items-center justify-between text-[#BDB7AB]">
                <span>Nationwide Delivery</span>
                <span className="font-mono tabular-nums">
                  {cartDeliveryFee === 0 ? 'Complimentary' : formatNaira(cartDeliveryFee)}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2.5 border-t border-white/10 text-base font-semibold text-[#F5F2EC]">
                <span>Total</span>
                <span className="font-mono tabular-nums text-[#E2C994]">
                  {formatNaira(cartTotal)}
                </span>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="w-full h-12 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-sm font-semibold tracking-wide inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="w-full h-10 border border-white/15 hover:border-[#C9A86A]/50 text-xs font-medium tracking-wide text-[#D7D2C8] hover:text-[#F5F2EC] transition-colors"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};
