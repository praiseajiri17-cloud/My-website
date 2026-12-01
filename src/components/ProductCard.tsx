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
      if (availableSizes.length === 0) return 'Currently Sold Out';
      const min = Math.min(...availableSizes);
      const max = Math.max(...availableSizes);
      if (min === max) return formatVariantSize(min, product.category);
      if (product.category === 'Watches' || product.category === 'Smartwatches') {
        return `${min}–${max}mm Case`;
      }
      return `EU ${min}–${max}`;
    }
    if (hasStandaloneStock) {
      return totalStock > 0 ? `${totalStock} in stock` : 'Currently Sold Out';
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
    <article className="group flex flex-col bg-[#131316] border border-white/8 hover:border-[#C9A86A]/35 transition-all duration-200 hover:-translate-y-0.5">
      {/* Media Container (4:3 uniform aspect ratio) */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#0E0E11]">
        <button
          type="button"
          onClick={() => openProductModal(product.id)}
          className="block w-full h-full text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#C9A86A]"
          aria-label={`View details for ${product.name}`}
        >
          <LuxuryImage
            src={primaryImage?.url ?? ''}
            alt={product.name}
            objectPosition={primaryImage?.objectPosition}
            scale={primaryImage?.scale}
            label={product.name}
            className={secondaryImage ? 'group-hover:opacity-0 transition-opacity duration-300' : 'group-hover:scale-105 transition-transform duration-500'}
          />
          {secondaryImage && (
            <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
              <LuxuryImage
                src={secondaryImage.url}
                alt={`${product.name} alternate angle`}
                objectPosition={secondaryImage.objectPosition}
                scale={secondaryImage.scale ?? 1.15}
                label={product.name}
              />
            </div>
          )}
          <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/70 via-black/20 to-transparent pointer-events-none" />
        </button>

        {/* Subtle Single Editorial Marker (No pill badge clusters) */}
        {editorialLabel && (
          <span className="absolute top-3.5 left-3.5 text-[11px] font-medium tracking-[0.14em] uppercase text-[#E2C994] bg-[#0A0A0B]/80 backdrop-blur-sm px-2.5 py-1 border border-[#C9A86A]/25 pointer-events-none">
            {editorialLabel}
          </span>
        )}

        {/* Top-right Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          className={`absolute top-3 right-3 w-10 h-10 flex items-center justify-center bg-[#0A0A0B]/75 backdrop-blur-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] ${
            wishlisted
              ? 'border-[#C9A86A] text-[#C9A86A]'
              : 'border-white/15 text-[#E7E3DA] hover:text-[#C9A86A] hover:border-[#C9A86A]/50'
          }`}
          aria-label={wishlisted ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        >
          <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} strokeWidth={1.7} />
        </button>

        {/* Bottom-right Quick View Action */}
        <button
          type="button"
          onClick={() => openProductModal(product.id)}
          className="absolute bottom-3 right-3 h-9 px-3 bg-[#0A0A0B]/85 backdrop-blur-sm border border-white/15 text-[#F5F2EC] hover:border-[#C9A86A] hover:text-[#C9A86A] text-xs font-medium tracking-wide inline-flex items-center gap-1.5 opacity-95 md:opacity-0 md:group-hover:opacity-100 md:focus-visible:opacity-100 transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
        >
          <Eye className="w-3.5 h-3.5" />
          <span className="whitespace-nowrap">Quick View</span>
        </button>
      </div>

      {/* Card Body — Identical Field Order */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-1.5">
          {/* Clean Unboxed Metadata */}
          <div className="flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#9C978E]">
            {brandText && (
              <>
                <span>{brandText}</span>
                <span aria-hidden="true">·</span>
              </>
            )}
            <span>{product.category}</span>
          </div>

          <button
            type="button"
            onClick={() => openProductModal(product.id)}
            className="text-left block w-full focus-visible:outline-none focus-visible:text-[#C9A86A]"
          >
            <h3 className="font-serif text-xl font-medium text-[#F5F2EC] group-hover:text-[#E2C994] transition-colors leading-snug line-clamp-1">
              {product.name}
            </h3>
          </button>
        </div>

        <div className="pt-3 border-t border-white/8 flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2.5">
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
      </div>
    </article>
  );
};
