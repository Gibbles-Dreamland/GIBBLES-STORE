import { formatMoney } from '../data/products';
import { Product, StoreSettings } from '../types';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  storeSettings: StoreSettings;
  onOpenProduct: (productId: string) => void;
  onAddToBag: (product: Product) => void;
}

export function ProductCard({
  product,
  storeSettings,
  onOpenProduct,
  onAddToBag,
}: ProductCardProps) {
  return (
    <article className="h-full rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-3 md:p-gutter-md flex flex-col justify-between gap-gutter-sm transition-all duration-state-change ease-state-change hover:border-light-primary/40 hover:shadow-md">
      <div className="flex flex-col gap-gutter-sm">
        <button
          type="button"
          onClick={() => onOpenProduct(product.id)}
          aria-label={`View ${product.name}`}
          className="relative w-full aspect-square rounded-md bg-light-surface-container-low overflow-hidden text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary group"
        >
          <ProductImage
            src={product.image}
            alt={product.imageAlt}
            fallbackLabel={product.name}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
          {product.badge && (
            <span className="absolute top-2 left-2 inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-0.5 font-label text-label-sm shadow-xs">
              {product.badge}
            </span>
          )}
        </button>

        <header className="flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onOpenProduct(product.id)}
            className="text-left font-title text-title-md leading-snug text-light-on-surface hover:text-light-primary transition-colors duration-state-change focus-visible:outline-none focus-visible:underline line-clamp-2 min-h-[2.6rem] cursor-pointer"
          >
            {product.name}
          </button>
          <p className="font-body text-label-md md:text-body-md text-light-on-surface-variant line-clamp-1">
            {product.subtitle}
          </p>
          {product.rating > 0 && (
            <div
              className="mt-0.5 inline-flex items-center gap-1 self-start"
              role="img"
              aria-label={
                product.reviewCount > 0
                  ? `Rated ${product.rating.toFixed(1)} out of 5 from ${product.reviewCount} reviews`
                  : `Rated ${product.rating.toFixed(1)} out of 5`
              }
            >
              <svg
                viewBox="0 0 20 20"
                className="w-3 h-3 shrink-0 text-accent/85 fill-current -translate-y-[0.5px]"
                aria-hidden="true"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.286 3.957a1 1 0 00.95.69h4.162c.969 0 1.371 1.24.588 1.81l-3.368 2.448a1 1 0 00-.364 1.118l1.287 3.957c.3.921-.755 1.688-1.54 1.118l-3.368-2.448a1 1 0 00-1.175 0l-3.368 2.448c-.784.57-1.838-.197-1.539-1.118l1.287-3.957a1 1 0 00-.364-1.118L2.063 9.384c-.783-.57-.38-1.81.588-1.81h4.162a1 1 0 00.95-.69l1.286-3.957z" />
              </svg>
              <span className="font-label text-label-sm font-medium text-light-on-surface-variant tabular-nums leading-none">
                {product.rating.toFixed(1)}
              </span>
              {product.reviewCount > 0 && (
                <span className="font-body text-label-sm text-light-on-surface-variant/65 tabular-nums leading-none">
                  ({product.reviewCount})
                </span>
              )}
            </div>
          )}
        </header>
      </div>

      <footer className="flex items-center justify-between gap-gutter-sm pt-2 border-t border-light-outline-variant/60">
        <span className="font-headline text-[1.05rem] md:text-[1.15rem] font-semibold text-light-primary tabular-nums">
          {formatMoney(product.price, storeSettings)}
        </span>
        <button
          type="button"
          onClick={() => onAddToBag(product)}
          className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs md:py-gutter-sm font-label text-label-md transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="hidden md:inline">Add to Bag</span>
          <span className="md:hidden">Add</span>
        </button>
      </footer>
    </article>
  );
}
