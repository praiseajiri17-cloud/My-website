import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useAuth, useUser, SignInButton, UserButton } from '@clerk/react';
import { useStore } from '../context/StoreContext';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/shop', label: 'Shop' },
  { to: '/collections', label: 'Collections' },
  { to: '/watches', label: 'Watches' },
  { to: '/smartwatches', label: 'Smartwatches' },
  { to: '/about', label: 'About Us' },
  { to: '/contact', label: 'Contact' },
];

export const Navbar: React.FC = () => {
  const { cartItemCount, wishlist, setCartOpen, setSearchOpen } = useStore();
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const location = useLocation();

  const primaryEmail = user?.primaryEmailAddress?.emailAddress?.trim().toLowerCase() ?? '';
  const allEmails = user?.emailAddresses?.map((e) => e.emailAddress.trim().toLowerCase()) ?? [];
  const isAdmin = primaryEmail === 'praiseajiri17@gmail.com' || allEmails.includes('praiseajiri17@gmail.com');

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileMenuOpen]);

  return (
    <>
      <header
        className={`sticky top-0 z-40 transition-colors duration-200 border-b ${
          scrolled
            ? 'bg-[#0A0A0B]/95 backdrop-blur-md border-white/10'
            : 'bg-[#0A0A0B]/90 backdrop-blur-sm border-white/8'
        }`}
      >
        <div className="w-full px-3 sm:px-6 lg:px-8 xl:px-10 2xl:px-16 h-16 md:h-20 flex items-center justify-between gap-2 sm:gap-4 xl:gap-6">
          {/* Zone 1: Brand Mark */}
          <Link
            to="/"
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] shrink-0"
            aria-label="SAGE LUXURIES Home"
          >
            <BrandMark variant="full" size="sm" responsiveHeader />
          </Link>

          {/* Zone 2: Horizontal Desktop Navigation (1280px+) */}
          <nav
            className="hidden xl:flex items-center xl:gap-5 2xl:gap-7"
            aria-label="Primary Navigation"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-2 text-[13px] 2xl:text-sm font-medium tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 ${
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

            {isAdmin && (
              <NavLink
                to="/admin"
                className="relative py-2 text-[13px] 2xl:text-sm font-semibold tracking-wide whitespace-nowrap shrink-0 transition-colors duration-150 px-2.5 2xl:px-3 border border-[#C9A86A]/50 bg-[#C9A86A]/10 text-[#E2C994] hover:bg-[#C9A86A]/20"
              >
                Admin Console
              </NavLink>
            )}
          </nav>

          {/* Zone 3: Utility Action Group + Auth + Drawer Trigger */}
          <div className="flex items-center gap-1 sm:gap-1.5 md:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="hidden md:inline-flex w-10 h-10 items-center justify-center text-[#E7E3DA] hover:text-[#C9A86A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
              aria-label="Search catalog"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.6} />
            </button>

            <Link
              to="/wishlist"
              className="hidden md:inline-flex relative w-10 h-10 items-center justify-center text-[#E7E3DA] hover:text-[#C9A86A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
              aria-label={`Wishlist (${wishlist.length} items)`}
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.6} />
              {wishlist.length > 0 && (
                <span className="absolute top-1.5 right-1 min-w-[16px] h-4 px-1 bg-[#C9A86A] text-[#0A0A0B] text-[10px] font-semibold tabular-nums flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative h-10 px-2 sm:px-2.5 inline-flex items-center gap-1.5 text-[#E7E3DA] hover:text-[#C9A86A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] shrink-0"
              aria-label={`Shopping bag (${cartItemCount} items)`}
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.6} />
              <span className="text-xs font-mono tabular-nums font-medium">
                {cartItemCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="xl:hidden w-10 h-10 inline-flex items-center justify-center text-[#E7E3DA] hover:text-[#C9A86A] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A] shrink-0"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation-drawer"
            >
              <Menu className="w-5 h-5" strokeWidth={1.6} />
            </button>

            <div className="flex items-center pl-1.5 sm:pl-2 sm:ml-1 sm:border-l sm:border-white/12 shrink-0">
              {isSignedIn ? (
                <UserButton
                  appearance={{
                    elements: {
                      avatarBox: 'w-8 h-8 ring-1 ring-[#C9A86A]/45',
                    },
                  }}
                />
              ) : (
                <SignInButton mode="modal">
                  <button
                    type="button"
                    className="h-8 sm:h-9 px-2.5 sm:px-3.5 text-[11px] sm:text-xs font-medium text-[#C9A86A] border border-[#C9A86A]/45 hover:bg-[#C9A86A]/15 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
                  >
                    Sign In
                  </button>
                </SignInButton>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Mobile & Laptop (<1280px) Slide-Over Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-navigation-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          className="fixed inset-0 z-50 xl:hidden flex"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative ml-auto w-[min(20rem,88vw)] bg-[#0E0E11] border-l border-white/10 h-full flex flex-col justify-between p-5 sm:p-6 overflow-y-auto">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-white/10">
                <BrandMark variant="full" size="sm" />
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-10 h-10 -mr-2 inline-flex items-center justify-center text-[#E7E3DA] hover:text-[#C9A86A] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
                  aria-label="Close navigation menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setSearchOpen(true);
                }}
                className="mt-5 w-full h-11 px-3.5 border border-white/12 bg-white/[0.03] text-sm text-[#E7E3DA] hover:border-[#C9A86A]/50 hover:text-[#C9A86A] transition-colors flex items-center justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
              >
                <span>Search Catalog</span>
                <Search className="w-4 h-4 text-[#C9A86A]" strokeWidth={1.6} />
              </button>

              <nav className="mt-4 flex flex-col divide-y divide-white/8" aria-label="Mobile Navigation">
                {NAV_LINKS.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    onClick={() => setMobileMenuOpen(false)}
                    className={({ isActive }) =>
                      `py-3.5 text-base font-medium tracking-wide flex items-center justify-between focus-visible:outline-none focus-visible:text-[#C9A86A] ${
                        isActive ? 'text-[#C9A86A]' : 'text-[#F5F2EC]'
                      }`
                    }
                  >
                    <span>{item.label}</span>
                  </NavLink>
                ))}
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="py-3.5 text-base font-semibold tracking-wide text-[#E2C994] flex items-center justify-between focus-visible:outline-none focus-visible:text-[#C9A86A]"
                  >
                    <span>Admin Console</span>
                  </Link>
                )}
                <Link
                  to="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-base font-medium tracking-wide text-[#F5F2EC] hover:text-[#C9A86A] focus-visible:outline-none focus-visible:text-[#C9A86A]"
                >
                  Track Order
                </Link>
                <Link
                  to="/wishlist"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-3.5 text-base font-medium tracking-wide text-[#F5F2EC] hover:text-[#C9A86A] flex items-center justify-between focus-visible:outline-none focus-visible:text-[#C9A86A]"
                >
                  <span>Wishlist</span>
                  <span className="text-xs font-mono tabular-nums text-[#C9A86A]">
                    {wishlist.length}
                  </span>
                </Link>
              </nav>
            </div>

            <div className="pt-6 border-t border-white/10 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-white/8">
                <span className="text-xs uppercase tracking-wider text-[#9C978E]">Client Account</span>
                {isSignedIn ? (
                  <UserButton
                    appearance={{
                      elements: {
                        avatarBox: 'w-8 h-8 ring-1 ring-[#C9A86A]/45',
                      },
                    }}
                  />
                ) : (
                  <SignInButton mode="modal">
                    <button
                      type="button"
                      onClick={() => setTimeout(() => setMobileMenuOpen(false), 0)}
                      className="h-9 px-4 text-xs font-semibold text-[#C9A86A] border border-[#C9A86A]/40 hover:bg-[#C9A86A]/15 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
                    >
                      Sign In
                    </button>
                  </SignInButton>
                )}
              </div>
              <p className="text-xs text-[#9C978E] leading-relaxed">
                Benin City, Edo State, Nigeria
                <br />
                Nationwide Delivery Available
              </p>
              <Link
                to="/shop"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full h-11 bg-[#C9A86A] text-[#0A0A0B] text-sm font-semibold flex items-center justify-center tracking-wide hover:bg-[#E2C994] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9A86A]"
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
