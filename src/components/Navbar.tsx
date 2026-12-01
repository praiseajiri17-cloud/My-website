import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/collections', label: 'Collections' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const { cartItemCount, wishlist, setCartOpen, setSearchOpen } = useStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
          scrolled
            ? 'bg-[#0A0A0B]/95 backdrop-blur-md border-white/10'
            : 'bg-[#0A0A0B]/90 backdrop-blur-sm border-white/8'
        }`}
      >
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 h-16 md:h-20 flex items-center justify-between gap-4 md:gap-8">
          {/* Zone 1: Brand Mark (Single-line, clean, zero descriptor clutter) */}
          <Link
            to="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] shrink-0"
            aria-label="SAGE LUXURIES Home"
          >
            <BrandMark variant="full" size="md" />
          </Link>

          {/* Zone 2: Horizontal Desktop Navigation (5 concise single-line links) */}
          <nav
            className="hidden lg:flex items-center gap-8"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-2 text-sm font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isActive
                      ? 'text-[#C9A86A]'
                      : 'text-[#E7E3DA] hover:text-[#C9A86A]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    <span
                      className={`absolute left-0 right-0 bottom-0 h-[1.5px] bg-[#C9A86A] transition-transform duration-200 origin-left ${
                        isActive ? 'scale-x-100' : 'scale-x-0'
                      }`}
                    />
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Utility Action Group (Search, Wishlist, Shopping Bag + Mobile Menu Trigger) */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="w-11 h-11 inline-flex items-center justify-center text-[#E7E3DA] hover:text-[#C9A86A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
              aria-label="Search catalog"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <Link
              to="/wishlist"
              className="relative w-11 h-11 inline-flex items-center justify-center text-[#E7E3DA] hover:text-[#C9A86A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
              aria-label={`Wishlist (${wishlist.length} items)`}
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {wishlist.length > 0 && (
                <span className="absolute top-2 right-1.5 min-w-[16px] h-4 px-1 bg-[#C9A86A] text-[#0A0A0B] text-[10px] font-semibold tabular-nums flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative h-11 px-2.5 sm:px-3 inline-flex items-center gap-2 text-[#E7E3DA] hover:text-[#C9A86A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
              aria-label={`Shopping bag (${cartItemCount} items)`}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              <span className="text-xs font-mono tabular-nums font-medium">
                {cartItemCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden w-11 h-11 inline-flex items-center justify-center text-[#E7E3DA] hover:text-[#C9A86A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
              aria-label="Open navigation menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Menu */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
          />
          <aside className="relative ml-auto w-full max-w-xs bg-[#0E0E11] border-l border-white/10 h-full flex flex-col justify-between p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-6 border-b border-white/10">
                <BrandMark variant="full" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-11 h-11 -mr-2 inline-flex items-center justify-center text-[#E7E3DA] hover:text-[#C9A86A]"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <nav className="mt-6 flex flex-col divide-y divide-white/8" aria-label="Mobile Navigation">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `py-4 text-base font-medium tracking-wide flex items-center justify-between ${
                        isActive ? 'text-[#C9A86A]' : 'text-[#F5F2EC]'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                  </NavLink>
                ))}
                <Link
                  to="/track-order"
                  className="py-4 text-base font-medium tracking-wide text-[#F5F2EC] hover:text-[#C9A86A]"
                >
                  Track Order
                </Link>
                <Link
                  to="/wishlist"
                  className="py-4 text-base font-medium tracking-wide text-[#F5F2EC] hover:text-[#C9A86A] flex items-center justify-between"
                >
                  <span>Wishlist</span>
                  <span className="text-xs font-mono tabular-nums text-[#C9A86A]">
                    {wishlist.length}
                  </span>
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-white/10 space-y-3">
              <p className="text-xs text-[#9C978E] leading-relaxed">
                Benin City, Edo State, Nigeria
                <br />
                Nationwide Delivery Available
              </p>
              <Link
                to="/shop"
                className="w-full h-11 bg-[#C9A86A] text-[#0A0A0B] text-sm font-semibold flex items-center justify-center tracking-wide hover:bg-[#E2C994] transition-colors"
              >
                Explore Footwear
              </Link>
            </div>
          </aside>
        </div>
      )}
    </>
  );
};
