import { FormEvent, useState } from 'react';
import { Product, ProductCategory, StoreSettings } from '../types';
import { ProductCard } from '../components/ProductCard';

interface CatalogPageProps {
  products: Product[];
  storeSettings: StoreSettings;
  activeCategory: ProductCategory | 'All';
  searchQuery: string;
  onCategoryChange: (cat: ProductCategory | 'All') => void;
  onSearchChange: (q: string) => void;
  onOpenProduct: (productId: string) => void;
  onAddToBag: (product: Product) => void;
}

const SIDEBAR_CATEGORIES: Array<{
  value: ProductCategory | 'All';
  desktopLabel: string;
  mobileLabel: string;
}> = [
  { value: 'All', desktopLabel: 'All Essentials', mobileLabel: 'All' },
  { value: 'Blankets', desktopLabel: 'Blankets', mobileLabel: 'Blankets' },
  { value: 'Mittens', desktopLabel: 'Mittens', mobileLabel: 'Mittens' },
  { value: 'Bags', desktopLabel: 'Bags', mobileLabel: 'Bags' },
  { value: 'Swaddles', desktopLabel: 'Swaddles & Wrappers', mobileLabel: 'Swaddles' },
];

type SortMode = 'featured' | 'price-asc' | 'price-desc';

export function CatalogPage({
  products,
  storeSettings,
  activeCategory,
  searchQuery,
  onCategoryChange,
  onSearchChange,
  onOpenProduct,
  onAddToBag,
}: CatalogPageProps) {
  const [organicOnly, setOrganicOnly] = useState(false);
  const [sortMode, setSortMode] = useState<SortMode>('featured');

  const query = searchQuery.trim().toLowerCase();

  const filteredAndSorted = [...products]
    .filter((product) => {
      const matchesCat =
        activeCategory === 'All' || product.category === activeCategory;
      const matchesOrganic = !organicOnly || product.organic;
      const matchesQuery =
        !query ||
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.subtitle.toLowerCase().includes(query);
      return matchesCat && matchesOrganic && matchesQuery;
    })
    .sort((a, b) => {
      if (sortMode === 'price-asc') return a.price - b.price;
      if (sortMode === 'price-desc') return b.price - a.price;
      return a.order - b.order;
    });

  const handleReset = () => {
    onSearchChange('');
    setOrganicOnly(false);
    setSortMode('featured');
    onCategoryChange('All');
  };

  const handleSearchSubmit = (e: FormEvent) => {
    e.preventDefault();
  };

  return (
    <div className="flex flex-col gap-gutter-lg md:gap-gutter-xl">
      {/* Catalog Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-xs md:gap-gutter-lg md:border-b md:border-light-outline-variant md:pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <div className="flex items-baseline justify-between gap-gutter-sm">
            <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
              Baby Essentials
            </h1>
            <span className="md:hidden font-label text-label-md text-light-on-surface-variant tabular-nums">
              {filteredAndSorted.length}{' '}
              {filteredAndSorted.length === 1 ? 'item' : 'items'}
            </span>
          </div>
          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant">
            Soft organic cotton blankets, no-scratch mittens, and quilted nursery bags.
          </p>
        </div>

        {/* Desktop Count & Sort */}
        <div className="hidden md:flex items-center gap-gutter-lg shrink-0">
          <span className="font-label text-label-md text-light-on-surface-variant tabular-nums">
            {filteredAndSorted.length}{' '}
            {filteredAndSorted.length === 1 ? 'item' : 'items'}
          </span>
          <div className="flex items-center gap-gutter-xs">
            <label
              htmlFor="catalog-sort-desktop"
              className="font-label text-label-md text-light-on-surface-variant"
            >
              Sort:
            </label>
            <select
              id="catalog-sort-desktop"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Mobile Search + Chips + Sort */}
      <div className="flex flex-col gap-gutter-md md:hidden">
        <form
          onSubmit={handleSearchSubmit}
          role="search"
          className="flex items-center gap-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-lg py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary"
        >
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search baby essentials"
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

        <div className="flex flex-col gap-gutter-sm">
          <div
            className="flex items-center gap-gutter-sm overflow-x-auto no-scrollbar pb-gutter-xs"
            role="group"
            aria-label="Product categories"
          >
            {SIDEBAR_CATEGORIES.map((cat) => {
              const isSelected = activeCategory === cat.value;
              return (
                <button
                  key={cat.value}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => onCategoryChange(cat.value)}
                  className={`shrink-0 inline-flex items-center justify-center rounded-full px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change ease-state-change ${
                    isSelected
                      ? 'bg-light-primary text-light-on-primary'
                      : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  {cat.mobileLabel}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between gap-gutter-sm">
            <button
              type="button"
              aria-pressed={organicOnly}
              onClick={() => setOrganicOnly((v) => !v)}
              className={`inline-flex items-center gap-gutter-xs rounded-full px-gutter-md py-gutter-xs font-label text-label-md transition-colors duration-state-change ease-state-change ${
                organicOnly
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-low border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-label-lg ${
                  organicOnly ? 'text-light-on-primary' : 'text-light-primary'
                }`}
                aria-hidden="true"
              >
                eco
              </span>
              <span>Organic Only</span>
            </button>

            <div className="flex items-center gap-gutter-xs">
              <label
                htmlFor="catalog-sort-mobile"
                className="font-label text-label-md text-light-on-surface-variant"
              >
                Sort:
              </label>
              <select
                id="catalog-sort-mobile"
                value={sortMode}
                onChange={(e) => setSortMode(e.target.value as SortMode)}
                className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
              >
                <option value="featured">Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Desktop Sidebar + Product Grid */}
      <div id="catalog-grid" className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-start">
        {/* Desktop Filter Sidebar */}
        <aside
          aria-label="Catalog filters"
          className="hidden md:flex md:col-span-3 rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg flex-col gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">
              Category
            </h2>
            <div className="flex flex-col gap-gutter-xs" role="group" aria-label="Product categories">
              {SIDEBAR_CATEGORIES.map((cat) => {
                const isSelected = activeCategory === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onCategoryChange(cat.value)}
                    className={`w-full text-left rounded-full px-gutter-md py-gutter-sm font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                      isSelected
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {cat.desktopLabel}
                  </button>
                );
              })}
            </div>
          </div>

          <hr className="border-light-outline-variant" />

          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-light-on-surface">
              Material
            </h2>
            <button
              type="button"
              aria-pressed={organicOnly}
              onClick={() => setOrganicOnly((v) => !v)}
              className={`inline-flex items-center justify-center gap-gutter-xs rounded-full px-gutter-md py-gutter-sm font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                organicOnly
                  ? 'bg-light-primary text-light-on-primary'
                  : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
              }`}
            >
              <span
                className={`material-symbols-outlined text-label-lg ${
                  organicOnly ? 'text-light-on-primary' : 'text-light-primary'
                }`}
                aria-hidden="true"
              >
                eco
              </span>
              <span>100% Organic Only</span>
            </button>
          </div>
        </aside>

        {/* Product Results */}
        <section aria-label="Product results" className="md:col-span-9">
          {filteredAndSorted.length > 0 ? (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-stretch">
              {filteredAndSorted.map((product) => (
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
                No matching essentials
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                Try clearing your search or switching categories.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="mt-gutter-xs inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-lg py-gutter-sm font-label text-label-md cursor-pointer"
              >
                Show All Items
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
