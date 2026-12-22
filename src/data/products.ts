import { BagItem, Product, ShippingAddress, StoreSettings } from '../types';

export const BRAND_LOGO_URL = '/icon.svg';

export const HERO_IMAGE_URL = '/images/hero-collection.jpg';

const IMG_CLOUD_BLANKET = '/images/cloud-knit-blanket.jpg';
const IMG_HONEYCOMB_MITTENS = '/images/honeycomb-mittens.jpg';
const IMG_QUILTED_BAG = '/images/oat-quilted-tote.jpg';
const IMG_MUSLIN_SWADDLE = '/images/starlight-swaddle.jpg';
const IMG_WAFFLE_BLANKET = '/images/waffle-blanket.jpg';
const IMG_STROLLER_CADDY = '/images/stroller-caddy.jpg';

export const BUILTIN_GALLERY_CHOICES: Array<{ label: string; url: string }> = [
  { label: 'Hero Flatlay', url: HERO_IMAGE_URL },
  { label: 'Cloud Knit Blanket', url: IMG_CLOUD_BLANKET },
  { label: 'Honeycomb Mittens', url: IMG_HONEYCOMB_MITTENS },
  { label: 'Oat Quilted Tote', url: IMG_QUILTED_BAG },
  { label: 'Starlight Swaddle', url: IMG_MUSLIN_SWADDLE },
  { label: 'Waffle Blanket', url: IMG_WAFFLE_BLANKET },
  { label: 'Stroller Caddy', url: IMG_STROLLER_CADDY },
];

export const DEFAULT_STORE_SETTINGS: StoreSettings = {
  currencySymbol: '$',
  currencyCode: 'USD',
  announcementText: 'Free shipping on baby essentials over $50',
  freeShippingThreshold: 50,
  flatShippingFee: 6,
  heroBadge: 'Newborn Collection',
  heroTitle: 'Gentle Beginnings for Little Ones',
  heroSubtitle:
    'Breathable organic cotton blankets, no-scratch mittens, and quilted bags made for everyday comfort.',
  heroImageUrl: HERO_IMAGE_URL,
  contactEmail: 'hello@gibblesbaby.com',
};

export function formatMoney(amount: number, settings: StoreSettings): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (settings.currencyCode === 'INR') {
    const formatted = Number.isInteger(safe)
      ? safe.toLocaleString('en-IN')
      : safe.toLocaleString('en-IN', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 2,
        });
    return `${settings.currencySymbol}${formatted}`;
  }
  return `${settings.currencySymbol}${safe.toFixed(2)}`;
}

export const PRODUCTS: Product[] = [
  {
    id: 'cloud-knit-blanket',
    order: 1,
    active: true,
    name: 'Cloud Knit Blanket',
    subtitle: '100% Organic Cotton',
    category: 'Blankets',
    price: 34,
    organic: true,
    badge: 'Bestseller',
    isBestseller: true,
    rating: 4.9,
    reviewCount: 128,
    description:
      'Ultra-soft 100% organic combed cotton cable-knit blanket, breathable for year-round newborn naps and stroller walks.',
    materialsAndSafety:
      'GOTS-certified 100% organic combed cotton. Hypoallergenic, breathable open-knit weave, and free from synthetic dyes or harsh finishes.',
    careInstructions:
      'Machine wash cold on a gentle cycle with mild baby detergent. Reshape and lay flat to dry.',
    image: IMG_CLOUD_BLANKET,
    imageAlt: 'Cloud Knit Blanket in Warm Cream',
    gallery: [
      { src: IMG_CLOUD_BLANKET, alt: 'Cloud Knit Blanket folded view' },
      { src: HERO_IMAGE_URL, alt: 'Cloud Knit Blanket styled in nursery' },
      { src: IMG_WAFFLE_BLANKET, alt: 'Close-up knit texture' },
    ],
    colors: ['Warm Cream', 'Honey Gold', 'Soft Oat'],
    sizes: [
      { id: 'crib', label: 'Crib (30" × 40")', price: 34 },
      { id: 'stroller', label: 'Stroller (24" × 30")', price: 28 },
    ],
  },
  {
    id: 'honeycomb-mittens',
    order: 2,
    active: true,
    name: 'Honeycomb Mittens',
    subtitle: '0–6 Months • Pair of 2',
    category: 'Mittens',
    price: 16,
    organic: true,
    isBestseller: true,
    rating: 4.8,
    reviewCount: 94,
    description:
      'Gentle no-scratch newborn mittens knitted with ribbed stay-on cuffs to protect delicate baby cheeks without pinching.',
    materialsAndSafety:
      '100% GOTS-certified organic interlock cotton with soft elastic-free ribbed cuffs for comfortable all-day wear.',
    careInstructions:
      'Machine wash cold in a mesh laundry bag. Tumble dry low or lay flat.',
    image: IMG_HONEYCOMB_MITTENS,
    imageAlt: 'Honeycomb Mittens for newborns',
    gallery: [
      { src: IMG_HONEYCOMB_MITTENS, alt: 'Honeycomb Mittens pair view' },
      { src: HERO_IMAGE_URL, alt: 'Honeycomb Mittens styled with nursery essentials' },
      { src: IMG_CLOUD_BLANKET, alt: 'Soft knit cotton weave detail' },
    ],
    colors: ['Soft Marigold', 'Warm Cream', 'Natural Oat'],
    sizes: [
      { id: '0-6m', label: '0–6 Months', price: 16 },
      { id: '6-12m', label: '6–12 Months', price: 18 },
    ],
  },
  {
    id: 'oat-quilted-tote',
    order: 3,
    active: true,
    name: 'Oat Quilted Tote',
    subtitle: 'Stroller-Ready Bag',
    category: 'Bags',
    price: 68,
    organic: true,
    badge: 'New',
    isBestseller: true,
    rating: 4.9,
    reviewCount: 62,
    description:
      'Spacious quilted organic cotton nursery tote with insulated bottle sleeves, wipe-clean lining, and built-in stroller loops.',
    materialsAndSafety:
      '100% organic cotton quilted shell with BPA-free, phthalate-free water-resistant interior pockets.',
    careInstructions:
      'Spot clean interior lining with damp cloth. Machine wash cold on gentle cycle and air dry.',
    image: IMG_QUILTED_BAG,
    imageAlt: 'Oat Quilted Tote nursery diaper bag',
    gallery: [
      { src: IMG_QUILTED_BAG, alt: 'Oat Quilted Tote front view' },
      { src: IMG_STROLLER_CADDY, alt: 'Companion nursery storage pockets' },
      { src: HERO_IMAGE_URL, alt: 'Oat Quilted Tote with nursery bundle' },
    ],
    colors: ['Warm Oat', 'Caramel', 'Cream'],
    sizes: [
      { id: 'standard', label: 'Standard Tote', price: 68 },
      { id: 'weekender', label: 'Weekender Size', price: 82 },
    ],
  },
  {
    id: 'starlight-swaddle',
    order: 4,
    active: true,
    name: 'Starlight Swaddle',
    subtitle: 'Breathable Muslin',
    category: 'Swaddles',
    price: 24,
    organic: true,
    isBestseller: true,
    rating: 4.9,
    reviewCount: 156,
    description:
      'Generously sized double-gauze organic muslin swaddle wrap that softens with every wash for calm, breathable newborn sleep.',
    materialsAndSafety:
      'Pre-washed 100% organic cotton double-gauze muslin. Lightweight open weave helps prevent overheating.',
    careInstructions:
      'Machine wash warm or cold with similar colors. Tumble dry low; gets softer after each wash.',
    image: IMG_MUSLIN_SWADDLE,
    imageAlt: 'Starlight Muslin Swaddle wrap',
    gallery: [
      { src: IMG_MUSLIN_SWADDLE, alt: 'Starlight Swaddle folded muslin' },
      { src: HERO_IMAGE_URL, alt: 'Starlight Swaddle in newborn set' },
      { src: IMG_CLOUD_BLANKET, alt: 'Paired with organic cotton knit' },
    ],
    colors: ['Warm Cream', 'Honey Gold', 'Cloud White'],
    sizes: [
      { id: 'single', label: 'Single (47" × 47")', price: 24 },
      { id: 'duo', label: 'Duo Pack (2 Wraps)', price: 44 },
    ],
  },
  {
    id: 'waffle-blanket',
    order: 5,
    active: true,
    name: 'Waffle Blanket',
    subtitle: 'Lightweight Knit',
    category: 'Blankets',
    price: 38,
    organic: true,
    rating: 4.8,
    reviewCount: 73,
    description:
      'Textured honeycomb waffle blanket crafted from organic cotton for airy warmth during tummy time and nursery snuggles.',
    materialsAndSafety:
      '100% GOTS-certified organic cotton waffle weave, OEKO-TEX Standard 100 certified.',
    careInstructions: 'Machine wash cold gentle cycle. Tumble dry low.',
    image: IMG_WAFFLE_BLANKET,
    imageAlt: 'Waffle Weave Blanket in oatmeal',
    gallery: [
      { src: IMG_WAFFLE_BLANKET, alt: 'Waffle Blanket oatmeal texture' },
      { src: IMG_CLOUD_BLANKET, alt: 'Compare with cable-knit blanket' },
      { src: HERO_IMAGE_URL, alt: 'Styled in nursery flat-lay' },
    ],
    colors: ['Oatmeal', 'Warm Cream', 'Amber'],
    sizes: [
      { id: 'crib', label: 'Crib (30" × 40")', price: 38 },
      { id: 'stroller', label: 'Stroller (24" × 30")', price: 30 },
    ],
  },
  {
    id: 'stroller-caddy',
    order: 6,
    active: true,
    name: 'Stroller Caddy',
    subtitle: 'Bottle Pockets',
    category: 'Bags',
    price: 42,
    organic: false,
    rating: 4.7,
    reviewCount: 51,
    description:
      'Structured everyday stroller organizer featuring dual insulated bottle holders, magnetic wipe flap, and detachable wrist strap.',
    materialsAndSafety:
      'Heavyweight water-resistant cotton-canvas exterior with vegan leather trim and PVC-free thermal lining.',
    careInstructions: 'Wipe clean with a damp cloth and mild soap; air dry.',
    image: IMG_STROLLER_CADDY,
    imageAlt: 'Sand Stroller Caddy bag',
    gallery: [
      { src: IMG_STROLLER_CADDY, alt: 'Stroller Caddy organized compartments' },
      { src: IMG_QUILTED_BAG, alt: 'Paired with Oat Quilted Tote' },
      { src: HERO_IMAGE_URL, alt: 'Everyday travel essentials' },
    ],
    colors: ['Sand', 'Warm Oat'],
    sizes: [{ id: 'universal', label: 'Universal Stroller Fit', price: 42 }],
  },
];

export const CATEGORY_CARDS: Array<{
  category: 'Blankets' | 'Mittens' | 'Bags';
  titleDesktop: string;
  titleMobile: string;
  subtitleDesktop: string;
  subtitleMobile: string;
  image: string;
  alt: string;
}> = [
  {
    category: 'Blankets',
    titleDesktop: 'Blankets',
    titleMobile: 'Blankets',
    subtitleDesktop: 'Organic knit & muslin styles',
    subtitleMobile: 'Cozy wraps',
    image: IMG_CLOUD_BLANKET,
    alt: 'Baby blankets',
  },
  {
    category: 'Mittens',
    titleDesktop: 'Mittens',
    titleMobile: 'Mittens',
    subtitleDesktop: 'Soft no-scratch pairs',
    subtitleMobile: 'Gentle pairs',
    image: IMG_HONEYCOMB_MITTENS,
    alt: 'Baby mittens',
  },
  {
    category: 'Bags',
    titleDesktop: 'Nursery Bags',
    titleMobile: 'Bags',
    subtitleDesktop: 'Quilted totes & caddies',
    subtitleMobile: 'Totes & bags',
    image: IMG_QUILTED_BAG,
    alt: 'Nursery bags',
  },
];

export const INITIAL_BAG_ITEMS: BagItem[] = [
  {
    key: 'cloud-knit-blanket__Warm Cream__Crib (30" × 40")',
    productId: 'cloud-knit-blanket',
    name: 'Cloud Knit Blanket',
    image: IMG_CLOUD_BLANKET,
    color: 'Warm Cream',
    sizeLabel: 'Crib (30" × 40")',
    unitPrice: 34,
    quantity: 1,
  },
  {
    key: 'honeycomb-mittens__Soft Marigold__0–6 Months',
    productId: 'honeycomb-mittens',
    name: 'Honeycomb Mittens',
    image: IMG_HONEYCOMB_MITTENS,
    color: 'Soft Marigold',
    sizeLabel: '0–6 Months',
    unitPrice: 16,
    quantity: 1,
  },
];

export const INITIAL_SAVED_IDS: string[] = [
  'cloud-knit-blanket',
  'oat-quilted-tote',
  'starlight-swaddle',
];

export const INITIAL_SHIPPING_ADDRESS: ShippingAddress = {
  name: 'Maya Lin',
  address: '418 Willow Lane, Portland, OR 97205',
};
