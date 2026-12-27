import { formatMoney } from '../data/products';
import { Product, ProductCategory, RouteView, StoreSettings } from '../types';
import { ProductImage } from '../components/ProductImage';

interface SavedItemsPageProps {
  savedProducts: Product[];
  storeSettings: StoreSettings;
  onRemoveSaved: (productId: string) => void;
  onAddToBag: (product: Product) => void;
  onMoveAllToBag: () => void;
  onOpenProduct: (productId: string) => void;
  onNavigate: (route: RouteView, category?: ProductCategory | 'All') => void;
}

export function SavedItemsPage({
  savedProducts,
  storeSettings,
  onRemoveSaved,
  onAddToBag,
  onMoveAllToBag,
  onOpenProduct,
  onNavigate,
}: SavedItemsPageProps) {
  return (
    <div className="flex flex-col gap-gutter-lg md:gap-gutter-xl">
      <div className="flex items-end justify-between gap-gutter-sm md:border-b md:border-light-outline-variant md:pb-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <h1 className="font-headline text-headline-lg-mobile md:text-headline-lg text-light-on-surface">
            Saved Items
          </h1>
          <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant tabular-nums">
            {savedProducts.length}{' '}
            {savedProducts.length === 1
              ? 'baby essential saved for later'
              : 'baby essentials saved for later'}
          </p>
        </div>

        <button
          type="button"
          onClick={onMoveAllToBag}
          disabled={savedProducts.length === 0}
          className="inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md md:px-gutter-xl py-gutter-sm md:py-gutter-md font-label text-label-md md:text-label-lg transition-colors duration-state-change ease-state-change hover:bg-accent active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
        >
          Move All to Bag
        </button>
      </div>

      <section aria-label="Saved baby essentials">
        {savedProducts.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md md:gap-gutter-lg items-stretch">
            {savedProducts.map((product) => (
              <article
                key={product.id}
                className="h-full rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md flex md:flex-col justify-between gap-gutter-md md:gap-gutter-sm items-center md:items-stretch"
              >
                {/* Mobile row / Desktop top */}
                <div className="relative w-20 h-20 md:w-full md:h-auto md:aspect-square rounded bg-light-surface-container-low overflow-hidden shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenProduct(product.id)}
                    aria-label={`View ${product.name}`}
                    className="w-full h-full block cursor-pointer"
                  >
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      fallbackLabel={product.name}
                      className="w-full h-full object-cover"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveSaved(product.id)}
                    aria-label={`Remove ${product.name}`}
                    className="hidden md:inline-flex absolute top-3 right-3 items-center justify-center w-9 h-9 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-primary hover:bg-light-surface-container cursor-pointer"
                  >
                    <span
                      className="material-symbols-outlined text-title-md"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                      aria-hidden="true"
                    >
                      favorite
                    </span>
                  </button>
                </div>

                <div className="flex-1 min-w-0 flex flex-col justify-between gap-gutter-xs md:gap-gutter-sm">
                  <header className="flex flex-col gap-gutter-xs">
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(product.id)}
                        className="text-left font-title text-title-md leading-snug text-light-on-surface hover:text-light-primary line-clamp-2 cursor-pointer"
                      >
                        {product.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveSaved(product.id)}
                        aria-label={`Remove ${product.name} from saved`}
                        className="md:hidden text-light-primary p-gutter-xs -mt-1 -mr-1 cursor-pointer"
                      >
                        <span
                          className="material-symbols-outlined text-title-md"
                          style={{ fontVariationSettings: "'FILL' 1" }}
                          aria-hidden="true"
                        >
                          favorite
                        </span>
                      </button>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant line-clamp-1">
                      {product.colors[0]} • {product.subtitle}
                    </p>
                  </header>

                  <footer className="flex items-center justify-between gap-gutter-sm pt-2 border-t border-light-outline-variant/60">
                    <span className="font-headline text-[1.05rem] md:text-[1.15rem] font-semibold text-light-primary tabular-nums">
                      {formatMoney(product.price, storeSettings)}
                    </span>
                    <button
                      type="button"
                      onClick={() => onAddToBag(product)}
                      className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs md:py-gutter-sm font-label text-label-md hover:bg-light-primary-container active:scale-95 whitespace-nowrap cursor-pointer"
                    >
                      Add to Bag
                    </button>
                  </footer>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-lg text-light-on-surface-variant"
              aria-hidden="true"
            >
              favorite_border
            </span>
            <p className="font-title text-title-lg text-light-on-surface">
              No saved items yet
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Tap the heart on any blanket, mitten, or bag to save it for later.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('catalog', 'All')}
              className="mt-gutter-xs inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-md cursor-pointer"
            >
              Browse Essentials
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
