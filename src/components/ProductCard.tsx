import React from 'react';
import { Eye, Heart } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types/store';
import { formatNaira, formatVariantSize } from '../utils/format';
import { LuxuryImage } from './LuxuryImage';

interface ProductCardProps {
  product: Product;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { openProductModal, toggleWishlist, isWishlisted } = useStore();
  const wishlisted = isWishlisted(product.id);

  const primaryImage = product.images[0];
  const secondaryImage = product.images.length > 1 ? product.images[1] : undefined;

  const hasSizes = product.sizes.length > 0;
  const hasStandaloneStock = !hasSizes && typeof product.stock === 'number';
  const availableSizes = product.sizes.filter((s) => s.stock > 0).map((s) => s.size);
  const totalStock = hasSizes
    ? product.sizes.reduce((sum, s) => sum + s.stock, 0)
    : product.stock ?? 0;

  const sizeSummary = (() => {
    if (hasSizes) {
      if (availableSizes.length === 0) return 'Out of Stock';
      const min = Math.min(...availableSizes);
      const max = Math.max(...availableSizes);
      if (min === max) return formatVariantSize(min, product.category);
      if (product.category === 'Watches' || product.category === 'Smartwatches') {
        return `${min}–${max}mm Case`;
      }
      return `EU ${min}–${max}`;
    }
    if (hasStandaloneStock) {
      return totalStock > 0 ? 'In Stock' : 'Out of Stock';
    }
    return null;
  })();

  const brandText = product.brand.trim();

  const editorialLabel = product.isNewArrival
    ? 'New Arrival'
    : product.isBestSeller
    ? 'Best Seller'
    : product.isFeatured
    ? 'Featured'
    : null;

  return (
    <article className="group flex flex-col min-w-0 bg-[#131316] border border-white/8 hover:border-[#C9A86A]/35 transition-all duration-200 hover:-translate-y-0.5">
      {/* Clean Unobstructed Studio Media Frame (4:3, no overlapping badges or buttons) */}
      <button
        type="button"
        onClick={() => openProductModal(product.id)}
        className="relative aspect-[4/3] w-full overflow-hidden bg-[#0A0A0B] p-3 sm:p-4 border-b border-white/8 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C9A86A]"
        aria-label={`View details for ${product.name}`}
      >
        <LuxuryImage
          src={primaryImage?.url ?? ''}
          alt={product.name}
          fit="contain"
          label={product.name}
          className={
            secondaryImage
              ? 'group-hover:opacity-0 transition-opacity duration-300'
              : 'group-hover:scale-[1.03] transition-transform duration-500'
          }
        />
        {secondaryImage && (
          <div className="absolute inset-0 p-3 sm:p-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
            <LuxuryImage
              src={secondaryImage.url}
              alt={`${product.name} alternate angle`}
              fit="contain"
              label={product.name}
            />
          </div>
        )}
      </button>

      {/* Card Body — Clean Unboxed Metadata, Full Title & Explicit Action Strip */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 min-w-0">
        <div className="space-y-1.5 min-w-0">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] uppercase tracking-[0.14em] text-[#9C978E]">
            {brandText && (
              <>
                <span>{brandText}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{product.category}</span>
            {editorialLabel && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#C9A86A] font-medium">{editorialLabel}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => openProductModal(product.id)}
            className="text-left block w-full focus-visible:outline-none focus-visible:text-[#C9A86A]"
          >
            <h3 className="font-serif text-lg sm:text-xl font-medium text-[#F5F2EC] group-hover:text-[#E2C994] transition-colors leading-snug line-clamp-2">
              {product.name}
            </h3>
          </button>
        </div>

        <div className="space-y-3 pt-3 border-t border-white/8">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-2">
              <span className="text-[15px] font-semibold tabular-nums text-[#F5F2EC]">
                {formatNaira(product.price)}
              </span>
              {product.compareAtPrice && product.compareAtPrice > product.price && (
                <span className="text-xs tabular-nums text-[#7D786F] line-through">
                  {formatNaira(product.compareAtPrice)}
                </span>
              )}
            </div>

            {sizeSummary && (
              <span
                className={`text-xs tabular-nums ${
                  totalStock > 0 ? 'text-[#A6A197]' : 'text-red-400'
                }`}
              >
                {sizeSummary}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => openProductModal(product.id)}
              className="flex-1 h-9 px-3 bg-[#0A0A0B] border border-white/15 hover:border-[#C9A86A] text-[#F5F2EC] hover:text-[#E2C994] text-xs font-medium tracking-wide inline-flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Quick View</span>
            </button>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`w-9 h-9 shrink-0 flex items-center justify-center bg-[#0A0A0B] border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] ${
                wishlisted
                  ? 'border-[#C9A86A] text-[#C9A86A]'
                  : 'border-white/15 text-[#E7E3DA] hover:text-[#C9A86A] hover:border-[#C9A86A]/50'
              }`}
              aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
            >
              <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={1.7} />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
};
