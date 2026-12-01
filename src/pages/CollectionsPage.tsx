import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { isProductPublic, useStore } from '../context/StoreContext';
import { formatNaira } from '../utils/format';
import { LuxuryImage } from '../components/LuxuryImage';

export const CollectionsPage: React.FC = () => {
  const { categories, products, openProductModal } = useStore();

  return (
    <div className="bg-[#0A0A0B] text-[#F5F2EC]">
      <section className="border-b border-white/10 bg-[#0E0E11]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-14 lg:py-20 space-y-4">
          <p className="text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
            The Lookbook · {categories.length} Signature Divisions
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-[#F5F2EC] max-w-3xl">
            Curated Footwear &amp; Horology for Every Setting
          </h1>
          <p className="text-sm sm:text-base text-[#9C978E] max-w-2xl leading-relaxed">
            Explore every division of the SAGE LUXURIES archive—from boardroom brogues, velvet
            loafers, and Chelsea boots to resort slides, luxury watches, and smartwatches.
          </p>
        </div>
      </section>

      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-10 lg:py-20 space-y-12 lg:space-y-16">
        {categories.map((cat, idx) => {
          const catProducts = products.filter(
            (p) => isProductPublic(p) && p.category === cat.name
          );
          const isEven = idx % 2 === 1;
          const collectionUrl =
            cat.name === 'Watches'
              ? '/watches'
              : cat.name === 'Smartwatches'
              ? '/smartwatches'
              : `/shop?category=${encodeURIComponent(cat.name)}`;

          return (
            <motion.div
              key={cat.slug}
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.12 }}
              transition={{ duration: 0.45 }}
              className="pb-10 lg:pb-16 border-b border-white/10 last:border-b-0 last:pb-0 space-y-5"
            >
              {/* Mobile Strict Alternating 2-Column Split Row */}
              <div className="grid grid-cols-2 lg:hidden gap-3 items-stretch bg-[#131316] border border-white/10 overflow-hidden">
                <div
                  className={`p-4 flex flex-col justify-between gap-3 min-w-0 ${
                    isEven ? 'order-2' : 'order-1'
                  }`}
                >
                  <div className="space-y-1.5">
                    <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-[#C9A86A]">
                      {String(idx + 1).padStart(2, '0')} · {cat.headline}
                    </div>
                    <h2 className="font-serif text-xl font-semibold text-[#F5F2EC] leading-snug">
                      {cat.name}
                    </h2>
                    <p className="text-xs text-[#BDB7AB] line-clamp-3 leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  <Link
                    to={collectionUrl}
                    className="h-9 px-3 bg-[#C9A86A] text-[#0A0A0B] text-[11px] font-semibold uppercase tracking-[0.12em] inline-flex items-center justify-center gap-1.5 self-start"
                  >
                    <span>Explore</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <Link
                  to={collectionUrl}
                  className={`aspect-[4/5] sm:aspect-[4/3] bg-[#0A0A0B] overflow-hidden ${
                    isEven ? 'order-1' : 'order-2'
                  }`}
                >
                  <LuxuryImage src={cat.image} alt={cat.name} />
                </Link>
              </div>

              {/* Desktop Editorial 12-Column Alternating Layout */}
              <div className="hidden lg:grid lg:grid-cols-12 gap-12 items-stretch">
                <div
                  className={`lg:col-span-6 min-h-[420px] bg-[#131316] border border-white/10 overflow-hidden ${
                    isEven ? 'lg:order-2' : ''
                  }`}
                >
                  <LuxuryImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div
                  className={`lg:col-span-6 flex flex-col justify-between gap-6 py-2 ${
                    isEven ? 'lg:order-1' : ''
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-3 text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
                      <span className="font-mono">{String(idx + 1).padStart(2, '0')}</span>
                      <span aria-hidden="true">·</span>
                      <span>{cat.headline}</span>
                    </div>
                    <h2 className="font-serif text-4xl font-semibold text-[#F5F2EC]">
                      {cat.name}
                    </h2>
                    <p className="text-base text-[#BDB7AB] leading-relaxed">
                      {cat.description}
                    </p>
                  </div>

                  {catProducts.length > 0 && (
                    <div className="space-y-2.5">
                      <p className="text-[11px] uppercase tracking-[0.16em] text-[#8E897F]">
                        Featured Pieces ({catProducts.length})
                      </p>
                      <div className="divide-y divide-white/8 border-t border-b border-white/8">
                        {catProducts.slice(0, 3).map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => openProductModal(item.id)}
                            className="w-full py-3 flex items-center justify-between gap-4 text-left hover:text-[#C9A86A] transition-colors"
                          >
                            <span className="font-serif text-lg">{item.name}</span>
                            <span className="text-xs font-mono tabular-nums text-[#E2C994]">
                              {formatNaira(item.price)}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    <Link
                      to={collectionUrl}
                      className="h-11 px-6 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
                    >
                      <span>Explore {cat.name}</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    {(cat.name === 'Watches' || cat.name === 'Smartwatches') && (
                      <Link
                        to={`/shop?category=${encodeURIComponent(cat.name)}`}
                        className="h-11 px-5 border border-white/15 hover:border-[#C9A86A] text-xs font-medium inline-flex items-center"
                      >
                        Shop Catalog View
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </section>
    </div>
  );
};
