import { useCallback, useEffect, useState } from 'react';
import { ProductManager } from '../components/ProductManager';
import { useFirebaseAuth } from '../context/FirebaseContext';
import { formatMoney } from '../data/products';
import {
  loadAllOrdersForAdminFromDb,
  loadUserOrdersFromDb,
  updateOrderStatusInDb,
} from '../services/storefrontDb';
import {
  CustomerOrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  RouteView,
  ShippingAddress,
  StorePolicies,
  StoreSettings,
} from '../types';

interface OrdersPageProps {
  shippingAddress: ShippingAddress;
  storeSettings: StoreSettings;
  storePolicies: StorePolicies;
  onProductsChanged: (products: Product[]) => void;
  onSettingsChanged: (settings: StoreSettings) => void;
  onPoliciesChanged: (policies: StorePolicies) => void;
  onNavigate: (route: RouteView, category?: ProductCategory | 'All') => void;
  onNotify: (msg: string) => void;
}

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; classes: string; icon: string }
> = {
  placed: {
    label: 'Order Placed',
    classes: 'bg-light-secondary-container/40 text-light-primary',
    icon: 'receipt_long',
  },
  processing: {
    label: 'Preparing',
    classes: 'bg-light-surface-container text-light-on-surface',
    icon: 'inventory_2',
  },
  shipped: {
    label: 'Shipped',
    classes: 'bg-light-secondary-container text-light-on-secondary-container',
    icon: 'local_shipping',
  },
  delivered: {
    label: 'Delivered',
    classes: 'bg-light-primary text-light-on-primary',
    icon: 'check_circle',
  },
  cancelled: {
    label: 'Cancelled',
    classes: 'bg-light-surface-container-highest text-light-on-surface-variant',
    icon: 'cancel',
  },
};

export function OrdersPage({
  shippingAddress,
  storeSettings,
  storePolicies,
  onProductsChanged,
  onSettingsChanged,
  onPoliciesChanged,
  onNavigate,
  onNotify,
}: OrdersPageProps) {
  const { authReady, user, isAdmin, authBusy, authError, signInWithGoogle, signOutUser } =
    useFirebaseAuth();
  const [activeTab, setActiveTab] = useState<'mine' | 'store' | 'products'>('mine');
  const [autoOpenedAdminTab, setAutoOpenedAdminTab] = useState(false);
  const [myOrders, setMyOrders] = useState<CustomerOrderRecord[]>([]);
  const [storeOrders, setStoreOrders] = useState<CustomerOrderRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    if (isAdmin && !autoOpenedAdminTab) {
      setActiveTab('products');
      setAutoOpenedAdminTab(true);
    }
    if (!isAdmin && autoOpenedAdminTab) {
      setActiveTab('mine');
      setAutoOpenedAdminTab(false);
    }
  }, [isAdmin, autoOpenedAdminTab]);

  const fetchOrders = useCallback(async () => {
    if (!authReady || !user) return;
    setLoading(true);
    try {
      const mine = await loadUserOrdersFromDb(user.uid);
      setMyOrders(mine);
      if (isAdmin) {
        const all = await loadAllOrdersForAdminFromDb();
        setStoreOrders(all);
      }
    } finally {
      setLoading(false);
    }
  }, [authReady, user, isAdmin]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  const handleCancelOrder = async (orderId: string) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatusInDb(orderId, 'cancelled');
      onNotify('Order cancelled');
      await fetchOrders();
    } finally {
      setUpdatingId(null);
    }
  };

  const handleAdminStatusChange = async (
    orderId: string,
    status: OrderStatus
  ) => {
    setUpdatingId(orderId);
    try {
      await updateOrderStatusInDb(orderId, status);
      onNotify(`Order status updated to ${STATUS_BADGE[status].label}`);
      await fetchOrders();
    } finally {
      setUpdatingId(null);
    }
  };

  const displayedOrders = activeTab === 'store' && isAdmin ? storeOrders : myOrders;

  return (
    <div className="flex flex-col gap-gutter-xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-gutter-md border-b border-light-outline-variant pb-gutter-lg">
        <div>
          <h1 className="font-headline text-headline-lg text-light-on-surface">
            Account &amp; Orders
          </h1>
          <p className="font-body text-body-md text-light-on-surface-variant mt-gutter-xs">
            Sync your bag, saved favorites, and track your Gibbles orders across devices.
          </p>
        </div>

        {user && (
          <div className="flex items-center gap-gutter-sm self-start sm:self-auto">
            <button
              type="button"
              onClick={() => void fetchOrders()}
              disabled={loading}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-lowest px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                refresh
              </span>
              Refresh
            </button>
            <button
              type="button"
              onClick={() => void signOutUser()}
              disabled={authBusy}
              className="inline-flex items-center gap-gutter-xs rounded-full border border-light-outline-variant bg-light-surface-container-low px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface hover:bg-light-surface-container cursor-pointer disabled:opacity-50"
            >
              Sign Out
            </button>
          </div>
        )}
      </div>

      {!authReady ? (
        <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center">
          <p className="font-body text-body-md text-light-on-surface-variant">
            Checking your account status...
          </p>
        </div>
      ) : !user ? (
        <section className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-xl max-w-xl mx-auto w-full text-center flex flex-col items-center gap-gutter-md">
          <div className="w-14 h-14 rounded-full bg-light-secondary-container/40 text-light-primary flex items-center justify-center">
            <span className="material-symbols-outlined text-headline-md" aria-hidden="true">
              person
            </span>
          </div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Sign in to Gibbles
          </h2>
          <p className="font-body text-body-md text-light-on-surface-variant text-pretty">
            Sign in with your Google account to save your shopping bag, sync your wishlist across mobile and desktop, and view your order history.
          </p>
          {authError && (
            <div
              role="alert"
              className="w-full rounded-md bg-light-error-container text-light-on-error-container border border-light-error/30 px-gutter-md py-gutter-sm font-body text-body-md text-left"
            >
              {authError}
            </div>
          )}
          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            disabled={authBusy}
            className="inline-flex items-center justify-center gap-gutter-sm rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-lg hover:bg-light-primary-container transition-colors cursor-pointer disabled:opacity-60"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              login
            </span>
            {authBusy ? 'Signing in...' : 'Continue with Google'}
          </button>
        </section>
      ) : (
        <>
          {/* Profile Summary */}
          <section className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-lg grid grid-cols-1 md:grid-cols-2 gap-gutter-lg">
            <div className="flex items-center gap-gutter-md">
              <div className="w-12 h-12 rounded-full bg-light-primary text-light-on-primary flex items-center justify-center font-headline text-title-lg shrink-0">
                {(user.displayName || user.email || 'G').charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <p className="font-title text-title-md text-light-on-surface truncate">
                  {user.displayName || 'Gibbles Customer'}
                </p>
                <p className="font-body text-body-md text-light-on-surface-variant truncate">
                  {user.email}
                </p>
                {isAdmin && (
                  <span className="inline-block mt-gutter-xs rounded-full bg-light-secondary-container text-light-on-secondary-container px-gutter-sm py-0.5 font-label text-label-md">
                    Store Owner
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-col justify-center border-t md:border-t-0 md:border-l border-light-outline-variant pt-gutter-md md:pt-0 md:pl-gutter-lg">
              <span className="font-label text-label-md text-light-on-surface-variant">
                Default Delivery Address
              </span>
              <p className="font-title text-title-md text-light-on-surface mt-0.5">
                {shippingAddress.name}
              </p>
              <p className="font-body text-body-md text-light-on-surface-variant">
                {shippingAddress.address}
              </p>
            </div>
          </section>

          {/* Admin / Customer Tab Switcher */}
          {isAdmin && (
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <button
                type="button"
                onClick={() => setActiveTab('mine')}
                className={`rounded-full px-gutter-lg py-gutter-xs font-label text-label-md transition-colors cursor-pointer ${
                  activeTab === 'mine'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                My Orders ({myOrders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('store')}
                className={`rounded-full px-gutter-lg py-gutter-xs font-label text-label-md transition-colors cursor-pointer ${
                  activeTab === 'store'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-surface-container-lowest border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container'
                }`}
              >
                All Store Orders ({storeOrders.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('products')}
                className={`inline-flex items-center gap-1 rounded-full px-gutter-lg py-gutter-xs font-label text-label-md transition-colors cursor-pointer ${
                  activeTab === 'products'
                    ? 'bg-light-primary text-light-on-primary'
                    : 'bg-light-secondary-container/45 border border-light-secondary-container text-light-primary hover:bg-light-secondary-container/70'
                }`}
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  edit_note
                </span>
                Edit Products
              </button>
            </div>
          )}

          {activeTab === 'products' && isAdmin ? (
            <ProductManager
              storeSettings={storeSettings}
              storePolicies={storePolicies}
              onProductsChanged={onProductsChanged}
              onSettingsChanged={onSettingsChanged}
              onPoliciesChanged={onPoliciesChanged}
              onNotify={onNotify}
            />
          ) : loading ? (
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center">
              <p className="font-body text-body-md text-light-on-surface-variant">
                Loading orders...
              </p>
            </div>
          ) : displayedOrders.length === 0 ? (
            <div className="rounded-lg bg-light-surface-container-low border border-light-outline-variant p-gutter-xl text-center flex flex-col items-center gap-gutter-sm">
              <span
                className="material-symbols-outlined text-headline-lg text-light-on-surface-variant"
                aria-hidden="true"
              >
                shopping_bag
              </span>
              <h2 className="font-title text-title-lg text-light-on-surface">
                No orders yet
              </h2>
              <p className="font-body text-body-md text-light-on-surface-variant">
                When you place an order in your bag, it will appear right here.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('catalog', 'All')}
                className="mt-gutter-xs rounded-full bg-light-primary text-light-on-primary px-gutter-xl py-gutter-sm font-label text-label-md cursor-pointer"
              >
                Browse Baby Essentials
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {displayedOrders.map((order) => {
                const badge = STATUS_BADGE[order.status] || STATUS_BADGE.placed;
                const orderDate = new Date(order.createdAtMs).toLocaleDateString(
                  undefined,
                  { month: 'short', day: 'numeric', year: 'numeric' }
                );
                return (
                  <article
                    key={order.id}
                    className="rounded-lg bg-light-surface-container-lowest border border-light-outline-variant p-gutter-lg flex flex-col gap-gutter-md"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-gutter-sm border-b border-light-outline-variant pb-gutter-sm">
                      <div className="flex flex-wrap items-center gap-gutter-md">
                        <span className="font-mono text-mono-sm font-medium text-light-on-surface">
                          #{order.orderNumber}
                        </span>
                        <span className="font-body text-body-md text-light-on-surface-variant">
                          {orderDate}
                        </span>
                        {activeTab === 'store' && (
                          <span className="font-body text-body-md text-light-on-surface-variant">
                            {order.customerEmail}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-gutter-sm">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-gutter-md py-gutter-xs font-label text-label-md ${badge.classes}`}
                        >
                          <span
                            className="material-symbols-outlined text-title-md"
                            aria-hidden="true"
                          >
                            {badge.icon}
                          </span>
                          {badge.label}
                        </span>
                        <span className="font-title text-title-md text-light-on-surface tabular-nums">
                          {formatMoney(order.total, storeSettings)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
                      <div>
                        <p className="font-label text-label-md text-light-on-surface-variant mb-1">
                          Items ({order.itemCount})
                        </p>
                        <ul className="space-y-1 font-body text-body-md text-light-on-surface">
                          {order.itemsSummary.map((line, idx) => (
                            <li key={idx}>• {line}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex flex-col gap-1">
                        <p className="font-label text-label-md text-light-on-surface-variant">
                          Shipping To
                        </p>
                        <p className="font-body text-body-md text-light-on-surface">
                          {order.shipToName} — {order.shipToAddress}
                        </p>
                        {order.giftNote && (
                          <p className="font-body text-body-md text-light-on-surface-variant italic mt-1">
                            Gift note: &ldquo;{order.giftNote}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-gutter-sm pt-gutter-xs">
                      {activeTab === 'mine' && order.status === 'placed' && (
                        <button
                          type="button"
                          onClick={() => void handleCancelOrder(order.id)}
                          disabled={updatingId === order.id}
                          className="rounded-full border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface-variant hover:text-light-error cursor-pointer disabled:opacity-50"
                        >
                          {updatingId === order.id ? 'Cancelling...' : 'Cancel Order'}
                        </button>
                      )}

                      {activeTab === 'store' && isAdmin && (
                        <label className="inline-flex items-center gap-gutter-sm font-label text-label-md text-light-on-surface-variant">
                          <span>Status:</span>
                          <select
                            value={order.status}
                            disabled={updatingId === order.id}
                            onChange={(e) =>
                              void handleAdminStatusChange(
                                order.id,
                                e.target.value as OrderStatus
                              )
                            }
                            className="rounded-full bg-light-surface-container-low border border-light-outline-variant px-gutter-md py-gutter-xs font-label text-label-md text-light-on-surface"
                          >
                            <option value="placed">Placed</option>
                            <option value="processing">Preparing</option>
                            <option value="shipped">Shipped</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </label>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </>
      )}
    </div>
  );
}
