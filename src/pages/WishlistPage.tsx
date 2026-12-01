import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { isProductPublic, useStore } from '../context/StoreContext';
import { formatNaira, formatVariantSize } from '../utils/format';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';

export const WishlistPage: React.FC = () => {
  const {
    products,
    wishlist,
    recentlyViewed,
    toggleWishlist,
    addToCart,
    openProductModal,
  } = useStore();

  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>({});

  const savedProducts = useMemo(
    () =>
      wishlist
        .map((id) => products.find((p) => p.id === id && isProductPublic(p)))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [wishlist, products]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewed
        .filter((id) => !wishlist.includes(id))
        .map((id) => products.find((p) => p.id === id && isProductPublic(p)))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, wishlist, products]
  );

  return (
    <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-screen">
      <section className="border-b border-white/10 bg-[#0E0E11]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-12 lg:py-16 space-y-2">
          <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
            Personal Archive
          </p>
          <h1 className="font-serif text-3xl sm:text-5xl font-semibold">
            Saved Wishlist ({savedProducts.length})
          </h1>
          <p className="text-sm text-[#9C978E]">
            Keep your preferred silhouettes ready for immediate WhatsApp or online checkout.
          </p>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-12 lg:py-16">
        {savedProducts.length === 0 ? (
          <div className="py-20 text-center border border-white/10 bg-[#111114] space-y-4">
            <Heart className="w-8 h-8 text-[#C9A86A] mx-auto" strokeWidth={1.5} />
            <h2 className="font-serif text-2xl">Your wishlist is empty</h2>
            <p className="text-sm text-[#8E897F] max-w-md mx-auto">
              Save Oxfords, loafers, or sneakers while browsing to compare finishes and sizes.
            </p>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center h-11 px-6 bg-[#C9A86A] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Browse Shop
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
            {savedProducts.map((product) => {
              const hasSizes = product.sizes.length > 0;
              const hasStandaloneStock = !hasSizes && typeof product.stock === 'number';
              const availableSizes = product.sizes.filter((s) => s.stock > 0);
              const chosenSize =
                selectedSizes[product.id] ?? availableSizes[0]?.size ?? product.sizes[0]?.size;
              const canMoveUnsized = hasStandaloneStock && (product.stock ?? 0) > 0;

              return (
                <div
                  key={product.id}
                  className="bg-[#131316] border border-white/10 flex flex-col justify-between"
                >
                  <div>
                    <button
                      type="button"
                      onClick={() => openProductModal(product.id)}
                      className="block w-full aspect-[4/3] bg-[#0A0A0B] overflow-hidden"
                    >
                      <LuxuryImage
                        src={product.images[0]?.url ?? ''}
                        alt={product.name}
                        objectPosition={product.images[0]?.objectPosition}
                      />
                    </button>
                    <div className="p-5 space-y-2">
                      <p className="text-[11px] uppercase tracking-[0.14em] text-[#8E897F]">
                        {product.brand.trim() ? `${product.brand.trim()} · ` : ''}
                        {product.category}
                      </p>
                      <button
                        type="button"
                        onClick={() => openProductModal(product.id)}
                        className="font-serif text-xl text-[#F5F2EC] hover:text-[#C9A86A] text-left block"
                      >
                        {product.name}
                      </button>
                      <p className="text-sm font-mono tabular-nums text-[#E2C994]">
                        {formatNaira(product.price)}
                      </p>
                    </div>
                  </div>

                  <div className="p-5 pt-0 space-y-3">
                    <div className="flex items-center gap-2">
                      {hasSizes && (
                        <select
                          value={chosenSize}
                          onChange={(e) =>
                            setSelectedSizes((prev) => ({
                              ...prev,
                              [product.id]: Number(e.target.value),
                            }))
                          }
                          aria-label={`Select size for ${product.name}`}
                          className="h-10 px-3 bg-[#0A0A0B] border border-white/15 text-xs font-mono tabular-nums text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                        >
                          {availableSizes.length > 0 ? (
                            availableSizes.map((s) => (
                              <option key={s.size} value={s.size}>
                                {formatVariantSize(s.size, product.category)} ({s.stock} left)
                              </option>
                            ))
                          ) : (
                            <option value="">Sold Out</option>
                          )}
                        </select>
                      )}

                      {hasSizes || hasStandaloneStock ? (
                        <button
                          type="button"
                          disabled={hasSizes ? availableSizes.length === 0 : !canMoveUnsized}
                          onClick={() => {
                            if (hasSizes && chosenSize !== undefined) {
                              addToCart(product.id, chosenSize, 1, true);
                            } else if (canMoveUnsized) {
                              addToCart(product.id, -1, 1, true);
                            }
                          }}
                          className="flex-1 h-10 bg-[#C9A86A] hover:bg-[#E2C994] disabled:bg-white/10 disabled:text-white/40 text-[#0A0A0B] text-xs font-semibold tracking-wide inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <ShoppingBag className="w-3.5 h-3.5" />
                          <span>Move to Bag</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => openProductModal(product.id)}
                          className="flex-1 h-10 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold tracking-wide inline-flex items-center justify-center gap-1.5 transition-colors"
                        >
                          <span>Inspect Piece</span>
                        </button>
                      )}

                      <button
                        type="button"
                        onClick={() => toggleWishlist(product.id)}
                        className="w-10 h-10 border border-white/15 hover:border-red-400/50 text-[#9C978E] hover:text-red-400 flex items-center justify-center transition-colors"
                        aria-label={`Remove ${product.name} from wishlist`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {recentlyViewedProducts.length > 0 && (
        <section className="border-t border-white/10 bg-[#0D0D10] py-14">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-8">
            <h2 className="font-serif text-2xl sm:text-3xl font-semibold">
              Recently Viewed
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentlyViewedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
