import { useEffect, useState } from 'react';
import { DEFAULT_STORE_POLICIES } from '../data/products';
import { saveStorePoliciesInDb } from '../services/storefrontDb';
import { StorePolicies } from '../types';

interface PoliciesEditorProps {
  storePolicies: StorePolicies;
  onPoliciesChanged: (policies: StorePolicies) => void;
  onNotify: (msg: string) => void;
}

export function PoliciesEditor({
  storePolicies,
  onPoliciesChanged,
  onNotify,
}: PoliciesEditorProps) {
  const [draft, setDraft] = useState<StorePolicies>(storePolicies);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setDraft(storePolicies);
  }, [storePolicies]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const saved = await saveStorePoliciesInDb(draft);
      onPoliciesChanged(saved);
      onNotify('About page, addresses & policies saved live!');
    } catch (err) {
      console.error('Failed to save policies:', err);
      onNotify('Could not save policies. Please check your connection and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetTemplates = () => {
    setDraft({
      ...DEFAULT_STORE_POLICIES,
      brandLegalName: draft.brandLegalName || DEFAULT_STORE_POLICIES.brandLegalName,
      supportPhone: draft.supportPhone,
      businessAddress: draft.businessAddress,
      returnAddress: draft.returnAddress,
      taxOrRegistrationId: draft.taxOrRegistrationId,
      grievanceOfficerName: draft.grievanceOfficerName,
      grievanceOfficerContact: draft.grievanceOfficerContact,
      countryOfOrigin: draft.countryOfOrigin,
    });
    onNotify('Starter policy text restored — click Save to publish.');
  };

  return (
    <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg md:p-gutter-xl flex flex-col gap-gutter-xl">
      <div className="flex flex-wrap items-start justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-md">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            About, Addresses &amp; Policies
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant mt-1">
            Edit your brand story, Shipping / Returns / Parent Care cards, business &amp; return addresses, and detailed legal policies. Changes go live on your About page and footer right when you save.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving}
          className="rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-md hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Policies & Info'}
        </button>
      </div>

      {/* Brand Identity & Story */}
      <div className="flex flex-col gap-gutter-md">
        <h3 className="font-title text-title-md text-light-on-surface">
          1. Brand Identity &amp; Our Story
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Business / Brand Legal Name
            </span>
            <input
              type="text"
              value={draft.brandLegalName}
              onChange={(e) => setDraft({ ...draft, brandLegalName: e.target.value })}
              placeholder="e.g., Gibbles Baby Boutique"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              GSTIN / Registration ID (optional)
            </span>
            <input
              type="text"
              value={draft.taxOrRegistrationId}
              onChange={(e) =>
                setDraft({ ...draft, taxOrRegistrationId: e.target.value })
              }
              placeholder="e.g., GSTIN: 27ABCDE1234F1Z5"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">
            About Us / Our Story
          </span>
          <textarea
            rows={4}
            value={draft.aboutStory}
            onChange={(e) => setDraft({ ...draft, aboutStory: e.target.value })}
            className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
          />
        </label>
      </div>

      {/* Contact & Official Addresses */}
      <div className="border-t border-light-outline-variant pt-gutter-lg flex flex-col gap-gutter-md">
        <h3 className="font-title text-title-md text-light-on-surface">
          2. Contact Details &amp; Official Addresses
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Phone / WhatsApp Number (optional)
            </span>
            <input
              type="text"
              value={draft.supportPhone}
              onChange={(e) => setDraft({ ...draft, supportPhone: e.target.value })}
              placeholder="e.g., +91 98765 43210"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Support Working Hours
            </span>
            <input
              type="text"
              value={draft.supportHours}
              onChange={(e) => setDraft({ ...draft, supportHours: e.target.value })}
              placeholder="e.g., Mon–Sat, 10:00 AM – 6:00 PM IST"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Registered Business Address
            </span>
            <textarea
              rows={3}
              value={draft.businessAddress}
              onChange={(e) => setDraft({ ...draft, businessAddress: e.target.value })}
              placeholder="Building / Street, Area, City, State, PIN Code, Country"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Return / Exchange Warehouse Address
            </span>
            <textarea
              rows={3}
              value={draft.returnAddress}
              onChange={(e) => setDraft({ ...draft, returnAddress: e.target.value })}
              placeholder="Recipient / Returns Desk, Street, City, State, PIN Code"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Tip: Your support email is edited under the <strong>Currency, Banner &amp; Hero</strong> tab so it stays consistent everywhere on the site.
        </p>
      </div>

      {/* 3 Highlight Cards */}
      <div className="border-t border-light-outline-variant pt-gutter-lg flex flex-col gap-gutter-md">
        <h3 className="font-title text-title-md text-light-on-surface">
          3. Shipping, Returns &amp; Parent Care Summary Cards
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-gutter-md">
          <div className="rounded-md bg-light-surface-container-low/60 border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Shipping Card Title
              </span>
              <input
                type="text"
                value={draft.shippingCardTitle}
                onChange={(e) =>
                  setDraft({ ...draft, shippingCardTitle: e.target.value })
                }
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Shipping Card Text
              </span>
              <textarea
                rows={3}
                value={draft.shippingCardText}
                onChange={(e) =>
                  setDraft({ ...draft, shippingCardText: e.target.value })
                }
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-md text-light-on-surface"
              />
            </label>
          </div>

          <div className="rounded-md bg-light-surface-container-low/60 border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Returns Card Title
              </span>
              <input
                type="text"
                value={draft.returnsCardTitle}
                onChange={(e) =>
                  setDraft({ ...draft, returnsCardTitle: e.target.value })
                }
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Returns Card Text
              </span>
              <textarea
                rows={3}
                value={draft.returnsCardText}
                onChange={(e) =>
                  setDraft({ ...draft, returnsCardText: e.target.value })
                }
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-md text-light-on-surface"
              />
            </label>
          </div>

          <div className="rounded-md bg-light-surface-container-low/60 border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm">
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Parent Care Title
              </span>
              <input
                type="text"
                value={draft.careCardTitle}
                onChange={(e) => setDraft({ ...draft, careCardTitle: e.target.value })}
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-md text-light-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="font-label text-label-md text-light-on-surface">
                Parent Care Text
              </span>
              <textarea
                rows={3}
                value={draft.careCardText}
                onChange={(e) => setDraft({ ...draft, careCardText: e.target.value })}
                className="rounded bg-light-surface-container-lowest border border-light-outline-variant px-gutter-sm py-1.5 font-body text-body-md text-light-on-surface"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Full Legal Policies & Disclaimers */}
      <div className="border-t border-light-outline-variant pt-gutter-lg flex flex-col gap-gutter-md">
        <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
          <div>
            <h3 className="font-title text-title-md text-light-on-surface">
              4. Full Policies &amp; Disclaimers
            </h3>
            <p className="font-body text-body-md text-light-on-surface-variant">
              Pre-written commercial templates you can customize anytime (leave a blank line between paragraphs).
            </p>
          </div>
          <button
            type="button"
            onClick={handleResetTemplates}
            className="rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer"
          >
            Restore Starter Templates
          </button>
        </div>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">
            Shipping &amp; Delivery Policy
          </span>
          <textarea
            rows={5}
            value={draft.shippingPolicy}
            onChange={(e) => setDraft({ ...draft, shippingPolicy: e.target.value })}
            className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">
            Return, Exchange &amp; Refund Policy
          </span>
          <textarea
            rows={5}
            value={draft.returnRefundPolicy}
            onChange={(e) =>
              setDraft({ ...draft, returnRefundPolicy: e.target.value })
            }
            className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">
            Baby Product Safety, Care &amp; Color Disclaimer
          </span>
          <textarea
            rows={4}
            value={draft.safetyDisclaimer}
            onChange={(e) => setDraft({ ...draft, safetyDisclaimer: e.target.value })}
            className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">
            Privacy Policy
          </span>
          <textarea
            rows={5}
            value={draft.privacyPolicy}
            onChange={(e) => setDraft({ ...draft, privacyPolicy: e.target.value })}
            className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">
            Terms &amp; Conditions
          </span>
          <textarea
            rows={5}
            value={draft.termsConditions}
            onChange={(e) => setDraft({ ...draft, termsConditions: e.target.value })}
            className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
          />
        </label>

        <label className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-md text-light-on-surface">
            Grievance Redressal &amp; Consumer Rights Policy
          </span>
          <textarea
            rows={4}
            value={draft.grievancePolicy}
            onChange={(e) => setDraft({ ...draft, grievancePolicy: e.target.value })}
            className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
          />
        </label>
      </div>

      {/* Footer Headings & Compliance Details */}
      <div className="border-t border-light-outline-variant pt-gutter-lg flex flex-col gap-gutter-md">
        <div>
          <h3 className="font-title text-title-md text-light-on-surface">
            5. Footer Headings &amp; E-Commerce Compliance Details
          </h3>
          <p className="font-body text-body-md text-light-on-surface-variant">
            Customize every heading shown in the website footer, plus optional details recommended under Indian E-Commerce &amp; Consumer Protection rules.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Footer Column 2 Heading (Shop Links)
            </span>
            <input
              type="text"
              value={draft.footerShopHeading}
              onChange={(e) =>
                setDraft({ ...draft, footerShopHeading: e.target.value })
              }
              placeholder="e.g., Shop"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Footer Column 3 Heading (Policies Links)
            </span>
            <input
              type="text"
              value={draft.footerPoliciesHeading}
              onChange={(e) =>
                setDraft({ ...draft, footerPoliciesHeading: e.target.value })
              }
              placeholder="e.g., Policies"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Footer Brand Tagline
            </span>
            <input
              type="text"
              value={draft.footerTagline}
              onChange={(e) => setDraft({ ...draft, footerTagline: e.target.value })}
              placeholder="Gentle Beginnings for Little Ones..."
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Footer Bottom-Right Line
            </span>
            <input
              type="text"
              value={draft.footerTrustText}
              onChange={(e) => setDraft({ ...draft, footerTrustText: e.target.value })}
              placeholder="Secure Checkout • Verified Storefront"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Grievance Officer Name (recommended for India)
            </span>
            <input
              type="text"
              value={draft.grievanceOfficerName}
              onChange={(e) =>
                setDraft({ ...draft, grievanceOfficerName: e.target.value })
              }
              placeholder="e.g., Full Name, Grievance Officer"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Grievance Officer Email / Phone
            </span>
            <input
              type="text"
              value={draft.grievanceOfficerContact}
              onChange={(e) =>
                setDraft({ ...draft, grievanceOfficerContact: e.target.value })
              }
              placeholder="e.g., grievance@gibbles.in • +91 ..."
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-light-on-surface">
              Country of Origin (e.g., India)
            </span>
            <input
              type="text"
              value={draft.countryOfOrigin}
              onChange={(e) =>
                setDraft({ ...draft, countryOfOrigin: e.target.value })
              }
              placeholder="e.g., India"
              className="rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface"
            />
          </label>
        </div>
        <p className="font-body text-body-md text-light-on-surface-variant">
          Tip: Footer Column 4 uses your <strong>Parent Care Title</strong> from Section 3 above, and the copyright line uses your <strong>Business Legal Name</strong> and <strong>GSTIN / Registration ID</strong> from Section 1.
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-t border-light-outline-variant pt-gutter-md">
        <p className="font-body text-body-md text-light-on-surface-variant">
          Note: Starter policies are helpful business templates—review them to match your exact return window and local legal requirements.
        </p>
        <button
          type="button"
          onClick={() => void handleSave()}
          disabled={saving}
          className="rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-lg hover:bg-light-primary-container cursor-pointer disabled:opacity-60"
        >
          {saving ? 'Saving...' : 'Save Policies & Info'}
        </button>
      </div>
    </section>
  );
}
