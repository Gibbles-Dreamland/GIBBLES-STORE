import { RouteView } from '../types';

interface MobileBottomNavProps {
  currentRoute: RouteView;
  bagCount: number;
  onNavigate: (route: RouteView) => void;
}

export function MobileBottomNav({
  currentRoute,
  bagCount,
  onNavigate,
}: MobileBottomNavProps) {
  if (currentRoute === 'bag') {
    return null;
  }

  return (
    <nav
      aria-label="Storefront navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-light-surface-container-lowest border-t border-light-outline-variant px-page-margin py-gutter-sm"
    >
      <ul className="grid grid-cols-4 gap-gutter-xs max-w-md mx-auto">
        <li>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            aria-current={currentRoute === 'home' ? 'page' : undefined}
            className={`w-full flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs ${
              currentRoute === 'home'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={
                currentRoute === 'home'
                  ? { fontVariationSettings: "'FILL' 1" }
                  : undefined
              }
              aria-hidden="true"
            >
              home
            </span>
            <span className="font-label text-label-md">Home</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            aria-current={
              currentRoute === 'catalog' || currentRoute === 'product'
                ? 'page'
                : undefined
            }
            className={`w-full flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs ${
              currentRoute === 'catalog' || currentRoute === 'product'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
            }`}
          >
            <span
              className="material-symbols-outlined text-title-lg"
              style={
                currentRoute === 'catalog' || currentRoute === 'product'
                  ? { fontVariationSettings: "'FILL' 1" }
                  : undefined
              }
              aria-hidden="true"
            >
              grid_view
            </span>
            <span className="font-label text-label-md">Shop</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => onNavigate('saved')}
            aria-current={currentRoute === 'saved' ? 'page' : undefined}
            className={`w-full flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs ${
              currentRoute === 'saved'
                ? 'text-light-primary'
                : 'text-light-on-surface-variant hover:text-light-on-surface'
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
            <span className="font-label text-label-md">Saved</span>
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() => onNavigate('bag')}
            className="w-full flex flex-col items-center justify-center gap-gutter-xs py-gutter-xs text-light-on-surface-variant hover:text-light-on-surface"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              shopping_bag
            </span>
            <span className="font-label text-label-md tabular-nums">
              Bag ({bagCount})
            </span>
          </button>
        </li>
      </ul>
    </nav>
  );
}
