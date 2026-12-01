import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Film,
  Heart,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
} from 'lucide-react';
import { motion } from 'motion/react';
import { isProductPublic, useStore } from '../context/StoreContext';
import {
  buildConciergeWhatsAppUrl,
  formatNaira,
  formatShortDate,
  formatVariantSize,
} from '../utils/format';
import { LuxuryImage } from './LuxuryImage';

export const ProductModal: React.FC = () => {
  const {
    products,
    reviews,
    activeModalProductId,
    closeProductModal,
    openProductModal,
    addToCart,
    toggleWishlist,
    isWishlisted,
    addReview,
    settings,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.id === activeModalProductId) ?? null,
    [products, activeModalProductId]
  );

  const [selectedMediaIndex, setSelectedMediaIndex] = useState(0);
  const [showVideo, setShowVideo] = useState(false);
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');

  // Review form state
  const [reviewName, setReviewName] = useState('');
  const [reviewLocation, setReviewLocation] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewTitle, setReviewTitle] = useState('');
  const [reviewComment, setReviewComment] = useState('');
  const [reviewError, setReviewError] = useState('');

  useEffect(() => {
    if (!product) return;
    setSelectedMediaIndex(0);
    setShowVideo(false);
    setQuantity(1);
    const hasDetails = Boolean(
      product.description.trim() ||
        product.material.trim() ||
        product.soleType.trim() ||
        product.watchSpecs?.model?.trim() ||
        product.watchSpecs?.caseMaterial?.trim() ||
        product.watchSpecs?.strapMaterial?.trim() ||
        product.watchSpecs?.displayType?.trim() ||
        product.watchSpecs?.batteryInfo?.trim() ||
        product.craftsmanshipNotes.some((n) => n.trim())
    );
    setActiveTab(hasDetails ? 'details' : 'reviews');
    const firstInStock = product.sizes.find((s) => s.stock > 0);
    setSelectedSize(firstInStock ? firstInStock.size : product.sizes[0]?.size ?? null);
  }, [product]);

  useEffect(() => {
    if (!product) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeProductModal();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [product, closeProductModal]);

  if (!product) return null;

  const isHorology =
    product.category === 'Watches' || product.category === 'Smartwatches';
  const isSmartwatch = product.category === 'Smartwatches';

  const productReviews = reviews.filter(
    (r) => r.productId === product.id && r.status === 'approved'
  );
  const avgRating =
    productReviews.length > 0
      ? (
          productReviews.reduce((sum, r) => sum + r.rating, 0) / productReviews.length
        ).toFixed(1)
      : '5.0';

  const hasSizes = product.sizes.length > 0;
  const hasStandaloneStock = !hasSizes && typeof product.stock === 'number';
  const currentSizeRecord = hasSizes
    ? product.sizes.find((s) => s.size === selectedSize) ?? null
    : null;
  const activePrice = currentSizeRecord?.priceOverride ?? product.price;
  const currentStock = hasSizes
    ? currentSizeRecord?.stock ?? 0
    : hasStandaloneStock
    ? Math.max(0, product.stock ?? 0)
    : 0;
  const totalStock = hasSizes
    ? product.sizes.reduce((sum, s) => sum + s.stock, 0)
    : hasStandaloneStock
    ? Math.max(0, product.stock ?? 0)
    : 0;

  const relatedProducts = products
    .filter((p) => p.id !== product.id && isProductPublic(p))
    .sort(
      (a, b) =>
        (a.category === product.category ? -1 : 1) -
        (b.category === product.category ? -1 : 1)
    )
    .slice(0, 3);

  const wishlisted = isWishlisted(product.id);
  const activeMedia = product.images[selectedMediaIndex] ?? product.images[0];

  const brandText = product.brand.trim();
  const skuText = product.sku.trim();
  const colorwayText = product.colorway.trim();
  const descriptionText = product.description.trim();
  const cleanNotes = product.craftsmanshipNotes.map((n) => n.trim()).filter(Boolean);

  const specCards: Array<{ label: string; value: string; full?: boolean }> = [];
  if (product.watchSpecs?.model?.trim()) {
    specCards.push({
      label: isSmartwatch ? 'Model' : 'Timepiece Model / Reference',
      value: product.watchSpecs.model.trim(),
      full: true,
    });
  }
  if (product.watchSpecs?.displayType?.trim()) {
    specCards.push({
      label: 'Display Type',
      value: product.watchSpecs.displayType.trim(),
    });
  }
  const resolvedMaterial = (product.watchSpecs?.caseMaterial || product.material).trim();
  if (resolvedMaterial) {
    specCards.push({
      label: isHorology ? 'Case Material' : 'Upper Material',
      value: resolvedMaterial,
    });
  }
  const resolvedStrapOrSole = (product.watchSpecs?.strapMaterial || product.soleType).trim();
  if (resolvedStrapOrSole) {
    specCards.push({
      label: isHorology ? 'Strap / Bracelet' : 'Outsole',
      value: resolvedStrapOrSole,
    });
  }
  if (product.watchSpecs?.batteryInfo?.trim()) {
    specCards.push({
      label: 'Battery Information',
      value: product.watchSpecs.batteryInfo.trim(),
      full: true,
    });
  }

  const hasCraftDetails = Boolean(
    descriptionText || specCards.length > 0 || cleanNotes.length > 0
  );

  const handleAddToBag = () => {
    if (hasSizes) {
      if (selectedSize === null || currentStock <= 0) return;
      closeProductModal();
      addToCart(product.id, selectedSize, quantity, true);
      return;
    }
    if (hasStandaloneStock && currentStock > 0) {
      closeProductModal();
      addToCart(product.id, -1, quantity, true);
    }
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewName.trim() || !reviewTitle.trim() || !reviewComment.trim()) {
      setReviewError('Please complete your name, headline, and review comment.');
      return;
    }
    setReviewError('');
    addReview({
      productId: product.id,
      authorName: reviewName.trim(),
      authorLocation: reviewLocation.trim() || 'Nigeria',
      rating: reviewRating,
      title: reviewTitle.trim(),
      comment: reviewComment.trim(),
      verifiedPurchase: false,
    });
    setReviewName('');
    setReviewLocation('');
    setReviewTitle('');
    setReviewComment('');
    setReviewRating(5);
  };

  const conciergeInquiryUrl = buildConciergeWhatsAppUrl(
    settings.whatsappNumber,
    `Hello SAGE LUXURIES, I would like to inquire about "${product.name}" (${product.category}, ${formatNaira(product.price)}).`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 lg:p-6 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`${product.name} product details`}
    >
      <div
        className="fixed inset-0 bg-black/85 backdrop-blur-sm"
        onClick={closeProductModal}
      />

      <motion.div
        initial={{ opacity: 0, y: 12, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
        className="relative w-full max-w-5xl bg-[#111114] border border-white/12 text-[#F5F2EC] shadow-2xl max-h-[92vh] overflow-y-auto my-auto"
      >
        {/* Top Modal Header Bar */}
        <div className="sticky top-0 z-20 flex items-center justify-between px-5 sm:px-8 py-4 bg-[#111114]/95 backdrop-blur-md border-b border-white/10">
          <div className="flex flex-wrap items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#9C978E]">
            {brandText && (
              <>
                <span>{brandText}</span>
                <span aria-hidden="true">/</span>
              </>
            )}
            <span className="text-[#C9A86A]">{product.category}</span>
            {skuText && (
              <>
                <span aria-hidden="true" className="hidden sm:inline">/</span>
                <span className="hidden sm:inline font-mono text-[11px]">{skuText}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={closeProductModal}
            className="w-10 h-10 inline-flex items-center justify-center text-[#D7D2C8] hover:text-[#C9A86A] border border-white/10 hover:border-[#C9A86A]/40 transition-colors"
            aria-label="Close product modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Main 2-Column PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12">
          {/* Left Column: Multi-Angle Gallery + Video Support */}
          <div className="lg:col-span-7 p-5 sm:p-8 border-b lg:border-b-0 lg:border-r border-white/10 space-y-4">
            <div className="relative aspect-[4/3] w-full bg-[#0A0A0B] border border-white/10 overflow-hidden">
              {showVideo && product.videoUrl ? (
                <video
                  src={product.videoUrl}
                  controls
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover bg-black"
                />
              ) : (
                <LuxuryImage
                  src={activeMedia?.url ?? ''}
                  alt={`${product.name} — ${activeMedia?.angleLabel ?? 'View'}`}
                  objectPosition={activeMedia?.objectPosition}
                  scale={activeMedia?.scale}
                  label={product.name}
                />
              )}

              {/* Angle Label Overlay */}
              {!showVideo && activeMedia?.angleLabel && (
                <span className="absolute bottom-3 left-3 text-[11px] uppercase tracking-[0.14em] bg-[#0A0A0B]/85 text-[#E7E3DA] px-3 py-1 border border-white/12">
                  {activeMedia.angleLabel}
                </span>
              )}

              {/* Prev / Next Angle Controls */}
              {!showVideo && product.images.length > 1 && (
                <div className="absolute bottom-3 right-3 flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedMediaIndex((prev) =>
                        prev === 0 ? product.images.length - 1 : prev - 1
                      )
                    }
                    className="w-9 h-9 bg-[#0A0A0B]/85 border border-white/15 text-[#F5F2EC] hover:border-[#C9A86A] flex items-center justify-center"
                    aria-label="Previous angle"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedMediaIndex((prev) => (prev + 1) % product.images.length)
                    }
                    className="w-9 h-9 bg-[#0A0A0B]/85 border border-white/15 text-[#F5F2EC] hover:border-[#C9A86A] flex items-center justify-center"
                    aria-label="Next angle"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>

            {/* Thumbnail Strip + Video Toggle */}
            {(product.images.length > 1 || Boolean(product.videoUrl)) && (
              <div className="flex flex-wrap items-center gap-2.5">
                {product.images.map((media, idx) => (
                  <button
                    key={media.id}
                    type="button"
                    onClick={() => {
                      setShowVideo(false);
                      setSelectedMediaIndex(idx);
                    }}
                    className={`relative w-20 h-16 overflow-hidden border transition-all ${
                      !showVideo && selectedMediaIndex === idx
                        ? 'border-[#C9A86A] ring-1 ring-[#C9A86A]'
                        : 'border-white/12 opacity-70 hover:opacity-100'
                    }`}
                    aria-label={`Select angle: ${media.angleLabel}`}
                  >
                    <LuxuryImage
                      src={media.url}
                      alt={media.angleLabel}
                      objectPosition={media.objectPosition}
                      scale={media.scale}
                    />
                  </button>
                ))}

                {product.videoUrl && (
                  <button
                    type="button"
                    onClick={() => setShowVideo(true)}
                    className={`h-16 px-4 border flex items-center gap-2 text-xs font-medium tracking-wide transition-colors ${
                      showVideo
                        ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#E2C994]'
                        : 'border-white/15 bg-[#16161B] text-[#D7D2C8] hover:border-[#C9A86A]/50'
                    }`}
                  >
                    <Film className="w-4 h-4 text-[#C9A86A]" />
                    <span>{product.videoLabel || 'Product Video'}</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Contiguous Purchase Module */}
          <div className="lg:col-span-5 p-5 sm:p-8 flex flex-col justify-between gap-6">
            <div className="space-y-5">
              <div>
                <div className="flex items-center justify-between gap-3">
                  {colorwayText ? (
                    <span className="text-xs uppercase tracking-[0.16em] text-[#C9A86A] font-medium">
                      {colorwayText}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveTab('reviews')}
                    className="inline-flex items-center gap-1.5 text-xs text-[#D7D2C8] hover:text-[#C9A86A]"
                  >
                    <Star className="w-3.5 h-3.5 text-[#C9A86A] fill-[#C9A86A]" />
                    <span className="tabular-nums font-medium">{avgRating}</span>
                    <span className="text-[#8E897F]">({productReviews.length} reviews)</span>
                  </button>
                </div>

                <h2 className="mt-2 font-serif text-2xl sm:text-3xl font-semibold text-[#F5F2EC] leading-tight">
                  {product.name}
                </h2>

                <div className="mt-3 flex items-baseline gap-3">
                  <span className="text-2xl font-semibold tabular-nums text-[#F5F2EC]">
                    {formatNaira(activePrice)}
                  </span>
                  {product.compareAtPrice && product.compareAtPrice > activePrice && (
                    <span className="text-sm tabular-nums text-[#7D786F] line-through">
                      {formatNaira(product.compareAtPrice)}
                    </span>
                  )}
                </div>
              </div>

              {/* Stock Availability Text Indicator (Only shown when stock or sizes are configured) */}
              {(hasSizes || hasStandaloneStock) && (
                <div className="flex items-center gap-2 text-xs py-2.5 px-3 bg-[#17171B] border border-white/8">
                  {currentStock > 3 ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-[#E7E3DA]">
                        In Stock —{' '}
                        <strong className="tabular-nums">
                          {currentStock} {isHorology ? 'pieces' : 'available'}
                        </strong>
                        {hasSizes && selectedSize !== null
                          ? ` ready in ${formatVariantSize(selectedSize, product.category)}`
                          : ' ready for dispatch'}
                      </span>
                    </>
                  ) : currentStock > 0 ? (
                    <>
                      <ShieldCheck className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                      <span className="text-amber-200">
                        Limited Availability — Only{' '}
                        <strong className="tabular-nums">{currentStock}</strong> left
                        {hasSizes && selectedSize !== null
                          ? ` in ${formatVariantSize(selectedSize, product.category)}`
                          : ''}
                      </span>
                    </>
                  ) : (
                    <>
                      <X className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span className="text-red-300">
                        {hasSizes && totalStock > 0
                          ? `${selectedSize !== null ? formatVariantSize(selectedSize, product.category) : 'Size'} Out of Stock — Select another available size`
                          : 'Currently Sold Out'}
                      </span>
                    </>
                  )}
                </div>
              )}

              {/* Size Selector (Hidden completely when product has no sizes) */}
              {hasSizes && (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="uppercase tracking-[0.14em] text-[#A6A197] font-medium">
                      {isHorology ? 'Select Case / Fit' : 'Select EU Size'}
                    </span>
                    <span className="text-[#8E897F] tabular-nums">
                      {selectedSize !== null
                        ? `${formatVariantSize(selectedSize, product.category)} selected`
                        : 'Choose size'}
                    </span>
                  </div>

                  <div
                    className={`grid gap-2 ${
                      isHorology ? 'grid-cols-2 sm:grid-cols-3' : 'grid-cols-5 sm:grid-cols-6'
                    }`}
                  >
                    {product.sizes.map((sizeItem) => {
                      const isSelected = selectedSize === sizeItem.size;
                      const outOfStock = sizeItem.stock <= 0;
                      const label =
                        isHorology || sizeItem.size <= 0
                          ? formatVariantSize(sizeItem.size, product.category)
                          : sizeItem.size;
                      return (
                        <button
                          key={sizeItem.size}
                          type="button"
                          disabled={outOfStock}
                          onClick={() => {
                            setSelectedSize(sizeItem.size);
                            setQuantity(1);
                          }}
                          className={`h-11 px-2 text-xs sm:text-sm font-mono tabular-nums border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] ${
                            outOfStock
                              ? 'border-white/5 bg-white/[0.02] text-[#55524C] line-through cursor-not-allowed'
                              : isSelected
                              ? 'border-[#C9A86A] bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                              : 'border-white/15 bg-[#16161B] text-[#F5F2EC] hover:border-[#C9A86A]/60'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Quantity + Primary Actions */}
              <div className="space-y-3 pt-1">
                {hasSizes || hasStandaloneStock ? (
                  <div className="flex items-center gap-3">
                    <div className="flex items-center border border-white/15 bg-[#16161B] h-12">
                      <button
                        type="button"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="w-11 h-full flex items-center justify-center text-[#D7D2C8] hover:text-[#C9A86A]"
                        aria-label="Decrease quantity"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <span className="w-10 text-center text-sm font-mono tabular-nums">
                        {quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setQuantity((q) => Math.min(Math.max(1, currentStock), q + 1))
                        }
                        disabled={currentStock <= 0 || quantity >= currentStock}
                        className="w-11 h-full flex items-center justify-center text-[#D7D2C8] hover:text-[#C9A86A] disabled:opacity-40"
                        aria-label="Increase quantity"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddToBag}
                      disabled={(hasSizes && selectedSize === null) || currentStock <= 0}
                      className="flex-1 h-12 bg-[#C9A86A] hover:bg-[#E2C994] disabled:bg-white/10 disabled:text-white/40 text-[#0A0A0B] font-semibold text-sm tracking-wide inline-flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E2C994]"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      <span>{currentStock > 0 ? 'Add to Bag' : 'Out of Stock'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className={`w-12 h-12 border flex items-center justify-center transition-colors ${
                        wishlisted
                          ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#C9A86A]'
                          : 'border-white/15 bg-[#16161B] text-[#D7D2C8] hover:border-[#C9A86A]'
                      }`}
                      aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3">
                    <a
                      href={conciergeInquiryUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 h-12 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] font-semibold text-sm tracking-wide inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Inquire via Concierge</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className={`w-12 h-12 border flex items-center justify-center transition-colors ${
                        wishlisted
                          ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#C9A86A]'
                          : 'border-white/15 bg-[#16161B] text-[#D7D2C8] hover:border-[#C9A86A]'
                      }`}
                      aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <Heart className="w-4 h-4" fill={wishlisted ? 'currentColor' : 'none'} />
                    </button>
                  </div>
                )}

                <div className="flex items-center gap-2 text-xs text-[#9C978E]">
                  <Truck className="w-3.5 h-3.5 text-[#C9A86A] shrink-0" />
                  <span>
                    Nationwide Nigerian delivery ({formatNaira(settings.fixedDeliveryFee)}) · Dispatched from {settings.location}
                  </span>
                </div>
              </div>
            </div>

            {/* Secondary Details / Reviews Tabs */}
            <div className="pt-4 border-t border-white/10">
              <div className="flex items-center gap-6 border-b border-white/10">
                {hasCraftDetails && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('details')}
                    className={`pb-2.5 text-xs uppercase tracking-[0.14em] font-medium border-b-2 transition-colors ${
                      activeTab === 'details'
                        ? 'border-[#C9A86A] text-[#C9A86A]'
                        : 'border-transparent text-[#8E897F] hover:text-[#F5F2EC]'
                    }`}
                  >
                    Craft & Specs
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveTab('reviews')}
                  className={`pb-2.5 text-xs uppercase tracking-[0.14em] font-medium border-b-2 transition-colors ${
                    activeTab === 'reviews'
                      ? 'border-[#C9A86A] text-[#C9A86A]'
                      : 'border-transparent text-[#8E897F] hover:text-[#F5F2EC]'
                  }`}
                >
                  Client Reviews ({productReviews.length})
                </button>
              </div>

              {activeTab === 'details' && hasCraftDetails ? (
                <div className="pt-4 space-y-3 text-sm text-[#C7C1B5]">
                  {descriptionText && <p className="leading-relaxed">{descriptionText}</p>}
                  {specCards.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 text-xs">
                      {specCards.map((spec) => (
                        <div
                          key={spec.label}
                          className={`${spec.full ? 'sm:col-span-2 ' : ''}p-3 bg-[#16161B] border border-white/8`}
                        >
                          <span className="block text-[#8E897F] uppercase tracking-wider text-[10px]">
                            {spec.label}
                          </span>
                          <span className="mt-1 block text-[#F5F2EC] font-medium">
                            {spec.value}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                  {cleanNotes.length > 0 && (
                    <ul className="space-y-1.5 pt-1 text-xs text-[#A6A197]">
                      {cleanNotes.map((note, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="text-[#C9A86A]">—</span>
                          <span>{note}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <div className="pt-4 space-y-5 max-h-72 overflow-y-auto pr-1">
                  {productReviews.length === 0 ? (
                    <p className="text-xs text-[#8E897F]">
                      No client reviews yet for this piece. Be the first to share your impressions.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {productReviews.map((rev) => (
                        <div key={rev.id} className="pb-4 border-b border-white/8 space-y-1.5">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-[#F5F2EC]">
                              {rev.authorName} ·{' '}
                              <span className="text-[#8E897F] font-normal">{rev.authorLocation}</span>
                            </span>
                            <span className="text-[#8E897F] tabular-nums">
                              {formatShortDate(rev.createdAt)}
                            </span>
                          </div>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-3 h-3 ${
                                  i < rev.rating
                                    ? 'text-[#C9A86A] fill-[#C9A86A]'
                                    : 'text-white/20'
                                }`}
                              />
                            ))}
                            <span className="ml-2 text-xs font-medium text-[#E2C994]">
                              {rev.title}
                            </span>
                          </div>
                          <p className="text-xs text-[#BDB7AB] leading-relaxed">{rev.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Write Review Form */}
                  <form onSubmit={handleReviewSubmit} className="pt-2 space-y-3 border-t border-white/10">
                    <p className="text-xs uppercase tracking-[0.14em] text-[#C9A86A] font-medium">
                      Leave a Client Review
                    </p>
                    {reviewError && <p className="text-xs text-red-400">{reviewError}</p>}
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        placeholder="Your full name"
                        value={reviewName}
                        onChange={(e) => setReviewName(e.target.value)}
                        className="h-9 px-3 bg-[#17171B] border border-white/12 text-xs text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none focus:border-[#C9A86A]"
                      />
                      <input
                        type="text"
                        placeholder="City (e.g. Lagos)"
                        value={reviewLocation}
                        onChange={(e) => setReviewLocation(e.target.value)}
                        className="h-9 px-3 bg-[#17171B] border border-white/12 text-xs text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none focus:border-[#C9A86A]"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Review headline"
                        value={reviewTitle}
                        onChange={(e) => setReviewTitle(e.target.value)}
                        className="flex-1 h-9 px-3 bg-[#17171B] border border-white/12 text-xs text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none focus:border-[#C9A86A]"
                      />
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        aria-label="Rating"
                        className="h-9 px-2.5 bg-[#17171B] border border-white/12 text-xs text-[#F5F2EC] focus:outline-none focus:border-[#C9A86A]"
                      >
                        <option value={5}>5 Stars</option>
                        <option value={4}>4 Stars</option>
                        <option value={3}>3 Stars</option>
                        <option value={2}>2 Stars</option>
                        <option value={1}>1 Star</option>
                      </select>
                    </div>
                    <textarea
                      rows={2}
                      placeholder="Share how this piece fits, feels, and wears..."
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      className="w-full p-3 bg-[#17171B] border border-white/12 text-xs text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none focus:border-[#C9A86A]"
                    />
                    <button
                      type="submit"
                      className="h-9 px-4 bg-white/10 hover:bg-[#C9A86A] hover:text-[#0A0A0B] text-xs font-medium tracking-wide transition-colors"
                    >
                      Publish Review
                    </button>
                  </form>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Recommendations Strip */}
        {relatedProducts.length > 0 && (
          <div className="p-5 sm:p-8 border-t border-white/10 bg-[#0C0C0E]">
            <h3 className="text-xs uppercase tracking-[0.16em] text-[#A6A197] font-medium mb-4">
              Recommended Companions
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {relatedProducts.map((rel) => (
                <button
                  key={rel.id}
                  type="button"
                  onClick={() => openProductModal(rel.id)}
                  className="group flex items-center gap-3.5 p-2.5 bg-[#141418] border border-white/8 hover:border-[#C9A86A]/40 text-left transition-colors"
                >
                  <div className="w-20 h-16 shrink-0 bg-[#0A0A0B] overflow-hidden">
                    <LuxuryImage
                      src={rel.images[0]?.url ?? ''}
                      alt={rel.name}
                      objectPosition={rel.images[0]?.objectPosition}
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-[0.14em] text-[#8E897F]">
                      {rel.category}
                    </p>
                    <p className="font-serif text-base text-[#F5F2EC] group-hover:text-[#C9A86A] truncate">
                      {rel.name}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-[#E2C994] mt-0.5">
                      {formatNaira(rel.price)}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
