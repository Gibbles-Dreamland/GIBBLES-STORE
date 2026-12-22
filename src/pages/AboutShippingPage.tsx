import { useEffect, useState } from 'react';
import { ProductImage } from '../components/ProductImage';
import { formatMoney } from '../data/products';
import {
  PolicySectionId,
  ProductCategory,
  RouteView,
  StorePolicies,
  StoreSettings,
} from '../types';

interface AboutShippingPageProps {
  storeSettings: StoreSettings;
  storePolicies: StorePolicies;
  initialPolicySection?: PolicySectionId | null;
  onNavigate: (route: RouteView, category?: ProductCategory | 'All') => void;
}

const POLICY_ITEMS: Array<{
  id: PolicySectionId;
  title: string;
  icon: string;
  field: keyof Pick<
    StorePolicies,
    | 'shippingPolicy'
    | 'returnRefundPolicy'
    | 'privacyPolicy'
    | 'termsConditions'
    | 'safetyDisclaimer'
    | 'grievancePolicy'
  >;
}> = [
  {
    id: 'shipping',
    title: 'Shipping & Delivery Policy',
    icon: 'local_shipping',
    field: 'shippingPolicy',
  },
  {
    id: 'returns',
    title: 'Return, Exchange & Refund Policy',
    icon: 'assignment_return',
    field: 'returnRefundPolicy',
  },
  {
    id: 'safety',
    title: 'Baby Product Safety, Care & Color Disclaimer',
    icon: 'health_and_safety',
    field: 'safetyDisclaimer',
  },
  {
    id: 'privacy',
    title: 'Privacy Policy',
    icon: 'lock',
    field: 'privacyPolicy',
  },
  {
    id: 'terms',
    title: 'Terms & Conditions',
    icon: 'description',
    field: 'termsConditions',
  },
  {
    id: 'grievance',
    title: 'Grievance Redressal & Consumer Rights',
    icon: 'gavel',
    field: 'grievancePolicy',
  },
];

function renderParagraphs(text: string) {
  return text
    .split(/\n{2,}/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block, idx) => (
      <p
        key={idx}
        className="font-body text-body-md text-light-on-surface-variant text-pretty whitespace-pre-line leading-relaxed"
      >
        {block}
      </p>
    ));
}

export function AboutShippingPage({
  storeSettings,
  storePolicies,
  initialPolicySection,
  onNavigate,
}: AboutShippingPageProps) {
  const [openPolicy, setOpenPolicy] = useState<PolicySectionId>(
    initialPolicySection || 'shipping'
  );

  useEffect(() => {
    if (initialPolicySection) {
      setOpenPolicy(initialPolicySection);
      const target = document.getElementById(`policy-${initialPolicySection}`);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }
  }, [initialPolicySection]);

  const hasAddress =
    storePolicies.businessAddress.trim().length > 0 ||
    storePolicies.returnAddress.trim().length > 0;
  const hasContactDetails =
    storeSettings.contactEmail.trim().length > 0 ||
    storePolicies.supportPhone.trim().length > 0 ||
    storePolicies.supportHours.trim().length > 0;

  return (
    <div className="flex flex-col gap-gutter-xl md:gap-section">
      {/* Split Story Hero */}
      <section aria-labelledby="about-heading">
        <div className="rounded-xl bg-light-surface-container-low border border-light-outline-variant overflow-hidden grid grid-cols-1 md:grid-cols-12 items-stretch">
          <div className="order-2 md:order-1 md:col-span-6 p-gutter-lg md:p-gutter-xl flex flex-col justify-center items-start gap-gutter-sm md:gap-gutter-md">
            <span className="inline-flex items-center justify-center rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-md py-gutter-xs font-label text-label-md">
              About {storePolicies.brandLegalName}
            </span>
            <h1
              id="about-heading"
              className="font-headline md:font-display text-headline-lg-mobile md:text-display-lg text-light-on-surface text-balance"
            >
              {storeSettings.heroTitle}
            </h1>
            <p className="font-body text-body-md md:text-body-lg text-light-on-surface-variant text-pretty max-w-prose whitespace-pre-line">
              {storePolicies.aboutStory}
            </p>
            <button
              type="button"
              onClick={() => onNavigate('catalog', 'All')}
              className="mt-gutter-xs inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md font-label text-label-lg hover:bg-light-primary-container transition-colors duration-state-change cursor-pointer"
            >
              Explore Our Essentials
            </button>
          </div>
          <div className="order-1 md:order-2 md:col-span-6 h-48 md:h-96 bg-light-surface-container overflow-hidden">
            <ProductImage
              src={storeSettings.heroImageUrl}
              alt={`${storePolicies.brandLegalName} organic cotton baby essentials`}
              fallbackLabel={storePolicies.brandLegalName}
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Highlights: Shipping, Returns & Parent Care */}
      <section
        aria-labelledby="highlights-heading"
        className="flex flex-col gap-gutter-md md:gap-gutter-lg"
      >
        <h2
          id="highlights-heading"
          className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
        >
          Shipping, Returns &amp; Parent Care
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
                {storePolicies.shippingCardTitle}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {storePolicies.shippingCardText}
              </p>
              <p className="font-label text-label-md text-light-primary mt-1">
                Free shipping over {formatMoney(storeSettings.freeShippingThreshold, storeSettings)} •{' '}
                Flat rate {formatMoney(storeSettings.flatShippingFee, storeSettings)}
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
                {storePolicies.returnsCardTitle}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {storePolicies.returnsCardText}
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
                {storePolicies.careCardTitle}
              </h3>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                {storePolicies.careCardText}
              </p>
              {storeSettings.contactEmail && (
                <a
                  href={`mailto:${storeSettings.contactEmail}`}
                  className="font-label text-label-md text-light-primary hover:underline mt-1"
                >
                  {storeSettings.contactEmail}
                </a>
              )}
            </div>
          </article>
        </div>
      </section>

      {/* Business Contact & Official Addresses */}
      {(hasContactDetails || hasAddress) && (
        <section
          aria-labelledby="contact-address-heading"
          className="rounded-xl bg-light-surface-container-low border border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <div>
            <h2
              id="contact-address-heading"
              className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
            >
              Contact &amp; Official Addresses
            </h2>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              {storePolicies.brandLegalName}
              {storePolicies.taxOrRegistrationId.trim()
                ? ` • ${storePolicies.taxOrRegistrationId}`
                : ''}
              {storePolicies.countryOfOrigin.trim()
                ? ` • Country of Origin: ${storePolicies.countryOfOrigin}`
                : ''}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
            {hasContactDetails && (
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-primary inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    support_agent
                  </span>
                  Customer Support
                </span>
                {storeSettings.contactEmail && (
                  <p className="font-body text-body-md text-light-on-surface break-all">
                    Email:{' '}
                    <a
                      href={`mailto:${storeSettings.contactEmail}`}
                      className="text-light-primary hover:underline"
                    >
                      {storeSettings.contactEmail}
                    </a>
                  </p>
                )}
                {storePolicies.supportPhone.trim() && (
                  <p className="font-body text-body-md text-light-on-surface">
                    Phone / WhatsApp: {storePolicies.supportPhone}
                  </p>
                )}
                {storePolicies.supportHours.trim() && (
                  <p className="font-body text-body-md text-light-on-surface-variant">
                    Hours: {storePolicies.supportHours}
                  </p>
                )}
                {(storePolicies.grievanceOfficerName.trim() ||
                  storePolicies.grievanceOfficerContact.trim()) && (
                  <div className="border-t border-light-outline-variant/60 pt-2 mt-1">
                    <p className="font-label text-label-md text-light-on-surface">
                      Grievance Officer
                    </p>
                    {storePolicies.grievanceOfficerName.trim() && (
                      <p className="font-body text-body-md text-light-on-surface-variant">
                        {storePolicies.grievanceOfficerName}
                      </p>
                    )}
                    {storePolicies.grievanceOfficerContact.trim() && (
                      <p className="font-body text-body-md text-light-on-surface-variant break-all">
                        {storePolicies.grievanceOfficerContact}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )}

            {storePolicies.businessAddress.trim() && (
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-primary inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    storefront
                  </span>
                  Business Address
                </span>
                <p className="font-body text-body-md text-light-on-surface whitespace-pre-line">
                  {storePolicies.businessAddress}
                </p>
              </div>
            )}

            {storePolicies.returnAddress.trim() && (
              <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-light-primary inline-flex items-center gap-1.5">
                  <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                    local_post_office
                  </span>
                  Return / Exchange Address
                </span>
                <p className="font-body text-body-md text-light-on-surface whitespace-pre-line">
                  {storePolicies.returnAddress}
                </p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Detailed Store Policies & Disclaimers */}
      <section
        aria-labelledby="detailed-policies-heading"
        className="flex flex-col gap-gutter-md"
      >
        <div>
          <h2
            id="detailed-policies-heading"
            className="font-headline text-headline-md md:text-headline-lg text-light-on-surface"
          >
            Store Policies &amp; Disclaimers
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Tap any section below to read our full terms, delivery timelines, return guidelines, privacy practices, and product safety notices.
          </p>
        </div>

        <div className="flex flex-col gap-gutter-sm">
          {POLICY_ITEMS.map((item) => {
            const isOpen = openPolicy === item.id;
            const body = storePolicies[item.field];
            if (!body.trim()) return null;

            return (
              <article
                key={item.id}
                id={`policy-${item.id}`}
                className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant overflow-hidden"
              >
                <button
                  type="button"
                  onClick={() => setOpenPolicy(item.id)}
                  aria-expanded={isOpen}
                  className="w-full px-gutter-lg py-gutter-md flex items-center justify-between gap-gutter-md text-left hover:bg-light-surface-container-low/60 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-gutter-sm font-title text-title-md text-light-on-surface">
                    <span
                      className="material-symbols-outlined text-title-lg text-light-primary shrink-0"
                      aria-hidden="true"
                    >
                      {item.icon}
                    </span>
                    {item.title}
                  </span>
                  <span
                    className={`material-symbols-outlined text-title-lg text-light-on-surface-variant transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  >
                    expand_more
                  </span>
                </button>
                {isOpen && (
                  <div className="px-gutter-lg pb-gutter-lg pt-gutter-sm border-t border-light-outline-variant/60 flex flex-col gap-gutter-sm">
                    {renderParagraphs(body)}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
