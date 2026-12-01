import assetManifestData from './assetManifest.json';
import {
  AssetManifestRecord,
  CategoryMeta,
  Coupon,
  Order,
  Product,
  ProductCategory,
  ProductReview,
  ProductSizeStock,
  StoreSettings,
  WatchSpecifications,
} from '../types/store';

export const ASSET_MANIFEST: AssetManifestRecord[] =
  assetManifestData as AssetManifestRecord[];

// Curated Owner Photography Constants (All sourced from /public/assets/aistudio/)
export const IMG_HERO_CORPORATE = '/assets/aistudio/IMG-20251018-WA0113_2__da23abfd.jpg';
export const IMG_HERO_WATCHES = '/assets/aistudio/IMG-20251004-WA0087_ac260091.jpg';
export const IMG_HERO_BOOTS = '/assets/aistudio/IMG-20261128-WA0049_67d57553.jpg';
export const IMG_HERO_LOAFERS = '/assets/aistudio/IMG-20251018-WA0117_6ae07acf.jpg';
export const IMG_HERO_SNEAKERS = '/assets/aistudio/IMG-20261128-WA0015_0fb04ea5.jpg';
export const IMG_HERO_CASUAL = '/assets/aistudio/IMG-20251018-WA0121_11e47492.jpg';
export const IMG_HERO_SLIDES = '/assets/aistudio/IMG-20251007-WA0144_e2b0ab5a.jpg';
export const IMG_HERO_SANDALS = '/assets/aistudio/IMG-20261128-WA0053_84fe68ba.jpg';
export const IMG_HERO_ATELIER = '/assets/aistudio/IMG-20251004-WA0090_1ff5a24e.jpg';

export const STUDIO_MEDIA_PRESETS = [
  { label: 'Wingtip Brogue Derby', url: IMG_HERO_CORPORATE },
  { label: 'PRX Gold Chronograph', url: IMG_HERO_WATCHES },
  { label: 'LV Cage-Toe Lug Boot', url: IMG_HERO_BOOTS },
  { label: 'LV Monogram Gold-Bit Loafer', url: IMG_HERO_LOAFERS },
  { label: 'G&Z Sculpted Sneaker', url: IMG_HERO_SNEAKERS },
  { label: 'Umber Suede Derby', url: IMG_HERO_CASUAL },
  { label: 'Gucci Web Lug Slide', url: IMG_HERO_SLIDES },
  { label: 'Woven Fisherman Sandal', url: IMG_HERO_SANDALS },
];

export const DEFAULT_SETTINGS: StoreSettings = {
  brandName: 'SAGE LUXURIES',
  tagline: 'The Standard of Sophistication.',
  whatsappNumber: '+2349025441474',
  customerServicePhone: '+2349136402149',
  email: 'talktosage001@gmail.com',
  location: 'Benin City, Edo State, Nigeria',
  currencySymbol: '₦',
  fixedDeliveryFee: 7500,
  freeDeliveryThreshold: 250000,
  enableFreeDeliveryThreshold: false,
};

export const CATEGORIES_META: CategoryMeta[] = [
  {
    name: 'Corporate Shoes',
    slug: 'corporate-shoes',
    headline: 'Boardroom Authority',
    description:
      'Polished wingtip brogues and structured executive leather silhouettes balanced for ceremonial and diplomatic poise.',
    image: IMG_HERO_CORPORATE,
  },
  {
    name: 'Casual Shoes',
    slug: 'casual-shoes',
    headline: 'Architectural Off-Duty',
    description:
      'Chunky open-lace suede Derbies, quilted patent silhouettes, and relaxed weekend craftsmanship.',
    image: IMG_HERO_CASUAL,
  },
  {
    name: 'Sneakers',
    slug: 'sneakers',
    headline: 'Sculpted Street Luxury',
    description:
      'Court icons, distressed brushstroke runners, and multi-panel suede platforms built for statement comfort.',
    image: IMG_HERO_SNEAKERS,
  },
  {
    name: 'Loafers',
    slug: 'loafers',
    headline: 'Effortless Distinction',
    description:
      'Monogram jacquard bit loafers, glossy patent penny profiles, and hand-stitched nubuck driving moccasins.',
    image: IMG_HERO_LOAFERS,
  },
  {
    name: 'Boots',
    slug: 'boots',
    headline: 'Command & Structure',
    description:
      'Burnished calfskin Chelsea boots, side-zip dress boots, waterproof 6-inch nubucks, and sculptural lug silhouettes.',
    image: IMG_HERO_BOOTS,
  },
  {
    name: 'Slides / Palm Slippers',
    slug: 'slides-palm-slippers',
    headline: 'Resort & Lounge Ease',
    description:
      'Contoured designer leather straps, embossed H-cutout palm slippers, and thick architectural platform slides.',
    image: IMG_HERO_SLIDES,
  },
  {
    name: 'Sandals',
    slug: 'sandals',
    headline: 'Warm-Climate Poise',
    description:
      'Caged woven-leather fisherman silhouettes and suede double-buckle sandals grounded on sculpted soles.',
    image: IMG_HERO_SANDALS,
  },
  {
    name: 'Watches',
    slug: 'watches',
    headline: 'Horology & Precision',
    description:
      'Integrated-bracelet chronographs, fluted dress calibres, and square cushion collector timepieces.',
    image: IMG_HERO_WATCHES,
  },
  {
    name: 'Smartwatches',
    slug: 'smartwatches',
    headline: 'Connected Wearables',
    description:
      'AMOLED smartwatches and multi-strap collector kits engineered with wireless charging and seamless mobile connectivity.',
    image: '/assets/aistudio/IMG-20251030-WA0080_877ebd6a.jpg',
  },
  {
    name: 'Other Accessories',
    slug: 'other-accessories',
    headline: 'Atelier Essentials',
    description:
      'Curated wristwear pairings, collector gift editions, and wardrobe care companions.',
    image: '/assets/aistudio/IMG-20261104-WA0038_889d5b9e.jpg',
  },
];

interface CuratedProductMeta {
  sku: string;
  name: string;
  brand: string;
  price: number;
  compareAtPrice?: number;
  material: string;
  soleType: string;
  colorway: string;
  description: string;
  craftsmanshipNotes: string[];
  watchSpecs?: WatchSpecifications;
  isNewArrival?: boolean;
  isBestSeller?: boolean;
  sizes?: ProductSizeStock[];
  stock?: number;
}

const FOOTWEAR_SIZES_FULL: ProductSizeStock[] = [
  { size: 38, stock: 2 },
  { size: 39, stock: 3 },
  { size: 40, stock: 5 },
  { size: 41, stock: 6 },
  { size: 42, stock: 7 },
  { size: 43, stock: 6 },
  { size: 44, stock: 4 },
  { size: 45, stock: 3 },
  { size: 46, stock: 2 },
];

const SLIDE_SIZES: ProductSizeStock[] = [
  { size: 38, stock: 3 },
  { size: 39, stock: 4 },
  { size: 40, stock: 6 },
  { size: 41, stock: 6 },
  { size: 42, stock: 8 },
  { size: 43, stock: 6 },
  { size: 44, stock: 5 },
  { size: 45, stock: 3 },
];

const WATCH_SIZES: ProductSizeStock[] = [
  { size: 40, stock: 5 },
  { size: 42, stock: 4 },
];

const PRODUCT_METADATA: Record<string, CuratedProductMeta> = {
  // WATCHES
  'sl-wat-001': {
    sku: 'SL-WAT-001',
    name: 'Tissot 1853 PRX Chronograph — Silver Panda',
    brand: 'TISSOT',
    price: 265000,
    compareAtPrice: 295000,
    material: '316L Brushed Stainless Steel',
    soleType: 'Integrated Tapered Steel Bracelet',
    colorway: 'Silver White / Black Panda Subdials',
    description:
      'Tonneau-shaped brushed stainless steel case with contrasting matte-black tri-compax chronograph registers and date window.',
    craftsmanshipNotes: [
      'Vertically brushed 316L steel case with polished bezel',
      'High-contrast panda chronograph dial with 24-hour & seconds counters',
      'Integrated quick-release butterfly clasp bracelet',
    ],
    isBestSeller: true,
    sizes: WATCH_SIZES,
  },
  'sl-wat-002': {
    sku: 'SL-WAT-002',
    name: 'Tissot 1853 PRX Chronograph — Emerald Green',
    brand: 'TISSOT',
    price: 265000,
    material: '316L Brushed Stainless Steel',
    soleType: 'Integrated Tapered Steel Bracelet',
    colorway: 'Emerald Sunburst / Silver Subdials',
    description:
      'Rich emerald-green dial paired with contrasting sunburst silver chronograph registers in the iconic integrated PRX architecture.',
    craftsmanshipNotes: [
      'Deep emerald lacquer dial with recessed silver counters',
      'Faceted baton indices with luminous accents',
      'Integrated satin-finished bracelet',
    ],
    isNewArrival: true,
    sizes: WATCH_SIZES,
  },
  'sl-wat-003': {
    sku: 'SL-WAT-003',
    name: 'Tissot 1853 PRX Chronograph — Champagne Gold Slate',
    brand: 'TISSOT',
    price: 285000,
    compareAtPrice: 315000,
    material: 'Champagne Gold-Tone 316L Steel',
    soleType: 'Integrated Gold-Tone Bracelet',
    colorway: 'Champagne Gold / Charcoal Slate',
    description:
      'Warm brushed gold-tone integrated bracelet chronograph housing a deep charcoal dial and tonal champagne subdials.',
    craftsmanshipNotes: [
      'Brushed champagne-gold PVD case and bezel',
      'Charcoal slate dial with matching gold baton markers',
      'Precision chronograph pushers & signed crown',
    ],
    isBestSeller: true,
    isNewArrival: true,
    sizes: WATCH_SIZES,
  },
  'sl-wat-004': {
    sku: 'SL-WAT-004',
    name: 'Tissot 1853 PRX Chronograph — Royal Blue',
    brand: 'TISSOT',
    price: 265000,
    material: '316L Brushed Stainless Steel',
    soleType: 'Integrated Tapered Steel Bracelet',
    colorway: 'Royal Marine Blue / Silver',
    description:
      'Deep cobalt-blue chronograph dial balanced with silver tri-compax registers inside a crisp tonneau steel case.',
    craftsmanshipNotes: [
      'Marine blue dial with recessed silver registers',
      'Sapphire-grade crystal clarity',
      'Articulated 316L brushed steel links',
    ],
    sizes: WATCH_SIZES,
  },
  'sl-wat-005': {
    sku: 'SL-WAT-005',
    name: 'Tissot 1853 PRX Chronograph — Obsidian Black',
    brand: 'TISSOT',
    price: 265000,
    material: '316L Brushed Stainless Steel',
    soleType: 'Integrated Tapered Steel Bracelet',
    colorway: 'Obsidian Black / Gunmetal Subdials',
    description:
      'Stealth monochrome obsidian dial accented with brushed gunmetal subdials for tailored evening and boardroom wear.',
    craftsmanshipNotes: [
      'Matte obsidian dial with tonal gunmetal chronograph counters',
      'Rectangular pump pushers & 4:30 date aperture',
      'Seamless case-to-bracelet integration',
    ],
    sizes: WATCH_SIZES,
  },
  'sl-wat-006': {
    sku: 'SL-WAT-006',
    name: 'Tissot 1853 PRX Chronograph — Gold Panda',
    brand: 'TISSOT',
    price: 285000,
    material: 'Champagne Gold-Tone 316L Steel',
    soleType: 'Integrated Gold-Tone Bracelet',
    colorway: 'Champagne Gold / Ivory White Panda',
    description:
      'Champagne gold integrated bracelet paired with a luminous white panda dial and obsidian black chronograph counters.',
    craftsmanshipNotes: [
      'Champagne gold brushed case & integrated bracelet',
      'Crisp white dial with dark contrast panda subdials',
      'Engraved case & butterfly deployant clasp',
    ],
    isBestSeller: true,
    sizes: WATCH_SIZES,
  },
  'sl-wat-007': {
    sku: 'SL-WAT-007',
    name: 'Reward VIP Square Skeleton Chronograph — Gold / Navy',
    brand: 'REWARD VIP',
    price: 118000,
    material: 'Gold-Tone Alloy Case / Silicone',
    soleType: 'Ribbed Navy Rubber Strap',
    colorway: 'Rose-Champagne Gold / Midnight Navy',
    description:
      'Architectural square cushion case featuring an open-worked multi-dial navy display and sculpted navy sport strap.',
    craftsmanshipNotes: [
      'Bevelled square case with exposed dial bridges',
      'Multi-function sub-registers with luminous hands',
      'Supple ribbed navy elastomer strap',
    ],
    isNewArrival: true,
    sizes: [{ size: 42, stock: 6 }],
  },
  'sl-wat-012': {
    sku: 'SL-WAT-012',
    name: 'Invicta Reserve Bolt Chronograph — Gold / Cobalt',
    brand: 'INVICTA',
    price: 165000,
    material: 'Gold-Tone Stainless Steel',
    soleType: 'Heavy-Link Steel Bracelet',
    colorway: '24K Gold-Tone / Cobalt Blue',
    description:
      'Commanding oversized chronograph featuring a textured cobalt dial, tachymeter bezel, and heavy solid-link gold bracelet.',
    craftsmanshipNotes: [
      'Signature oversized Reserve crown guard and pushers',
      'Sunburst cobalt dial with tri-compax subdials',
      'Solid-link fold-over safety clasp',
    ],
    sizes: [{ size: 46, stock: 3 }],
  },
  'sl-wat-013': {
    sku: 'SL-WAT-013',
    name: 'Invicta Reserve Bolt Chronograph — Steel / Deep Navy',
    brand: 'INVICTA',
    price: 158000,
    material: 'Brushed Stainless Steel',
    soleType: 'Heavy-Link Steel Bracelet',
    colorway: 'Brushed Steel / Deep Navy / Crimson Accent',
    description:
      'Heavy-gauge stainless steel chronograph with deep navy registers and signature red-tipped chrono sweep hand.',
    craftsmanshipNotes: [
      'Multi-layered silver-and-navy dial architecture',
      'Screw-down style crown protectors',
      'Brushed & polished steel link construction',
    ],
    sizes: [{ size: 46, stock: 4 }],
  },
  'sl-wat-014': {
    sku: 'SL-WAT-014',
    name: 'Casio G-Shock GA-Series — Electric Cobalt',
    brand: 'CASIO G-SHOCK',
    price: 95000,
    material: 'Shock-Resistant Matte Resin',
    soleType: 'Integrated Cobalt Resin Band',
    colorway: 'Electric Cobalt Blue / Metallic Silver',
    description:
      'Shock-resistant analog-digital G-Shock silhouette in matte electric blue resin with digital twin-window readout.',
    craftsmanshipNotes: [
      'Shock-resistant reinforced resin housing',
      'Dual analog hands & digital stopwatch/world-time LCD',
      '200M water-resistance styling',
    ],
    sizes: [{ size: 0, stock: 7 }],
  },
  'sl-wat-048': {
    sku: 'SL-WAT-048',
    name: '10 Series Smartwatch Collector Kit — Silver (7 Straps)',
    brand: 'SAGE CURATED',
    price: 88000,
    material: 'Brushed Silver Alloy Chassis',
    soleType: '7 Interchangeable Bands Included',
    colorway: 'Silver Titanium-Tone / Multi-Strap Kit',
    description:
      'Complete wearable collector box featuring an edge-to-edge AMOLED display smartwatch paired with seven leather, fluoroelastomer, and braided straps.',
    craftsmanshipNotes: [
      'Includes Milanese, Alpine, Ocean, & Sport loop strap assortment',
      'Rotating digital crown & wireless charging puck',
      'Bluetooth calling & fitness telemetry',
    ],
    watchSpecs: {
      model: 'Series 10 Collector Edition',
      displayType: 'Edge-to-Edge AMOLED Always-On Display',
      caseMaterial: 'Brushed Silver Alloy Chassis',
      strapMaterial: '7 Interchangeable Bands (Milanese, Alpine & Fluoroelastomer)',
      batteryInfo: 'Multi-day standby · Magnetic wireless charging puck included',
    },
    isNewArrival: true,
    sizes: [],
    stock: 8,
  },
  'sl-wat-049': {
    sku: 'SL-WAT-049',
    name: '10 Series Smartwatch Collector Kit — Obsidian (7 Straps)',
    brand: 'SAGE CURATED',
    price: 88000,
    material: 'Matte Obsidian Alloy Chassis',
    soleType: '7 Interchangeable Bands Included',
    colorway: 'Obsidian Black / Multi-Strap Kit',
    description:
      'Obsidian black smartwatch paired with seven curated replacement straps for effortless transitions from gym to dinner.',
    craftsmanshipNotes: [
      'Curated 7-strap quick-release system inside gift tray',
      'AMOLED touchscreen with always-on watch faces',
      'Includes magnetic charging cradle',
    ],
    watchSpecs: {
      model: 'Series 10 Obsidian Collector Edition',
      displayType: 'AMOLED Touchscreen Display',
      caseMaterial: 'Matte Obsidian Alloy Chassis',
      strapMaterial: '7 Quick-Release Collector Straps',
      batteryInfo: 'Multi-day standby · Magnetic charging cradle included',
    },
    sizes: [],
    stock: 7,
  },
  'sl-wat-050': {
    sku: 'SL-WAT-050',
    name: 'Citizen Integrated Bracelet — Emerald Gradient',
    brand: 'CITIZEN',
    price: 148000,
    material: 'Stainless Steel',
    soleType: 'Jubilee-Center Integrated Steel',
    colorway: 'Brushed Steel / Emerald Gradient',
    description:
      'Sleek 1970s-inspired integrated bracelet timepiece showcasing a rich emerald fumé sunburst dial and 4 o’clock recessed crown.',
    craftsmanshipNotes: [
      'Emerald fumé sunburst dial with applied luminous batons',
      'Magnified date aperture at 3 o’clock',
      'Concealed recessed crown for clean profile',
    ],
    isBestSeller: true,
    sizes: WATCH_SIZES,
  },
  'sl-wat-051': {
    sku: 'SL-WAT-051',
    name: 'Citizen Exhibition Caseback Reference (Verification Required)',
    brand: 'CITIZEN',
    price: 155000,
    material: 'Stainless Steel / Mineral Exhibition Back',
    soleType: 'Integrated Steel Bracelet',
    colorway: 'Silver Steel / Automatic Rotor View',
    description:
      'Detailed exhibition caseback displaying mechanical automatic rotor assembly. Held in review queue to verify pairing against Citizen Quartz dial references.',
    craftsmanshipNotes: [
      'Transparent screwed exhibition caseback',
      'Pending movement verification by atelier horologist',
    ],
    sizes: WATCH_SIZES,
  },
  'sl-wat-052': {
    sku: 'SL-WAT-052',
    name: 'Citizen Integrated Bracelet — Silver Sunburst',
    brand: 'CITIZEN',
    price: 148000,
    material: 'Stainless Steel',
    soleType: 'Integrated Steel Bracelet',
    colorway: 'Brushed Steel / Glacier Silver',
    description:
      'Refined monochrome steel timepiece featuring a radial silver sunburst dial, cyclops date lens, and slim integrated links.',
    craftsmanshipNotes: [
      'Crisp radial silver sunburst dial',
      'Recessed 4 o’clock crown & magnified date window',
      'Brushed outer links with polished bevels',
    ],
    sizes: WATCH_SIZES,
  },
  'sl-wat-053': {
    sku: 'SL-WAT-053',
    name: 'Citizen Integrated Bracelet — Champagne Gold / Charcoal',
    brand: 'CITIZEN',
    price: 162000,
    material: 'Gold-Tone Stainless Steel',
    soleType: 'Integrated Gold-Tone Bracelet',
    colorway: 'Champagne Gold / Deep Charcoal',
    description:
      'Full gold-tone integrated steel dress watch anchored by a deep charcoal gradient dial and warm champagne hands.',
    craftsmanshipNotes: [
      'Brushed & polished gold-tone integrated bracelet',
      'Smoked charcoal dial with luminous baton markers',
      'Magnified date display at 3 o’clock',
    ],
    sizes: WATCH_SIZES,
  },
  'sl-wat-055': {
    sku: 'SL-WAT-055',
    name: 'Rick Minimalist Matte Steel Timepiece — Obsidian',
    brand: 'RICK',
    price: 78000,
    material: 'Matte Black Coated Steel',
    soleType: 'Black Oyster-Link Bracelet',
    colorway: 'Stealth Matte Black / Gold Indices',
    description:
      'Ultra-clean minimalist black dress watch housed in a presentation box with guarantee card and date complication.',
    craftsmanshipNotes: [
      'All-black PVD brushed case and bracelet',
      'Minimalist dial with 3 o’clock date window',
      'Presented in signature black gift box',
    ],
    sizes: WATCH_SIZES,
  },
  'sl-wat-056': {
    sku: 'SL-WAT-056',
    name: 'Poedagar Fluted Datejust — Emerald Teal',
    brand: 'POEDAGAR',
    price: 82000,
    material: '316L Stainless Steel',
    soleType: '5-Link Jubilee Steel Bracelet',
    colorway: 'Polished Steel / Emerald Teal',
    description:
      'Classic fluted-bezel dress watch finished with a luminous emerald-teal sunburst dial and full day-date display.',
    craftsmanshipNotes: [
      'Diamond-cut fluted bezel',
      'Day-of-week & magnified date windows',
      '5-row brushed and polished Jubilee bracelet',
    ],
    sizes: WATCH_SIZES,
  },
  'sl-wat-057': {
    sku: 'SL-WAT-057',
    name: 'Poedagar Navy Datejust + Tennis Bracelet Gift Set',
    brand: 'POEDAGAR',
    price: 96000,
    material: 'Stainless Steel / Zirconia Tennis Bracelet',
    soleType: 'Jubilee Bracelet + Gift Bracelet',
    colorway: 'Midnight Navy / Steel',
    description:
      'Midnight navy sunburst dress watch boxed with a matching crystal tennis bracelet. Held in review queue to verify bundle pricing.',
    craftsmanshipNotes: [
      'Includes matching gift box & crystal bracelet',
      'Requires final Admin bundle confirmation',
    ],
    sizes: WATCH_SIZES,
  },
  'sl-wat-058': {
    sku: 'SL-WAT-058',
    name: 'Poedagar Fluted Datejust — Silver Sunburst',
    brand: 'POEDAGAR',
    price: 82000,
    material: '316L Stainless Steel',
    soleType: '5-Link Jubilee Steel Bracelet',
    colorway: 'Polished Steel / Silver Sunburst',
    description:
      'Timeless dress watch featuring a silver sunburst dial, fluted bezel, and refined Jubilee steel bracelet.',
    craftsmanshipNotes: [
      'Fluted metallic bezel & applied indices',
      'Day and date windows in high-legibility layout',
      'Concealed folding crownclasp',
    ],
    sizes: WATCH_SIZES,
  },

  // CORPORATE SHOES
  'sl-crp-023': {
    sku: 'SL-CRP-023',
    name: 'Balenciaga Wingtip Brogue Leather Derby',
    brand: 'BALENCIAGA',
    price: 195000,
    compareAtPrice: 220000,
    material: 'Polished Full-Grain Box Calfskin',
    soleType: 'Architectural Heavy Lug Outsole',
    colorway: 'Obsidian Black',
    description:
      'Open-lacing executive wingtip brogue Derby sculpted in glossy black box calfskin, fitted with cedar & brass lasts for immaculate creasing.',
    craftsmanshipNotes: [
      'Traditional punched wingtip brogueing across toe cap',
      'Open-lacing 5-eyelet Derby construction',
      'Substantial welt and high-traction architectural outsole',
    ],
    isBestSeller: true,
    isNewArrival: true,
  },

  // CASUAL SHOES
  'sl-cas-022': {
    sku: 'SL-CAS-022',
    name: 'Balenciaga Plain-Toe Platform Derby',
    brand: 'BALENCIAGA',
    price: 185000,
    material: 'Smooth Calfskin Leather',
    soleType: 'Signature Embossed Bumper Rubber Sole',
    colorway: 'Matte Obsidian Black',
    description:
      'Clean open-lacing plain-toe Derby anchored on a sculptural Balenciaga bumper rubber platform outsole.',
    craftsmanshipNotes: [
      'Smooth unadorned box-calf vamp',
      'Open-lacing Derby quarters with tonal eyelets',
      'Oversized protective mudguard & treaded rubber outsole',
    ],
  },
  'sl-cas-024': {
    sku: 'SL-CAS-024',
    name: 'Quilted Patent Platform Derby',
    brand: 'BOTTEGA CURATED',
    price: 182000,
    material: 'Diamond-Quilted Gloss Patent Leather',
    soleType: 'Chunky Sculpted Platform Outsole',
    colorway: 'Mirror Obsidian Black',
    description:
      'Open-lace chunky platform Derby crafted in diamond-quilted glossy patent leather for elevated evening tailoring.',
    craftsmanshipNotes: [
      'Geometric diamond-stitched patent calfskin quarters',
      'Two-angle studio archive (3/4 profile & overhead last)',
      'Heavy-gauge sculpted black platform sole',
    ],
    isNewArrival: true,
  },
  'sl-cas-029': {
    sku: 'SL-CAS-029',
    name: 'Chrome Hearts Gold-Dubrae Chunky Derby',
    brand: 'CHROME HEARTS',
    price: 215000,
    material: 'Full-Grain Pebbled Leather',
    soleType: 'Stacked Lugged Rubber Outsole',
    colorway: 'Obsidian / Antique Gold Hardware',
    description:
      'Heavy-set open-lacing black leather Derby distinguished by signature antique gold filigree lace dubrae hardware.',
    craftsmanshipNotes: [
      'Custom-cast gold-tone filigree cross lace plaque',
      'Open-lacing Derby structure with waxed round laces',
      'Stacked storm-welt commando sole',
    ],
    isBestSeller: true,
  },
  'sl-cas-030': {
    sku: 'SL-CAS-030',
    name: 'Naked Wolfe Square-Toe Suede Derby — Umber Brown',
    brand: 'NAKED WOLFE',
    price: 175000,
    material: 'Brushed Reverse Calf Suede',
    soleType: 'Architectural Square-Toe Platform Sole',
    colorway: 'Umber Chestnut Suede',
    description:
      'Architectural chisel-square-toe open-lace Derby crafted in plush umber suede with contrast stitched storm welt.',
    craftsmanshipNotes: [
      'Supple umber suede with double-row vamp stitching',
      'Square-toe platform geometry',
      'Contrast tan welt detail & traction outsole',
    ],
    isNewArrival: true,
  },
  'sl-cas-031': {
    sku: 'SL-CAS-031',
    name: 'Naked Wolfe Suede Derby — Dual Colorway Showcase',
    brand: 'NAKED WOLFE',
    price: 175000,
    material: 'Brushed Reverse Calf Suede',
    soleType: 'Architectural Platform Sole',
    colorway: 'Umber Brown & Obsidian Black (Dual Photo)',
    description:
      'Showcase image featuring both Brown and Black suede Derbies side-by-side. Held in Admin Review Queue in favor of single-colorway listings.',
    craftsmanshipNotes: ['Multi-colorway reference frame requiring single-SKU split'],
  },
  'sl-cas-032': {
    sku: 'SL-CAS-032',
    name: 'Naked Wolfe Square-Toe Suede Derby — Obsidian Black',
    brand: 'NAKED WOLFE',
    price: 175000,
    material: 'Brushed Reverse Calf Suede',
    soleType: 'Architectural Square-Toe Platform Sole',
    colorway: 'Obsidian Black Suede',
    description:
      'Deep obsidian suede open-lacing Derby balanced on a bold chiselled square-toe platform outsole.',
    craftsmanshipNotes: [
      'Velvety black suede upper with subtle contrast stitching',
      'Open-lacing Derby closure for adjustable instep comfort',
      'Durable platform rubber sole',
    ],
  },
  'sl-cas-054': {
    sku: 'SL-CAS-054',
    name: 'Minimalist Matte Side-Zip Platform Shoe',
    brand: 'ATELIER CURATED',
    price: 168000,
    material: 'Matte Smooth Calfskin',
    soleType: 'Elevated Platform Rubber Sole',
    colorway: 'Matte Obsidian Black',
    description:
      'Laceless clean-vamp leather platform shoe secured with an inner side zipper. Held in Review Queue to confirm Casual vs Corporate placement.',
    craftsmanshipNotes: [
      'Clean unadorned vamp with side-zip entry (not a loafer)',
      'Sculpted high-wall platform sole',
    ],
  },
  'sl-cas-060': {
    sku: 'SL-CAS-060',
    name: 'Marni Ponyhair Sabot Mule — Obsidian Black',
    brand: 'MARNI',
    price: 145000,
    material: 'Textured Black Calf-Hair / Ponyhair',
    soleType: 'Contoured Leather-Trimmed Footbed',
    colorway: 'Obsidian Black',
    description:
      'Closed-toe slip-on sabot mule crafted in lustrous black ponyhair. Held in Admin Review Queue to verify Casual Shoes vs Slides categorization.',
    craftsmanshipNotes: [
      'Closed-toe slip-on sabot mule construction',
      'Tactile brushed ponyhair upper',
    ],
  },

  // LOAFERS
  'sl-lof-026': {
    sku: 'SL-LOF-026',
    name: 'Louis Vuitton Monogram Gold-Bit Lug Loafer',
    brand: 'LOUIS VUITTON',
    price: 198000,
    compareAtPrice: 225000,
    material: 'Box Calfskin & Monogram Jacquard Knit',
    soleType: 'Chunky Commando Lug Outsole',
    colorway: 'Obsidian Black / Champagne Gold Bit',
    description:
      'Laceless slip-on loafer pairing smooth black calfskin with woven tonal monogram jacquard, crowned by a brushed gold LV keeper bar.',
    craftsmanshipNotes: [
      'Hand-stitched raised apron toe seam',
      'Signature gold LV emblem bar across tongue',
      'Deep-cleated lightweight lug outsole',
    ],
    isBestSeller: true,
    isNewArrival: true,
  },
  'sl-lof-027': {
    sku: 'SL-LOF-027',
    name: 'Fendi Matte FF Monogram Lug Loafer',
    brand: 'FENDI',
    price: 192000,
    material: 'Calfskin & Woven FF Jacquard',
    soleType: 'Micro-Cleated Lug Rubber Sole',
    colorway: 'Triple Obsidian Black',
    description:
      'Stealth all-black Fendi monogram slip-on loafer detailed with a tonal matte-black Baguette FF strap buckle and sculptural treaded outsole.',
    craftsmanshipNotes: [
      'Dual-angle catalog photography (3/4 & lateral lug profile)',
      'Matte-black FF Baguette metal saddle clasp',
      'Textured jacquard vamp framed in smooth calfskin',
    ],
    isBestSeller: true,
  },
  'sl-lof-033': {
    sku: 'SL-LOF-033',
    name: 'Salvatore Ferragamo Embossed Gancini Lug Loafer',
    brand: 'SALVATORE FERRAGAMO',
    price: 188000,
    material: 'Glazed Black Embossed Calfskin',
    soleType: 'Stepped Lug Sole',
    colorway: 'Gloss Obsidian Black',
    description:
      'Laceless slip-on penny loafer in gleaming embossed Gancini calfskin set atop a structured commando outsole.',
    craftsmanshipNotes: [
      'All-over Gancini monogram debossed vamp',
      'Glazed Italian calfskin sheen',
      'Raised moccasin toe apron stitching',
    ],
  },
  'sl-lof-076': {
    sku: 'SL-LOF-076',
    name: 'Suede Apron Moccasin Tie Loafer — Saffron',
    brand: 'SAGE LUXURIES',
    price: 132000,
    material: 'Velvety Split Calf Suede',
    soleType: 'Contrast Ivory Cup Sole',
    colorway: 'Saffron Mustard / Ivory',
    description:
      'Vibrant saffron-yellow suede slip-on moccasin loafer finished with decorative metallic ring tie hardware and cushioned cream cupsole.',
    craftsmanshipNotes: [
      'Hand-whipstitched moccasin apron seam',
      'Gunmetal-and-gold tie ring detail',
      'Contrast ivory lightweight comfort outsole',
    ],
    isNewArrival: true,
  },
  'sl-lof-077': {
    sku: 'SL-LOF-077',
    name: 'Suede Apron Moccasin Tie Loafer — Sage Green',
    brand: 'SAGE LUXURIES',
    price: 132000,
    material: 'Velvety Split Calf Suede',
    soleType: 'Contrast Cream Cup Sole',
    colorway: 'Signature Sage Olive / Champagne Gold',
    description:
      'House-signature sage olive suede moccasin slip-on loafer accented with warm champagne gold hardware rings and hand-stitched apron.',
    craftsmanshipNotes: [
      'House-exclusive Sage Olive suede finish',
      'Whipstitched apron & gold ring saddle accent',
      'Flexible cream rubber cupsole',
    ],
    isBestSeller: true,
  },
  'sl-lof-089': {
    sku: 'SL-LOF-089',
    name: 'Clarks Nubuck Penny Driving Loafer — Matte Black',
    brand: 'CLARKS',
    price: 125000,
    material: 'Matte Charcoal-Black Nubuck',
    soleType: 'Segmented Pebble Driving Outsole',
    colorway: 'Matte Obsidian',
    description:
      'Supple unlined driving moccasin penny loafer in velvety matte black nubuck with full pebble-pod traction heel and sole.',
    craftsmanshipNotes: [
      'Traditional hand-sewn moccasin apron',
      'Stamped Clarks saddle & heel wrap',
      'Segmented rubber driving pods for all-day grip',
    ],
  },
  'sl-lof-090': {
    sku: 'SL-LOF-090',
    name: 'Sebago Suede Penny Driving Loafer — Charcoal Slate',
    brand: 'SEBAGO',
    price: 128000,
    material: 'Water-Resistant Brushed Suede',
    soleType: 'Sebago 1946 Grip Driving Sole',
    colorway: 'Charcoal Slate Grey',
    description:
      'Heritage-inspired Sebago driving penny loafer in cool slate-charcoal suede resting on a multi-zone non-slip tread sole.',
    craftsmanshipNotes: [
      'Contrast hand-stitched beefroll penny saddle',
      'Sebago 1946 branded multi-zone outsole',
      'Breathable leather-trimmed collar',
    ],
  },
  'sl-lof-091': {
    sku: 'SL-LOF-091',
    name: 'Clarks Leather Penny Driving Loafer — Espresso',
    brand: 'CLARKS',
    price: 125000,
    material: 'Oil-Tanned Smooth Leather',
    soleType: 'Segmented Clarks Rubber Outsole',
    colorway: 'Rich Espresso Brown',
    description:
      'Classic espresso-brown smooth leather driving moccasin loafer crafted for travel, warm afternoons, and effortless weekend tailoring.',
    craftsmanshipNotes: [
      'Supple oil-tanned espresso leather upper',
      'Contrast stitched moc-toe apron',
      'Dual-pad Clarks articulated traction sole',
    ],
  },
  'sl-lof-104': {
    sku: 'SL-LOF-104',
    name: 'Silver-Button Square-Toe Patent Loafer',
    brand: 'ATELIER CURATED',
    price: 158000,
    material: 'High-Gloss Patent Calfskin',
    soleType: 'Stacked Dress Sole w/ Chrome Heel Trim',
    colorway: 'Mirror Black / Brushed Silver',
    description:
      'Minimalist square-toe glossy black patent penny loafer elevated by a single brushed silver snap button and metallic heel-welt bar.',
    craftsmanshipNotes: [
      'Dual-angle studio & on-foot editorial pair',
      'Architectural square toe & razor-clean welt',
      'Brushed silver saddle stud & heel accent plate',
    ],
    isNewArrival: true,
  },

  // SNEAKERS
  'sl-snk-078': {
    sku: 'SL-SNK-078',
    name: 'Air Jordan 4 Retro — Smoke Grey / Violet Lace',
    brand: 'JORDAN BRAND',
    price: 165000,
    material: 'Nubuck & Mesh Cage Paneling',
    soleType: 'Visible Air Unit Sculpted Midsole',
    colorway: 'Smoke Grey / Chalk White / Violet',
    description:
      'Mid-top court icon dressed in smoke grey nubuck and crisp white underlays, finished with bold braided violet rope laces.',
    craftsmanshipNotes: [
      'Layered structural wings & breathable mesh netting',
      'Thick braided violet rope lacing',
      'Cushioned Air heel window',
    ],
  },
  'sl-snk-079': {
    sku: 'SL-SNK-079',
    name: 'Air Jordan 4 Retro — Pure Money Triple White',
    brand: 'JORDAN BRAND',
    price: 168000,
    material: 'Tumbled Full-Grain White Leather',
    soleType: 'Tonal Pure White Air Midsole',
    colorway: 'Pure Money Triple White',
    description:
      'Crisp monochromatic triple-white tumbled leather court silhouette with tonal lace wings and translucent-accented heel tab.',
    craftsmanshipNotes: [
      'Full tumbled white leather upper',
      'Tonal lattice side cages & sculpted heel',
      'Visible Air cushioning in heel',
    ],
    isBestSeller: true,
  },
  'sl-snk-081': {
    sku: 'SL-SNK-081',
    name: 'Air Jordan 4 Retro — Midnight Navy',
    brand: 'JORDAN BRAND',
    price: 168000,
    material: 'Smooth White Leather & Speckled Trim',
    soleType: 'Two-Tone Midnight Navy Air Sole',
    colorway: 'Crisp White / Midnight Navy / Cement',
    description:
      'Clean white leather AJ4 grounded by midnight navy eyelets, heel tab, and speckled cement midsole accents.',
    craftsmanshipNotes: [
      'Contrast midnight navy wing tips & midsole arch',
      'Cement-speckled support tabs',
      'Herringbone traction rubber outsole',
    ],
  },
  'sl-snk-082': {
    sku: 'SL-SNK-082',
    name: 'Distressed Brushstroke Sculptural Sneaker — White / Onyx',
    brand: 'ATELIER STREET',
    price: 145000,
    material: 'Hand-Distressed Technical Leather & Mesh',
    soleType: 'Chunky Sculpted Multi-Density Sole',
    colorway: 'Chalk White / Onyx Brushstroke',
    description:
      'Avant-garde maximalist sneaker washed in artisanal black brushstroke distressing over white layered panels with dual black pull tabs.',
    craftsmanshipNotes: [
      'Hand-finished brushstroke patina across sole & upper',
      'Multi-layer toggle rope & flat lacing',
      'Sculpted high-volume shock midsole',
    ],
  },
  'sl-snk-083': {
    sku: 'SL-SNK-083',
    name: 'LIXBCX Brushstroke Distressed Sneaker — Black / Cobalt',
    brand: 'LIXBCX',
    price: 148000,
    material: 'Distressed Nubuck, Mesh & Leather',
    soleType: 'Lugged Sculpted Runner Sole',
    colorway: 'Obsidian / Electric Cobalt Brushstroke',
    description:
      'Bold black architectural runner brushed with electric cobalt-blue and silver paint accents across the toe, cage, and sculpted lug sole.',
    craftsmanshipNotes: [
      'Two studio angles included (shelf side & full pair)',
      'Electric blue padded collar & toggle lace stay',
      'Aggressive lugged sculptural outsole',
    ],
    isNewArrival: true,
  },
  'sl-snk-084': {
    sku: 'SL-SNK-084',
    name: 'OBO Distressed Brushstroke Sneaker — Chalk / Crimson',
    brand: 'OBO',
    price: 145000,
    material: 'Distressed Coated Leather & Mesh',
    soleType: 'Chunky Sculpted Multi-Density Sole',
    colorway: 'Chalk White / Crimson Tongue / Charcoal Brush',
    description:
      'Chunky chalk-white distressed runner accented with a rich crimson cushioned tongue collar and charcoal brushstroke patina.',
    craftsmanshipNotes: [
      'Crimson cushioned tongue backing & grey heel pull',
      'Hand-distressed charcoal brushstroke midsole',
      'Corded rope lace wrap',
    ],
  },
  'sl-snk-086': {
    sku: 'SL-SNK-086',
    name: 'G&Z Suede & Geometric Knit Sneaker — Forest Green',
    brand: 'G&Z JINZENGDC',
    price: 138000,
    material: 'Forest Suede, Patent & Geometric Jacquard Knit',
    soleType: 'Sculpted Cream & Forest Lug Sole',
    colorway: 'Deep Forest Green / Multicolor Jacquard / Cream',
    description:
      'Textural runner pairing deep forest suede overlays and geometric woven jacquard side panels atop a wavy cream architectural sole.',
    craftsmanshipNotes: [
      'Dual studio profile angles in manifest',
      'Multi-tone woven tapestry quarter panels',
      'Sculpted wave midsole with ribbed heel buttress',
    ],
    isBestSeller: true,
  },
  'sl-snk-088': {
    sku: 'SL-SNK-088',
    name: 'G&Z Suede & Geometric Knit Sneaker — Black / Cream',
    brand: 'G&Z JINZENGDC',
    price: 138000,
    material: 'Black Suede, Patent & Geometric Jacquard Knit',
    soleType: 'Obsidian Wave Sole w/ Cream Toe Bumper',
    colorway: 'Obsidian Black / Cream Laces',
    description:
      'Contrast black suede and patent-piped jacquard sneaker detailed with thick cream flat laces and a cream wrap-around tread toe.',
    craftsmanshipNotes: [
      'Cream rope-knit flat laces & matching tread outsole',
      'Patent collar trim & woven textile mid-panel',
      'Cushioned sculpted heel block',
    ],
  },

  // BOOTS
  'sl-bot-015': {
    sku: 'SL-BOT-015',
    name: 'Louis Vuitton Buckled Chelsea Boot — Burnished Tan',
    brand: 'LOUIS VUITTON',
    price: 210000,
    material: 'Hand-Burnished Tan Calfskin',
    soleType: 'Heavy Stacked Rubber Lug Sole',
    colorway: 'Cognac Tan',
    description:
      'Refined burnished tan Chelsea boot fitted with elasticated gusset, metallic collar strap buckle, and durable storm-welted lug sole.',
    craftsmanshipNotes: [
      'Hand-shaded toe and heel burnishing',
      'Side ankle buckle detail over elastic gore',
      'Cleated rubber outsole for wet-weather poise',
    ],
  },
  'sl-bot-016': {
    sku: 'SL-BOT-016',
    name: 'Louis Vuitton Buckled Chelsea Boot — Obsidian Black',
    brand: 'LOUIS VUITTON',
    price: 210000,
    material: 'Full-Grain Black Calfskin',
    soleType: 'Heavy Stacked Rubber Lug Sole',
    colorway: 'Obsidian Black / Silver Buckle',
    description:
      'Sleek black calfskin Chelsea boot accented by an adjustable silver ankle strap buckle over the elastic side gore.',
    craftsmanshipNotes: [
      'Full-grain black leather upper',
      'Polished silver ankle strap buckle',
      'Heavy-duty stitched storm welt & lug sole',
    ],
    isBestSeller: true,
  },
  'sl-bot-017': {
    sku: 'SL-BOT-017',
    name: 'Bottega Lug Chelsea Boot — Burnished Tan',
    brand: 'BOTTEGA CURATED',
    price: 198000,
    material: 'Polished Cognac Calfskin',
    soleType: 'Contrast-Stitched Lug Sole',
    colorway: 'Burnished Tan / Espresso Gore',
    description:
      'Minimalist clean-line Chelsea boot in warm burnished tan leather with chocolate elastic panels and natural stitched welt.',
    craftsmanshipNotes: [
      'Seamless vamp with deep chocolate elastic gussets',
      'Contrast natural thread welt stitching',
      'Dual woven pull tabs for effortless slip-on',
    ],
  },
  'sl-bot-019': {
    sku: 'SL-BOT-019',
    name: 'Bottega Lug Chelsea Boot — Obsidian Black',
    brand: 'BOTTEGA CURATED',
    price: 198000,
    material: 'Matte Black Calfskin',
    soleType: 'Contrast-Stitched Lug Sole',
    colorway: 'Obsidian Black / Natural Welt Stitch',
    description:
      'Pure architectural Chelsea boot in matte black calfskin grounded by subtle contrast welt stitching and commando lug tread.',
    craftsmanshipNotes: [
      'Elasticated side panels with twin heel & tongue pulls',
      '360-degree stitched welt durability',
      'High-traction lug outsole',
    ],
  },
  'sl-bot-020': {
    sku: 'SL-BOT-020',
    name: 'Clarks Crest Chelsea Boot — Obsidian Black',
    brand: 'CLARKS',
    price: 165000,
    material: 'Smooth Black Calfskin',
    soleType: 'Flexible Traction Lug Sole',
    colorway: 'Obsidian Black / Gold Crest',
    description:
      'Heritage Clarks Chelsea boot tailored in smooth black leather with a riveted metallic C crest set into the elastic gusset.',
    craftsmanshipNotes: [
      'Signature riveted C crest hardware',
      'Soft leather lining & cushioned heel bed',
      'All-season commando traction sole',
    ],
  },
  'sl-bot-021': {
    sku: 'SL-BOT-021',
    name: 'Clarks Crest Chelsea Boot — Burnished Tan',
    brand: 'CLARKS',
    price: 165000,
    material: 'Hand-Antiqued Tan Leather',
    soleType: 'Flexible Traction Lug Sole',
    colorway: 'Burnished Tan / Gold Crest',
    description:
      'Warm hand-antiqued tan Chelsea boot marked with the signature Clarks riveted C medallion on the woven elastic gore.',
    craftsmanshipNotes: [
      'Hand-antiqued toe burnish',
      'Riveted C metallic emblem',
      'Cushioned flexible lug outsole',
    ],
  },
  'sl-bot-034': {
    sku: 'SL-BOT-034',
    name: 'Steve Riots Pebbled Chukka Boot — Cognac Tan',
    brand: 'STEVE RIOTS',
    price: 152000,
    material: 'Pebbled Full-Grain Calfskin',
    soleType: 'Stacked Dress Leather & Rubber Insert Sole',
    colorway: 'Cognac Tan',
    description:
      'Refined 3-eyelet ankle chukka boot cut from supple pebbled tan leather with a sleek almond toe for smart-casual suiting.',
    craftsmanshipNotes: [
      'Scratch-resistant pebbled calfskin grain',
      '3-eyelet open derby chukka lacing',
      'Slim stacked dress heel',
    ],
  },
  'sl-bot-035': {
    sku: 'SL-BOT-035',
    name: 'Steve Riots Pebbled Chukka Boot — Obsidian Black',
    brand: 'STEVE RIOTS',
    price: 152000,
    material: 'Pebbled Full-Grain Calfskin',
    soleType: 'Stacked Dress Sole',
    colorway: 'Obsidian Black',
    description:
      'Textured pebbled black leather 3-eyelet chukka boot balancing refined trouser proportions with everyday durability.',
    craftsmanshipNotes: [
      'Deep pebble-grain hide finish',
      'Clean 3-eyelet chukka profile',
      'Low-profile stacked heel',
    ],
  },
  'sl-bot-036': {
    sku: 'SL-BOT-036',
    name: 'Billionaire Side-Zip Dress Boot — Espresso',
    brand: 'BILLIONAIRE',
    price: 185000,
    material: 'Burnished Espresso Calfskin',
    soleType: 'Welted Leather & Lug Dress Sole',
    colorway: 'Deep Espresso / Gold Crest',
    description:
      'Sleek side-zip dress ankle boot in burnished espresso leather punctuated with Billionaire crest hardware at the collar.',
    craftsmanshipNotes: [
      'Full-length medial zipper for razor-sharp ankle fit',
      'Embossed metallic Billionaire crest plaque',
      'Tapered executive toe shape',
    ],
  },
  'sl-bot-037': {
    sku: 'SL-BOT-037',
    name: 'Billionaire Side-Zip Dress Boot — Obsidian Black',
    brand: 'BILLIONAIRE',
    price: 185000,
    material: 'Polished Black Calfskin',
    soleType: 'Welted Dress Sole',
    colorway: 'Obsidian Black / Metallic Crest',
    description:
      'Architectural black side-zip dress boot engineered for tailored trousers and black-tie winter attire.',
    craftsmanshipNotes: [
      'Smooth polished calfskin shaft & vamp',
      'Signature metallic Billionaire medallion',
      'Side-zip entry with heel pull',
    ],
  },
  'sl-bot-038': {
    sku: 'SL-BOT-038',
    name: 'Renato Dulbecc Dress Chukka Boot — Mahogany',
    brand: 'RENATO DULBECC',
    price: 162000,
    material: 'Hand-Polished Mahogany Calfskin',
    soleType: 'Leather & Rubber Dress Sole',
    colorway: 'Rich Mahogany',
    description:
      'Tailored Italian-lasted 3-eyelet mahogany leather chukka boot finished with subtle toe shading and slim welt.',
    craftsmanshipNotes: [
      'Chiseled almond dress toe',
      'Rich mahogany hand-rubbed patina',
      'Breathable leather-lined quarters',
    ],
  },
  'sl-bot-039': {
    sku: 'SL-BOT-039',
    name: 'Renato Dulbecc Side-Zip Dress Boot — Espresso',
    brand: 'RENATO DULBECC',
    price: 168000,
    material: 'Dark Espresso Smooth Calfskin',
    soleType: 'Slim Executive Dress Sole',
    colorway: 'Dark Espresso',
    description:
      'Clean-vamp side-zip ankle boot designed to sit invisibly beneath slim tailored trousers.',
    craftsmanshipNotes: [
      'Minimalist seamless front profile',
      'Heavy-gauge concealed YKK side zip',
      'Stacked leather dress heel',
    ],
  },
  'sl-bot-040': {
    sku: 'SL-BOT-040',
    name: 'Timberland Nubuck Chelsea Boot — Olive Taupe',
    brand: 'TIMBERLAND',
    price: 158000,
    material: 'Water-Resistant Nubuck',
    soleType: 'Rugged Timberland Lug Sole',
    colorway: 'Olive Taupe / Black Gore',
    description:
      'Rugged olive-taupe nubuck Chelsea boot on a signature lug sole. Held in Review Queue due to inset thumbnail collage overlay.',
    craftsmanshipNotes: ['Requires Admin approval of PhotoGrid inset thumbnail framing'],
  },
  'sl-bot-041': {
    sku: 'SL-BOT-041',
    name: 'Clarks Heritage Chelsea Boot — Mahogany',
    brand: 'CLARKS',
    price: 158000,
    material: 'Burnished Mahogany Calfskin',
    soleType: 'Crepe-Textured Traction Sole',
    colorway: 'Mahogany Brown',
    description:
      'Supple mahogany leather Chelsea boot with rounded executive toe and durable all-day cushioned sole.',
    craftsmanshipNotes: [
      'Rounded British Heritage toe profile',
      'Tonal woven elastic side panels',
      'Cushioned shock-absorbing midsole',
    ],
  },
  'sl-bot-042': {
    sku: 'SL-BOT-042',
    name: 'Steve Riots Dress Chelsea Boot — Dark Espresso',
    brand: 'STEVE RIOTS',
    price: 155000,
    material: 'Smooth Espresso Calfskin',
    soleType: 'Stacked Dress Sole',
    colorway: 'Dark Espresso',
    description:
      'Clean-lined espresso leather Chelsea boot suited equally to chinos and formal tailoring.',
    craftsmanshipNotes: [
      'Close-trimmed dress welt',
      'High-recovery elastic side gussets',
      'Stacked heel with rubber top piece',
    ],
  },
  'sl-bot-043': {
    sku: 'SL-BOT-043',
    name: 'Timberland Cap-Toe Lace-Up Boot — Matte Black',
    brand: 'TIMBERLAND',
    price: 165000,
    material: 'Matte Black Waterproof Nubuck',
    soleType: 'Deep-Lug Black Rubber Sole',
    colorway: 'Matte Obsidian Black',
    description:
      'Utility lace-up ankle boot in matte black nubuck featuring a double-stitched cap toe and hexagonal metal eyelets.',
    craftsmanshipNotes: [
      'Reinforced double-stitched cap toe',
      '6-eyelet speed lace closure',
      'Heavy-duty lugged rubber outsole',
    ],
  },
  'sl-bot-044': {
    sku: 'SL-BOT-044',
    name: 'Steve Riots Dress Chelsea Boot — Obsidian Black',
    brand: 'STEVE RIOTS',
    price: 155000,
    material: 'Smooth Black Calfskin',
    soleType: 'Stacked Dress Sole',
    colorway: 'Obsidian Black',
    description:
      'Essential obsidian black dress Chelsea boot with dual pull loops and sleek contoured ankle shaft.',
    craftsmanshipNotes: [
      'Smooth box-calf finish',
      'Low-profile dress sole',
      'Dual pull tabs for effortless wear',
    ],
  },
  'sl-bot-045': {
    sku: 'SL-BOT-045',
    name: 'Timberland Nubuck Chukka Boot — Matte Black',
    brand: 'TIMBERLAND',
    price: 155000,
    material: 'Matte Black Nubuck',
    soleType: 'Rugged Black Lug Outsole',
    colorway: 'Matte Black',
    description:
      'Versatile 3-eyelet mid-cut chukka boot in waterproof matte black nubuck with embossed side tree crest.',
    craftsmanshipNotes: [
      'Padded leather collar for ankle comfort',
      '3-eyelet brushed gunmetal hardware',
      'Signature Timberland lug outsole',
    ],
  },
  'sl-bot-046': {
    sku: 'SL-BOT-046',
    name: 'Timberland Wingtip Brogue Chukka Boot — Olive Taupe',
    brand: 'TIMBERLAND',
    price: 162000,
    material: 'Olive-Taupe Nubuck',
    soleType: 'Contrasting Welted Lug Sole',
    colorway: 'Olive Taupe',
    description:
      'Heritage wingtip brogue detailing fused with rugged matte nubuck construction on a commanding lugged sole.',
    craftsmanshipNotes: [
      'Perforated wingtip brogue vamp',
      'Stitched storm welt durability',
      'Padded collar support',
    ],
  },
  'sl-bot-047': {
    sku: 'SL-BOT-047',
    name: 'Timberland Wingtip Brogue Chukka Boot — Matte Black',
    brand: 'TIMBERLAND',
    price: 162000,
    material: 'Matte Black Nubuck',
    soleType: 'Black Lugged Outsole',
    colorway: 'Matte Black',
    description:
      'Matte black nubuck wingtip brogue chukka boot delivering sharp dress heritage with heavy-duty sole resilience.',
    craftsmanshipNotes: [
      'Full wingtip medallion perforations',
      'Water-repellent matte nubuck',
      'Cushioned anti-fatigue footbed',
    ],
  },
  'sl-bot-092': {
    sku: 'SL-BOT-092',
    name: 'Timberland Quilted-Collar 6-Inch Boot — Matte Black',
    brand: 'TIMBERLAND',
    price: 175000,
    material: 'Waterproof Black Nubuck & Quilted Collar',
    soleType: 'Classic 6-Inch Lug Sole',
    colorway: 'Matte Black / Silver Hex Eyelets',
    description:
      'Iconic 6-inch matte black nubuck boot upgraded with diamond-grid quilted quarter panels and bright silver hexagonal eyelets.',
    craftsmanshipNotes: [
      'Grid-quilted padded ankle collar',
      'Silver hex eyelets & waxed laces',
      'Goodyear-style stitched rubber lug sole',
    ],
    isNewArrival: true,
  },
  'sl-bot-093': {
    sku: 'SL-BOT-093',
    name: 'Timberland Classic 6-Inch Nubuck Boot — Chocolate',
    brand: 'TIMBERLAND',
    price: 172000,
    material: 'Chocolate Brown Waterproof Nubuck',
    soleType: 'Tonal Brown Lug Outsole',
    colorway: 'Dark Chocolate / Obsidian Collar',
    description:
      'Rich chocolate-brown 6-inch waterproof nubuck boot paired with a black leather padded collar and tonal lug outsole.',
    craftsmanshipNotes: [
      'Seam-sealed waterproof nubuck upper',
      'Padded black leather ankle collar',
      'Embossed Timberland tree heel stamp',
    ],
  },
  'sl-bot-094': {
    sku: 'SL-BOT-094',
    name: 'Supreme x Timberland Americana 6-Inch Boot',
    brand: 'SUPREME x TIMBERLAND',
    price: 215000,
    material: 'Printed Waterproof Nubuck',
    soleType: 'Classic Honey Gum Lug Sole',
    colorway: 'Americana Stars & Stripes',
    description:
      'Collector collaboration 6-inch boot wrapped in Stars & Stripes motif. Held in Admin Review Queue due to PhotoGrid watermark & inset crop.',
    craftsmanshipNotes: ['Requires Admin approval of PhotoGrid watermark framing'],
  },
  'sl-bot-095': {
    sku: 'SL-BOT-095',
    name: 'Timberland Geometric Embossed 6-Inch Boot — Amber',
    brand: 'TIMBERLAND',
    price: 185000,
    material: '3D Geometric Embossed Nubuck',
    soleType: 'Honey Gum Lug Sole',
    colorway: 'Burnt Amber / Black Collar',
    description:
      'Tactile geometric-embossed burnt amber 6-inch nubuck boot. Held in Admin Review Queue due to PhotoGrid watermark & inset crop.',
    craftsmanshipNotes: ['Requires Admin approval of PhotoGrid watermark framing'],
  },
  'sl-bot-096': {
    sku: 'SL-BOT-096',
    name: 'Timberland Heritage 6-Inch Boot — Cobalt / White',
    brand: 'TIMBERLAND',
    price: 178000,
    material: 'Royal Cobalt Nubuck',
    soleType: 'Contrast Pure White Lug Sole',
    colorway: 'Royal Cobalt Blue / Crisp White',
    description:
      'Statement cobalt-blue nubuck 6-inch boot anchored by a crisp white leather padded collar, white laces, and stark white lugged sole.',
    craftsmanshipNotes: [
      'Quad-row contrast white stitching',
      'Embroidered white Timberland heel crest',
      'Full white lugged rubber outsole',
    ],
    isNewArrival: true,
  },
  'sl-bot-097': {
    sku: 'SL-BOT-097',
    name: 'Caterpillar Waterproof Industrial Toe-Cap Boot — Tan',
    brand: 'CATERPILLAR (CAT)',
    price: 168000,
    material: 'Waterproof Suede & Reinforced Rubber Toe',
    soleType: 'Dual-Density CAT Technical Lug Sole',
    colorway: 'Honey Tan / Slate / Black',
    description:
      'Heavy-duty CAT waterproof boot reinforced with an abrasion-resistant textured rubber toe cap and industrial heel stabilizer.',
    craftsmanshipNotes: [
      'Waterproof honey nubuck with armored rubber toe cap',
      'Speed-hook D-ring lacing system',
      'Dual-density shock-absorbing heel cradle',
    ],
  },
  'sl-bot-098': {
    sku: 'SL-BOT-098',
    name: 'Caterpillar Technical Trail Boot — Matte Black / Slate',
    brand: 'CATERPILLAR (CAT)',
    price: 165000,
    material: 'Ballistic Mesh & Matte Nubuck',
    soleType: 'High-Traction Slate-Trim Trail Sole',
    colorway: 'Matte Black / Cool Slate Grey',
    description:
      'All-terrain technical trail boot combining breathable ballistic mesh and matte nubuck with a sculpted slate-grey stability chassis.',
    craftsmanshipNotes: [
      'Includes both on-foot editorial and marble studio angles',
      'Protective synthetic toe & heel bumper',
      'Multi-directional deep trail lug outsole',
    ],
  },
  'sl-bot-099': {
    sku: 'SL-BOT-099',
    name: 'Caterpillar Classic 6-Inch Work Boot — Matte Black',
    brand: 'CATERPILLAR (CAT)',
    price: 158000,
    material: 'Matte Black Full-Grain Nubuck',
    soleType: 'Oil-Resistant Goodyear Welt Lug Sole',
    colorway: 'Matte Black / Signature CAT Yellow',
    description:
      'Uncompromising matte black 6-inch CAT work boot accented with signature CAT yellow heel and tongue insignia.',
    craftsmanshipNotes: [
      'Triple-stitched quarter panels',
      'Padded smooth leather collar & speed hooks',
      'Rugged black industrial outsole',
    ],
  },
  'sl-bot-101': {
    sku: 'SL-BOT-101',
    name: 'Caterpillar Classic 6-Inch Work Boot — Honey Wheat',
    brand: 'CATERPILLAR (CAT)',
    price: 158000,
    material: 'Honey Wheat Waterproof Nubuck',
    soleType: 'Brown Rugged Lug Outsole',
    colorway: 'Honey Wheat / Black Collar',
    description:
      'Iconic CAT honey-wheat nubuck 6-inch lace-up boot built with contrasting black collar padding and brass hex eyelets.',
    craftsmanshipNotes: [
      'Signature embossed CAT bulldozer heel stamp',
      'Contrast storm-stitched brown outsole',
      'Padded collar & tongue emblem',
    ],
  },
  'sl-bot-102': {
    sku: 'SL-BOT-102',
    name: 'Louis Vuitton Cage-Toe Sculptural Lug Boot',
    brand: 'LOUIS VUITTON',
    price: 235000,
    compareAtPrice: 265000,
    material: 'Smooth Calfskin & Architectural Molded Cage',
    soleType: 'Integrated Ribbed Architectural Lug Sole',
    colorway: 'Obsidian Matte Black',
    description:
      'Runway-grade sculptural ankle boot wrapped in a protective ribbed rubber cage rising organically from the lugged platform sole.',
    craftsmanshipNotes: [
      'Dual-angle studio box & on-foot marble photography',
      'Custom silver monogram-engraved eyelet hooks',
      'Architectural vertical-rib cage outsole construction',
    ],
    isBestSeller: true,
    isNewArrival: true,
  },

  // SLIDES / PALM SLIPPERS
  'sl-sld-009': {
    sku: 'SL-SLD-009',
    name: 'Gucci Web Lug-Sole Slides — Black',
    brand: 'GUCCI',
    price: 92000,
    material: 'Grained Rubber & Lacquered Web Strap',
    soleType: 'Commando Lug Molded Footbed',
    colorway: 'Obsidian / Gucci Green-Red Web',
    description:
      'Elevated resort palm slide showcasing the iconic green-and-red Web stripe atop a sculpted lug-tread black footbed.',
    craftsmanshipNotes: [
      'Glossy green-red-green Web center stripe',
      'Textured grained-leather effect trim',
      'Chunky lugged anti-slip rubber outsole',
    ],
    isBestSeller: true,
    sizes: SLIDE_SIZES,
  },
  'sl-sld-010': {
    sku: 'SL-SLD-010',
    name: 'Balenciaga Ribbed-Strap Slides — Black / White',
    brand: 'BALENCIAGA',
    price: 88000,
    material: 'Molded EVA & Ribbed Technical Strap',
    soleType: 'Contoured Comfort Footbed',
    colorway: 'Obsidian Black / Chalk White Lettering',
    description:
      'Contoured matte black slide featuring tactile ribbed straps and split architectural Balenciaga typography across the pair.',
    craftsmanshipNotes: [
      'Ribbed ergonomic instep strap',
      'Anatomical heel cup & arch contour',
      'Split bold white house branding',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-011': {
    sku: 'SL-SLD-011',
    name: 'Diesel Matte Black Crest Slides (Collage Asset)',
    brand: 'DIESEL',
    price: 78000,
    material: 'Molded Matte EVA',
    soleType: 'Anatomical Cushion Sole',
    colorway: 'Matte Black / Red D Crest',
    description:
      'Minimalist matte black slide accented with a crimson D emblem. Held in Review Queue because source image is a 3-panel collage.',
    craftsmanshipNotes: ['Requires Admin approval of 3-panel collage presentation'],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-059': {
    sku: 'SL-SLD-059',
    name: 'Hermès Paris Smooth Leather H-Slides — Black',
    brand: 'HERMÈS',
    price: 98000,
    material: 'Smooth Matte Calfskin Strap',
    soleType: 'Black Stitched Leather-Trimmed Sole',
    colorway: 'Noir Matte Black',
    description:
      'Signature architectural H-cutout palm slipper crafted in supple black matte calfskin with clean tone-on-tone stitching.',
    craftsmanshipNotes: [
      'Precision-cut signature H vamp strap',
      'Cushioned contoured insole',
      'Presented in signature Hermès box',
    ],
    isBestSeller: true,
    sizes: SLIDE_SIZES,
  },
  'sl-sld-061': {
    sku: 'SL-SLD-061',
    name: 'Hermès Pavé-Crystal H-Strap Slides — Black',
    brand: 'HERMÈS',
    price: 112000,
    material: 'Calfskin & Crystal Pavé Studding',
    soleType: 'Sleek Black Flat Sole',
    colorway: 'Noir / Pavé Obsidian Crystals',
    description:
      'Evening-ready H-cutout leather palm slipper densely hand-set with faceted black crystals across the strap.',
    craftsmanshipNotes: [
      'Light-catching pavé crystal encrusted H strap',
      'Smooth leather lining for bare-foot comfort',
      'Slim resort profile',
    ],
    isNewArrival: true,
    sizes: SLIDE_SIZES,
  },
  'sl-sld-062': {
    sku: 'SL-SLD-062',
    name: 'Burberry Vintage Check Wide-Strap Slides — Black',
    brand: 'BURBERRY',
    price: 89000,
    material: 'Check Canvas & Matte Black Rubber',
    soleType: 'Contoured Traction Sole',
    colorway: 'Archive Beige Check / Obsidian',
    description:
      'Wide-strap comfort slides upholstered in iconic British vintage check over a sculpted matte black sole.',
    craftsmanshipNotes: [
      'Padded vintage check textile strap',
      'Anatomically contoured footbed',
      'Lightweight travel construction',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-063': {
    sku: 'SL-SLD-063',
    name: 'Balenciaga Double-Buckle Contoured Slides — Black',
    brand: 'BALENCIAGA',
    price: 95000,
    material: 'Matte Moulded Polyurethane & Matte Buckles',
    soleType: 'Deep Anatomical Footbed',
    colorway: 'Triple Matte Black',
    description:
      'Double-buckle architectural slip-on sandal/slide rendered in stealth matte black with tonal hardware.',
    craftsmanshipNotes: [
      'Dual adjustable matte-finish buckle straps',
      'Deep anatomical cradle footbed',
      'Water-friendly molded construction',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-064': {
    sku: 'SL-SLD-064',
    name: 'Louis Vuitton Monogram Slides — Black & Brown Dual',
    brand: 'LOUIS VUITTON',
    price: 94000,
    material: 'Monogram Coated Canvas',
    soleType: 'Molded Ergonomic Outsole',
    colorway: 'Monogram Eclipse & Classic Brown (Dual View)',
    description:
      'Dual-colorway photograph showing Monogram Eclipse Black and Classic Monogram Brown together. Held in Review Queue for single-SKU splitting.',
    craftsmanshipNotes: ['Dual-colorway display awaiting Admin split'],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-065': {
    sku: 'SL-SLD-065',
    name: 'Burberry Knight Check Slides — 3-Colorway Trio',
    brand: 'BURBERRY',
    price: 89000,
    material: 'Woven Check Canvas',
    soleType: 'Contoured Rubber Sole',
    colorway: 'Classic Tan / Navy / Obsidian (3-Colorway Photo)',
    description:
      'Group showcase of three Burberry Equestrian Knight check colorways. Held in Review Queue pending single-colorway SKU separation.',
    craftsmanshipNotes: ['Three distinct colorways in one asset frame'],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-067': {
    sku: 'SL-SLD-067',
    name: 'Pedro Embossed Wide-Strap Slides — Matte Black',
    brand: 'PEDRO',
    price: 68000,
    material: 'Soft-Touch Molded Matte Polymer',
    soleType: 'Pebbled Ergonomic Footbed',
    colorway: 'Matte Obsidian Black',
    description:
      'Clean architectural wide-strap slide with tonal debossed PEDRO lettering and textured non-slip insole.',
    craftsmanshipNotes: [
      'Includes branded Pedro dust pouch',
      'Textured massage-pebble footbed',
      'Monochrome matte architectural finish',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-068': {
    sku: 'SL-SLD-068',
    name: 'Hermès Epsom Sellier H-Slides — Grained Black',
    brand: 'HERMÈS',
    price: 105000,
    material: 'Grained Epsom Calfskin',
    soleType: 'Black Edge-Stitched Leather Sole',
    colorway: 'Grained Noir / Brushed Palladium Disc',
    description:
      'Refined grained Epsom leather H-cutout palm slide distinguished by a brushed palladium Clou de Selle medallion button.',
    craftsmanshipNotes: [
      'Scratch-resistant Epsom leather grain',
      'Engraved palladium Sellier hardware stud',
      'Contrast-free black stitched edge',
    ],
    isNewArrival: true,
    sizes: SLIDE_SIZES,
  },
  'sl-sld-069': {
    sku: 'SL-SLD-069',
    name: 'Dolce & Gabbana Sculpted DG Cutout Slides — Pure White',
    brand: 'DOLCE & GABBANA',
    price: 92000,
    material: 'Matte Sculpted Calfskin & Rubber',
    soleType: 'Tonal Pure White Sole',
    colorway: 'Crisp Chalk White',
    description:
      'Architectural all-white slide featuring an interlocked 3D-sculpted DG monogram strap.',
    craftsmanshipNotes: [
      'Precision-molded interlocking DG vamp cutout',
      'Padded tonal white insole',
      'Summer resort essential',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-070': {
    sku: 'SL-SLD-070',
    name: 'Louis Vuitton Grained V-Strap Slides — Black',
    brand: 'LOUIS VUITTON',
    price: 96000,
    material: 'Taurillon Grained Leather',
    soleType: 'Cushioned Leather-Stitched Sole',
    colorway: 'Obsidian Black',
    description:
      'Cross-over V-strap palm slipper in richly grained black Taurillon leather with discreet tone-on-tone monogram embossing.',
    craftsmanshipNotes: [
      'Ergonomic V-strap cross geometry',
      'Debossed LV monogram leather',
      'Cushioned leather footbed',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-071': {
    sku: 'SL-SLD-071',
    name: 'Adidas 3-Stripe Comfort Slides — 4-Colorway Group',
    brand: 'ADIDAS',
    price: 55000,
    material: 'Quick-Dry Polyurethane & Cloudfoam',
    soleType: 'Contoured Cloudfoam Footbed',
    colorway: '4-Colorway Showcase (Black / Navy / White / Bone)',
    description:
      'Four-colorway group showcase of Adidas 3-stripe slides. Held in Review Queue pending individual colorway splitting.',
    craftsmanshipNotes: ['Four colorways displayed together'],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-072': {
    sku: 'SL-SLD-072',
    name: 'Diesel Oval-D Emblem Slides — Black / Crimson',
    brand: 'DIESEL',
    price: 82000,
    material: 'Molded Technical Matte Elastomer',
    soleType: 'Sculpted Non-Slip Footbed',
    colorway: 'Obsidian / Crimson Red Oval-D',
    description:
      'Contoured matte black slide centered with an oversized sculpted red-and-black Diesel Oval-D strap crest.',
    craftsmanshipNotes: [
      'Raised 3D Crimson/Black Oval-D strap emblem',
      'Deep heel cup & toe bar contour',
      'Includes signature red Diesel presentation boxes',
    ],
  },
  'sl-sld-073': {
    sku: 'SL-SLD-073',
    name: 'Alexander McQueen Oversized Sole Slides — Dual View',
    brand: 'ALEXANDER McQUEEN',
    price: 92000,
    material: 'Molded Matte Rubber',
    soleType: 'Signature Oversized Textured Sole',
    colorway: 'Black/White & White/Black (Dual View)',
    description:
      'Dual-colorway display showing contrasting Black and White oversized-sole slides together. Held in Review Queue for single-SKU separation.',
    craftsmanshipNotes: ['Dual-colorway frame awaiting single-colorway split'],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-074': {
    sku: 'SL-SLD-074',
    name: 'Y-3 Yohji Yamamoto Platform Slides — Black / Crimson',
    brand: 'Y-3 YOHJI YAMAMOTO',
    price: 96000,
    material: 'Neoprene Upper & EVA Platform',
    soleType: 'Elevated Architectural Platform Sole',
    colorway: 'Obsidian Black / Crimson Footbed',
    description:
      'Avant-garde Y-3 thick platform slide balancing a sleek padded black strap with a striking crimson-red contoured footbed.',
    craftsmanshipNotes: [
      'Double-height lightweight cushioned platform',
      'Neoprene-padded strap with Y-3 signature lettering',
      'High-contrast crimson footbed',
    ],
    isNewArrival: true,
    sizes: SLIDE_SIZES,
  },
  'sl-sld-075': {
    sku: 'SL-SLD-075',
    name: 'Y-3 Yohji Yamamoto Platform Slides — Triple Black',
    brand: 'Y-3 YOHJI YAMAMOTO',
    price: 96000,
    material: 'Neoprene Upper & EVA Platform',
    soleType: 'Elevated Architectural Platform Sole',
    colorway: 'Triple Obsidian Black',
    description:
      'Monochrome triple-black Y-3 platform slide combining cloud-like elevation with minimalist Japanese sportswear geometry.',
    craftsmanshipNotes: [
      'All-black tonal Y-3 script branding',
      'Cushioned oversized architectural midsole',
      'Supple quick-dry neoprene lining',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-108': {
    sku: 'SL-SLD-108',
    name: 'Zara Criss-Cross Calfskin Slides — Black & Espresso Dual',
    brand: 'ZARA',
    price: 68000,
    material: 'Smooth Calfskin Leather',
    soleType: 'Leather-Wrapped Contoured Footbed',
    colorway: 'Obsidian & Espresso (Dual View)',
    description:
      'Dual-colorway photo displaying Black and Espresso leather criss-cross slides together. Held in Review Queue for variant separation.',
    craftsmanshipNotes: ['Dual-colorway frame awaiting single-SKU assignment'],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-109': {
    sku: 'SL-SLD-109',
    name: 'Valentino Garavani VLTN Slides — Matte Black',
    brand: 'VALENTINO GARAVANI',
    price: 94000,
    material: 'Molded Leather-Grain Matte Polymer',
    soleType: 'Pebbled Ergonomic Sole',
    colorway: 'Matte Noir / Gloss VLTN Relief',
    description:
      'Architectural tonal-black VLTN slide featuring raised glossy VLTN strap relief and textured non-slip footbed.',
    craftsmanshipNotes: [
      '3D tonal-gloss VLTN typography across strap',
      'Textured grain ergonomic insole',
      'Includes signature crimson Valentino box',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-110': {
    sku: 'SL-SLD-110',
    name: 'Giuseppe Zanotti Signature Script Slides — Black / White',
    brand: 'GIUSEPPE ZANOTTI',
    price: 92000,
    material: 'Calfskin Strap & Molded Footbed',
    soleType: 'Pebbled Lug-Edge Comfort Sole',
    colorway: 'Obsidian / White Signature Script',
    description:
      'Black pebbled-footbed slides contrasted with crisp white all-over Giuseppe Zanotti signature calligraphy across the strap.',
    craftsmanshipNotes: [
      'All-over crisp signature script pattern',
      'Micro-lugged outsole border',
      'Anatomical pebbled heel rest',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-sld-111': {
    sku: 'SL-SLD-111',
    name: 'Pedro Embossed Wide-Strap Slides — Crimson Red',
    brand: 'PEDRO',
    price: 68000,
    material: 'Soft-Touch Molded Polymer',
    soleType: 'Pebbled Ergonomic Footbed',
    colorway: 'Crimson Scarlet',
    description:
      'Bold monochromatic crimson-red contoured wide-strap slide complete with tonal debossed PEDRO branding and travel dust pouch.',
    craftsmanshipNotes: [
      'Monochrome crimson finish with debossed wordmark',
      'Textured grip footbed',
      'Includes Pedro white dust bag',
    ],
    sizes: SLIDE_SIZES,
  },

  // SANDALS (Held in review queue per construction verification rules)
  'sl-snd-066': {
    sku: 'SL-SND-066',
    name: 'Hermès Kelly-Lock Double-Strap Suede Sandals — Taupe',
    brand: 'HERMÈS',
    price: 115000,
    material: 'Supple Taupe Reverse Calf Suede',
    soleType: 'Natural Stitched Leather Sole',
    colorway: 'Warm Taupe / Palladium Kelly Clasp',
    description:
      'Twin-strap suede sandal/slide featuring an iconic miniature palladium Kelly turnlock clasp. Held in Review Queue to confirm Sandals vs Slides.',
    craftsmanshipNotes: [
      'Double adjustable suede straps with palladium Kelly lock',
      'Contrast white perimeter stitching',
    ],
    sizes: SLIDE_SIZES,
  },
  'sl-snd-106': {
    sku: 'SL-SND-106',
    name: 'Christian Louboutin Woven-Vamp Buckled Fisherman — Black',
    brand: 'CHRISTIAN LOUBOUTIN',
    price: 175000,
    material: 'Velvety Black Suede & Interlaced Straps',
    soleType: 'Deep-Cleated Black Commando Lug Sole',
    colorway: 'Obsidian Black / Gold Hardware',
    description:
      'Caged woven-vamp suede fisherman sandal/sabot featuring open side fenestrations, gold ankle roller buckle, and script crest. Held in Review Queue for category verification.',
    craftsmanshipNotes: [
      'Hand-woven lattice vamp & open side cutouts',
      'Gold-tone Louboutin script & ankle buckle',
      'Heavy-gauge lug outsole',
    ],
  },
  'sl-snd-107': {
    sku: 'SL-SND-107',
    name: 'Christian Louboutin Woven-Vamp Buckled Fisherman — Espresso',
    brand: 'CHRISTIAN LOUBOUTIN',
    price: 175000,
    material: 'Velvety Espresso Suede & Interlaced Straps',
    soleType: 'Deep-Cleated Black Commando Lug Sole',
    colorway: 'Deep Espresso / Gold Hardware',
    description:
      'Rich espresso suede caged fisherman sandal/sabot with interlaced leather vamp, side cutouts, and gold buckle. Held in Review Queue for category verification.',
    craftsmanshipNotes: [
      'Hand-woven lattice espresso vamp & ventilated quarters',
      'Gold Louboutin emblem & ankle buckle',
      'Red dust cards & presentation box included',
    ],
  },
};

function buildInitialProducts(): Product[] {
  const byProductId = new Map<string, AssetManifestRecord[]>();

  ASSET_MANIFEST.forEach((record) => {
    if (record.reviewStatus === 'duplicate_candidate') {
      // Exact SHA-256 duplicates are tracked in assetManifest.json and excluded from creating redundant products
      return;
    }
    const existing = byProductId.get(record.productId) ?? [];
    existing.push(record);
    byProductId.set(record.productId, existing);
  });

  const products: Product[] = [];
  let idx = 0;

  byProductId.forEach((records, productId) => {
    idx += 1;
    const sorted = [...records].sort((a, b) => {
      if (a.isMainImage !== b.isMainImage) return a.isMainImage ? -1 : 1;
      return a.displayOrder - b.displayOrder;
    });
    const primary = sorted[0];
    const meta = PRODUCT_METADATA[productId];
    const hasReviewIssue = sorted.some((r) => r.reviewStatus === 'review_required');
    const reviewIssues = sorted
      .filter((r) => r.reviewStatus === 'review_required')
      .map((r) => r.reviewNotes);

    const category: ProductCategory = primary.assignedCategory;
    const isWatch = category === 'Watches';
    const isSmartwatch = category === 'Smartwatches';
    const isHorology = isWatch || isSmartwatch;
    const isSlide = category === 'Slides / Palm Slippers';

    products.push({
      id: productId,
      sku: meta?.sku ?? `SL-${String(idx).padStart(3, '0')}`,
      name: meta?.name ?? primary.productGrouping,
      brand: meta?.brand ?? 'SAGE LUXURIES',
      category,
      price: meta?.price ?? (isHorology ? 145000 : isSlide ? 85000 : 165000),
      compareAtPrice: meta?.compareAtPrice,
      description:
        meta?.description ??
        `${primary.productGrouping} curated by SAGE LUXURIES for discerning Nigerian wardrobes.`,
      craftsmanshipNotes: meta?.craftsmanshipNotes ?? [primary.reviewNotes],
      material: meta?.material ?? (isHorology ? 'Stainless Steel' : 'Full-Grain Leather'),
      soleType: meta?.soleType ?? (isHorology ? 'Integrated Bracelet' : 'Sculpted Rubber / Leather Sole'),
      colorway: meta?.colorway ?? 'Signature Edition',
      watchSpecs: meta?.watchSpecs,
      images: sorted.map((rec, orderIdx) => ({
        id: `${productId}-media-${orderIdx + 1}`,
        imageId: rec.imageId,
        url: rec.assetPath,
        angleLabel: rec.isMainImage
          ? 'Main Studio View'
          : `Alternate Angle ${orderIdx + 1}`,
        isMain: rec.isMainImage,
        displayOrder: orderIdx + 1,
      })),
      sizes:
        meta?.sizes ??
        (isSmartwatch
          ? []
          : isWatch
          ? WATCH_SIZES
          : isSlide
          ? SLIDE_SIZES
          : FOOTWEAR_SIZES_FULL),
      stock: meta?.stock,
      status: hasReviewIssue ? 'draft' : 'published',
      isNewArrival: Boolean(meta?.isNewArrival),
      isBestSeller: Boolean(meta?.isBestSeller),
      isActive: !hasReviewIssue,
      reviewStatus: hasReviewIssue ? 'review_required' : 'approved',
      reviewIssues: reviewIssues.length > 0 ? reviewIssues : undefined,
      createdAt: `2026-11-${String(Math.min(28, Math.max(1, (idx % 28) + 1))).padStart(2, '0')}T10:00:00Z`,
    });
  });

  return products;
}

export const INITIAL_PRODUCTS: Product[] = buildInitialProducts();

export const INITIAL_COUPONS: Coupon[] = [
  {
    id: 'cpn-1',
    code: 'SAGE10',
    discountType: 'percentage',
    value: 10,
    minOrderAmount: 100000,
    isActive: true,
    description: '10% welcome privilege on orders from ₦100,000',
    usageCount: 18,
  },
  {
    id: 'cpn-2',
    code: 'OBSIDIAN15',
    discountType: 'percentage',
    value: 15,
    minOrderAmount: 250000,
    isActive: true,
    description: '15% collector privilege on orders above ₦250,000',
    usageCount: 7,
  },
  {
    id: 'cpn-3',
    code: 'BENINVIP',
    discountType: 'fixed',
    value: 15000,
    minOrderAmount: 120000,
    isActive: true,
    description: '₦15,000 instant credit for returning Benin City & Lagos VIPs',
    usageCount: 11,
  },
];

export const INITIAL_REVIEWS: ProductReview[] = [
  {
    id: 'rev-1',
    productId: 'sl-crp-023',
    authorName: 'Osagie Igbinovia',
    authorLocation: 'Victoria Island, Lagos',
    rating: 5,
    title: 'Presence without exaggeration',
    comment:
      'Wore the Balenciaga Wingtip Brogue Derby to a board retreat in Ikoyi. The calfskin polish and cedar last balance command attention without trying too hard.',
    verifiedPurchase: true,
    status: 'approved',
    createdAt: '2026-11-10T14:22:00Z',
  },
  {
    id: 'rev-2',
    productId: 'sl-wat-003',
    authorName: 'Chukwuemeka Okafor',
    authorLocation: 'Maitama, Abuja',
    rating: 5,
    title: 'Champagne gold dial catches warm evening light',
    comment:
      'Delivery from Benin City to Abuja arrived in 48 hours. The brushed integrated bracelet sits flush on the wrist and elevates tailored charcoal suits.',
    verifiedPurchase: true,
    status: 'approved',
    createdAt: '2026-11-16T09:40:00Z',
  },
  {
    id: 'rev-3',
    productId: 'sl-lof-026',
    authorName: 'Tunde Adeyemi',
    authorLocation: 'GRA, Benin City',
    rating: 5,
    title: 'Effortless fit and balanced lug stance',
    comment:
      'Picked up EU 43 for evening engagements. The jacquard monogram detailing and champagne-gold bar look sharp straight out of the box.',
    verifiedPurchase: true,
    status: 'approved',
    createdAt: '2026-11-19T17:15:00Z',
  },
  {
    id: 'rev-4',
    productId: 'sl-bot-102',
    authorName: 'Damilola Fashola',
    authorLocation: 'Lekki Phase 1, Lagos',
    rating: 5,
    title: 'Architectural statement silhouette',
    comment:
      'The cage-toe boot turns heads everywhere in Lagos. Surprisingly comfortable sole cushioning and exact EU sizing.',
    verifiedPurchase: true,
    status: 'approved',
    createdAt: '2026-11-24T11:05:00Z',
  },
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: 'ord-1042',
    orderNumber: 'SL-2026-1042',
    createdAt: '2026-11-26T10:15:00Z',
    customer: {
      fullName: 'Osagie Igbinovia',
      email: 'osagie.igbinovia@example.ng',
      phone: '+2348035550192',
      state: 'Lagos',
      city: 'Victoria Island',
      address: '14 Adeola Odeku Street, Victoria Island',
    },
    items: [
      {
        productId: 'sl-crp-023',
        productName: 'Balenciaga Wingtip Brogue Leather Derby',
        sku: 'SL-CRP-023',
        size: 43,
        quantity: 1,
        unitPrice: 195000,
      },
      {
        productId: 'sl-wat-003',
        productName: 'Tissot 1853 PRX Chronograph — Champagne Gold Slate',
        sku: 'SL-WAT-003',
        size: 40,
        quantity: 1,
        unitPrice: 285000,
      },
    ],
    subtotal: 480000,
    discountCode: 'SAGE10',
    discountAmount: 48000,
    deliveryFee: 7500,
    total: 439500,
    paymentMethod: 'whatsapp',
    paymentStatus: 'Paid',
    orderStatus: 'Delivered',
  },
  {
    id: 'ord-1048',
    orderNumber: 'SL-2026-1048',
    createdAt: '2026-11-28T15:40:00Z',
    customer: {
      fullName: 'Chukwuemeka Okafor',
      email: 'c.okafor@example.ng',
      phone: '+2348094440128',
      state: 'FCT Abuja',
      city: 'Maitama',
      address: '28 Gana Street, Maitama District',
    },
    items: [
      {
        productId: 'sl-bot-102',
        productName: 'Louis Vuitton Cage-Toe Sculptural Lug Boot',
        sku: 'SL-BOT-102',
        size: 42,
        quantity: 1,
        unitPrice: 235000,
      },
    ],
    subtotal: 235000,
    discountAmount: 0,
    deliveryFee: 7500,
    total: 242500,
    paymentMethod: 'whatsapp',
    paymentStatus: 'Paid',
    orderStatus: 'Dispatched',
  },
  {
    id: 'ord-1055',
    orderNumber: 'SL-2026-1055',
    createdAt: '2026-11-30T11:20:00Z',
    customer: {
      fullName: 'Ifeanyi Nwosu',
      email: 'ifeanyi.n@example.ng',
      phone: '+2348127770341',
      state: 'Edo',
      city: 'Benin City',
      address: '9 Boundary Road, GRA',
    },
    items: [
      {
        productId: 'sl-lof-026',
        productName: 'Louis Vuitton Monogram Gold-Bit Lug Loafer',
        sku: 'SL-LOF-026',
        size: 44,
        quantity: 1,
        unitPrice: 198000,
      },
    ],
    subtotal: 198000,
    discountAmount: 0,
    deliveryFee: 7500,
    total: 205500,
    paymentMethod: 'whatsapp',
    paymentStatus: 'Awaiting WhatsApp Confirmation',
    orderStatus: 'Quality Inspection',
  },
];

export const NIGERIAN_STATES: string[] = [
  'Abia',
  'Adamawa',
  'Akwa Ibom',
  'Anambra',
  'Bauchi',
  'Bayelsa',
  'Benue',
  'Borno',
  'Cross River',
  'Delta',
  'Ebonyi',
  'Edo',
  'Ekiti',
  'Enugu',
  'FCT Abuja',
  'Gombe',
  'Imo',
  'Jigawa',
  'Kaduna',
  'Kano',
  'Katsina',
  'Kebbi',
  'Kogi',
  'Kwara',
  'Lagos',
  'Nasarawa',
  'Niger',
  'Ogun',
  'Ondo',
  'Osun',
  'Oyo',
  'Plateau',
  'Rivers',
  'Sokoto',
  'Taraba',
  'Yobe',
  'Zamfara',
];

export const CLIENT_TESTIMONIALS = [
  {
    id: 'test-1',
    name: 'Osagie Igbinovia',
    role: 'Managing Partner, Meridian Capital Advisory',
    location: 'Victoria Island, Lagos',
    product: 'Balenciaga Wingtip Brogue Leather Derby',
    quote:
      'Before discovering SAGE LUXURIES, I sourced my executive footwear and watches exclusively abroad. Their curated leather finishing and nationwide dispatch to Victoria Island within 48 hours are unmatched.',
  },
  {
    id: 'test-2',
    name: 'Dr. Efosa Obaseki',
    role: 'Senior Consultant Physician',
    location: 'GRA, Benin City',
    product: 'Tissot 1853 PRX Chronograph — Champagne Gold',
    quote:
      'From personal WhatsApp sizing guidance to presentation packaging, every touchpoint reflects genuine sophistication. My PRX Chronograph and Chelsea boots have become weekly staples.',
  },
  {
    id: 'test-3',
    name: 'Chidi Okonkwo',
    role: 'Principal Architect, Studio Kura',
    location: 'Maitama, Abuja',
    product: 'Louis Vuitton Monogram Gold-Bit Lug Loafer',
    quote:
      'Finding statement loafers and sculptural boots that pair cleanly with tailored Nigerian and European silhouettes is rare. True-to-EU fit and crisp delivery.',
  },
];
