import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X } from 'lucide-react';
import { isProductPublic, useStore } from '../context/StoreContext';
import { formatNaira } from '../utils/format';
import { LuxuryImage } from './LuxuryImage';

export const SearchOverlay: React.FC = () => {
  const { isSearchOpen, setSearchOpen, products, categories, openProductModal } = useStore();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSearchOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, setSearchOpen]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = products.filter(isProductPublic);
    if (!q) return active.slice(0, 4);
    return active.filter(
      (p) =>
        (p.name ?? '').toLowerCase().includes(q) ||
        (p.brand ?? '').toLowerCase().includes(q) ||
        (p.category ?? '').toLowerCase().includes(q) ||
        (p.material ?? '').toLowerCase().includes(q) ||
        (p.colorway ?? '').toLowerCase().includes(q) ||
        (p.sku ?? '').toLowerCase().includes(q) ||
        (p.watchSpecs?.model ?? '').toLowerCase().includes(q)
    );
  }, [products, query]);

  if (!isSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Search SAGE LUXURIES"
    >
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={() => setSearchOpen(false)}
      />

      <div className="relative w-full max-w-2xl bg-[#111114] border border-white/15 shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-4 border-b border-white/10">
          <Search className="w-5 h-5 text-[#C9A86A] shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search Oxfords, suede loafers, sneakers, materials, or SKU..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="flex-1 bg-transparent text-sm sm:text-base text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none"
          />
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="w-9 h-9 inline-flex items-center justify-center text-[#9C978E] hover:text-[#F5F2EC]"
            aria-label="Close search"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[65vh] overflow-y-auto">
          {/* Category Quick Links */}
          <div className="flex flex-wrap items-center gap-2">
            {categories.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate(
                    cat.name === 'Watches'
                      ? '/watches'
                      : cat.name === 'Smartwatches'
                      ? '/smartwatches'
                      : `/shop?category=${encodeURIComponent(cat.name)}`
                  );
                }}
                className="px-3 py-1.5 text-xs bg-[#18181D] border border-white/10 hover:border-[#C9A86A] text-[#D7D2C8] hover:text-[#C9A86A] transition-colors"
              >
                {cat.name}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#8E897F]">
              {query.trim() ? `Matches (${results.length})` : 'Featured Footwear'}
            </p>
            {results.length === 0 ? (
              <p className="py-8 text-center text-sm text-[#8E897F]">
                No footwear found matching "{query}".
              </p>
            ) : (
              <div className="divide-y divide-white/8">
                {results.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setSearchOpen(false);
                      openProductModal(item.id);
                    }}
                    className="w-full py-3 flex items-center justify-between gap-4 hover:bg-white/[0.03] px-2 text-left transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-16 h-12 shrink-0 bg-[#0A0A0B] border border-white/8 overflow-hidden">
                        <LuxuryImage
                          src={item.images[0]?.url ?? ''}
                          alt={item.name}
                          objectPosition={item.images[0]?.objectPosition}
                        />
                      </div>
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-[0.14em] text-[#8E897F]">
                          {item.category}
                        </p>
                        <p className="font-serif text-base text-[#F5F2EC] truncate">
                          {item.name}
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-mono tabular-nums text-[#E2C994] shrink-0">
                      {formatNaira(item.price)}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
