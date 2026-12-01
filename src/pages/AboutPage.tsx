import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Award, Compass, Layers } from 'lucide-react';
import { IMG_HERO_BOOTS, IMG_HERO_CORPORATE } from '../data/catalog';
import { useStore } from '../context/StoreContext';
import { LuxuryImage } from '../components/LuxuryImage';

export const AboutPage: React.FC = () => {
  const { settings } = useStore();

  return (
    <div className="bg-[#0A0A0B] text-[#F5F2EC]">
      {/* Header */}
      <section className="border-b border-white/10 bg-[#0E0E11]">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-xs uppercase tracking-[0.22em] text-[#C9A86A]">
              The Maison · {settings.location}
            </p>
            <h1 className="font-serif text-4xl sm:text-5xl font-semibold leading-[1.08]">
              {settings.tagline}
            </h1>
            <p className="text-sm sm:text-base text-[#BDB7AB] leading-relaxed">
              Founded in Benin City—a historic seat of West African guild mastery—SAGE LUXURIES
              curates architectural footwear, sculpted boots, resort slides, and collector
              chronographs for individuals who value quiet authority and disciplined proportion.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link
                to="/shop"
                className="h-11 px-6 bg-[#C9A86A] hover:bg-[#E2C994] text-[#0A0A0B] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
              >
                <span>Explore Catalog</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/contact"
                className="h-11 px-6 border border-white/20 hover:border-[#C9A86A] text-xs font-medium uppercase tracking-[0.14em] inline-flex items-center"
              >
                Visit or Contact Atelier
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6 aspect-[16/10] border border-white/10 overflow-hidden">
            <LuxuryImage
              src={IMG_HERO_BOOTS}
              alt="SAGE LUXURIES sculptural leather boots"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Three Craft Pillars */}
      <section className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-16 lg:py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="p-8 bg-[#131316] border border-white/8 space-y-4">
            <Layers className="w-6 h-6 text-[#C9A86A]" strokeWidth={1.5} />
            <h2 className="font-serif text-2xl font-medium">Selected Calfskin &amp; Suede</h2>
            <p className="text-sm text-[#A6A197] leading-relaxed">
              Every hide is inspected for tight fiber density before finishing, ensuring clean
              vamp creasing and rich hand-burnished patina across seasons of wear.
            </p>
          </div>
          <div className="p-8 bg-[#131316] border border-white/8 space-y-4">
            <Award className="w-6 h-6 text-[#C9A86A]" strokeWidth={1.5} />
            <h2 className="font-serif text-2xl font-medium">Curated Horology &amp; Footwear</h2>
            <p className="text-sm text-[#A6A197] leading-relaxed">
              From Balenciaga brogues and Louis Vuitton loafers to integrated-steel PRX
              chronographs, every item passes physical inspection before dispatch.
            </p>
          </div>
          <div className="p-8 bg-[#131316] border border-white/8 space-y-4">
            <Compass className="w-6 h-6 text-[#C9A86A]" strokeWidth={1.5} />
            <h2 className="font-serif text-2xl font-medium">Nationwide Concierge Dispatch</h2>
            <p className="text-sm text-[#A6A197] leading-relaxed">
              From Benin City to Lagos, Abuja, Port Harcourt, and every Nigerian state, every
              order is boxed with white-glove courier tracking.
            </p>
          </div>
        </div>
      </section>

      {/* Secondary Editorial Banner */}
      <section className="bg-[#F6F4EF] text-[#111113] border-t border-black/10">
        <div className="w-full px-4 sm:px-6 lg:px-10 xl:px-14 2xl:px-16 py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 aspect-[16/10] overflow-hidden border border-black/10">
            <LuxuryImage src={IMG_HERO_CORPORATE} alt="Balenciaga Wingtip Brogue Derby" />
          </div>
          <div className="lg:col-span-7 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-[#8E6F36] font-semibold">
              Bespoke Sizing Guidance
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-semibold">
              Need Fit Advice Before Ordering?
            </h2>
            <p className="text-sm sm:text-base text-[#3D3A34] leading-relaxed max-w-xl">
              Our footwear specialists are available directly on WhatsApp and telephone to compare
              last widths, instep volume, and EU sizing across Oxfords, loafers, and sneakers.
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="h-11 px-6 bg-[#111113] hover:bg-[#2A2A30] text-[#F6F4EF] text-xs font-semibold uppercase tracking-[0.14em] inline-flex items-center gap-2 transition-colors"
              >
                <span>Speak with Concierge</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
