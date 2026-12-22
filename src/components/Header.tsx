import { FormEvent, useState } from 'react';
import { useFirebaseAuth } from '../context/FirebaseContext';
import { BRAND_LOGO_URL } from '../data/products';
import { ProductCategory, RouteView } from '../types';
import { ProductImage } from './ProductImage';
import { PWAInstallButton } from './PWAInstallButton';

interface HeaderProps {
  currentRoute: RouteView;
  activeCategory: ProductCategory | 'All';
  bagCount: number;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearchSubmit: () => void;
  onNavigate: (route: RouteView, category?: ProductCategory | 'All') => void;
  onBackFromContextual: () => void;
  announcementText: string;
  contactEmail: string;
}

export function Header({
  currentRoute,
  activeCategory,
  bagCount,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onNavigate,
  onBackFromContextual,
  announcementText,
  contactEmail,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { user, isAdmin, authBusy, authError, clearAuthError, signInWithGoogle } =
    useFirebaseAuth();

  const handleSearch = (e: FormEvent) => {
    e.preventDefault();
    onSearchSubmit();
  };

  const navLinkClass = (isActive: boolean) =>
    `font-label text-label-lg pb-gutter-xs whitespace-nowrap shrink-0 transition-colors duration-state-change ${
      isActive
        ? 'text-light-primary border-b-2 border-light-primary'
        : 'text-light-on-surface-variant hover:text-light-on-surface'
    }`;

  const mobileContextualTitle =
    currentRoute === 'product'
      ? 'Product Details'
      : currentRoute === 'orders'
        ? 'Account & Orders'
        : currentRoute === 'about'
          ? 'About & Shipping'
          : null;

  return (
    <>
      {/* Top Announcement Bar */}
      {announcementText.trim() && (
        <div className="bg-light-surface-container-low border-b border-light-outline-variant px-page-margin md:px-gutter-xl py-gutter-sm text-center">
          <p className="font-label text-label-md text-light-on-surface-variant">
            {announcementText}
          </p>
        </div>
      )}

      {/* Sticky Header */}
      <header className="sticky top-0 z-30 bg-light-surface border-b border-light-outline-variant">
        {/* Desktop Header */}
        <div className="hidden md:flex max-w-7xl mx-auto px-gutter-xl py-gutter-md items-center justify-between gap-gutter-xl">
          <div className="flex items-center gap-gutter-xl">
            <button
              type="button"
              onClick={() => onNavigate('home', 'All')}
              className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-full pr-gutter-sm cursor-pointer shrink-0"
            >
              <div className="w-10 h-10 rounded-full overflow-hidden border border-light-outline-variant shrink-0 bg-light-surface-container-low">
                <ProductImage
                  src={BRAND_LOGO_URL}
                  alt="Gibbles logo"
                  className="w-full h-full object-cover"
                />
              </div>
              <span className="font-display text-headline-md text-light-primary whitespace-nowrap">
                Gibbles
              </span>
            </button>

            <nav aria-label="Primary navigation">
              <ul className="flex items-center gap-gutter-lg">
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('home', 'All')}
                    aria-current={currentRoute === 'home' ? 'page' : undefined}
                    className={`${navLinkClass(currentRoute === 'home')} cursor-pointer`}
                  >
                    Home
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog', 'All')}
                    aria-current={
                      (currentRoute === 'catalog' && activeCategory === 'All') ||
                      currentRoute === 'product'
                        ? 'page'
                        : undefined
                    }
                    className={`${navLinkClass(
                      (currentRoute === 'catalog' && activeCategory === 'All') ||
                        currentRoute === 'product'
                    )} cursor-pointer`}
                  >
                    Shop
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog', 'Blankets')}
                    aria-current={
                      currentRoute === 'catalog' && activeCategory === 'Blankets'
                        ? 'page'
                        : undefined
                    }
                    className={`${navLinkClass(
                      currentRoute === 'catalog' && activeCategory === 'Blankets'
                    )} cursor-pointer`}
                  >
                    Blankets
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog', 'Mittens')}
                    aria-current={
                      currentRoute === 'catalog' && activeCategory === 'Mittens'
                        ? 'page'
                        : undefined
                    }
                    className={`${navLinkClass(
                      currentRoute === 'catalog' && activeCategory === 'Mittens'
                    )} cursor-pointer`}
                  >
                    Mittens
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('catalog', 'Bags')}
                    aria-current={
                      currentRoute === 'catalog' && activeCategory === 'Bags'
                        ? 'page'
                        : undefined
                    }
                    className={`${navLinkClass(
                      currentRoute === 'catalog' && activeCategory === 'Bags'
                    )} cursor-pointer`}
                  >
                    Bags
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => onNavigate('about')}
                    aria-current={currentRoute === 'about' ? 'page' : undefined}
                    className={`${navLinkClass(currentRoute === 'about')} cursor-pointer`}
                  >
                    About &amp; Shipping
                  </button>
                </li>
              </ul>
            </nav>
          </div>

          {currentRoute === 'bag' ? (
            <div className="flex items-center gap-gutter-md shrink-0">
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant whitespace-nowrap">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  lock
                </span>
                Secure Checkout
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-gutter-sm lg:gap-gutter-md shrink-0">
              {currentRoute !== 'about' && (
                <form
                  onSubmit={handleSearch}
                  role="search"
                  className="w-44 xl:w-60 flex items-center gap-gutter-sm rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md lg:px-gutter-lg py-gutter-sm focus-within:border-light-primary focus-within:ring-1 focus-within:ring-light-primary"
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
                    className="inline-flex items-center justify-center text-light-primary hover:text-light-primary-container cursor-pointer"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      search
                    </span>
                  </button>
                </form>
              )}

              <PWAInstallButton variant="header" />

              {user ? (
                <button
                  type="button"
                  onClick={() => onNavigate('orders')}
                  aria-label="Account and orders"
                  aria-current={currentRoute === 'orders' ? 'page' : undefined}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border font-label text-label-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    currentRoute === 'orders'
                      ? 'bg-light-surface-container border-light-primary text-light-primary'
                      : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    {isAdmin ? 'edit_note' : 'receipt_long'}
                  </span>
                  <span>{isAdmin ? 'Edit Products' : 'Orders'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  disabled={authBusy}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-light-outline-variant bg-light-surface-container-lowest hover:bg-light-surface-container text-light-on-surface font-label text-label-md whitespace-nowrap shrink-0 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    person
                  </span>
                  <span>{authBusy ? 'Signing in...' : 'Sign In'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigate('saved')}
                aria-label="Saved items"
                aria-current={currentRoute === 'saved' ? 'page' : undefined}
                className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors duration-state-change ease-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer ${
                  currentRoute === 'saved'
                    ? 'bg-light-surface-container border-light-primary text-light-primary'
                    : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                <span
                  className="material-symbols-outlined text-title-lg"
                  style={
                    currentRoute === 'saved'
                      ? { fontVariationSettings: "'FILL' 1" }
                      : undefined
                  }
                  aria-hidden="true"
                >
                  favorite
                </span>
              </button>

              <div className="relative">
                <button
                  type="button"
                  onClick={() => onNavigate('bag')}
                  aria-label={`Open shopping bag, ${bagCount} ${bagCount === 1 ? 'item' : 'items'}`}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    shopping_bag
                  </span>
                </button>
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md tabular-nums"
                >
                  {bagCount}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Mobile Header */}
        <div className="flex md:hidden px-page-margin py-gutter-md items-center justify-between gap-gutter-sm">
          {currentRoute === 'bag' ? (
            <>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={onBackFromContextual}
                  aria-label="Back to catalog"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container active:scale-95"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  Your Bag ({bagCount})
                </span>
              </div>
              <span className="inline-flex items-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary"
                  aria-hidden="true"
                >
                  lock
                </span>
                Secure
              </span>
            </>
          ) : mobileContextualTitle ? (
            <>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={onBackFromContextual}
                  aria-label="Go back"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container active:scale-95"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    arrow_back
                  </span>
                </button>
                <span className="font-title text-title-md text-light-on-surface">
                  {mobileContextualTitle}
                </span>
              </div>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => onNavigate('bag')}
                  aria-label={`Open shopping bag, ${bagCount} items`}
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container active:scale-95"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    shopping_bag
                  </span>
                </button>
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md tabular-nums"
                >
                  {bagCount}
                </span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="Open menu"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container active:scale-95"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    menu
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'All')}
                  className="flex items-center gap-gutter-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary rounded-full pr-gutter-sm"
                >
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-light-outline-variant shrink-0 bg-light-surface-container-low">
                    <ProductImage
                      src={BRAND_LOGO_URL}
                      alt="Gibbles logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="font-display text-headline-md text-light-primary">
                    Gibbles
                  </span>
                </button>
              </div>

              <div className="flex items-center gap-gutter-sm">
                <button
                  type="button"
                  onClick={() => onNavigate('saved')}
                  aria-label="Saved items"
                  className={`inline-flex items-center justify-center w-10 h-10 rounded-full border transition-colors duration-state-change active:scale-95 ${
                    currentRoute === 'saved'
                      ? 'bg-light-surface-container border-light-primary text-light-primary'
                      : 'bg-light-surface-container-lowest border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                  }`}
                >
                  <span
                    className="material-symbols-outlined text-title-lg"
                    style={
                      currentRoute === 'saved'
                        ? { fontVariationSettings: "'FILL' 1" }
                        : undefined
                    }
                    aria-hidden="true"
                  >
                    favorite
                  </span>
                </button>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => onNavigate('bag')}
                    aria-label={`Open shopping bag, ${bagCount} items`}
                    className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors duration-state-change hover:bg-light-surface-container active:scale-95"
                  >
                    <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                      shopping_bag
                    </span>
                  </button>
                  <span
                    aria-hidden="true"
                    className="absolute -top-1 -right-1 inline-flex items-center justify-center min-w-5 h-5 px-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container font-label text-label-md tabular-nums"
                  >
                    {bagCount}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      </header>

      {authError && currentRoute !== 'orders' && (
        <div
          role="alert"
          className="bg-light-error-container text-light-on-error-container border-b border-light-error/30 px-page-margin md:px-gutter-xl py-gutter-sm"
        >
          <div className="max-w-7xl mx-auto flex items-center justify-between gap-gutter-md">
            <p className="font-body text-body-md">{authError}</p>
            <button
              type="button"
              onClick={clearAuthError}
              aria-label="Dismiss sign-in message"
              className="shrink-0 inline-flex items-center justify-center w-8 h-8 rounded-full hover:bg-light-on-error-container/10 cursor-pointer"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                close
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative w-72 max-w-[82vw] bg-light-surface h-full border-r border-light-outline-variant p-gutter-xl flex flex-col justify-between z-10">
            <div className="flex flex-col gap-gutter-xl">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-gutter-sm">
                  <div className="w-9 h-9 rounded-full overflow-hidden border border-light-outline-variant">
                    <ProductImage
                      src={BRAND_LOGO_URL}
                      alt="Gibbles logo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <span className="font-display text-headline-md text-light-primary">
                    Gibbles
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close menu"
                  className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface"
                >
                  <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
                    close
                  </span>
                </button>
              </div>

              <nav aria-label="Mobile menu navigation">
                <ul className="flex flex-col gap-gutter-sm">
                  {(
                    [
                      { label: 'Home', route: 'home', category: 'All' },
                      { label: 'Shop All Essentials', route: 'catalog', category: 'All' },
                      { label: 'Organic Blankets', route: 'catalog', category: 'Blankets' },
                      { label: 'No-Scratch Mittens', route: 'catalog', category: 'Mittens' },
                      { label: 'Nursery Bags', route: 'catalog', category: 'Bags' },
                      { label: 'Muslin Swaddles', route: 'catalog', category: 'Swaddles' },
                      { label: 'Saved Items', route: 'saved' },
                      {
                        label: isAdmin
                          ? 'Edit Products & Orders'
                          : user
                            ? 'My Orders & Account'
                            : 'Sign In & Orders',
                        route: 'orders',
                      },
                      { label: 'About & Shipping', route: 'about' },
                    ] as Array<{
                      label: string;
                      route: RouteView;
                      category?: ProductCategory | 'All';
                    }>
                  ).map((item) => (
                    <li key={item.label}>
                      <button
                        type="button"
                        onClick={() => {
                          onNavigate(item.route, item.category);
                          setMobileMenuOpen(false);
                        }}
                        className="w-full text-left px-gutter-md py-gutter-md rounded-md font-label text-label-lg text-light-on-surface hover:bg-light-surface-container-low transition-colors"
                      >
                        {item.label}
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>
            </div>

            <div className="border-t border-light-outline-variant pt-gutter-lg flex flex-col gap-gutter-md">
              <PWAInstallButton variant="drawer" />
              <div>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Gentle Beginnings for Little Ones
                </p>
                <p className="font-label text-label-md text-light-on-surface-variant mt-gutter-xs">
                  {contactEmail}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
