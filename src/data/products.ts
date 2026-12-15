import { BagItem, Product, ShippingAddress } from '../types';

export const BRAND_LOGO_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrDnmQ464uYYg7LSzIzw327eB6jlLqcvWRCG9k0bxKEmSx9JWyJI9FvapmFcYVllJiWyZ9oYl46e5IvzQ1qEmNA7vOJkPpTvX2LmbG7kG9ZpxlXQ14p7jcshefiPv_yfY1XX-LfcJVAT3LgWcWORz9Eruqc_yxmWQfk9eUZmSdErHTZ6NggsaoE_B3IyYFzPb7WG1J_4PG-6GOTDA_ZMJ7Qgw2R-rXxmN337XD21bCAMUVQQG8Nu098dVqg';

export const HERO_IMAGE_URL =
  'https://lh3.googleusercontent.com/aida/ALJJyrAsyOoODgMy9C5a7LCAkmXU64MOZNVtF-xrUDdaJokMPTVuB5t9sNF6ciJUUpkYNQcuqpAZEkigSHatUapbCC_gKXy6BGSgW-ieDFvM24kSM_HtOsiSBeySCr6kbWnM1teAfAhj0OPEiuHNJRmTx1DdU_ZmX1U_KPjpTcLwnq2KqeRpn2yzHGmtpsqtBplyHTn1AFv20_wI2WAj33FNgco1pEIqTxK95opo4RmZ-XO0kURQGVyopf2Q5rtkNj_iEOLHNQ';

const IMG_CLOUD_BLANKET =
  'https://lh3.googleusercontent.com/aida/ALJJyrDiV3isPeT_3O_hxef0lpDiGtSXtBmw8NMvFBPjjsP0TtVjbVOWKzu2cpNyTT5K2OjegKplWhNUYKMXuAK8bF_HolYPbm3d9abiKe2qLHd_qO_iIqrISMUS7o48_JZI9KHCY6Cl6U-fAc5JeoL3LfOeaSgzMWwZuWOcxTEoAegd_avnk1va6CvoRk4kVXLXKYicXl7-ZbWcmHJf4VlkaHm666OljiNAgFk7NC0prvKsS_9YhS45Z_N_Vj4M2Ow';

const IMG_HONEYCOMB_MITTENS =
  'https://lh3.googleusercontent.com/aida/ALJJyrDikr3BFy4UlfeTfwHzUCueQoTgv5u25JRjEHJw93WmeNsuWCjmn1jLnGB5Z7bzvbuLH3Dyl3US_QbcuGee1T4Ohv6IBtI3RHtXfvEH29iOJbIVwsN54UmcOFreEs_cTCKiA_Ht5fY_8y4AiRsR5ppGAOMBE461-kJDcnZ7oJh7rCna0doN7hEwfsuxRc0kKn2gxPo9H6fKMMJ-fEGSZ445G_W1OHcypRy1DPln0TNY6uPwKNlRdCe5Ddbnv1aeeTw';

const IMG_QUILTED_BAG =
  'https://lh3.googleusercontent.com/aida/ALJJyrBUmx-6-BPgYIVTGQrzwwHkmkYiyxoQ7qO_KQclY6FjGxRMxWanqgwzBYoL_Wq9XT2ukURZ-DBlU-MGbQXAYfMtCv_p8SIiizZyRRpzSoh3afwmr--NDE54HdhN7g7Hy1dy1c3C1RGjGwPxF7ZkEW2d5a06qGVevDTmAYyYxZ-CMn4iZl3TB6NsdDyclBwFU2omPoDkpscGlgxCfz1Hyb7T1m05VC8wIDKjZUpknkmx3p8t57ERWzjY5MmW';

const IMG_MUSLIN_SWADDLE =
  'https://lh3.googleusercontent.com/aida/ALJJyrBoqzuXZZjRVbqlAFBZ8bHoOuFV1OTP3pTFghOu446lL-T_GxCarUmqkEYDvHTXJNcYh0_AWUW6bP4RCeu2Xg5YxW99ft7b9ODwHFqOGy_WmrwDODqowJd9a78HKu49VfsZpdy74sb2qYwT3bhRDC2mcMiGRISzRKUPSEJu4JdG3rzCNYiG0KsbwnhluSpA4C9XBc0fOULKCR9EYMoqnOO1eifWRk3c3n7kNxpRRWvabRxP6Vz6xPe_n_XXui1K';

const IMG_WAFFLE_BLANKET =
  'https://lh3.googleusercontent.com/aida/ALJJyrAhkpalb9rwLrUPytW4eTqS3_lry2913p1EMnrSBBPndAEeKf745ZF_chChEb-es5y3nSAjJwm3AWZyAkIETskBT4zSthvQAcL6AAD9pUFr7O3GmW8rAQvpf7MKsSZUc-o-M_ftYAEkB9fHx4nd9ks9ayQuiiEjNwH0WZA58hvV2c_Nx16R10Zh1HliDXYnOSgUZM5exfJr8oeStE4ROYeFJlTgc4hTtpa6VM4Tgk9fRTYFBFv9RbeU0MytxvM';

const IMG_STROLLER_CADDY =
  'https://lh3.googleusercontent.com/aida/ALJJyrAOMq83sOsef1wluKp5WzD4h6yfUTGv2Q7qhnC_vHg-eeIrZcVvSkELOUFW9d9zfwsQ6tI6FTSr3aoa-OZI-ENli-GAs24sva9TASYWvX0BbcomhdeHaW7yTcjkUtcukoBRCCZDZedgZSS5N_RAk-5MgC6cvtMID23yv154XzuniOTZ3Cqr1eSeHMjjTg72J-QuDAaosRaqs-zhZvwzz3UsN1XBwG8r5bMEzuiiDMtdNy5w4LPNSGmPUs6DaKtM';

export const PRODUCTS: Product[] = [
  {
    id: 'cloud-knit-blanket',
    order: 1,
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
    careInstructions:
      'Machine wash cold gentle cycle. Tumble dry low.',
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
    careInstructions:
      'Wipe clean with a damp cloth and mild soap; air dry.',
    image: IMG_STROLLER_CADDY,
    imageAlt: 'Sand Stroller Caddy bag',
    gallery: [
      { src: IMG_STROLLER_CADDY, alt: 'Stroller Caddy organized compartments' },
      { src: IMG_QUILTED_BAG, alt: 'Paired with Oat Quilted Tote' },
      { src: HERO_IMAGE_URL, alt: 'Everyday travel essentials' },
    ],
    colors: ['Sand', 'Warm Oat'],
    sizes: [
      { id: 'universal', label: 'Universal Stroller Fit', price: 42 },
    ],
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
    subtitleDesktop: '12 organic knit & muslin styles',
    subtitleMobile: '12 styles',
    image: IMG_CLOUD_BLANKET,
    alt: 'Baby blankets',
  },
  {
    category: 'Mittens',
    titleDesktop: 'Mittens',
    titleMobile: 'Mittens',
    subtitleDesktop: '8 soft no-scratch pairs',
    subtitleMobile: '8 styles',
    image: IMG_HONEYCOMB_MITTENS,
    alt: 'Baby mittens',
  },
  {
    category: 'Bags',
    titleDesktop: 'Nursery Bags',
    titleMobile: 'Bags',
    subtitleDesktop: '6 quilted totes & caddies',
    subtitleMobile: '6 styles',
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
