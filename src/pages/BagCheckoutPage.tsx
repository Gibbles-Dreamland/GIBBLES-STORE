import { useState } from 'react';
import { useFirebaseAuth } from '../context/FirebaseContext';
import { formatMoney } from '../data/products';
import {
  BagItem,
  OrderConfirmation,
  ProductCategory,
  RouteView,
  ShippingAddress,
  StoreSettings,
} from '../types';
import { ProductImage } from '../components/ProductImage';

interface BagCheckoutPageProps {
  items: BagItem[];
  storeSettings: StoreSettings;
  shippingAddress: ShippingAddress;
  onUpdateAddress: (addr: ShippingAddress) => void;
  onUpdateQty: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onOpenProduct: (productId: string) => void;
  onCompleteOrder: (confirmation: OrderConfirmation) => Promise<OrderConfirmation>;
  onNavigate: (route: RouteView, category?: ProductCategory | 'All') => void;
}

export function BagCheckoutPage({
  items,
  storeSettings,
  shippingAddress,
  onUpdateAddress,
  onUpdateQty,
  onRemoveItem,
  onOpenProduct,
  onCompleteOrder,
  onNavigate,
}: BagCheckoutPageProps) {
  const { user, authBusy, signInWithGoogle } = useFirebaseAuth();
  const [giftChecked, setGiftChecked] = useState(false);
  const [giftMessage, setGiftMessage] = useState('');
  const [editingAddress, setEditingAddress] = useState(false);
  const [draftName, setDraftName] = useState(shippingAddress.name);
  const [draftAddress, setDraftAddress] = useState(shippingAddress.address);

  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('09 / 28');
  const [cardCvc, setCardCvc] = useState('842');
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [orderConfirmed, setOrderConfirmed] = useState<OrderConfirmation | null>(
    null
  );

  const totalQty = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const threshold = storeSettings.freeShippingThreshold;
  const shipping =
    subtotal >= threshold || subtotal === 0 ? 0 : storeSettings.flatShippingFee;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;
  const remainingForFreeShipping = Math.max(0, threshold - subtotal);
  const progressPct =
    threshold > 0 ? Math.min(100, (subtotal / threshold) * 100) : 100;

  const handleSaveAddress = () => {
    if (draftName.trim() && draftAddress.trim()) {
      onUpdateAddress({
        name: draftName.trim(),
        address: draftAddress.trim(),
      });
    }
    setEditingAddress(false);
  };

  const handlePay = async () => {
    if (items.length === 0 || submittingOrder) return;
    setSubmittingOrder(true);
    try {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      const confirmation: OrderConfirmation = {
        orderNumber: `GB-${randomSuffix}`,
        total,
        itemCount: totalQty,
        giftNote:
          giftChecked && giftMessage.trim() ? giftMessage.trim() : undefined,
        shipTo: shippingAddress,
      };
      const saved = await onCompleteOrder(confirmation);
      setOrderConfirmed(saved);
    } finally {
      setSubmittingOrder(false);
    }
  };

  return (
    <div className="flex flex-col gap-gutter-lg md:gap-gutter-xl">
      {/* Desktop Page Header */}
      <div className="hidden md:flex items-center justify-between border-b border-light-outline-variant pb-gutter-lg">
        <div className="flex items-center gap-gutter-md">
          <button
            type="button"
            onClick={() => onNavigate('catalog', 'All')}
            aria-label="Back to catalog"
            className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface transition-colors duration-state-change ease-state-change hover:bg-light-surface-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary active:scale-95 cursor-pointer"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              arrow_back
            </span>
          </button>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Your Bag (<span className="tabular-nums">{totalQty}</span>)
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('catalog', 'All')}
          className="font-label text-label-lg text-light-primary hover:underline cursor-pointer"
        >
          Continue Shopping
        </button>
      </div>

      {/* 2-Column Bag & Checkout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-lg md:gap-gutter-xl items-start">
        {/* Left Column: Shipping Progress, Bag Items, Gift Note */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-lg">
          {/* Free Shipping Banner */}
          <section
            aria-label="Shipping progress"
            className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
          >
            <div className="flex items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-title-lg text-light-primary"
                aria-hidden="true"
              >
                local_shipping
              </span>
              <p className="font-label text-label-md text-light-on-surface">
                {subtotal >= threshold
                  ? 'Free shipping unlocked on this order'
                  : `Add ${formatMoney(remainingForFreeShipping, storeSettings)} more for free shipping`}
              </p>
            </div>
            <div className="w-full h-2 rounded-full bg-light-surface-container-highest overflow-hidden">
              <div
                className="h-full rounded-full bg-light-primary transition-all duration-200"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </section>

          {/* Bag Items */}
          <section aria-label="Items in your bag" className="flex flex-col gap-gutter-sm md:gap-gutter-md">
            {items.length > 0 ? (
              items.map((item) => (
                <article
                  key={item.key}
                  className="rounded-md bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-lg flex gap-gutter-md md:gap-gutter-lg items-start md:items-center"
                >
                  <button
                    type="button"
                    onClick={() => onOpenProduct(item.productId)}
                    aria-label={`View ${item.name}`}
                    className="w-20 h-20 md:w-24 md:h-24 rounded overflow-hidden bg-light-surface-container-low shrink-0 cursor-pointer"
                  >
                    <ProductImage
                      src={item.image}
                      alt={item.name}
                      fallbackLabel={item.name}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0 flex flex-col gap-gutter-xs">
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => onOpenProduct(item.productId)}
                        className="text-left font-title text-title-md md:text-title-lg text-light-on-surface hover:text-light-primary cursor-pointer"
                      >
                        {item.name}
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.name}`}
                        className="text-light-on-surface-variant hover:text-light-error p-gutter-xs -mt-1 -mr-1 cursor-pointer"
                      >
                        <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                          close
                        </span>
                      </button>
                    </div>
                    <p className="font-body text-body-md text-light-on-surface-variant">
                      {item.color} • {item.sizeLabel}
                    </p>
                    <div className="flex items-center justify-between gap-gutter-sm pt-gutter-xs">
                      <div className="inline-flex items-center rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-xs py-gutter-xs gap-gutter-sm">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, -1)}
                          aria-label={`Decrease ${item.name} quantity`}
                          className="w-7 h-7 md:w-8 md:h-8 rounded-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                            remove
                          </span>
                        </button>
                        <span className="font-label text-label-md text-light-on-surface tabular-nums min-w-5 text-center">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.key, 1)}
                          aria-label={`Increase ${item.name} quantity`}
                          className="w-7 h-7 md:w-8 md:h-8 rounded-full inline-flex items-center justify-center text-light-on-surface hover:bg-light-surface-container cursor-pointer"
                        >
                          <span className="material-symbols-outlined text-label-lg" aria-hidden="true">
                            add
                          </span>
                        </button>
                      </div>
                      <span className="font-title text-title-md text-light-on-surface tabular-nums">
                        {formatMoney(item.unitPrice * item.quantity, storeSettings)}
                      </span>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
                <span
                  className="material-symbols-outlined text-headline-lg text-light-on-surface-variant"
                  aria-hidden="true"
                >
                  shopping_bag
                </span>
                <p className="font-title text-title-lg text-light-on-surface">
                  Your bag is empty
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Explore our organic blankets, no-scratch mittens, and quilted bags.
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

          {/* Gift Note Toggle */}
          <section
            aria-label="Gift options"
            className="rounded-md bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex flex-col gap-gutter-sm"
          >
            <label className="flex items-center gap-gutter-sm cursor-pointer">
              <input
                type="checkbox"
                checked={giftChecked}
                onChange={(e) => setGiftChecked(e.target.checked)}
                className="w-4 h-4 rounded-sm border-light-outline text-light-primary focus:ring-light-primary"
              />
              <span className="font-label text-label-md text-light-on-surface">
                Add a free handwritten gift note
              </span>
            </label>
            {giftChecked && (
              <div>
                <textarea
                  rows={2}
                  value={giftMessage}
                  onChange={(e) => setGiftMessage(e.target.value)}
                  aria-label="Gift message"
                  placeholder="Write a warm message for the parents..."
                  className="w-full rounded bg-light-surface-container-lowest border border-light-outline-variant p-gutter-sm font-body text-body-md text-light-on-surface placeholder:text-light-on-surface-variant focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Delivery, Payment & Order Summary */}
        <aside
          aria-label="Checkout summary"
          className="lg:col-span-5 flex flex-col gap-gutter-lg"
        >
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md flex items-center justify-between gap-gutter-sm">
            {user ? (
              <div className="flex items-center gap-gutter-sm min-w-0">
                <span
                  className="material-symbols-outlined text-title-md text-light-primary shrink-0"
                  aria-hidden="true"
                >
                  verified_user
                </span>
                <p className="font-body text-body-md text-light-on-surface truncate">
                  Signed in as <span className="font-medium">{user.email}</span>
                </p>
              </div>
            ) : (
              <>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  Sign in to save this order to your account
                </p>
                <button
                  type="button"
                  onClick={() => void signInWithGoogle()}
                  disabled={authBusy}
                  className="rounded-full bg-light-surface-container-lowest border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-primary hover:bg-light-surface-container whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
                >
                  {authBusy ? 'Signing in...' : 'Google Sign In'}
                </button>
              </>
            )}
          </div>

          <div className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md">
            <h2 className="font-headline text-headline-md text-light-on-surface">
              Delivery &amp; Payment
            </h2>

            {editingAddress ? (
              <div className="flex flex-col gap-gutter-sm">
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Recipient Name
                  </span>
                  <input
                    type="text"
                    value={draftName}
                    onChange={(e) => setDraftName(e.target.value)}
                    className="w-full rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <label className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Shipping Address
                  </span>
                  <input
                    type="text"
                    value={draftAddress}
                    onChange={(e) => setDraftAddress(e.target.value)}
                    className="w-full rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-body text-body-md text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </label>
                <div className="flex items-center justify-end gap-gutter-sm pt-gutter-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setDraftName(shippingAddress.name);
                      setDraftAddress(shippingAddress.address);
                      setEditingAddress(false);
                    }}
                    className="rounded-full border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveAddress}
                    className="rounded-full bg-light-primary text-light-on-primary px-gutter-md py-gutter-xs font-label text-label-md cursor-pointer"
                  >
                    Save
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-start justify-between gap-gutter-sm">
                <div className="flex flex-col gap-gutter-xs">
                  <span className="font-label text-label-md text-light-on-surface-variant">
                    Ship to
                  </span>
                  <span className="font-title text-title-md text-light-on-surface">
                    {shippingAddress.name}
                  </span>
                  <span className="font-body text-body-md text-light-on-surface-variant">
                    {shippingAddress.address}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingAddress(true)}
                  className="font-label text-label-md text-light-primary hover:underline cursor-pointer"
                >
                  Edit
                </button>
              </div>
            )}

            <hr className="border-light-outline-variant" />

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Card details
              </span>
              <div className="grid grid-cols-1 gap-gutter-sm">
                <input
                  type="text"
                  aria-label="Card number"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="w-full rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                />
                <div className="grid grid-cols-2 gap-gutter-sm">
                  <input
                    type="text"
                    aria-label="Expiration date"
                    value={cardExpiry}
                    onChange={(e) => setCardExpiry(e.target.value)}
                    className="w-full rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                  <input
                    type="text"
                    aria-label="Security code"
                    value={cardCvc}
                    onChange={(e) => setCardCvc(e.target.value)}
                    className="w-full rounded bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-sm font-mono text-mono-sm text-light-on-surface focus:border-light-primary focus:ring-1 focus:ring-light-primary"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Order Summary */}
          <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-md md:p-gutter-lg flex flex-col gap-gutter-md">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Subtotal
                </span>
                <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                  {formatMoney(subtotal, storeSettings)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Shipping
                </span>
                <span className="font-label text-label-lg text-light-primary tabular-nums">
                  {shipping === 0 ? 'Free' : formatMoney(shipping, storeSettings)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-body text-body-md text-light-on-surface-variant">
                  Estimated tax
                </span>
                <span className="font-label text-label-lg text-light-on-surface tabular-nums">
                  {formatMoney(tax, storeSettings)}
                </span>
              </div>
              <hr className="border-light-outline-variant my-gutter-xs" />
              <div className="flex items-center justify-between">
                <span className="font-title text-title-lg text-light-on-surface">
                  Total
                </span>
                <span className="font-headline text-headline-md text-light-on-surface tabular-nums">
                  {formatMoney(total, storeSettings)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void handlePay()}
              disabled={items.length === 0 || Boolean(orderConfirmed) || submittingOrder}
              className="w-full inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-md font-label text-label-lg transition-colors duration-state-change ease-state-change hover:bg-light-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-primary focus-visible:ring-offset-2 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
            >
              <span className="tabular-nums">
                {submittingOrder
                  ? 'Placing Order...'
                  : `Pay ${formatMoney(total, storeSettings)}`}
              </span>
            </button>

            <p className="flex items-center justify-center gap-gutter-xs font-label text-label-md text-light-on-surface-variant">
              <span
                className="material-symbols-outlined text-title-md text-light-primary"
                aria-hidden="true"
              >
                verified_user
              </span>
              Encrypted checkout • 30-day gentle returns
            </p>
          </div>

          {/* Order Confirmation Banner */}
          {orderConfirmed && (
            <section
              aria-live="polite"
              className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm"
            >
              <span
                className="material-symbols-outlined text-headline-lg text-light-primary"
                style={{ fontVariationSettings: "'FILL' 1" }}
                aria-hidden="true"
              >
                check_circle
              </span>
              <h2 className="font-headline text-headline-md text-light-on-surface">
                Order #{orderConfirmed.orderNumber} Confirmed
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
                Thank you for shopping with Gibbles, {orderConfirmed.shipTo.name}! Your baby essentials are being wrapped with care.
              </p>
              {orderConfirmed.giftNote && (
                <p className="font-body text-body-md text-light-on-surface italic">
                  Gift note: “{orderConfirmed.giftNote}”
                </p>
              )}
              <div className="mt-gutter-xs flex flex-wrap items-center justify-center gap-gutter-sm">
                {orderConfirmed.savedToAccount && (
                  <button
                    type="button"
                    onClick={() => onNavigate('orders')}
                    className="inline-flex items-center justify-center rounded-full border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface px-gutter-xl py-gutter-sm font-label text-label-md hover:bg-light-surface-container cursor-pointer"
                  >
                    View Order History
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onNavigate('home', 'All')}
                  className="inline-flex items-center justify-center rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-md cursor-pointer"
                >
                  Continue Shopping
                </button>
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
