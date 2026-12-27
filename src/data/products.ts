import { BagItem, Product, ShippingAddress, StorePolicies, StoreSettings } from '../types';

export const BRAND_LOGO_URL = '/icon.svg';

export const HERO_IMAGE_URL = '/images/hero-collection.jpg';

const IMG_CLOUD_BLANKET = '/images/cloud-knit-blanket.jpg';
const IMG_HONEYCOMB_MITTENS = '/images/honeycomb-mittens.jpg';
const IMG_QUILTED_BAG = '/images/oat-quilted-tote.jpg';
const IMG_MUSLIN_SWADDLE = '/images/starlight-swaddle.jpg';
const IMG_WAFFLE_BLANKET = '/images/waffle-blanket.jpg';
const IMG_STROLLER_CADDY = '/images/stroller-caddy.jpg';

export const BUILTIN_GALLERY_CHOICES: Array<{
  label: string;
  url: string;
  group: string;
}> = [
  { label: 'Hero Flatlay', url: HERO_IMAGE_URL, group: 'Starter' },
  { label: 'Hero Trio Nursery (Saved)', url: '/images/hero-trio-nursery.jpg', group: 'Starter' },
  { label: 'Hero Celebration Collage', url: '/images/hero-celebration-collage.jpg', group: 'Starter' },
  { label: 'Cloud Knit Blanket', url: IMG_CLOUD_BLANKET, group: 'Starter' },
  { label: 'Honeycomb Mittens', url: IMG_HONEYCOMB_MITTENS, group: 'Starter' },
  { label: 'Oat Quilted Tote', url: IMG_QUILTED_BAG, group: 'Starter' },
  { label: 'Starlight Swaddle', url: IMG_MUSLIN_SWADDLE, group: 'Starter' },
  { label: 'Waffle Blanket', url: IMG_WAFFLE_BLANKET, group: 'Starter' },
  { label: 'Stroller Caddy', url: IMG_STROLLER_CADDY, group: 'Starter' },
  { label: 'Moushi Main', url: '/images/moushi-blanket-main.webp', group: 'Moushi' },
  { label: 'Moushi Rolled', url: '/images/moushi-blanket-rolled.webp', group: 'Moushi' },
  { label: 'Moushi Size Chart', url: '/images/moushi-blanket-sizes.webp', group: 'Moushi' },
  { label: 'Moushi Features', url: '/images/moushi-blanket-features.webp', group: 'Moushi' },
  { label: 'Moushi Baby Room', url: '/images/moushi-blanket-room.webp', group: 'Moushi' },
  { label: 'Bajroo Main', url: '/images/bajroo-blanket-main.webp', group: 'Bajroo' },
  { label: 'Bajroo Rolled', url: '/images/bajroo-blanket-rolled.webp', group: 'Bajroo' },
  { label: 'Bajroo Size Chart', url: '/images/bajroo-blanket-sizes.webp', group: 'Bajroo' },
  { label: 'Bajroo Features', url: '/images/bajroo-blanket-features.webp', group: 'Bajroo' },
  { label: 'Bajroo Baby Room', url: '/images/bajroo-blanket-room.webp', group: 'Bajroo' },
  { label: 'Bisket Main', url: '/images/bisket-blanket-main.webp', group: 'Bisket' },
  { label: 'Bisket Rolled', url: '/images/bisket-blanket-rolled.webp', group: 'Bisket' },
  { label: 'Bisket Size Chart', url: '/images/bisket-blanket-sizes.webp', group: 'Bisket' },
  { label: 'Bisket Features', url: '/images/bisket-blanket-features.webp', group: 'Bisket' },
  { label: 'Bisket Baby Room', url: '/images/bisket-blanket-room.webp', group: 'Bisket' },
  { label: 'Jamblu Main', url: '/images/jamblu-blanket-main.webp', group: 'Jamblu' },
  { label: 'Jamblu Rolled', url: '/images/jamblu-blanket-rolled.webp', group: 'Jamblu' },
  { label: 'Jamblu Size Chart', url: '/images/jamblu-blanket-sizes.webp', group: 'Jamblu' },
  { label: 'Jamblu Features', url: '/images/jamblu-blanket-features.webp', group: 'Jamblu' },
  { label: 'Jamblu Baby Room', url: '/images/jamblu-blanket-room.webp', group: 'Jamblu' },
  { label: 'Singhu Main', url: '/images/singhu-blanket-main.webp', group: 'Singhu' },
  { label: 'Singhu Rolled', url: '/images/singhu-blanket-rolled.webp', group: 'Singhu' },
  { label: 'Singhu Size Chart', url: '/images/singhu-blanket-sizes.webp', group: 'Singhu' },
  { label: 'Singhu Features', url: '/images/singhu-blanket-features.webp', group: 'Singhu' },
  { label: 'Singhu Baby Room', url: '/images/singhu-blanket-room.webp', group: 'Singhu' },
  { label: 'Kishy Main', url: '/images/kishy-blanket-main.webp', group: 'Kishy' },
  { label: 'Kishy Rolled', url: '/images/kishy-blanket-rolled.webp', group: 'Kishy' },
  { label: 'Kishy Size Chart', url: '/images/kishy-blanket-sizes.webp', group: 'Kishy' },
  { label: 'Kishy Features', url: '/images/kishy-blanket-features.webp', group: 'Kishy' },
  { label: 'Kishy Baby Room', url: '/images/kishy-blanket-room.webp', group: 'Kishy' },
  { label: 'Pippo Main', url: '/images/pippo-hooded-main-v2.webp', group: 'Pippo' },
  { label: 'Pippo Size Chart', url: '/images/pippo-hooded-sizes.webp', group: 'Pippo' },
  { label: 'Pippo Features', url: '/images/pippo-hooded-features.webp', group: 'Pippo' },
  { label: 'Pippo Story Guide', url: '/images/pippo-hooded-guide-story.webp', group: 'Pippo' },
  { label: 'Pippo Gifting', url: '/images/pippo-hooded-guide-gifting.webp', group: 'Pippo' },
  { label: 'Pippo Usage Moments', url: '/images/pippo-hooded-room.webp', group: 'Pippo' },
  { label: 'Bajroo Hooded Main', url: '/images/bajroo-hooded-main-v2.webp', group: 'Bajroo Hooded' },
  { label: 'Bajroo Hooded Size Chart', url: '/images/bajroo-hooded-sizes.webp', group: 'Bajroo Hooded' },
  { label: 'Bajroo Hooded Features', url: '/images/bajroo-hooded-features.webp', group: 'Bajroo Hooded' },
  { label: 'Bajroo Hooded Story Guide', url: '/images/bajroo-hooded-guide-story.webp', group: 'Bajroo Hooded' },
  { label: 'Bajroo Hooded Gifting', url: '/images/bajroo-hooded-guide-gifting.webp', group: 'Bajroo Hooded' },
  { label: 'Bajroo Hooded Usage Moments', url: '/images/bajroo-hooded-room.webp', group: 'Bajroo Hooded' },
  { label: 'Moushi Hooded Main', url: '/images/moushi-hooded-main-v2.webp', group: 'Moushi Hooded' },
  { label: 'Moushi Hooded Size Chart', url: '/images/moushi-hooded-sizes.webp', group: 'Moushi Hooded' },
  { label: 'Moushi Hooded Features', url: '/images/moushi-hooded-features.webp', group: 'Moushi Hooded' },
  { label: 'Moushi Hooded Story Guide', url: '/images/moushi-hooded-guide-story.webp', group: 'Moushi Hooded' },
  { label: 'Moushi Hooded Gifting', url: '/images/moushi-hooded-guide-gifting.webp', group: 'Moushi Hooded' },
  { label: 'Moushi Hooded Usage Moments', url: '/images/moushi-hooded-room.webp', group: 'Moushi Hooded' },
  { label: 'Bisket Hooded Main', url: '/images/bisket-hooded-main-v2.webp', group: 'Bisket Hooded' },
  { label: 'Bisket Hooded Size Chart', url: '/images/bisket-hooded-sizes.webp', group: 'Bisket Hooded' },
  { label: 'Bisket Hooded Features', url: '/images/bisket-hooded-features.webp', group: 'Bisket Hooded' },
  { label: 'Bisket Hooded Gifting', url: '/images/bisket-hooded-guide-gifting.webp', group: 'Bisket Hooded' },
  { label: 'Bisket Hooded Usage Moments', url: '/images/bisket-hooded-room.webp', group: 'Bisket Hooded' },
  { label: 'Jamblu Hooded Main', url: '/images/jamblu-hooded-main-v2.webp', group: 'Jamblu Hooded' },
  { label: 'Jamblu Hooded Size Chart', url: '/images/jamblu-hooded-sizes.webp', group: 'Jamblu Hooded' },
  { label: 'Jamblu Hooded Features', url: '/images/jamblu-hooded-features.webp', group: 'Jamblu Hooded' },
  { label: 'Jamblu Hooded Story Guide', url: '/images/jamblu-hooded-guide-story.webp', group: 'Jamblu Hooded' },
  { label: 'Jamblu Hooded Gifting', url: '/images/jamblu-hooded-guide-gifting.webp', group: 'Jamblu Hooded' },
  { label: 'Jamblu Hooded Usage Moments', url: '/images/jamblu-hooded-room.webp', group: 'Jamblu Hooded' },
  { label: 'Kishy Hooded Main', url: '/images/kishy-hooded-main-v2.webp', group: 'Kishy Hooded' },
  { label: 'Kishy Hooded Size Chart', url: '/images/kishy-hooded-sizes.webp', group: 'Kishy Hooded' },
  { label: 'Kishy Hooded Features', url: '/images/kishy-hooded-features.webp', group: 'Kishy Hooded' },
  { label: 'Kishy Hooded Story Guide', url: '/images/kishy-hooded-guide-story.webp', group: 'Kishy Hooded' },
  { label: 'Kishy Hooded Gifting', url: '/images/kishy-hooded-guide-gifting.webp', group: 'Kishy Hooded' },
  { label: 'Kishy Hooded Usage Moments', url: '/images/kishy-hooded-room.webp', group: 'Kishy Hooded' },
  { label: 'Singhu Hooded Main', url: '/images/singhu-hooded-main-v2.webp', group: 'Singhu Hooded' },
  { label: 'Singhu Hooded Size Chart', url: '/images/singhu-hooded-sizes.webp', group: 'Singhu Hooded' },
  { label: 'Singhu Hooded Features', url: '/images/singhu-hooded-features.webp', group: 'Singhu Hooded' },
  { label: 'Singhu Hooded Story Guide', url: '/images/singhu-hooded-guide-story.webp', group: 'Singhu Hooded' },
  { label: 'Singhu Hooded Gifting', url: '/images/singhu-hooded-guide-gifting.webp', group: 'Singhu Hooded' },
  { label: 'Singhu Hooded Usage Moments', url: '/images/singhu-hooded-room.webp', group: 'Singhu Hooded' },
  { label: 'Sheepu Hooded Main', url: '/images/sheepu-hooded-main-v2.webp', group: 'Sheepu Hooded' },
  { label: 'Sheepu Hooded Nursery', url: '/images/sheepu-hooded-nursery.webp', group: 'Sheepu Hooded' },
  { label: 'Sheepu Hooded Size Chart', url: '/images/sheepu-hooded-sizes.webp', group: 'Sheepu Hooded' },
  { label: 'Sheepu Hooded Features', url: '/images/sheepu-hooded-features.webp', group: 'Sheepu Hooded' },
  { label: 'Sheepu Hooded Gifting', url: '/images/sheepu-hooded-guide-gifting.webp', group: 'Sheepu Hooded' },
  { label: 'Sheepu Hooded Usage Moments', url: '/images/sheepu-hooded-room.webp', group: 'Sheepu Hooded' },
  { label: 'Kishy Swaddle Main', url: '/images/kishy-swaddle-main.webp', group: 'Kishy Swaddle' },
  { label: 'Kishy Swaddle Features', url: '/images/kishy-swaddle-features.webp', group: 'Kishy Swaddle' },
  { label: 'Kishy Swaddle Specs & Size', url: '/images/kishy-swaddle-sizes.webp', group: 'Kishy Swaddle' },
  { label: 'Bisket Swaddle Main', url: '/images/bisket-swaddle-main.webp', group: 'Bisket Swaddle' },
  { label: 'Bisket Swaddle Features', url: '/images/bisket-swaddle-features.webp', group: 'Bisket Swaddle' },
  { label: 'Bisket Swaddle Specs & Size', url: '/images/bisket-swaddle-sizes.webp', group: 'Bisket Swaddle' },
  { label: 'Singhu Swaddle Main', url: '/images/singhu-swaddle-main.webp', group: 'Singhu Swaddle' },
  { label: 'Singhu Swaddle Features', url: '/images/singhu-swaddle-features.webp', group: 'Singhu Swaddle' },
  { label: 'Singhu Swaddle Specs & Size', url: '/images/singhu-swaddle-sizes.webp', group: 'Singhu Swaddle' },
  { label: 'Jamblu Swaddle Main', url: '/images/jamblu-swaddle-main.webp', group: 'Jamblu Swaddle' },
  { label: 'Jamblu Swaddle Features', url: '/images/jamblu-swaddle-features.webp', group: 'Jamblu Swaddle' },
  { label: 'Jamblu Swaddle Specs & Size', url: '/images/jamblu-swaddle-sizes.webp', group: 'Jamblu Swaddle' },
  { label: 'Moushi Swaddle Main', url: '/images/moushi-swaddle-main.webp', group: 'Moushi Swaddle' },
  { label: 'Moushi Swaddle Features', url: '/images/moushi-swaddle-features.webp', group: 'Moushi Swaddle' },
  { label: 'Moushi Swaddle Specs & Size', url: '/images/moushi-swaddle-sizes.webp', group: 'Moushi Swaddle' },
  { label: 'Bajroo Swaddle Main', url: '/images/bajroo-swaddle-main.webp', group: 'Bajroo Swaddle' },
  { label: 'Bajroo Swaddle Features', url: '/images/bajroo-swaddle-features.webp', group: 'Bajroo Swaddle' },
  { label: 'Bajroo Swaddle Specs & Size', url: '/images/bajroo-swaddle-sizes.webp', group: 'Bajroo Swaddle' },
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

export const DEFAULT_STORE_POLICIES: StorePolicies = {
  brandLegalName: 'Gibbles Baby Boutique',
  aboutStory:
    'Gibbles was founded for parents seeking soft, dependable baby essentials crafted for delicate newborn skin. From breathable organic cotton blankets and gentle no-scratch mittens to thoughtfully organized nursery bags, every piece is designed for everyday comfort, durability, and gifting.',
  shippingCardTitle: 'Reliable Doorstep Delivery',
  shippingCardText:
    'Orders are carefully packed and dispatched within 1–2 business days with tracking sent once shipped.',
  returnsCardTitle: 'Easy Returns & Exchanges',
  returnsCardText:
    'Need a different size or received a damaged item? Contact our team for hassle-free returns or exchanges on unused, unwashed items with original tags.',
  careCardTitle: 'Parent Care Team',
  careCardText:
    'Questions about sizing, gift orders, fabric care, or delivery updates? Our team is happy to help by email or message.',
  supportPhone: '',
  supportHours: 'Monday to Saturday, 10:00 AM – 6:00 PM',
  businessAddress: '',
  returnAddress: '',
  taxOrRegistrationId: '',
  shippingPolicy:
    'Order Processing: All confirmed orders are processed and packed within 1–2 business days (excluding Sundays and public holidays).\n\nDelivery Timeframes: Standard delivery typically arrives within 3–7 business days depending on your city or PIN/postal code. Remote locations may require 2–3 additional days.\n\nShipping Charges: Free shipping eligibility and flat-rate shipping fees are shown automatically at checkout based on your order subtotal.\n\nTracking & Delays: Once your order leaves our warehouse, tracking details are shared using the contact details provided at checkout. Weather events, courier delays, or incorrect delivery addresses may occasionally extend transit times.\n\nDamaged Parcels: If a package arrives visibly tampered with or damaged, please record photos of the outer parcel and items and reach out to our Parent Care Team within 48 hours of delivery.',
  returnRefundPolicy:
    'Eligibility: Unused, unwashed items in their original packaging with tags intact are eligible for return or exchange within 7–30 days of delivery (as confirmed at purchase). For hygiene and newborn safety reasons, washed, worn, personalized, or final-sale items cannot be returned.\n\nHow to Request a Return: Email our Parent Care Team with your order number, item name, and reason for return (or clear photos if the item arrived damaged or incorrect). We will share return approval and drop-off instructions.\n\nReturn Parcel Address: Approved returns must be shipped to our official Return Address listed on this page only after receiving confirmation from our team.\n\nRefund Processing: Once the returned parcel is received and inspected (typically 2–3 business days after arrival), approved refunds are issued back to the original payment method within 5–7 business days. Original shipping fees are non-refundable unless the item was defective or sent in error.',
  privacyPolicy:
    'Information We Collect: When you sign in with Google, save favorites, or place an order, we collect only the details needed to operate your account and fulfill deliveries—such as your name, email address, delivery address, and order history.\n\nHow We Use Information: Your information is used strictly to process orders, provide customer support, save your shopping bag across devices, and improve our storefront experience.\n\nThird-Party Services: We rely on trusted cloud hosting and authentication providers to securely store orders and process logins. We never sell, rent, or trade your personal information to third-party advertisers.\n\nData Retention & Deletion: You may request access to, correction of, or deletion of your account data at any time by emailing our Parent Care Team.',
  termsConditions:
    'Acceptance of Terms: By browsing or placing an order on Gibbles, you agree to these Terms & Conditions and all posted store policies.\n\nProduct Information & Pricing: We make every effort to display accurate product details, sizes, colors, and prices. We reserve the right to correct typographical errors, update pricing, or discontinue products without prior notice.\n\nOrders & Cancellations: Order acceptance is subject to stock availability and verification. You may request cancellation before dispatch through your Account & Orders page or by contacting our Parent Care Team.\n\nIntellectual Property: All logos, product photography, text, and site designs displayed on Gibbles belong to Gibbles Baby Boutique and may not be copied or reused without written permission.\n\nLimitation of Liability: Our total liability for any order is limited to the purchase price paid for the affected product. For any disputes, please contact our Parent Care Team first so we can resolve the issue promptly and fairly.',
  safetyDisclaimer:
    'Safe Usage Notice: Baby blankets, muslin swaddles, and nursery accessories should always be used under adult supervision in accordance with safe sleep guidelines recommended by your pediatrician.\n\nFirst-Use Care: We recommend gently washing all fabric baby essentials before first use according to the care instructions on each product page.\n\nColor & Texture Variation: Natural cotton fibers and screen brightness settings may cause slight variations in shade or weave texture between product photos and the delivered item.\n\nNon-Medical Disclaimer: Product descriptions and material notes are provided for general shopping guidance only and do not constitute medical or pediatric advice.',
  footerTagline:
    'Gentle Beginnings for Little Ones. Soft, dependable baby essentials crafted for everyday comfort.',
  footerShopHeading: 'Shop',
  footerPoliciesHeading: 'Policies',
  footerTrustText: 'Secure Checkout • Verified Storefront',
  grievanceOfficerName: '',
  grievanceOfficerContact: '',
  countryOfOrigin: '',
  grievancePolicy:
    'Customer Grievance Redressal: If you have any concern regarding an order, delivery, product quality, refund, or privacy request, please contact our Parent Care Team or designated Grievance Officer listed on this page.\n\nResponse Timeline: We aim to acknowledge every written grievance within 48 hours and work toward a fair resolution within 30 days of receipt.\n\nOrder Information: Please include your Order Number, registered email address, and brief details (plus photos if applicable) so we can resolve your request quickly.',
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

const SWADDLE_COLORS = [
  'Warm Cream',
  'Honey Gold',
  'Cloud White',
  'Sweet Yellow (Singhu)',
  'Sky Blue (Jhamblu)',
  'Sweet Pink (Moushi)',
  'Pearl Cream (Kishy & Bisket)',
  'Soft Oat (Bajroo)',
];

const SWADDLE_DESCRIPTION =
  '• Super Soft Comfort: Ultra-soft plush flannel, gentle and cozy for delicate baby skin.\n• One Blanket, Many Uses: Hooded blanket, wrapper, swaddle, bath wrap, stroller & travel blanket.\n• Perfect Baby Size: 66 × 86 cm, suitable for babies aged 0–6 Months; lightweight and easy to wrap.\n• Easy Everyday Care: Machine washable and convenient for daily use.\n• Made for Gifting: Perfect for baby showers, naming ceremonies, birthdays, hospital visits and new parents.';

const SWADDLE_MATERIALS =
  'Made from soft plush flannel suitable for delicate newborn baby skin. Features a neatly finished hood, embroidered character detailing, and secure high-quality Velcro fastening. Always use under adult supervision following safe sleep guidelines.';

const SWADDLE_CARE =
  'Machine washable on a gentle cycle with mild baby detergent. Fasten Velcro before washing and air dry or tumble dry low.';

export const SWADDLE_LISTINGS: Product[] = [
  {
    id: 'swaddle-wrapper-kishy',
    order: 20,
    active: true,
    name: 'GIBBLES Baby Swaddle Wrapper for babies (KISHY)',
    subtitle: 'Soft Flannel • 0–6 Months',
    category: 'Swaddles',
    price: 400,
    organic: false,
    badge: 'New',
    isBestseller: false,
    rating: 4.7,
    reviewCount: 47,
    description: SWADDLE_DESCRIPTION,
    materialsAndSafety: SWADDLE_MATERIALS,
    careInstructions: SWADDLE_CARE,
    image: '/images/kishy-swaddle-main.webp',
    imageAlt: 'GIBBLES Baby Swaddle Wrapper for babies - Kishy Bunny in Cream',
    gallery: [
      { src: '/images/kishy-swaddle-main.webp', alt: 'Kishy Bunny baby swaddle wrapper main view' },
      { src: '/images/kishy-swaddle-features.webp', alt: 'Kishy Bunny swaddle comfort features' },
      { src: '/images/kishy-swaddle-sizes.webp', alt: 'Kishy Bunny swaddle open view and specifications' },
    ],
    colors: SWADDLE_COLORS,
    sizes: [{ id: 'standard', label: '0–6 Months (66 × 86 cm)', price: 400 }],
  },
  {
    id: 'swaddle-wrapper-bisket',
    order: 21,
    active: true,
    name: 'GIBBLES Baby Swaddle Wrapper for babies (BISKET)',
    subtitle: 'Soft Flannel • 0–6 Months',
    category: 'Swaddles',
    price: 400,
    organic: false,
    badge: 'New',
    isBestseller: false,
    rating: 4.7,
    reviewCount: 49,
    description: SWADDLE_DESCRIPTION,
    materialsAndSafety: SWADDLE_MATERIALS,
    careInstructions: SWADDLE_CARE,
    image: '/images/bisket-swaddle-main.webp',
    imageAlt: 'GIBBLES Baby Swaddle Wrapper for babies - Bisket Puppy in Cream',
    gallery: [
      { src: '/images/bisket-swaddle-main.webp', alt: 'Bisket Puppy baby swaddle wrapper main view' },
      { src: '/images/bisket-swaddle-features.webp', alt: 'Bisket Puppy swaddle comfort features' },
      { src: '/images/bisket-swaddle-sizes.webp', alt: 'Bisket Puppy swaddle open view and specifications' },
    ],
    colors: SWADDLE_COLORS,
    sizes: [{ id: 'standard', label: '0–6 Months (66 × 86 cm)', price: 400 }],
  },
  {
    id: 'swaddle-wrapper-singhu',
    order: 22,
    active: true,
    name: 'GIBBLES Baby Swaddle Wrapper for babies (SINGHU)',
    subtitle: 'Soft Flannel • 0–6 Months',
    category: 'Swaddles',
    price: 400,
    organic: false,
    badge: 'New',
    isBestseller: false,
    rating: 4.7,
    reviewCount: 46,
    description: SWADDLE_DESCRIPTION,
    materialsAndSafety: SWADDLE_MATERIALS,
    careInstructions: SWADDLE_CARE,
    image: '/images/singhu-swaddle-main.webp',
    imageAlt: 'GIBBLES Baby Swaddle Wrapper for babies - Singhu Tiger in Orange',
    gallery: [
      { src: '/images/singhu-swaddle-main.webp', alt: 'Singhu Tiger baby swaddle wrapper main view' },
      { src: '/images/singhu-swaddle-features.webp', alt: 'Singhu Tiger swaddle comfort features' },
      { src: '/images/singhu-swaddle-sizes.webp', alt: 'Singhu Tiger swaddle open view and specifications' },
    ],
    colors: SWADDLE_COLORS,
    sizes: [{ id: 'standard', label: '0–6 Months (66 × 86 cm)', price: 400 }],
  },
  {
    id: 'swaddle-wrapper-jamblu',
    order: 23,
    active: true,
    name: 'GIBBLES Baby Swaddle Wrapper for babies (JAMBLU)',
    subtitle: 'Soft Flannel • 0–6 Months',
    category: 'Swaddles',
    price: 400,
    organic: false,
    badge: 'New',
    isBestseller: false,
    rating: 4.7,
    reviewCount: 48,
    description: SWADDLE_DESCRIPTION,
    materialsAndSafety: SWADDLE_MATERIALS,
    careInstructions: SWADDLE_CARE,
    image: '/images/jamblu-swaddle-main.webp',
    imageAlt: 'GIBBLES Baby Swaddle Wrapper for babies - Jamblu Bear in Blue',
    gallery: [
      { src: '/images/jamblu-swaddle-main.webp', alt: 'Jamblu Bear baby swaddle wrapper main view' },
      { src: '/images/jamblu-swaddle-features.webp', alt: 'Jamblu Bear swaddle comfort features' },
      { src: '/images/jamblu-swaddle-sizes.webp', alt: 'Jamblu Bear swaddle open view and specifications' },
    ],
    colors: SWADDLE_COLORS,
    sizes: [{ id: 'standard', label: '0–6 Months (66 × 86 cm)', price: 400 }],
  },
  {
    id: 'swaddle-wrapper-moushi',
    order: 24,
    active: true,
    name: 'GIBBLES Baby Swaddle Wrapper for babies (MOUSHI)',
    subtitle: 'Soft Flannel • 0–6 Months',
    category: 'Swaddles',
    price: 400,
    organic: false,
    badge: 'New',
    isBestseller: false,
    rating: 4.7,
    reviewCount: 51,
    description: SWADDLE_DESCRIPTION,
    materialsAndSafety: SWADDLE_MATERIALS,
    careInstructions: SWADDLE_CARE,
    image: '/images/moushi-swaddle-main.webp',
    imageAlt: 'GIBBLES Baby Swaddle Wrapper for babies - Moushi Cat in Pink',
    gallery: [
      { src: '/images/moushi-swaddle-main.webp', alt: 'Moushi Cat baby swaddle wrapper main view' },
      { src: '/images/moushi-swaddle-features.webp', alt: 'Moushi Cat swaddle comfort features' },
      { src: '/images/moushi-swaddle-sizes.webp', alt: 'Moushi Cat swaddle open view and specifications' },
    ],
    colors: SWADDLE_COLORS,
    sizes: [{ id: 'standard', label: '0–6 Months (66 × 86 cm)', price: 400 }],
  },
  {
    id: 'swaddle-wrapper-bajroo',
    order: 25,
    active: true,
    name: 'GIBBLES Baby Swaddle Wrapper for babies (BAJROO)',
    subtitle: 'Soft Flannel • 0–6 Months',
    category: 'Swaddles',
    price: 400,
    organic: false,
    badge: 'New',
    isBestseller: false,
    rating: 4.7,
    reviewCount: 45,
    description: SWADDLE_DESCRIPTION,
    materialsAndSafety: SWADDLE_MATERIALS,
    careInstructions: SWADDLE_CARE,
    image: '/images/bajroo-swaddle-main.webp',
    imageAlt: 'GIBBLES Baby Swaddle Wrapper for babies - Bajroo Monkey in Beige',
    gallery: [
      { src: '/images/bajroo-swaddle-main.webp', alt: 'Bajroo Monkey baby swaddle wrapper main view' },
      { src: '/images/bajroo-swaddle-features.webp', alt: 'Bajroo Monkey swaddle comfort features' },
      { src: '/images/bajroo-swaddle-sizes.webp', alt: 'Bajroo Monkey swaddle open view and specifications' },
    ],
    colors: SWADDLE_COLORS,
    sizes: [{ id: 'standard', label: '0–6 Months (66 × 86 cm)', price: 400 }],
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
