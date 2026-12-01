import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, Check, Copy, ShieldCheck, Sparkles, Truck, Watch } from 'lucide-react';
import {
  CLIENT_TESTIMONIALS,
  IMG_HERO_BOOTS,
  IMG_HERO_CORPORATE,
  IMG_HERO_LOAFERS,
  IMG_HERO_WATCHES,
} from '../data/catalog';
import { isProductPublic, useStore } from '../context/StoreContext';
import { formatNaira } from '../utils/format';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';

const HERO_SLIDES = [
  {
    kicker: 'Corporate Dress Edition',
    headline: 'Architectural Footwear Crafted for Quiet Authority.',
    subcopy:
      'Polished calfskin brogues, Blake-stitched loafers, sculpted boots, and luxury timepieces—curated and dispatched nationwide from Benin City.',
    image: IMG_HERO_CORPORATE,
    productId: 'sl-crp-023',
    ctaTo: '/shop?category=Corporate+Shoes',
    ctaLabel: 'Shop Corporate',
  },
  {
    kicker: 'SAGE HOROLOGY COLLECTION',
    headline: 'Integrated Steel & Champagne Gold Chronographs.',
    subcopy:
      'Swiss-inspired Tissot PRX chronographs, Citizen integrated dials, and collector wristwear curated alongside our signature footwear.',
    image: IMG_HERO_WATCHES,
    productId: 'sl-wat-003',
    ctaTo: '/watches',
    ctaLabel: 'Explore Watches',
  },
  {
    kicker: 'Structural Boots Edit',
    headline: 'Command the Room in Sculptural Leather Boots.',
    subcopy:
      'Cage-toe lug silhouettes, burnished Chelsea boots, and waterproof suede editions anchored on high-traction outsoles.',
    image: IMG_HERO_BOOTS,
    productId: 'sl-bot-102',
    ctaTo: '/shop?category=Boots',
    ctaLabel: 'Discover Boots',
  },
  {
    kicker: 'Evening & Monogram Loafers',
    headline: 'Jacquard Loafers. Brushed Gold Hardware.',
    subcopy:
      'Laceless Louis Vuitton and Fendi slip-on profiles balanced with cushioned leather footbeds for effortless evening composure.',
    image: IMG_HERO_LOAFERS,
    productId: 'sl-lof-026',
    ctaTo: '/shop?category=Loafers',
    ctaLabel: 'Explore Loafers',
  },
];

export const HomePage: React.FC = () => {
  const {
    products,
    categories,
    settings,
    openProductModal,
    subscribeNewsletter,
    pushToast,
  } = useStore();

  const [heroIndex, setHeroIndex] = useState(0);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterFeedback, setNewsletterFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 6800);
    return () => window.clearInterval(timer);
  }, []);

  const activeProducts = useMemo(() => products.filter(isProductPublic), [products]);
  const bestSellers = useMemo(() => {
    const prioritized = activeProducts.filter((p) => p.isFeatured || p.isBestSeller);
    return (prioritized.length >= 4 ? prioritized : activeProducts).slice(0, 4);
  }, [activeProducts]);
  const newArrivals = useMemo(
    () =>
      [...activeProducts]
        .filter((p) => p.isNewArrival)
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 4),
    [activeProducts]
  );
  const featuredWatches = useMemo(
    () => activeProducts.filter((p) => p.category === 'Watches').slice(0, 4),
    [activeProducts]
  );

  const currentSlide = HERO_SLIDES[heroIndex];

  const handleCopyPromo = () => {
    navigator.clipboard?.writeText('SAGE10').catch(() => {});
    setCopiedCode(true);
    pushToast('Privilege Code Copied', 'Apply SAGE10 in your bag for 10% off orders from ₦100,000.', 'gold');
    window.setTimeout(() => setCopiedCode(false), 2500);
  };

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = subscribeNewsletter(newsletterEmail);
    setNewsletterFeedback(res);
    if (res.ok) setNewsletterEmail('');
  };

  return (
    <div className="bg-[#0A0A0B] text-[#F5F2EC]">
      {/* A. CINEMATIC HERO SECTION */}
      <section className="relative min-h-[80vh] lg:min-h-[88vh] flex items-end border-b border-white/10 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.image}
            initial={{ opacity: 0.25, scale: 1.07 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0.2 }}
            transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-0"
          >
            <LuxuryImage
              src={currentSlide.image}
              alt={currentSlide.headline}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/60 to-[#0A0A0B]/30" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0B]/92 via-[#0A0A0B]/45 to-transparent" />
          </motion.div>
        </AnimatePresence>

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-14 sm:py-20 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
            <div className="lg:col-span-8 space-y-6">
              <AnimatePresence mode="wait">
                <motion.div
                  key={heroIndex}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="space-y-4"
                >
                  <p className="text-xs uppercase tracking-[0.22em] text-[#C9A86A] font-medium">
                    {settings.tagline} · {currentSlide.kicker}
                  </p>
                  <h1
                    className="font-serif font-semibold text-[#F5F2EC] leading-[1.04] max-w-3xl"
                    style={{
                      fontSize: 'clamp(2.25rem, 4.6vw, 4.25rem)',
                      textWrap: 'balance',
                    }}
                  >
                    {currentSlide.headline}
                  </h1>
                  <p className="text-sm sm:text-base text-[#D7D2C8] max-w-xl leading-relaxed">
                    {currentSlide.subcopy}
                  </p>
                </motion.div>
              </AnimatePresence>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to={currentSlide.ctaTo}
                  className="h-12 px-7 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-sm font-semibold tracking-wide inline-flex items-center gap-2 transition-colors whitespace-nowrap"
                >
                  <span>{currentSlide.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => openProductModal(currentSlide.productId)}
                  className="h-12 px-6 border border-white/25 hover:border-[#C9A86A] text-[#F5F2EC] hover:text-[#E2C994] text-sm font-medium tracking-wide bg-[#0A0A0B]/45 backdrop-blur-sm transition-colors whitespace-nowrap"
                >
                  Inspect Featured Piece
                </button>
              </div>
            </div>

            {/* Slide Switcher Controls */}
            <div className="lg:col-span-4 flex lg:justify-end items-center gap-2.5">
              {HERO_SLIDES.map((slide, idx) => (
                <button
                  key={slide.productId}
                  type="button"
                  onClick={() => setHeroIndex(idx)}
                  aria-label={`View campaign slide ${idx + 1}: ${slide.kicker}`}
                  className={`h-10 px-3 border text-xs font-mono tabular-nums transition-colors ${
                    heroIndex === idx
                      ? 'border-[#C9A86A] bg-[#C9A86A]/15 text-[#E2C994]'
                      : 'border-white/15 bg-[#0A0A0B]/60 text-[#9C978E] hover:text-[#F5F2EC]'
                  }`}
                >
                  0{idx + 1}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars Strip */}
      <section className="border-b border-white/8 bg-[#0E0E11]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-6 grid grid-cols-1 md:grid-cols-3 gap-5 text-xs sm:text-sm text-[#BDB7AB]">
          <div className="flex items-center gap-3">
            <ShieldCheck className="w-4 h-4 text-[#C9A86A] shrink-0" />
            <span>Authenticated calfskin footwear, boots &amp; collector watches</span>
          </div>
          <div className="flex items-center gap-3">
            <Truck className="w-4 h-4 text-[#C9A86A] shrink-0" />
            <span>
              Nationwide Nigerian courier ({formatNaira(settings.fixedDeliveryFee)} flat rate)
            </span>
          </div>
          <div className="flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-[#C9A86A] shrink-0" />
            <span>Benin City atelier inspection &amp; direct WhatsApp concierge</span>
          </div>
        </div>
      </section>

      {/* B. CURATED COLLECTIONS (Alternating 2-Column Split on Mobile, 3-Column Obsidian Grid on Desktop) */}
      <section className="py-16 lg:py-24 border-b border-white/8">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                Curated Architecture · {categories.length} Divisions
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EC]">
                Explore the Collections
              </h2>
            </div>
            <Link
              to="/collections"
              className="text-sm text-[#C9A86A] hover:text-[#E2C994] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>View Full Lookbook</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {/* Mobile Strict Alternating 2-Column Editorial Split Layout */}
          <div className="space-y-4 md:hidden">
            {categories.map((cat, idx) => {
              const count = activeProducts.filter((p) => p.category === cat.name).length;
              const isOddRow = idx % 2 === 1;
              const targetHref =
                cat.name === 'Watches'
                  ? '/watches'
                  : cat.name === 'Smartwatches'
                  ? '/smartwatches'
                  : `/shop?category=${encodeURIComponent(cat.name)}`;
              const isPieceCategory =
                cat.name === 'Watches' ||
                cat.name === 'Smartwatches' ||
                cat.name === 'Other Accessories';

              return (
                <motion.div
                  key={cat.slug}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.15 }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                >
                  <Link
                    to={targetHref}
                    className="grid grid-cols-2 items-stretch bg-[#131316] border border-white/10 active:border-[#C9A86A] overflow-hidden"
                  >
                    <div
                      className={`p-3.5 flex flex-col justify-between gap-2 min-w-0 ${
                        isOddRow ? 'order-2' : 'order-1'
                      }`}
                    >
                      <div className="space-y-1">
                        <p className="text-[10px] font-mono tabular-nums text-[#C9A86A]">
                          {String(idx + 1).padStart(2, '0')} · {count}{' '}
                          {isPieceCategory
                            ? count === 1
                              ? 'Piece'
                              : 'Pieces'
                            : count === 1
                            ? 'Pair'
                            : 'Pairs'}
                        </p>
                        <h3 className="font-serif text-lg font-medium text-[#F5F2EC] leading-snug">
                          {cat.name}
                        </h3>
                        <p className="text-[11px] text-[#9C978E] line-clamp-2 leading-relaxed">
                          {cat.headline}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#E2C994]">
                        <span>Explore</span>
                        <ArrowRight className="w-3 h-3" />
                      </span>
                    </div>

                    <div
                      className={`aspect-[4/3] min-h-[132px] bg-[#0A0A0B] overflow-hidden relative ${
                        isOddRow ? 'order-1' : 'order-2'
                      }`}
                    >
                      <LuxuryImage src={cat.image} alt={cat.name} />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>

          {/* Desktop & Tablet Refined 3-Column Grid */}
          <div className="hidden md:grid md:grid-cols-3 gap-5 lg:gap-7">
            {categories.map((cat, idx) => {
              const count = activeProducts.filter((p) => p.category === cat.name).length;
              const targetHref =
                cat.name === 'Watches'
                  ? '/watches'
                  : cat.name === 'Smartwatches'
                  ? '/smartwatches'
                  : `/shop?category=${encodeURIComponent(cat.name)}`;
              const isPieceCategory =
                cat.name === 'Watches' ||
                cat.name === 'Smartwatches' ||
                cat.name === 'Other Accessories';
              return (
                <motion.div
                  key={cat.slug}
                  initial={{ opacity: 0, y: 14 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.12 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.04, 0.24) }}
                >
                  <Link
                    to={targetHref}
                    className="group relative flex flex-col h-full bg-[#131316] border border-white/8 hover:border-[#C9A86A]/45 transition-all duration-200 overflow-hidden"
                  >
                    <div className="aspect-[4/3] w-full bg-[#0A0A0B] overflow-hidden relative">
                      <LuxuryImage
                        src={cat.image}
                        alt={cat.name}
                        className="group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#131316] via-transparent to-transparent opacity-80" />
                    </div>
                    <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-mono tabular-nums text-[#C9A86A]">
                          {String(idx + 1).padStart(2, '0')} · {count}{' '}
                          {isPieceCategory
                            ? count === 1
                              ? 'Piece'
                              : 'Pieces'
                            : count === 1
                            ? 'Pair'
                            : 'Pairs'}
                        </p>
                        <h3 className="mt-1 font-serif text-xl font-medium text-[#F5F2EC] group-hover:text-[#E2C994] transition-colors">
                          {cat.name}
                        </h3>
                        <p className="mt-1.5 text-xs text-[#9C978E] leading-relaxed line-clamp-2">
                          {cat.headline} — {cat.description}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#E2C994] group-hover:translate-x-1 transition-transform">
                        <span>Explore</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* DEDICATED LUXURY WATCHES SHOWCASE */}
      <section className="relative py-16 lg:py-24 border-b border-white/10 overflow-hidden bg-[#08080A]">
        <div className="absolute inset-0 opacity-25 pointer-events-none">
          <LuxuryImage
            src={IMG_HERO_WATCHES}
            alt="SAGE LUXURIES Horology Backdrop"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#08080A] via-[#08080A]/85 to-[#08080A]" />
        </div>

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
                <Watch className="w-4 h-4" />
                <span>Sage Horology Division</span>
              </div>
              <h2 className="font-serif text-3xl sm:text-5xl font-semibold text-[#F5F2EC]">
                The Collector Watch Vault
              </h2>
              <p className="text-sm sm:text-base text-[#BDB7AB] leading-relaxed">
                Brushed 316L stainless steel Tissot PRX chronographs, Citizen integrated calibres,
                and dual-tone cushion sports timepieces curated to pair effortlessly with formal
                leatherwear.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/watches"
                className="h-11 px-6 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <span>Open Watch Vault</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/shop?category=Watches"
                className="h-11 px-5 border border-white/20 hover:border-[#C9A86A] text-xs font-medium text-[#E7E3DA] inline-flex items-center whitespace-nowrap"
              >
                Filter in Shop
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {featuredWatches.map((watch) => (
              <ProductCard key={watch.id} product={watch} />
            ))}
          </div>
        </div>
      </section>

      {/* C. BEST SELLERS */}
      <section className="py-16 lg:py-24 border-b border-white/8 bg-[#0D0D10]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                Client Icons
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EC]">
                Best Sellers
              </h2>
            </div>
            <Link
              to="/shop?filter=best-sellers"
              className="text-sm text-[#C9A86A] hover:text-[#E2C994] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>Shop All Best Sellers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {bestSellers.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* D. NEW ARRIVALS */}
      <section className="py-16 lg:py-24 border-b border-white/8">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-10">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
                Latest Arrivals
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EC]">
                New Arrivals
              </h2>
            </div>
            <Link
              to="/shop?filter=new-arrivals"
              className="text-sm text-[#C9A86A] hover:text-[#E2C994] inline-flex items-center gap-1.5 whitespace-nowrap"
            >
              <span>View All New Arrivals</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-7">
            {newArrivals.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* E & F. PROMOTIONAL PRIVILEGE & BRAND STORY */}
      <section className="bg-[#F6F4EF] text-[#111113] border-b border-black/10">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-6 min-h-[340px] lg:min-h-[480px] overflow-hidden border border-black/10"
            >
              <LuxuryImage
                src={IMG_HERO_CORPORATE}
                alt="SAGE LUXURIES curated leather brogue photography"
                className="w-full h-full object-cover"
              />
            </motion.div>

            <div className="lg:col-span-6 flex flex-col justify-between gap-8 py-2">
              <div className="space-y-5">
                <p className="text-xs uppercase tracking-[0.2em] text-[#8E6F36] font-semibold">
                  Benin City Flagship · Craftsmanship
                </p>
                <h2
                  className="font-serif text-3xl sm:text-4xl lg:text-5xl font-semibold text-[#111113] leading-[1.08]"
                  style={{ textWrap: 'balance' }}
                >
                  Rooted in Heritage Craft. Engineered for Modern Leadership.
                </h2>
                <p className="text-base text-[#3D3A34] leading-relaxed">
                  Every piece bearing the SAGE LUXURIES emblem is inspected at our Benin City
                  atelier—from wingtip brogues and suede loafers to Chelsea boots and integrated
                  steel chronographs—before white-glove courier dispatch across Nigeria.
                </p>
                <div className="pt-2">
                  <Link
                    to="/about"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#111113] border-b border-[#111113] pb-1 hover:text-[#8E6F36] hover:border-[#8E6F36] transition-colors"
                  >
                    <span>Read Our Story</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Promotional Offer Block */}
              <div className="p-6 bg-[#EBE7DF] border border-black/10 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs uppercase tracking-[0.16em] text-[#8E6F36] font-semibold">
                    First-Order Atelier Privilege
                  </span>
                  <span className="text-xs font-mono text-[#4A463F]">
                    Valid on orders ≥ ₦100,000
                  </span>
                </div>
                <p className="font-serif text-xl sm:text-2xl font-medium text-[#111113]">
                  Enjoy 10% off your initial order with code{' '}
                  <span className="font-mono font-semibold text-[#8E6F36]">SAGE10</span>
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={handleCopyPromo}
                    className="h-10 px-4 bg-[#111113] hover:bg-[#2A2A30] text-[#F6F4EF] text-xs font-medium tracking-wide inline-flex items-center gap-2 transition-colors"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#C9A86A]" />
                        <span>Code Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#C9A86A]" />
                        <span>Copy SAGE10</span>
                      </>
                    )}
                  </button>
                  <Link
                    to="/shop"
                    className="h-10 px-4 border border-black/20 hover:border-black text-xs font-semibold text-[#111113] inline-flex items-center"
                  >
                    Apply in Shop
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* G. CUSTOMER TESTIMONIALS */}
      <section className="py-16 lg:py-24 border-b border-white/8 bg-[#0A0A0B]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-10">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
              Client Perspectives
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EC]">
              Worn Across Lagos, Abuja &amp; Benin City
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
            {CLIENT_TESTIMONIALS.map((item) => (
              <blockquote
                key={item.id}
                className="p-7 bg-[#131316] border border-white/8 flex flex-col justify-between gap-6"
              >
                <p className="text-sm sm:text-[15px] text-[#D7D2C8] leading-relaxed">
                  &ldquo;{item.quote}&rdquo;
                </p>
                <footer className="pt-4 border-t border-white/8 space-y-1">
                  <p className="font-serif text-lg font-medium text-[#F5F2EC]">{item.name}</p>
                  <p className="text-xs text-[#9C978E]">{item.role}</p>
                  <p className="text-[11px] uppercase tracking-[0.14em] text-[#C9A86A] pt-1">
                    {item.location} · {item.product}
                  </p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* H. NEWSLETTER SUBSCRIPTION */}
      <section className="py-16 lg:py-20 bg-[#101013]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16">
          <div className="max-w-2xl mx-auto text-center space-y-5">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
              The Private Dispatch
            </p>
            <h2
              className="font-serif text-3xl sm:text-4xl font-semibold text-[#F5F2EC]"
              style={{ textWrap: 'balance' }}
            >
              Receive Early Access to Limited Small-Batch Releases
            </h2>
            <p className="text-sm text-[#9C978E]">
              Seasonal leather arrivals, collector watch drops, and private fitting invitations in
              Benin City.
            </p>

            <form
              onSubmit={handleNewsletterSubmit}
              className="pt-2 flex flex-col sm:flex-row gap-3 max-w-lg mx-auto"
            >
              <label htmlFor="home-newsletter" className="sr-only">
                Email address
              </label>
              <input
                id="home-newsletter"
                type="email"
                required
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                className="flex-1 h-12 px-4 bg-[#0A0A0B] border border-white/15 text-sm text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none focus:border-[#C9A86A]"
              />
              <button
                type="submit"
                className="h-12 px-7 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-sm font-semibold tracking-wide transition-colors whitespace-nowrap"
              >
                Subscribe
              </button>
            </form>

            {newsletterFeedback && (
              <p
                className={`text-xs ${
                  newsletterFeedback.ok ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {newsletterFeedback.message}
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
