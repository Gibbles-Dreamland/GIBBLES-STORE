import { RouteView } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  onNavigate: (route: RouteView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-low">
      <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-xl py-gutter-xl flex flex-col sm:flex-row items-center justify-between gap-gutter-lg">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-gutter-sm">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-display text-title-lg text-light-primary hover:underline cursor-pointer"
          >
            Gibbles
          </button>
          <span className="font-body text-body-md text-light-on-surface-variant">
            • Gentle Beginnings for Little Ones
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-gutter-lg">
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            Shop
          </button>
          <button
            type="button"
            onClick={() => onNavigate('saved')}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            Saved
          </button>
          <button
            type="button"
            onClick={() => onNavigate('orders')}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            Orders
          </button>
          <button
            type="button"
            onClick={() => onNavigate('about')}
            className="font-label text-label-md text-light-on-surface-variant hover:text-light-primary cursor-pointer"
          >
            About &amp; Shipping
          </button>
          <PWAInstallButton variant="footer" />
          <p className="font-label text-label-md text-light-on-surface-variant">
            © 2026 Gibbles Baby Boutique
          </p>
        </div>
      </div>
    </footer>
  );
}
