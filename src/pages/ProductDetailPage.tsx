import { useEffect, useState } from 'react';
import { formatMoney } from '../data/products';
import { Product, ProductCategory, RouteView, StoreSettings } from '../types';
import { ProductImage } from '../components/ProductImage';

interface ProductDetailPageProps {
  product: Product;
  storeSettings: StoreSettings;
  isSaved: boolean;
  onToggleSaved: (productId: string) => void;
  onAddToBag: (
    product: Product,
    color: string,
    sizeLabel: string,
    unitPrice: number,
    quantity: number
  ) => void;
  onNavigate: (route: RouteView, category?: ProductCategory | 'All') => void;
}

export function ProductDetailPage({
  product,
  storeSettings,
  isSaved,
  onToggleSaved,
  onAddToBag,
  onNavigate,
}: ProductDetailPageProps) {
  const [selectedThumbIdx, setSelectedThumbIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors[0]);
  const [selectedSizeId, setSelectedSizeId] = useState(product.sizes[0].id);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedThumbIdx(0);
    setSelectedColor(product.colors[0]);
    setSelectedSizeId(product.sizes[0].id);
    setQuantity(1);
    // Reset only when navigating to a different product
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  const activeSize =
    product.sizes.find((s) => s.id === selectedSizeId) || product.sizes[0];
  const activeGalleryImage =
    product.gallery[selectedThumbIdx] || product.gallery[0];
  const totalButtonPrice = activeSize.price * quantity;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Desktop Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="hidden md:flex items-center gap-gutter-sm font-label text-label-md text-light-on-surface-variant"
      >
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="hover:text-light-primary cursor-pointer"
        >
          Home
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate('catalog', 'All')}
          className="hover:text-light-primary cursor-pointer"
        >
          Shop
        </button>
        <span aria-hidden="true">/</span>
        <button
          type="button"
          onClick={() => onNavigate('catalog', product.category)}
          className="hover:text-light-primary cursor-pointer"
        >
          {product.category}
        </button>
        <span aria-hidden="true">/</span>
        <span className="text-light-on-surface">{product.name}</span>
      </nav>

      {/* 2-Column Product Detail */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-xl items-start">
        {/* Left Gallery */}
        <section
          aria-label="Product photos"
          className="md:col-span-6 flex flex-col gap-gutter-sm md:gap-gutter-md"
        >
          <div className="relative w-full aspect-square rounded-xl bg-light-surface-container-low border border-light-outline-variant overflow-hidden">
            <ProductImage
              src={activeGalleryImage.src}
              alt={activeGalleryImage.alt}
              fallbackLabel={product.name}
              className="w-full h-full object-cover"
            />
            {product.badge && (
              <span
                role="status"
                className="absolute top-3 left-3 md:top-4 md:left-4 inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md"
              >
                {product.badge}
              </span>
            )}

            <button
              type="button"
              onClick={() => onToggleSaved(product.id)}
              aria-label={`Save ${product.name}`}
              aria-pressed={isSaved}
              className="absolute top-3 right-3 md:top-4 md:right-4 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container active:scale-95 cursor-pointer"
            >
              <span
                className={`material-symbols-outlined text-title-lg ${
                  isSaved ? 'text-light-primary' : ''
                }`}
                style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
                aria-hidden="true"
              >
                favorite
              </span>
            </button>
          </div>

          <div
            className="grid grid-cols-3 gap-gutter-sm md:gap-gutter-md"
            role="group"
            aria-label="Gallery thumbnails"
          >
            {product.gallery.map((thumb, idx) => {
              const isSelected = selectedThumbIdx === idx;
              return (
                <button
                  key={`${thumb.src}-${idx}`}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedThumbIdx(idx)}
                  className={`aspect-square rounded-md overflow-hidden bg-light-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer ${
                    isSelected
                      ? 'border-2 border-light-primary'
                      : 'border border-light-outline-variant'
                  }`}
                >
                  <ProductImage
                    src={thumb.src}
                    alt={thumb.alt}
                    className="w-full h-full object-cover"
                  />
                </button>
              );
            })}
          </div>
        </section>

        {/* Right Info & Purchase Controls */}
        <section
          aria-labelledby="product-title"
          className="md:col-span-6 flex flex-col gap-gutter-lg md:gap-gutter-xl"
        >
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-start justify-between gap-gutter-md">
              <h1
                id="product-title"
                className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface"
              >
                {product.name}
              </h1>
              <span className="font-headline text-headline-md md:text-headline-lg text-light-primary tabular-nums shrink-0">
                {formatMoney(activeSize.price, storeSettings)}
              </span>
            </div>

            <div className="flex items-center gap-gutter-sm">
              <div
                className="flex items-center gap-gutter-xs text-accent"
                aria-label={`Rated ${product.rating} out of 5 stars`}
              >
                <span
                  className="material-symbols-outlined text-title-md"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                  aria-hidden="true"
                >
                  star
                </span>
                <span className="font-label text-label-md text-light-on-surface tabular-nums">
                  {product.rating.toFixed(1)}
                </span>
              </div>
              <span className="font-body text-body-md text-light-on-surface-variant">
                • {product.reviewCount} parent reviews
              </span>
            </div>

            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              {product.description}
            </p>
          </div>

          {/* Color */}
          <div className="flex flex-col gap-gutter-sm">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-lg text-light-on-surface">
                Color
              </span>
              <span className="font-body text-body-md text-light-on-surface-variant">
                {selectedColor}
              </span>
            </div>
            <div
              className="flex flex-wrap items-center gap-gutter-sm"
              role="group"
              aria-label="Choose color"
            >
              {product.colors.map((color) => {
                const active = selectedColor === color;
                return (
                  <button
                    key={color}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedColor(color)}
                    className={`inline-flex items-center gap-gutter-xs rounded-full px-gutter-lg py-gutter-sm font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {color}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Size */}
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-lg text-light-on-surface">
              Size
            </span>
            <div
              className="grid grid-cols-2 gap-gutter-sm md:gap-gutter-md"
              role="group"
              aria-label="Choose size"
            >
              {product.sizes.map((size) => {
                const active = activeSize.id === size.id;
                return (
                  <button
                    key={size.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setSelectedSizeId(size.id)}
                    className={`rounded-md px-gutter-md py-gutter-sm md:py-gutter-md text-center font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary'
                        : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                    }`}
                  >
                    {size.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity & Add to Bag */}
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md pt-gutter-xs md:pt-0">
            <div className="inline-flex items-center rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-gutter-xs gap-gutter-sm">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-8 h-8 md:w-9 md:h-9 rounded-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  remove
                </span>
              </button>
              <span className="font-label text-label-lg text-light-on-surface tabular-nums min-w-6 text-center">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Increase quantity"
                className="w-8 h-8 md:w-9 md:h-9 rounded-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  add
                </span>
              </button>
            </div>

            <button
              type="button"
              onClick={() =>
                onAddToBag(
                  product,
                  selectedColor,
                  activeSize.label,
                  activeSize.price,
                  quantity
                )
              }
              className="flex-1 inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg md:px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-95 cursor-pointer whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add_shopping_cart
              </span>
              <span className="tabular-nums">
                Add to Bag — {formatMoney(totalButtonPrice, storeSettings)}
              </span>
            </button>
          </div>

          {/* Material & Care Accordions */}
          <div className="flex flex-col gap-gutter-sm">
            <details
              open
              className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md group"
            >
              <summary className="flex items-center justify-between cursor-pointer font-title text-title-md text-light-on-surface list-none">
                <span>Materials &amp; Safety</span>
                <span
                  className="material-symbols-outlined text-title-lg text-light-on-surface-variant transition-transform group-open:rotate-180"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <p className="mt-gutter-sm font-body text-body-md text-light-on-surface-variant text-pretty">
                {product.materialsAndSafety}
              </p>
            </details>

            <details className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md group">
              <summary className="flex items-center justify-between cursor-pointer font-title text-title-md text-light-on-surface list-none">
                <span>Care Instructions</span>
                <span
                  className="material-symbols-outlined text-title-lg text-light-on-surface-variant transition-transform group-open:rotate-180"
                  aria-hidden="true"
                >
                  expand_more
                </span>
              </summary>
              <p className="mt-gutter-sm font-body text-body-md text-light-on-surface-variant text-pretty">
                {product.careInstructions}
              </p>
            </details>
          </div>
        </section>
      </div>
    </div>
  );
}
