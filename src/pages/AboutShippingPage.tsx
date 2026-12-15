import { HERO_IMAGE_URL } from '../data/products';
import { ProductCategory, RouteView } from '../types';
import { ProductImage } from '../components/ProductImage';

interface AboutShippingPageProps {
  onNavigate: (route: RouteView, category?: ProductCategory | 'All') => void;
}

export function AboutShippingPage({ onNavigate }: AboutShippingPageProps) {
  return (
    <div className="flex flex-col gap-gutter-xl md:gap-section">
      {/* Split Story Hero */}
      <section aria-labelledby="about-heading">
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="order-2 md:order-1 md:col-span-6 p-gutter-lg md:p-gutter-xl flex flex-col justify-center items-start gap-gutter-sm md:gap-gutter-md">
            <span className="inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md">
              Our Story
            </span>
            <h1
              id="about-heading"
              className="font-headline md:font-display text-headline-lg-mobile md:text-display-lg text-light-on-surface text-balance"
            >
              Gentle Beginnings for Little Ones
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty max-w-prose">
              Gibbles was founded for new parents seeking soft, trustworthy baby essentials. Every blanket, no-scratch mitten, and quilted nursery bag is crafted from GOTS-certified organic cotton with zero harsh dyes.
            </p>
            <button
              type="button"
              onClick={() => onNavigate('catalog', 'All')}
              className="mt-gutter-xs inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
            >
              Explore Our Essentials
            </button>
          </div>
          <div className="order-1 md:order-2 md:col-span-6 h-44 md:h-80 bg-light-surface-container overflow-hidden">
            <ProductImage
              src={HERO_IMAGE_URL}
              alt="Gibbles organic cotton baby essentials"
              fallbackLabel="Gibbles Organic Baby Essentials"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Policy Cards */}
      <section aria-labelledby="policy-heading" className="flex flex-col gap-gutter-md md:gap-gutter-lg">
        <h2
          id="policy-heading"
          className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
        >
          Shipping, Returns &amp; Care
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-sm md:gap-gutter-lg items-stretch">
          <article className="h-full rounded-md md:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-lg flex md:flex-col items-start gap-gutter-md md:gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-md md:text-headline-lg text-light-primary shrink-0"
              aria-hidden="true"
            >
              local_shipping
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                Free Shipping Over $50
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                All orders over $50 qualify for free standard shipping (2–4 business days). Orders under $50 ship flat-rate for $6.00.
              </p>
            </div>
          </article>

          <article className="h-full rounded-md md:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-lg flex md:flex-col items-start gap-gutter-md md:gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-md md:text-headline-lg text-light-primary shrink-0"
              aria-hidden="true"
            >
              verified_user
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                30-Day Gentle Returns
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Need a different size or color? Return or exchange unwashed items with tags within 30 days with a prepaid label.
              </p>
            </div>
          </article>

          <article className="h-full rounded-md md:rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-lg flex md:flex-col items-start gap-gutter-md md:gap-gutter-sm">
            <span
              className="material-symbols-outlined text-headline-md md:text-headline-lg text-light-primary shrink-0"
              aria-hidden="true"
            >
              mail
            </span>
            <div className="flex flex-col gap-gutter-xs">
              <h3 className="font-title text-title-md md:text-title-lg text-light-on-surface">
                Parent Care Team
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Questions about gift wrapping or nursery bundles? Email us anytime at hello@gibblesbaby.com.
              </p>
            </div>
          </article>
        </div>
      </section>
    </div>
  );
}
