import { FormEvent } from 'react';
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

function isSwaddleWrapper(product: Product): boolean {
  const text = `${product.name} ${product.subtitle}`.toLowerCase();
  return product.category === 'Swaddles' || text.includes('swaddle');
}

function isHoodedBlanket(product: Product): boolean {
  if (isSwaddleWrapper(product)) return false;
  const text = `${product.name} ${product.subtitle}`.toLowerCase();
  return /(hood|wrapper|bath towel)/.test(text);
}

function isCapMittenSet(product: Product): boolean {
  const text = `${product.name} ${product.subtitle}`.toLowerCase();
  return product.category === 'Mittens' || /(mitten|\bcap\b)/.test(text);
}

function pickCollectionImage(items: Product[], fallbackUrl: string): string {
  const custom = items.find(
    (p) => p.image && !p.image.includes('hero-collection.jpg')
  );
  return custom ? custom.image : fallbackUrl;
}

export function HomePage({
  products,
  storeSettings,
  searchQuery,
  onSearchChange,
  onOpenProduct,
  onAddToBag,
  onNavigate,
}: HomePageProps) {
  const query = searchQuery.trim().toLowerCase();

  const sortedActive = [...products].sort((a, b) => a.order - b.order);

  const allSeasonAll = sortedActive.filter(
    (p) => p.category === 'Blankets' && !isHoodedBlanket(p) && !isSwaddleWrapper(p)
  );
  const hoodedAll = sortedActive.filter((p) => isHoodedBlanket(p));
  const swaddlesAll = sortedActive.filter((p) => isSwaddleWrapper(p));
  const blanketsAllCount = allSeasonAll.length + hoodedAll.length;
  const capMittenAll = sortedActive.filter(
    (p) => isCapMittenSet(p) && !isHoodedBlanket(p) && !isSwaddleWrapper(p)
  );
  const otherAll = sortedActive.filter(
    (p) =>
      p.category !== 'Blankets' &&
      !isSwaddleWrapper(p) &&
      !isHoodedBlanket(p) &&
      !isCapMittenSet(p)
  );

  const matchesQuery = (p: Product) =>
    !query ||
    p.name.toLowerCase().includes(query) ||
    p.category.toLowerCase().includes(query) ||
    p.subtitle.toLowerCase().includes(query);

  const allSeasonBlankets = allSeasonAll.filter(matchesQuery);
  const hoodedBlankets = hoodedAll.filter(matchesQuery);
  const swaddleWrappers = swaddlesAll.filter(matchesQuery);
  const capMittenSets = capMittenAll.filter(matchesQuery);
  const otherEssentials = otherAll.filter(matchesQuery);

  const totalMatches =
    allSeasonBlankets.length +
    hoodedBlankets.length +
    swaddleWrappers.length +
    capMittenSets.length +
    otherEssentials.length;

  const blanketsCover = pickCollectionImage(
    [...allSeasonAll, ...hoodedAll],
    '/images/moushi-blanket-main.webp'
  );
  const swaddlesCover = pickCollectionImage(
    swaddlesAll.filter((p) => p.image.includes('-swaddle-main')),
    '/images/kishy-swaddle-main.webp'
  );
  const capMittenCover = pickCollectionImage(
    capMittenAll,
    '/images/honeycomb-mittens.jpg'
  );

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleMobileSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
    scrollToSection('bestsellers');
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
            placeholder="Search blankets, characters, wraps..."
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
                href="#all-season-blankets"
                className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-95 whitespace-nowrap shrink-0"
              >
                Shop Blankets
              </a>
              <button
                type="button"
                onClick={() => onNavigate('catalog', 'All')}
                className="hidden md:inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-secondary focus-visible:ring-offset-2 active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Browse Shop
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
            <span className="hidden md:inline">View all in Shop</span>
            <span className="md:hidden">View all</span>
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-gutter-sm md:gap-gutter-lg items-stretch">
          <button
            type="button"
            onClick={() => scrollToSection('blankets-section')}
            className="h-full rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col sm:flex-row items-center text-center sm:text-left gap-gutter-sm md:gap-gutter-lg transition-all duration-state-change ease-state-change hover:bg-light-surface-container hover:border-light-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
          >
            <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-light-surface-container-lowest overflow-hidden border border-light-outline-variant shrink-0">
              <ProductImage
                src={blanketsCover}
                alt="Baby blankets and hooded wrappers"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                <span className="hidden md:inline">Baby Blankets &amp; Wrappers</span>
                <span className="md:hidden">Blankets &amp; Wrappers</span>
              </h3>
              <p className="font-label md:font-body text-label-md md:text-body-md text-light-on-surface-variant">
                <span className="hidden md:inline">All-season &amp; hooded styles</span>
                <span className="md:hidden">All-season &amp; hooded</span>
              </p>
              <span className="font-label text-label-sm text-light-primary tabular-nums">
                {blanketsAllCount} {blanketsAllCount === 1 ? 'design' : 'designs'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('swaddles-section')}
            className="h-full rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col sm:flex-row items-center text-center sm:text-left gap-gutter-sm md:gap-gutter-lg transition-all duration-state-change ease-state-change hover:bg-light-surface-container hover:border-light-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
          >
            <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-light-surface-container-lowest overflow-hidden border border-light-outline-variant shrink-0">
              <ProductImage
                src={swaddlesCover}
                alt="Swaddles and baby wrappers"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                <span className="hidden md:inline">Swaddles &amp; Wrappers</span>
                <span className="md:hidden">Swaddles</span>
              </h3>
              <p className="font-label md:font-body text-label-md md:text-body-md text-light-on-surface-variant">
                <span className="hidden md:inline">Soft flannel newborn wraps</span>
                <span className="md:hidden">Flannel wraps</span>
              </p>
              <span className="font-label text-label-sm text-light-primary tabular-nums">
                {swaddlesAll.length} {swaddlesAll.length === 1 ? 'design' : 'designs'}
              </span>
            </div>
          </button>

          <button
            type="button"
            onClick={() => scrollToSection('cap-mitten-sets')}
            className="col-span-2 md:col-span-1 h-full rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col sm:flex-row items-center text-center sm:text-left gap-gutter-sm md:gap-gutter-lg transition-all duration-state-change ease-state-change hover:bg-light-surface-container hover:border-light-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer"
          >
            <div className="w-16 h-16 md:w-24 md:h-24 rounded-full bg-light-surface-container-lowest overflow-hidden border border-light-outline-variant shrink-0">
              <ProductImage
                src={capMittenCover}
                alt="Baby cap and mitten sets"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                <span className="hidden md:inline">Baby Cap &amp; Mitten Sets</span>
                <span className="md:hidden">Cap &amp; Mitten Sets</span>
              </h3>
              <p className="font-label md:font-body text-label-md md:text-body-md text-light-on-surface-variant">
                <span className="hidden md:inline">Soft everyday newborn sets</span>
                <span className="md:hidden">Newborn sets</span>
              </p>
              <span className="font-label text-label-sm text-light-primary tabular-nums">
                {capMittenAll.length} {capMittenAll.length === 1 ? 'design' : 'designs'}
              </span>
            </div>
          </button>
        </div>
      </section>

      {/* Product Collections */}
      <div id="bestsellers" className="flex flex-col gap-gutter-xl md:gap-section">
        {query && (
          <div className="flex items-center justify-between gap-gutter-sm rounded-md bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm">
            <p className="font-body text-body-md text-light-on-surface-variant">
              Showing <span className="font-semibold text-light-on-surface tabular-nums">{totalMatches}</span>{' '}
              {totalMatches === 1 ? 'result' : 'results'} for &ldquo;{searchQuery.trim()}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="font-label text-label-md text-light-primary hover:underline cursor-pointer shrink-0"
            >
              Clear
            </button>
          </div>
        )}

        {/* Category 1: Baby Blankets & Wrappers */}
        {(allSeasonBlankets.length > 0 || hoodedBlankets.length > 0) && (
          <div
            id="blankets-section"
            className="flex flex-col gap-gutter-lg md:gap-gutter-xl scroll-mt-24"
          >
            <div className="flex flex-col gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
              <div className="flex items-baseline justify-between gap-gutter-md">
                <h2 className="font-headline text-headline-md md:text-headline-lg text-light-on-surface">
                  Baby Blankets &amp; Wrappers
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate('catalog', 'Blankets')}
                  className="font-label text-label-md md:text-label-lg text-light-primary hover:underline cursor-pointer whitespace-nowrap shrink-0"
                >
                  View all
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-gutter-sm">
                {allSeasonBlankets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => scrollToSection('all-season-blankets')}
                    className="inline-flex items-center rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface cursor-pointer transition-colors"
                  >
                    All-Season Blankets ({allSeasonBlankets.length})
                  </button>
                )}
                {hoodedBlankets.length > 0 && (
                  <button
                    type="button"
                    onClick={() => scrollToSection('hooded-blankets')}
                    className="inline-flex items-center rounded-full bg-light-surface-container-low border border-light-outline-variant hover:border-light-primary px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface cursor-pointer transition-colors"
                  >
                    Hooded Wrappers ({hoodedBlankets.length})
                  </button>
                )}
              </div>
            </div>

            {/* Sub-category 1A: All-Season Blankets */}
            {allSeasonBlankets.length > 0 && (
              <section
                id="all-season-blankets"
                aria-labelledby="all-season-heading"
                className="flex flex-col gap-gutter-md scroll-mt-24"
              >
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-baseline gap-gutter-sm">
                    <h3
                      id="all-season-heading"
                      className="font-title text-title-lg md:text-headline-md text-light-on-surface"
                    >
                      All-Season Blankets
                    </h3>
                    <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                      {allSeasonBlankets.length}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Soft embroidered spread sheets for cozy everyday comfort.
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg items-stretch">
                  {allSeasonBlankets.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      storeSettings={storeSettings}
                      onOpenProduct={onOpenProduct}
                      onAddToBag={onAddToBag}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Sub-category 1B: Hooded Blankets & Wrappers */}
            {hoodedBlankets.length > 0 && (
              <section
                id="hooded-blankets"
                aria-labelledby="hooded-heading"
                className="flex flex-col gap-gutter-md scroll-mt-24"
              >
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-baseline gap-gutter-sm">
                    <h3
                      id="hooded-heading"
                      className="font-title text-title-lg md:text-headline-md text-light-on-surface"
                    >
                      Hooded Blankets &amp; Wrappers
                    </h3>
                    <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                      {hoodedBlankets.length}
                    </span>
                  </div>
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Newborn hooded wrappers &amp; bath towels in cute character designs.
                  </p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg items-stretch">
                  {hoodedBlankets.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      storeSettings={storeSettings}
                      onOpenProduct={onOpenProduct}
                      onAddToBag={onAddToBag}
                    />
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Category 2: Swaddles & Wrappers */}
        {swaddleWrappers.length > 0 && (
          <section
            id="swaddles-section"
            aria-labelledby="swaddles-heading"
            className="flex flex-col gap-gutter-md md:gap-gutter-lg scroll-mt-24"
          >
            <div className="flex items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-baseline gap-gutter-sm">
                  <h2
                    id="swaddles-heading"
                    className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
                  >
                    Swaddles &amp; Wrappers
                  </h2>
                  <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                    {swaddleWrappers.length}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Ultra-soft plush flannel baby swaddle wrappers in cute character designs.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('catalog', 'Swaddles')}
                className="font-label text-label-md md:text-label-lg text-light-primary hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                View all
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg items-stretch">
              {swaddleWrappers.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  storeSettings={storeSettings}
                  onOpenProduct={onOpenProduct}
                  onAddToBag={onAddToBag}
                />
              ))}
            </div>
          </section>
        )}

        {/* Category 3: Baby Cap & Mitten Sets */}
        {capMittenSets.length > 0 && (
          <section
            id="cap-mitten-sets"
            aria-labelledby="cap-mitten-heading"
            className="flex flex-col gap-gutter-md md:gap-gutter-lg scroll-mt-24"
          >
            <div className="flex items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-baseline gap-gutter-sm">
                  <h2
                    id="cap-mitten-heading"
                    className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
                  >
                    Baby Cap &amp; Mitten Sets
                  </h2>
                  <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                    {capMittenSets.length}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Gentle everyday newborn sets designed for delicate skin.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('catalog', 'Mittens')}
                className="font-label text-label-md md:text-label-lg text-light-primary hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                View all
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg items-stretch">
              {capMittenSets.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  storeSettings={storeSettings}
                  onOpenProduct={onOpenProduct}
                  onAddToBag={onAddToBag}
                />
              ))}
            </div>
          </section>
        )}

        {/* More Essentials (shown only if other category items exist) */}
        {otherEssentials.length > 0 && (
          <section
            id="more-essentials"
            aria-labelledby="more-essentials-heading"
            className="flex flex-col gap-gutter-md md:gap-gutter-lg scroll-mt-24"
          >
            <div className="flex items-end justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-sm">
              <div className="flex flex-col gap-0.5">
                <div className="flex items-baseline gap-gutter-sm">
                  <h2
                    id="more-essentials-heading"
                    className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
                  >
                    More Essentials
                  </h2>
                  <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
                    {otherEssentials.length}
                  </span>
                </div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Nursery bags &amp; everyday essentials.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('catalog', 'All')}
                className="font-label text-label-md md:text-label-lg text-light-primary hover:underline cursor-pointer whitespace-nowrap shrink-0"
              >
                View all
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-gutter-md md:gap-gutter-lg items-stretch">
              {otherEssentials.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  storeSettings={storeSettings}
                  onOpenProduct={onOpenProduct}
                  onAddToBag={onAddToBag}
                />
              ))}
            </div>
          </section>
        )}

        {/* Empty Search State */}
        {totalMatches === 0 && (
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-light-on-surface-variant"
              aria-hidden="true"
            >
              search_off
            </span>
            <p className="font-title text-title-lg text-light-on-surface">
              No matching products
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Try clearing your search or browsing our full catalog in Shop.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-gutter-sm mt-gutter-xs">
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-md cursor-pointer"
              >
                Show All Collections
              </button>
              <button
                type="button"
                onClick={() => onNavigate('catalog', 'All')}
                className="inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-lg py-gutter-sm font-label text-label-md cursor-pointer"
              >
                Browse Full Shop
              </button>
            </div>
          </div>
        )}

        {/* Full Shop CTA */}
        {totalMatches > 0 && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => onNavigate('catalog', 'All')}
              className="inline-flex items-center justify-center gap-gutter-xs rounded-full bg-light-surface-container-lowest border border-light-outline-variant hover:border-light-primary hover:bg-light-surface-container-low text-light-primary px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change cursor-pointer"
            >
              <span>View All Products in Shop</span>
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
        )}
      </div>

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
