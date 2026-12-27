import { useEffect, useMemo, useState } from 'react';
import { formatMoney } from '../data/products';
import { Product, ProductCategory, RouteView, StoreSettings } from '../types';
import { normalizeImageUrl, ProductImage } from '../components/ProductImage';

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

function isInfographicSlide(url: string): boolean {
  return /(sizes|features|room|chart|guide)/i.test(url);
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

  const galleryImages = useMemo(() => {
    const seen = new Set<string>();
    const ordered: Array<{ src: string; alt: string }> = [];
    const pushUnique = (rawSrc: string, alt: string) => {
      const normalized = normalizeImageUrl(rawSrc);
      if (!normalized || seen.has(normalized)) return;
      seen.add(normalized);
      ordered.push({ src: normalized, alt });
    };
    pushUnique(product.image, product.imageAlt || product.name);
    product.gallery.forEach((g, idx) => {
      pushUnique(g.src, g.alt || `${product.name} photo ${idx + 1}`);
    });
    return ordered.length > 0
      ? ordered
      : [{ src: normalizeImageUrl(product.image), alt: product.name }];
  }, [product.image, product.imageAlt, product.name, product.gallery]);

  useEffect(() => {
    setSelectedThumbIdx(0);
    setSelectedColor(product.colors[0]);
    setSelectedSizeId(product.sizes[0].id);
    setQuantity(1);
    // Reset only when navigating to a different product
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [product.id]);

  useEffect(() => {
    if (selectedThumbIdx >= galleryImages.length) {
      setSelectedThumbIdx(0);
    }
  }, [galleryImages.length, selectedThumbIdx]);

  const activeSize =
    product.sizes.find((s) => s.id === selectedSizeId) || product.sizes[0];
  const activeGalleryImage =
    galleryImages[selectedThumbIdx] || galleryImages[0];
  const activeIsInfographic = isInfographicSlide(activeGalleryImage.src);
  const totalButtonPrice = activeSize.price * quantity;
  const hasMultiplePhotos = galleryImages.length > 1;

  const showPrevPhoto = () => {
    setSelectedThumbIdx((i) =>
      i === 0 ? galleryImages.length - 1 : i - 1
    );
  };

  const showNextPhoto = () => {
    setSelectedThumbIdx((i) =>
      i === galleryImages.length - 1 ? 0 : i + 1
    );
  };

  return (
    <div className="flex flex-col gap-gutter-md md:gap-gutter-lg">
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
        <span className="text-light-on-surface truncate max-w-md">{product.name}</span>
      </nav>

      {/* 2-Column Product Detail */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter-lg lg:gap-gutter-xl items-start">
        {/* Left Gallery */}
        <section
          aria-label="Product photos"
          className="md:col-span-6 lg:col-span-6 md:sticky md:top-24 flex flex-col gap-gutter-sm"
        >
          <div className="relative w-full md:max-w-[520px] md:mx-auto aspect-square rounded-xl bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden group shadow-xs">
            <ProductImage
              src={activeGalleryImage.src}
              alt={activeGalleryImage.alt}
              fallbackLabel={product.name}
              className={
                activeIsInfographic
                  ? 'w-full h-full object-contain bg-light-surface-container-lowest p-2'
                  : 'w-full h-full object-cover'
              }
              priority
            />
            {product.badge && (
              <span
                role="status"
                className="absolute top-3 left-3 md:top-4 md:left-4 inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md shadow-xs"
              >
                {product.badge}
              </span>
            )}

            <button
              type="button"
              onClick={() => onToggleSaved(product.id)}
              aria-label={`Save ${product.name}`}
              aria-pressed={isSaved}
              className="absolute top-3 right-3 md:top-4 md:right-4 inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest/95 border border-light-outline-variant text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container active:scale-95 cursor-pointer shadow-xs"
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

            {hasMultiplePhotos && (
              <>
                <button
                  type="button"
                  onClick={showPrevPhoto}
                  aria-label="Previous photo"
                  className="absolute left-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-lowest transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer shadow-xs"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={showNextPhoto}
                  aria-label="Next photo"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 inline-flex items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest/90 border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-lowest transition-opacity md:opacity-0 md:group-hover:opacity-100 focus-visible:opacity-100 cursor-pointer shadow-xs"
                >
                  <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
                <span className="absolute bottom-3 right-3 rounded-full bg-light-on-surface/65 text-light-surface px-2.5 py-0.5 font-label text-label-sm tabular-nums">
                  {selectedThumbIdx + 1} / {galleryImages.length}
                </span>
              </>
            )}
          </div>

          {hasMultiplePhotos && (
            <div
              className="grid grid-cols-5 gap-2 md:gap-2.5 md:max-w-[520px] md:mx-auto w-full"
              role="group"
              aria-label="Gallery thumbnails"
            >
              {galleryImages.map((thumb, idx) => {
                const isSelected = selectedThumbIdx === idx;
                const thumbIsInfo = isInfographicSlide(thumb.src);
                return (
                  <button
                    key={`${thumb.src}-${idx}`}
                    type="button"
                    aria-pressed={isSelected}
                    aria-label={`View photo ${idx + 1}`}
                    onClick={() => setSelectedThumbIdx(idx)}
                    className={`aspect-square rounded-lg overflow-hidden bg-light-surface-container-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary cursor-pointer transition-all ${
                      isSelected
                        ? 'border-2 border-light-primary ring-2 ring-light-primary/20'
                        : 'border border-light-outline-variant hover:border-light-primary/60 opacity-85 hover:opacity-100'
                    }`}
                  >
                    <ProductImage
                      src={thumb.src}
                      alt={thumb.alt}
                      className={
                        thumbIsInfo
                          ? 'w-full h-full object-contain p-0.5 bg-light-surface-container-lowest'
                          : 'w-full h-full object-cover'
                      }
                    />
                  </button>
                );
              })}
            </div>
          )}
        </section>

        {/* Right Info & Purchase Controls */}
        <section
          aria-labelledby="product-title"
          className="md:col-span-6 lg:col-span-6 flex flex-col gap-gutter-md lg:gap-gutter-lg"
        >
          <div className="flex flex-col gap-gutter-xs pb-gutter-md border-b border-light-outline-variant">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => onNavigate('catalog', product.category)}
                className="font-label text-label-md uppercase tracking-wider text-light-primary hover:underline cursor-pointer"
              >
                {product.category}
              </button>
              {product.subtitle.trim() && (
                <>
                  <span className="text-light-outline-variant" aria-hidden="true">
                    •
                  </span>
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    {product.subtitle}
                  </span>
                </>
              )}
            </div>

            <h1
              id="product-title"
              className="font-headline text-headline-md md:text-[1.75rem] leading-tight text-light-on-surface text-balance"
            >
              {product.name}
            </h1>

            <div className="flex items-center gap-gutter-sm pt-0.5">
              <div
                className="inline-flex items-center gap-1 rounded-full bg-light-surface-container-low border border-light-outline-variant px-2.5 py-0.5 text-accent"
                aria-label={`Rated ${product.rating} out of 5 stars`}
              >
                <span
                  className="material-symbols-outlined text-[16px]"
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
                {product.reviewCount} parent reviews
              </span>
            </div>

            {/* Prominent Price Row */}
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 pt-gutter-sm">
              <span className="font-headline text-[1.95rem] md:text-[2.1rem] leading-none font-semibold text-light-primary tabular-nums">
                {formatMoney(activeSize.price, storeSettings)}
              </span>
              {storeSettings.currencyCode === 'INR' && (
                <span className="font-label text-label-md text-light-on-surface-variant">
                  Inclusive of all taxes
                </span>
              )}
            </div>
            {storeSettings.freeShippingThreshold > 0 && (
              <p className="font-body text-body-md text-light-on-surface-variant flex items-center gap-1.5 pt-0.5">
                <span
                  className="material-symbols-outlined text-[17px] text-light-primary"
                  aria-hidden="true"
                >
                  local_shipping
                </span>
                <span>
                  {activeSize.price >= storeSettings.freeShippingThreshold
                    ? 'Eligible for free doorstep shipping'
                    : `Free shipping on orders over ${formatMoney(
                        storeSettings.freeShippingThreshold,
                        storeSettings
                      )}`}
                </span>
              </p>
            )}
          </div>

          <p className="font-body text-body-md md:text-body-lg leading-relaxed text-light-on-surface-variant text-pretty max-w-prose">
            {product.description}
          </p>

          {/* Color */}
          <div className="flex flex-col gap-gutter-xs">
            <div className="flex items-center gap-2">
              <span className="font-label text-label-lg text-light-on-surface">
                Color:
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
                        ? 'bg-light-primary text-light-on-primary shadow-xs'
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
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-lg text-light-on-surface">
              Size
            </span>
            <div
              className="flex flex-wrap items-center gap-gutter-sm"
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
                    className={`min-w-[132px] rounded-md px-gutter-lg py-gutter-sm text-center font-label text-label-md transition-colors duration-state-change ease-state-change cursor-pointer ${
                      active
                        ? 'bg-light-primary text-light-on-primary shadow-xs'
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
          <div className="flex items-center gap-gutter-sm md:gap-gutter-md pt-gutter-xs">
            <div className="inline-flex items-center rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-xs py-gutter-xs gap-gutter-xs shrink-0">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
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
                className="w-9 h-9 rounded-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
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
              className="flex-1 inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-lg md:px-gutter-xl py-3.5 font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-95 cursor-pointer whitespace-nowrap shadow-xs"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                add_shopping_cart
              </span>
              <span className="tabular-nums">
                Add to Bag — {formatMoney(totalButtonPrice, storeSettings)}
              </span>
            </button>
          </div>

          {/* Compact Trust Strip */}
          <div className="grid grid-cols-3 gap-gutter-xs rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-sm text-center">
            <div className="flex flex-col items-center gap-0.5 py-1">
              <span
                className="material-symbols-outlined text-[20px] text-light-primary"
                aria-hidden="true"
              >
                local_shipping
              </span>
              <span className="font-label text-label-sm text-light-on-surface">
                Fast Dispatch
              </span>
            </div>
            <div className="flex flex-col items-center gap-0.5 py-1 border-x border-light-outline-variant">
              <span
                className="material-symbols-outlined text-[20px] text-light-primary"
                aria-hidden="true"
              >
                verified_user
              </span>
              <span className="font-label text-label-sm text-light-on-surface">
                Easy Returns
              </span>
            </div>
            <div className="flex flex-col items-center gap-0.5 py-1">
              <span
                className="material-symbols-outlined text-[20px] text-light-primary"
                aria-hidden="true"
              >
                eco
              </span>
              <span className="font-label text-label-sm text-light-on-surface">
                Baby-Safe Fabric
              </span>
            </div>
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
              <p className="mt-gutter-sm font-body text-body-md text-light-on-surface-variant text-pretty leading-relaxed">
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
              <p className="mt-gutter-sm font-body text-body-md text-light-on-surface-variant text-pretty leading-relaxed">
                {product.careInstructions}
              </p>
            </details>
          </div>
        </section>
      </div>
    </div>
  );
}
