import { PolicySectionId, RouteView, StorePolicies, StoreSettings } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface FooterProps {
  storeSettings: StoreSettings;
  storePolicies: StorePolicies;
  onNavigate: (route: RouteView) => void;
  onOpenPolicy: (section: PolicySectionId) => void;
}

export function Footer({
  storeSettings,
  storePolicies,
  onNavigate,
  onOpenPolicy,
}: FooterProps) {
  return (
    <footer className="border-t border-light-outline-variant bg-light-surface-container-low mt-gutter-xl">
      <div className="max-w-7xl mx-auto px-page-margin md:px-gutter-xl py-gutter-xl flex flex-col gap-gutter-lg">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-gutter-lg">
          {/* Brand Column */}
          <div className="flex flex-col gap-gutter-xs">
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="self-start font-display text-headline-md text-light-primary hover:underline cursor-pointer"
            >
              Gibbles
            </button>
            {storePolicies.footerTagline.trim() && (
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {storePolicies.footerTagline}
              </p>
            )}
            {storePolicies.businessAddress.trim() && (
              <p className="font-body text-body-md text-light-on-surface-variant whitespace-pre-line mt-1">
                {storePolicies.businessAddress}
              </p>
            )}
            {storePolicies.countryOfOrigin.trim() && (
              <p className="font-label text-label-md text-light-on-surface-variant mt-1">
                Country of Origin: {storePolicies.countryOfOrigin}
              </p>
            )}
          </div>

          {/* Side-by-side columns on mobile & app (3-up), seamless columns on desktop */}
          <div className="grid grid-cols-3 gap-x-gutter-sm gap-y-gutter-md lg:contents">
            {/* Shop Links */}
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <h3 className="font-label text-[13px] sm:text-label-lg text-light-on-surface mb-1 leading-tight">
                {storePolicies.footerShopHeading}
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('catalog')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                All Baby Essentials
              </button>
              <button
                type="button"
                onClick={() => onNavigate('saved')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Saved Favorites
              </button>
              <button
                type="button"
                onClick={() => onNavigate('orders')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Account &amp; Orders
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                About Our Brand
              </button>
            </div>

            {/* Policies & Disclaimers */}
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <h3 className="font-label text-[13px] sm:text-label-lg text-light-on-surface mb-1 leading-tight">
                {storePolicies.footerPoliciesHeading}
              </h3>
              <button
                type="button"
                onClick={() => onOpenPolicy('shipping')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Shipping &amp; Delivery
              </button>
              <button
                type="button"
                onClick={() => onOpenPolicy('returns')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Returns &amp; Refunds
              </button>
              <button
                type="button"
                onClick={() => onOpenPolicy('safety')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Safety &amp; Disclaimers
              </button>
              <button
                type="button"
                onClick={() => onOpenPolicy('privacy')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Privacy Policy
              </button>
              <button
                type="button"
                onClick={() => onOpenPolicy('terms')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Terms &amp; Conditions
              </button>
              <button
                type="button"
                onClick={() => onOpenPolicy('grievance')}
                className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant hover:text-light-primary cursor-pointer"
              >
                Grievance Redressal
              </button>
            </div>

            {/* Parent Care */}
            <div className="flex flex-col gap-gutter-xs min-w-0">
              <h3 className="font-label text-[13px] sm:text-label-lg text-light-on-surface mb-1 leading-tight">
                {storePolicies.careCardTitle}
              </h3>
              {storeSettings.contactEmail && (
                <a
                  href={`mailto:${storeSettings.contactEmail}`}
                  className="self-start text-left font-body text-[12px] sm:text-body-md leading-snug text-light-primary hover:underline break-all"
                >
                  {storeSettings.contactEmail}
                </a>
              )}
              {storePolicies.supportPhone.trim() && (
                <p className="font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant break-words">
                  {storePolicies.supportPhone}
                </p>
              )}
              {storePolicies.supportHours.trim() && (
                <p className="font-body text-[12px] sm:text-body-md leading-snug text-light-on-surface-variant">
                  {storePolicies.supportHours}
                </p>
              )}
              <div className="hidden lg:block mt-2">
                <PWAInstallButton variant="footer" />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:hidden flex justify-center">
          <PWAInstallButton variant="footer" />
        </div>

        <div className="border-t border-light-outline-variant pt-gutter-md flex flex-col sm:flex-row items-center justify-between gap-gutter-sm">
          <p className="font-label text-label-md text-light-on-surface-variant text-center sm:text-left">
            © 2026 {storePolicies.brandLegalName}
            {storePolicies.taxOrRegistrationId.trim()
              ? ` • ${storePolicies.taxOrRegistrationId}`
              : ''}
            . All rights reserved.
          </p>
          {storePolicies.footerTrustText.trim() && (
            <p className="font-label text-label-md text-light-on-surface-variant">
              {storePolicies.footerTrustText}
            </p>
          )}
        </div>
      </div>
    </footer>
  );
}
