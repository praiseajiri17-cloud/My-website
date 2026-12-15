/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { useUser } from '@clerk/react';
import { Lock, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { buildConciergeWhatsAppUrl } from '../utils/format';
import { BrandMark } from './BrandMark';

export const Footer: React.FC = () => {
  const { settings } = useStore();
  const { user, isSignedIn } = useUser();
  const isVerifiedAdmin =
    isSignedIn &&
    user?.primaryEmailAddress?.emailAddress?.toLowerCase() === 'praiseajiri17@gmail.com';

  const conciergeUrl = buildConciergeWhatsAppUrl(
    settings.whatsappNumber,
    'Hello SAGE LUXURIES, I would like styling or order assistance.'
  );

  return (
    <footer className="bg-[#070708] border-t border-white/10 text-[#D7D2C8]">
      <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-14 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8">
          {/* Brand Column */}
          <div className="lg:col-span-4 space-y-5">
            <BrandMark variant="full" size="md" />
            <p className="text-sm text-[#9C978E] leading-relaxed max-w-sm">
              {settings.tagline} Curated dress shoes, Chelsea boots, luxury sneakers, resort slides,
              and collector timepieces dispatched nationwide across Nigeria.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[#C9A86A]">
              <a
                href={conciergeUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 hover:text-[#E2C994] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp Concierge</span>
              </a>
              <span aria-hidden="true" className="text-white/20">·</span>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E2C994] transition-colors"
              >
                Instagram
              </a>
              <span aria-hidden="true" className="text-white/20">·</span>
              <a
                href="https://x.com"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-[#E2C994] transition-colors"
              >
                X / Twitter
              </a>
            </div>
          </div>

          {/* Navigation Column */}
          <div className="lg:col-span-2 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F2EC]">
              Collections
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9C978E]">
              <li>
                <Link to="/shop?category=Corporate+Shoes" className="hover:text-[#C9A86A] transition-colors">
                  Corporate Shoes
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Loafers" className="hover:text-[#C9A86A] transition-colors">
                  Loafers
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Sneakers" className="hover:text-[#C9A86A] transition-colors">
                  Sneakers
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Boots" className="hover:text-[#C9A86A] transition-colors">
                  Boots
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Slides+%2F+Palm+Slippers" className="hover:text-[#C9A86A] transition-colors">
                  Slides &amp; Sandals
                </Link>
              </li>
              <li>
                <Link to="/watches" className="hover:text-[#C9A86A] text-[#E2C994] transition-colors">
                  Luxury Watches
                </Link>
              </li>
              <li>
                <Link to="/smartwatches" className="hover:text-[#C9A86A] text-[#E2C994] transition-colors">
                  Smartwatches
                </Link>
              </li>
            </ul>
          </div>

          {/* Client Care Column */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F2EC]">
              Client Care
            </h3>
            <ul className="space-y-2.5 text-sm text-[#9C978E]">
              <li>
                <Link to="/track-order" className="hover:text-[#C9A86A] transition-colors">
                  Track Your Order
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#C9A86A] transition-colors">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-[#C9A86A] transition-colors">
                  Our Craftsmanship
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-[#C9A86A] transition-colors">
                  Sizing & Concierge Inquiry
                </Link>
              </li>
            </ul>
          </div>

          {/* Business Contact Column */}
          <div className="lg:col-span-3 space-y-3">
            <h3 className="font-sans text-xs font-semibold uppercase tracking-[0.16em] text-[#F5F2EC]">
              Benin City Flagship
            </h3>
            <ul className="space-y-3 text-sm text-[#9C978E]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#C9A86A] shrink-0 mt-0.5" />
                <span>{settings.location} · Nationwide Dispatch</span>
              </li>
              <li className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#C9A86A] shrink-0" />
                <a
                  href={conciergeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#C9A86A] transition-colors tabular-nums"
                >
                  WhatsApp: {settings.whatsappNumber}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#C9A86A] shrink-0" />
                <a
                  href={`tel:${settings.customerServicePhone}`}
                  className="hover:text-[#C9A86A] transition-colors tabular-nums"
                >
                  Service: {settings.customerServicePhone}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#C9A86A] shrink-0" />
                <a
                  href={`mailto:${settings.email}`}
                  className="hover:text-[#C9A86A] transition-colors"
                >
                  {settings.email}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#7D786F]">
          <p>© {new Date().getFullYear()} {settings.brandName}. All rights reserved.</p>
          <div className="flex flex-wrap items-center justify-center gap-4">
            <span>Currency: NGN (₦)</span>
            <span aria-hidden="true">·</span>
            <span>Nationwide Nigerian Courier</span>
            {isVerifiedAdmin && (
              <>
                <span aria-hidden="true">·</span>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 border border-[#C9A86A]/35 text-[#E2C994] hover:border-[#C9A86A] hover:bg-[#C9A86A]/10 transition-colors font-medium tracking-wide"
                >
                  <Lock className="w-3 h-3 text-[#C9A86A]" />
                  <span>Admin Access</span>
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
};
