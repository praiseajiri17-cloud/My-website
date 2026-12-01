import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowLeft, Cpu, ShieldCheck, Sparkles, Watch } from 'lucide-react';
import { IMG_HERO_WATCHES } from '../data/catalog';
import { isProductPublic, useStore } from '../context/StoreContext';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';

type WatchFilter = 'all' | 'chronograph' | 'integrated';

export const WatchesPage: React.FC = () => {
  const { products } = useStore();
  const [filter, setFilter] = useState<WatchFilter>('all');

  const watches = useMemo(() => {
    const active = products.filter(
      (p) => isProductPublic(p) && p.category === 'Watches'
    );
    if (filter === 'all') return active;
    if (filter === 'chronograph') {
      return active.filter((p) =>
        `${p.name} ${p.description}`.toLowerCase().includes('chronograph')
      );
    }
    return active.filter(
      (p) =>
        p.soleType.toLowerCase().includes('bracelet') ||
        p.brand === 'TISSOT' ||
        p.brand === 'CITIZEN'
    );
  }, [products, filter]);

  return (
    <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-screen">
      {/* Cinematic Horology Hero */}
      <section className="relative min-h-[54vh] flex items-end border-b border-white/10 overflow-hidden">
        <motion.div
          initial={{ opacity: 0.3, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
          className="absolute inset-0"
        >
          <LuxuryImage
            src={IMG_HERO_WATCHES}
            alt="SAGE LUXURIES Collector Watch Vault"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0A0A0B] via-[#0A0A0B]/70 to-[#0A0A0B]/35" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0A0A0B]/90 via-[#0A0A0B]/40 to-transparent" />
        </motion.div>

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-12 lg:py-16 space-y-5">
          <Link
            to="/collections"
            className="inline-flex items-center gap-1.5 text-xs text-[#C9A86A] hover:text-[#E2C994]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>All Collections</span>
          </Link>
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
              <Watch className="w-4 h-4" />
              <span>Horology &amp; Precision Vault</span>
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.06]">
              The Luxury Watch Collection
            </h1>
            <p className="text-sm sm:text-base text-[#D7D2C8] leading-relaxed">
              Tissot PRX integrated-bracelet chronographs, Citizen day-date pieces, Poedagar fluted
              editions, and Reward VIP sports timepieces—each inspected prior to boxed dispatch.
            </p>
          </div>
        </div>
      </section>

      {/* Pillars & Filter Bar */}
      <section className="border-b border-white/10 bg-[#0E0E11]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {(
              [
                { id: 'all', label: 'All Timepieces' },
                { id: 'chronograph', label: 'Chronographs' },
                { id: 'integrated', label: 'Integrated Steel' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`h-9 px-4 text-xs font-medium tracking-wide border transition-colors ${
                  filter === tab.id
                    ? 'border-[#C9A86A] bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                    : 'border-white/12 bg-[#131316] text-[#D7D2C8] hover:border-[#C9A86A]/50'
                }`}
              >
                {tab.label}
              </button>
            ))}

            <Link
              to="/smartwatches"
              className="h-9 px-4 text-xs font-medium tracking-wide border border-[#C9A86A]/40 text-[#E2C994] hover:bg-[#C9A86A]/10 inline-flex items-center gap-1.5 transition-colors"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>Smartwatches Collection</span>
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs text-[#9C978E]">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-[#C9A86A]" />
              <span>Presentation Pillowed Box</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C9A86A]" />
              <span>{watches.length} Timepieces Ready</span>
            </span>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-6">
          {watches.map((watch) => (
            <ProductCard key={watch.id} product={watch} />
          ))}
        </div>
      </section>
    </div>
  );
};
