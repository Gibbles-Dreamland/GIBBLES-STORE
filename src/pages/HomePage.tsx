import { FormEvent, useState } from 'react';
import { CATEGORY_CARDS } from '../data/products';
import { Product, ProductCategory, RouteView, StoreSettings } from '../types';
import { ProductCard } from '../components/ProductCard';
import { ProductImage } from '../components/ProductImage';

interface HomePageProps {
  products: Product[];
  storeSettings: StoreSettings;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onOpenProduct: (productId: string) => void;
  onAddToBag: (product: Product) => void;
  onNavigate: (route: RouteView, category?: ProductCategory | 'All') => void;
}

const FILTER_OPTIONS: Array<ProductCategory | 'All'> = [
  'All',
  'Blankets',
  'Mittens',
  'Bags',
  'Swaddles',
];

export function HomePage({
  products,
  storeSettings,
  searchQuery,
  onSearchChange,
  onOpenProduct,
  onAddToBag,
  onNavigate,
}: HomePageProps) {
  const [activeFilter, setActiveFilter] = useState<ProductCategory | 'All'>('All');

  const bestsellers = products.filter((p) => p.isBestseller);
  const query = searchQuery.trim().toLowerCase();

  const filteredProducts = bestsellers.filter((p) => {
    const matchesCat = activeFilter === 'All' || p.category === activeFilter;
    const matchesQuery =
      !query ||
      p.name.toLowerCase().includes(query) ||
      p.category.toLowerCase().includes(query) ||
      p.subtitle.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  const handleCategoryClick = (category: ProductCategory) => {
    setActiveFilter(category);
    const el = document.getElementById('bestsellers');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleMobileSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    const el = document.getElementById('bestsellers');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="flex flex-col gap-gutter-xl md:gap-section">
      {/* Mobile Search Bar */}
      <section aria-label="Search products" className="md:hidden">
        <form
          onSubmit={handleMobileSearchSubmit}
          role="search"
          className="flex items-center gap-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-lg py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search Gibbles baby products"
            placeholder="Search blankets, mittens, bags..."
            className="w-full border-0 bg-transparent p-0 font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:outline-none focus:ring-0"
          />
          <button
            type="submit"
            aria-label="Submit search"
            className="inline-flex items-center justify-center text-light-primary hover:text-light-primary-container"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              search
            </span>
          </button>
        </form>
      </section>

      {/* Split Hero Banner */}
      <section aria-label="Featured collection">
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="order-2 md:order-1 md:col-span-5 p-gutter-lg md:p-gutter-xl flex flex-col justify-center items-start gap-gutter-md md:gap-gutter-lg">
            {storeSettings.heroBadge.trim() && (
              <span className="inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md">
                {storeSettings.heroBadge}
              </span>
            )}

            <div className="flex flex-col gap-gutter-xs md:gap-gutter-sm">
              <h1 className="font-display text-display-lg-mobile md:text-display-lg text-light-on-surface text-balance">
                {storeSettings.heroTitle}
              </h1>
              <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
                {storeSettings.heroSubtitle}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-gutter-sm md:gap-gutter-md pt-gutter-xs md:pt-0">
              <a
                href="#bestsellers"
                className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-95 whitespace-nowrap shrink-0"
              >
                Shop Essentials
              </a>
              <button
                type="button"
                onClick={() => onNavigate('catalog', 'All')}
                className="hidden md:inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse Catalog
              </button>
            </div>
          </div>

          <div className="order-1 md:order-2 md:col-span-7 h-48 md:h-96 bg-light-surface-container overflow-hidden">
            <ProductImage
              src={storeSettings.heroImageUrl}
              alt="Folded organic cotton baby blanket, soft knit mittens, and quilted nursery bag"
              fallbackLabel="Gibbles Newborn Collection"
              className="w-full h-full object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* Shop by Category */}
      <section aria-labelledby="categories-heading" className="flex flex-col gap-gutter-md md:gap-gutter-lg">
        <div className="flex items-baseline justify-between">
          <h2
            id="categories-heading"
            className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
          >
            Shop by Category
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('catalog', 'All')}
            className="font-label text-label-md md:text-label-lg text-light-primary hover:underline cursor-pointer"
          >
            <span className="hidden md:inline">View all essentials</span>
            <span className="md:hidden">View all</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-gutter-sm md:gap-gutter-lg items-stretch">
          {CATEGORY_CARDS.map((cat) => (
            <button
              key={cat.category}
              type="button"
              onClick={() => handleCategoryClick(cat.category)}
              className="h-full rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col md:flex-row items-center text-center md:text-left gap-gutter-sm md:gap-gutter-lg transition-colors duration-state-change ease-state-change hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
            >
              <div className="w-14 h-14 md:w-20 md:h-20 rounded-full bg-light-surface-container-lowest overflow-hidden border border-light-outline-variant shrink-0">
                <ProductImage
                  src={cat.image}
                  alt={cat.alt}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col gap-gutter-xs">
                <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                  <span className="hidden md:inline">{cat.titleDesktop}</span>
                  <span className="md:hidden">{cat.titleMobile}</span>
                </h3>
                <p className="font-label md:font-body text-label-md md:text-body-md text-light-on-surface-variant">
                  <span className="hidden md:inline">{cat.subtitleDesktop}</span>
                  <span className="md:hidden">{cat.subtitleMobile}</span>
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Bestselling Essentials + Filter Chips */}
      <section
        id="bestsellers"
        aria-labelledby="bestsellers-heading"
        className="flex flex-col gap-gutter-md md:gap-gutter-lg"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-gutter-md">
          <div className="flex items-baseline justify-between md:justify-start gap-gutter-md">
            <h2
              id="bestsellers-heading"
              className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
            >
              Bestselling Essentials
            </h2>
            <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
              {filteredProducts.length}{' '}
              {filteredProducts.length === 1 ? 'item' : 'items'}
            </span>
          </div>

          {/* Category Filter Chips */}
          <div
            className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-gutter-xs md:pb-0"
            role="group"
            aria-label="Filter products by category"
          >
            {FILTER_OPTIONS.map((category) => {
              const isSelected = activeFilter === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setActiveFilter(category)}
                  className={`shrink-0 inline-flex items-center justify-center rounded-full px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        {/* Product Grid */}
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg items-stretch">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                storeSettings={storeSettings}
                onOpenProduct={onOpenProduct}
                onAddToBag={onAddToBag}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-light-on-surface-variant"
              aria-hidden="true"
            >
              search_off
            </span>
            <p className="font-title text-title-lg text-light-on-surface">
              No matching bestsellers
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Try clearing your filter or browsing our full baby essentials catalog.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm mt-gutter-xs">
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('All');
                  onSearchChange('');
                }}
                className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-md cursor-pointer"
              >
                Show All Bestsellers
              </button>
              <button
                type="button"
                onClick={() => onNavigate('catalog', 'All')}
                className="inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-lg py-gutter-sm font-label text-label-md cursor-pointer"
              >
                Browse Full Catalog
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Trust Strip */}
      <section
        aria-label="Why parents choose Gibbles"
        className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg md:p-gutter-xl"
      >
        <div className="grid grid-cols-3 gap-gutter-sm md:gap-gutter-xl text-center">
          <div className="flex flex-col items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined text-headline-md md:text-headline-lg text-light-primary"
              aria-hidden="true"
            >
              eco
            </span>
            <span className="font-label md:font-title text-label-md md:text-title-md text-light-on-surface">
              <span className="hidden md:inline">100% Organic Cotton</span>
              <span className="md:hidden">100% Organic</span>
            </span>
            <span className="hidden md:inline font-body text-body-md text-light-on-surface-variant">
              GOTS-certified weaves gentle on newborn skin
            </span>
          </div>

          <div className="flex flex-col items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined text-headline-md md:text-headline-lg text-light-primary"
              aria-hidden="true"
            >
              verified_user
            </span>
            <span className="font-label md:font-title text-label-md md:text-title-md text-light-on-surface">
              <span className="hidden md:inline">30-Day Gentle Returns</span>
              <span className="md:hidden">Skin-Safe</span>
            </span>
            <span className="hidden md:inline font-body text-body-md text-light-on-surface-variant">
              Easy exchanges for growing little ones
            </span>
          </div>

          <div className="flex flex-col items-center gap-gutter-xs">
            <span
              className="material-symbols-outlined text-headline-md md:text-headline-lg text-light-primary"
              aria-hidden="true"
            >
              card_giftcard
            </span>
            <span className="font-label md:font-title text-label-md md:text-title-md text-light-on-surface">
              <span className="hidden md:inline">Gift-Ready Wrapping</span>
              <span className="md:hidden">Gift Ready</span>
            </span>
            <span className="hidden md:inline font-body text-body-md text-light-on-surface-variant">
              Handwritten notes included at checkout
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
