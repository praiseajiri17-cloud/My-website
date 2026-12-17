import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Cpu, RotateCcw, Search, SlidersHorizontal, Watch } from 'lucide-react';
import { isProductPublic, useStore } from '../context/StoreContext';
import { ProductCategory } from '../types/store';
import { LuxuryImage } from '../components/LuxuryImage';
import { ProductCard } from '../components/ProductCard';

type CollectionFilter = 'all' | 'new-arrivals' | 'best-sellers';
type PriceFilter = 'all' | 'under-100k' | '100k-175k' | 'above-175k';
type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'newest';

export const ShopPage: React.FC = () => {
  const { products, categories, recentlyViewed } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryTabs = useMemo<Array<'All' | ProductCategory>>(() => {
    const known = categories.map((c) => c.name);
    const extras = products
      .filter(isProductPublic)
      .map((p) => p.category)
      .filter((cat) => Boolean(cat) && !known.includes(cat));
    return ['All', ...known, ...Array.from(new Set(extras))];
  }, [categories, products]);

  const resolveCategoryParam = (raw: string | null): 'All' | ProductCategory => {
    if (!raw) return 'All';
    const match = categoryTabs.find(
      (cat) => cat.toLowerCase() === raw.trim().toLowerCase()
    );
    return match ?? 'All';
  };

  const initialCat = resolveCategoryParam(searchParams.get('category'));
  const initialFilter = (searchParams.get('filter') as CollectionFilter) || 'all';

  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>(initialCat);
  const [collectionFilter, setCollectionFilter] = useState<CollectionFilter>(
    ['all', 'new-arrivals', 'best-sellers'].includes(initialFilter) ? initialFilter : 'all'
  );
  const [priceFilter, setPriceFilter] = useState<PriceFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const paramCat = searchParams.get('category');
    const paramFilter = searchParams.get('filter') as CollectionFilter | null;
    setSelectedCategory(resolveCategoryParam(paramCat));
    if (paramFilter && ['all', 'new-arrivals', 'best-sellers'].includes(paramFilter)) {
      setCollectionFilter(paramFilter);
    } else if (!paramFilter) {
      setCollectionFilter('all');
    }
  }, [searchParams, categoryTabs]);

  const activeCategoryMeta = useMemo(
    () => categories.find((c) => c.name === selectedCategory) ?? null,
    [categories, selectedCategory]
  );

  const handleCategoryChange = (cat: 'All' | ProductCategory) => {
    setSelectedCategory(cat);
    const next = new URLSearchParams(searchParams);
    if (cat === 'All') next.delete('category');
    else next.set('category', cat);
    setSearchParams(next, { replace: true });
  };

  const handleCollectionFilterChange = (f: CollectionFilter) => {
    setCollectionFilter(f);
    const next = new URLSearchParams(searchParams);
    if (f === 'all') next.delete('filter');
    else next.set('filter', f);
    setSearchParams(next, { replace: true });
  };

  const resetAllFilters = () => {
    setSelectedCategory('All');
    setCollectionFilter('all');
    setPriceFilter('all');
    setSortBy('featured');
    setSearchQuery('');
    setSearchParams({}, { replace: true });
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter(isProductPublic);

    if (selectedCategory !== 'All') {
      list = list.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    if (collectionFilter === 'new-arrivals') {
      list = list.filter((p) => p.isNewArrival);
    } else if (collectionFilter === 'best-sellers') {
      list = list.filter((p) => p.isBestSeller);
    }

    if (priceFilter === 'under-100k') {
      list = list.filter((p) => p.price < 100000);
    } else if (priceFilter === '100k-175k') {
      list = list.filter((p) => p.price >= 100000 && p.price <= 175000);
    } else if (priceFilter === 'above-175k') {
      list = list.filter((p) => p.price > 175000);
    }

    if (q) {
      list = list.filter(
        (p) =>
          (p.name ?? '').toLowerCase().includes(q) ||
          (p.brand ?? '').toLowerCase().includes(q) ||
          (p.category ?? '').toLowerCase().includes(q) ||
          (p.material ?? '').toLowerCase().includes(q) ||
          (p.colorway ?? '').toLowerCase().includes(q) ||
          (p.sku ?? '').toLowerCase().includes(q) ||
          (p.description ?? '').toLowerCase().includes(q) ||
          (p.watchSpecs?.model ?? '').toLowerCase().includes(q)
      );
    }

    const sorted = [...list];
    if (sortBy === 'price-asc') {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      sorted.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'newest') {
      sorted.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    } else {
      sorted.sort(
        (a, b) =>
          Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured)) ||
          Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)) ||
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    }

    return sorted;
  }, [products, selectedCategory, collectionFilter, priceFilter, searchQuery, sortBy]);

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => products.find((p) => p.id === id && isProductPublic(p)))
        .filter((p): p is NonNullable<typeof p> => Boolean(p))
        .slice(0, 4),
    [recentlyViewed, products]
  );

  return (
    <div className="bg-[#0A0A0B] text-[#F5F2EC] min-h-screen">
      {/* Page Header with Cinematic Active Collection Backdrop */}
      <section className="relative border-b border-white/10 bg-[#0E0E11] overflow-hidden">
        {activeCategoryMeta && (
          <div className="absolute inset-0 opacity-25 pointer-events-none">
            <LuxuryImage
              src={activeCategoryMeta.image}
              alt={activeCategoryMeta.name}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0E0E11] via-[#0E0E11]/85 to-[#0E0E11]/60" />
          </div>
        )}

        <div className="relative z-10 w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-12 lg:py-16 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-[#C9A86A]">
              SAGE LUXURIES · {activeCategoryMeta ? activeCategoryMeta.headline : 'Full Archive'}
            </p>
            <h1 className="font-serif text-3xl sm:text-5xl font-semibold text-[#F5F2EC]">
              {selectedCategory === 'All' ? 'Complete Collection' : selectedCategory}
            </h1>
            <p className="text-sm sm:text-base text-[#BDB7AB] max-w-2xl">
              {activeCategoryMeta
                ? activeCategoryMeta.description
                : 'Click any piece to inspect multiple owner-supplied studio angles, material specs, size availability, and client impressions.'}
            </p>
          </div>

          {selectedCategory === 'Watches' && (
            <Link
              to="/watches"
              className="h-10 px-5 border border-[#C9A86A] text-[#E2C994] hover:bg-[#C9A86A] hover:text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors self-start md:self-auto"
            >
              <Watch className="w-4 h-4" />
              <span>Dedicated Watch Vault</span>
            </Link>
          )}

          {selectedCategory === 'Smartwatches' && (
            <Link
              to="/smartwatches"
              className="h-10 px-5 border border-[#C9A86A] text-[#E2C994] hover:bg-[#C9A86A] hover:text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors self-start md:self-auto"
            >
              <Cpu className="w-4 h-4" />
              <span>Dedicated Smartwatches Vault</span>
            </Link>
          )}
        </div>
      </section>

      {/* Filter & Sort Toolbar */}
      <section className="border-b border-white/10 bg-[#0A0A0B] sticky top-16 md:top-20 z-30">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-4 space-y-4">
          {/* Dynamic Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {categoryTabs.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`h-9 px-4 text-xs font-medium tracking-wide whitespace-nowrap shrink-0 border transition-colors ${
                  selectedCategory === cat
                    ? 'border-[#C9A86A] bg-[#C9A86A] text-[#0A0A0B] font-semibold'
                    : 'border-white/12 bg-[#131316] text-[#D7D2C8] hover:border-[#C9A86A]/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Search, Collection Filter, Price Filter & Sort */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
            <div className="lg:col-span-4 relative">
              <Search className="w-4 h-4 text-[#8E897F] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by shoe, watch brand, material, or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-4 bg-[#131316] border border-white/12 text-xs text-[#F5F2EC] placeholder:text-[#7D786F] focus:outline-none focus:border-[#C9A86A]"
              />
            </div>

            <div className="lg:col-span-3 flex items-center gap-1 p-1 bg-[#131316] border border-white/12 h-10">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'new-arrivals', label: 'New Arrivals' },
                  { id: 'best-sellers', label: 'Best Sellers' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCollectionFilterChange(tab.id)}
                  className={`flex-1 h-full text-xs font-medium whitespace-nowrap transition-colors ${
                    collectionFilter === tab.id
                      ? 'bg-[#C9A86A]/20 text-[#E2C994]'
                      : 'text-[#9C978E] hover:text-[#F5F2EC]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="lg:col-span-3 flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#8E897F] shrink-0" />
              <select
                value={priceFilter}
                onChange={(e) => setPriceFilter(e.target.value as PriceFilter)}
                aria-label="Filter by price"
                className="flex-1 h-10 px-3 bg-[#131316] border border-white/12 text-xs text-[#E7E3DA] focus:outline-none focus:border-[#C9A86A]"
              >
                <option value="all">All Prices (NGN)</option>
                <option value="under-100k">Under ₦100,000</option>
                <option value="100k-175k">₦100,000 – ₦175,000</option>
                <option value="above-175k">Above ₦175,000</option>
              </select>
            </div>

            <div className="lg:col-span-2">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                aria-label="Sort products"
                className="w-full h-10 px-3 bg-[#131316] border border-white/12 text-xs text-[#E7E3DA] focus:outline-none focus:border-[#C9A86A]"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="newest">Sort: Newest</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-10 lg:py-14 space-y-6">
        <div className="flex items-center justify-between text-xs text-[#9C978E]">
          <span className="tabular-nums">
            Showing {filteredProducts.length}{' '}
            {filteredProducts.length === 1 ? 'item' : 'items'}
          </span>
          {(selectedCategory !== 'All' ||
            collectionFilter !== 'all' ||
            priceFilter !== 'all' ||
            searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="inline-flex items-center gap-1.5 text-[#C9A86A] hover:text-[#E2C994]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Filters</span>
            </button>
          )}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border border-white/10 bg-[#111114] space-y-4">
            <p className="font-serif text-2xl text-[#F5F2EC]">
              No matching pieces found
            </p>
            <p className="text-sm text-[#8E897F] max-w-md mx-auto">
              Adjust your category, price bracket, or search keyword to explore our full archive.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="h-11 px-6 bg-[#C9A86A] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em]"
            >
              Show All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-6">
            {filteredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* Recently Viewed Strip */}
      {recentlyViewedProducts.length > 0 && (
        <section className="border-t border-white/10 bg-[#0D0D10] py-14">
          <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 space-y-8">
            <div className="space-y-1">
              <p className="text-xs uppercase tracking-[0.18em] text-[#C9A86A]">
                Your Browsing History
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-[#F5F2EC]">
                Recently Viewed
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {recentlyViewedProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
