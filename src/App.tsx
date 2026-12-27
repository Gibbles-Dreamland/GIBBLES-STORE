import { useCallback, useEffect, useRef, useState } from 'react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { MobileBottomNav } from './components/MobileBottomNav';
import { OfflineIndicator } from './components/OfflineIndicator';
import { useFirebaseAuth } from './context/FirebaseContext';
import {
  DEFAULT_STORE_POLICIES,
  DEFAULT_STORE_SETTINGS,
  INITIAL_BAG_ITEMS,
  INITIAL_SAVED_IDS,
  INITIAL_SHIPPING_ADDRESS,
  PRODUCTS,
  SWADDLE_LISTINGS,
} from './data/products';
import { toSafeFirestoreId } from './firebase';
import { AboutShippingPage } from './pages/AboutShippingPage';
import { BagCheckoutPage } from './pages/BagCheckoutPage';
import { CatalogPage } from './pages/CatalogPage';
import { HomePage } from './pages/HomePage';
import { OrdersPage } from './pages/OrdersPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import { SavedItemsPage } from './pages/SavedItemsPage';
import {
  createOrderInDb,
  ensureAndLoadUserProfile,
  loadActiveProductsFromDb,
  loadOrSeedBagInDb,
  loadStorePoliciesFromDb,
  loadStoreSettingsFromDb,
  removeBagItemInDb,
  saveUserSavedIdsInDb,
  saveUserShippingAddressInDb,
  upsertBagItemInDb,
} from './services/storefrontDb';
import {
  BagItem,
  OrderConfirmation,
  PolicySectionId,
  Product,
  ProductCategory,
  RouteView,
  ShippingAddress,
  StorePolicies,
  StoreSettings,
} from './types';

const STORAGE_BAG_KEY = 'gibbles_bag_v1';
const STORAGE_SAVED_KEY = 'gibbles_saved_v1';
const STORAGE_ADDRESS_KEY = 'gibbles_address_v1';

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [route, setRoute] = useState<RouteView>('home');
  const [previousRoute, setPreviousRoute] = useState<RouteView>('home');
  const [activeCategory, setActiveCategory] = useState<ProductCategory | 'All'>('All');
  const [products, setProducts] = useState<Product[]>(() => [
    ...PRODUCTS,
    ...SWADDLE_LISTINGS,
  ]);
  const [storeSettings, setStoreSettings] = useState<StoreSettings>(
    DEFAULT_STORE_SETTINGS
  );
  const [storePolicies, setStorePolicies] = useState<StorePolicies>(
    DEFAULT_STORE_POLICIES
  );
  const [policySection, setPolicySection] = useState<PolicySectionId | null>(null);
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [bagItems, setBagItems] = useState<BagItem[]>(() =>
    readStoredJson<BagItem[]>(STORAGE_BAG_KEY, INITIAL_BAG_ITEMS)
  );
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readStoredJson<string[]>(STORAGE_SAVED_KEY, INITIAL_SAVED_IDS)
  );
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>(() =>
    readStoredJson<ShippingAddress>(STORAGE_ADDRESS_KEY, INITIAL_SHIPPING_ADDRESS)
  );

  const { authReady, user } = useFirebaseAuth();
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const syncedUidRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_BAG_KEY, JSON.stringify(bagItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [bagItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_SAVED_KEY, JSON.stringify(savedIds));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedIds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_ADDRESS_KEY, JSON.stringify(shippingAddress));
    } catch {
      // Ignore storage quota errors
    }
  }, [shippingAddress]);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      const [liveProducts, liveSettings, livePolicies] = await Promise.all([
        loadActiveProductsFromDb(),
        loadStoreSettingsFromDb(),
        loadStorePoliciesFromDb(),
      ]);
      if (cancelled) return;
      if (liveProducts.length > 0) {
        const existingIds = new Set(liveProducts.map((p) => p.id));
        const missingSwaddles = SWADDLE_LISTINGS.filter(
          (s) => !existingIds.has(s.id)
        );
        setProducts([...liveProducts, ...missingSwaddles]);
      }
      if (liveSettings) {
        setStoreSettings(liveSettings);
      }
      if (livePolicies) {
        setStorePolicies(livePolicies);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      syncedUidRef.current = null;
      return;
    }
    if (syncedUidRef.current === user.uid) return;
    syncedUidRef.current = user.uid;

    let cancelled = false;
    void (async () => {
      const profile = await ensureAndLoadUserProfile(
        user,
        savedIds,
        shippingAddress
      );
      const dbBag = await loadOrSeedBagInDb(user.uid, bagItems);
      if (cancelled) return;
      setSavedIds(profile.savedProductIds);
      setShippingAddress(profile.shippingAddress);
      setBagItems(dbBag);
    })();

    return () => {
      cancelled = true;
    };
    // Sync runs once per signed-in user session
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authReady, user]);

  useEffect(() => {
    const titles: Record<RouteView, string> = {
      home: 'Gibbles — Organic Baby Blankets, Mittens & Nursery Bags',
      catalog:
        activeCategory === 'All'
          ? 'Shop All Baby Essentials — Gibbles'
          : `${activeCategory} — Gibbles Baby Boutique`,
      product: `${
        products.find((p) => p.id === selectedProductId)?.name || 'Product'
      } — Gibbles`,
      saved: 'Saved Baby Essentials — Gibbles',
      bag: 'Shopping Bag & Checkout — Gibbles',
      orders: 'Account & Order History — Gibbles',
      about: 'About & Shipping Policy — Gibbles',
    };
    document.title = titles[route];

    const currentUrl = window.location.origin + window.location.pathname;
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) canonical.setAttribute('href', currentUrl);
    const ogUrl = document.querySelector('meta[property="og:url"]');
    if (ogUrl) ogUrl.setAttribute('content', currentUrl);
  }, [activeCategory, products, route, selectedProductId]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 2200);
  }, []);

  const navigate = useCallback(
    (nextRoute: RouteView, category?: ProductCategory | 'All') => {
      setPreviousRoute(route);
      setRoute(nextRoute);
      if (category !== undefined) {
        setActiveCategory(category);
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route]
  );

  const handleOpenProduct = useCallback(
    (productId: string) => {
      setPreviousRoute(route);
      setSelectedProductId(productId);
      setRoute('product');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [route]
  );

  const handleBackFromContextual = useCallback(() => {
    if (route === 'product') {
      navigate(previousRoute === 'saved' ? 'saved' : 'catalog');
    } else if (route === 'bag') {
      navigate(previousRoute === 'bag' ? 'catalog' : previousRoute);
    } else {
      navigate('home');
    }
  }, [navigate, previousRoute, route]);

  const addItemToBag = useCallback(
    (
      product: Product,
      color?: string,
      sizeLabel?: string,
      unitPrice?: number,
      quantity = 1
    ) => {
      const chosenColor = color || product.colors[0];
      const defaultSize = product.sizes[0];
      const chosenSizeLabel = sizeLabel || defaultSize.label;
      const chosenPrice = unitPrice ?? defaultSize.price;
      const key = toSafeFirestoreId(`${product.id}__${chosenColor}__${chosenSizeLabel}`);

      let nextItemToSync: BagItem | null = null;
      setBagItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          const updated = { ...existing, quantity: existing.quantity + quantity };
          nextItemToSync = updated;
          return prev.map((item) => (item.key === key ? updated : item));
        }
        const created: BagItem = {
          key,
          productId: product.id,
          name: product.name,
          image: product.image,
          color: chosenColor,
          sizeLabel: chosenSizeLabel,
          unitPrice: chosenPrice,
          quantity,
        };
        nextItemToSync = created;
        return [...prev, created];
      });

      if (user && nextItemToSync) {
        void upsertBagItemInDb(user.uid, nextItemToSync);
      }

      if (quantity > 1) {
        showToast(`${quantity}× ${product.name} (${chosenColor}) added`);
      } else {
        showToast(`${product.name} added to bag`);
      }
    },
    [showToast, user]
  );

  const handleUpdateBagQty = useCallback(
    (key: string, delta: number) => {
      let updatedItem: BagItem | null = null;
      setBagItems((prev) =>
        prev.map((item) => {
          if (item.key !== key) return item;
          updatedItem = { ...item, quantity: Math.max(1, item.quantity + delta) };
          return updatedItem;
        })
      );
      if (user && updatedItem) {
        void upsertBagItemInDb(user.uid, updatedItem);
      }
    },
    [user]
  );

  const handleRemoveBagItem = useCallback(
    (key: string) => {
      setBagItems((prev) => prev.filter((item) => item.key !== key));
      if (user) {
        void removeBagItemInDb(user.uid, key);
      }
      showToast('Removed from your bag');
    },
    [showToast, user]
  );

  const handleToggleSaved = useCallback(
    (productId: string) => {
      let nextSaved: string[] = [];
      setSavedIds((prev) => {
        const exists = prev.includes(productId);
        nextSaved = exists
          ? prev.filter((id) => id !== productId)
          : [...prev, productId];
        showToast(exists ? 'Removed from favorites' : 'Saved to favorites');
        return nextSaved;
      });
      if (user) {
        void saveUserSavedIdsInDb(user.uid, nextSaved);
      }
    },
    [showToast, user]
  );

  const handleRemoveSaved = useCallback(
    (productId: string) => {
      let nextSaved: string[] = [];
      setSavedIds((prev) => {
        nextSaved = prev.filter((id) => id !== productId);
        return nextSaved;
      });
      if (user) {
        void saveUserSavedIdsInDb(user.uid, nextSaved);
      }
      showToast('Removed from saved items');
    },
    [showToast, user]
  );

  const handleMoveAllSavedToBag = useCallback(() => {
    const savedProducts = products.filter((p) => savedIds.includes(p.id));
    if (savedProducts.length === 0) return;

    const syncedItems: BagItem[] = [];
    setBagItems((prev) => {
      const next = [...prev];
      savedProducts.forEach((product) => {
        const chosenColor = product.colors[0];
        const defaultSize = product.sizes[0];
        const key = toSafeFirestoreId(`${product.id}__${chosenColor}__${defaultSize.label}`);
        const existingIdx = next.findIndex((item) => item.key === key);
        if (existingIdx >= 0) {
          const updated = {
            ...next[existingIdx],
            quantity: next[existingIdx].quantity + 1,
          };
          next[existingIdx] = updated;
          syncedItems.push(updated);
        } else {
          const created: BagItem = {
            key,
            productId: product.id,
            name: product.name,
            image: product.image,
            color: chosenColor,
            sizeLabel: defaultSize.label,
            unitPrice: defaultSize.price,
            quantity: 1,
          };
          next.push(created);
          syncedItems.push(created);
        }
      });
      return next;
    });

    if (user) {
      syncedItems.forEach((item) => {
        void upsertBagItemInDb(user.uid, item);
      });
    }

    showToast(
      `Added ${savedProducts.length} saved ${
        savedProducts.length === 1 ? 'item' : 'items'
      } to bag`
    );
  }, [products, savedIds, showToast, user]);

  const handleUpdateAddress = useCallback(
    (addr: ShippingAddress) => {
      setShippingAddress(addr);
      if (user) {
        void saveUserShippingAddressInDb(user.uid, addr);
      }
    },
    [user]
  );

  const handleCompleteOrder = useCallback(
    async (confirmation: OrderConfirmation): Promise<OrderConfirmation> => {
      if (user) {
        const subtotal = bagItems.reduce(
          (sum, item) => sum + item.unitPrice * item.quantity,
          0
        );
        const shipping =
          subtotal >= storeSettings.freeShippingThreshold || subtotal === 0
            ? 0
            : storeSettings.flatShippingFee;
        const tax = subtotal * 0.08;
        const total = subtotal + shipping + tax;

        await createOrderInDb({
          user,
          orderNumber: confirmation.orderNumber,
          shipTo: confirmation.shipTo,
          giftNote: confirmation.giftNote || '',
          items: bagItems,
          subtotal,
          shipping,
          tax,
          total,
        });
        setBagItems([]);
        showToast(`Order #${confirmation.orderNumber} saved to your account`);
        return { ...confirmation, savedToAccount: true };
      }

      setBagItems([]);
      showToast(`Order #${confirmation.orderNumber} confirmed`);
      return { ...confirmation, savedToAccount: false };
    },
    [
      bagItems,
      showToast,
      storeSettings.flatShippingFee,
      storeSettings.freeShippingThreshold,
      user,
    ]
  );

  const handleSearchSubmit = useCallback(() => {
    if (route !== 'home' && route !== 'catalog') {
      navigate('catalog', 'All');
    } else if (route === 'home') {
      const el = document.getElementById('bestsellers');
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  }, [navigate, route]);

  const handleProductsChanged = useCallback((nextProducts: Product[]) => {
    setProducts(nextProducts.length > 0 ? nextProducts : PRODUCTS);
  }, []);

  const handleOpenPolicy = useCallback(
    (section: PolicySectionId) => {
      setPolicySection(section);
      setPreviousRoute(route);
      setRoute('about');
    },
    [route]
  );

  const bagCount = bagItems.reduce((sum, item) => sum + item.quantity, 0);
  const selectedProduct =
    products.find((p) => p.id === selectedProductId) || products[0] || PRODUCTS[0];
  const savedProducts = products.filter((p) => savedIds.includes(p.id));

  return (
    <div className="min-h-screen bg-light-surface flex flex-col relative pb-20 md:pb-0">
      <Header
        currentRoute={route}
        activeCategory={activeCategory}
        bagCount={bagCount}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onSearchSubmit={handleSearchSubmit}
        onNavigate={navigate}
        onBackFromContextual={handleBackFromContextual}
        announcementText={storeSettings.announcementText}
        contactEmail={storeSettings.contactEmail}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-page-margin md:px-gutter-xl py-gutter-lg md:py-section">
        {route === 'home' && (
          <HomePage
            products={products}
            storeSettings={storeSettings}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onOpenProduct={handleOpenProduct}
            onAddToBag={(product) => addItemToBag(product)}
            onNavigate={navigate}
          />
        )}

        {route === 'catalog' && (
          <CatalogPage
            products={products}
            storeSettings={storeSettings}
            activeCategory={activeCategory}
            searchQuery={searchQuery}
            onCategoryChange={setActiveCategory}
            onSearchChange={setSearchQuery}
            onOpenProduct={handleOpenProduct}
            onAddToBag={(product) => addItemToBag(product)}
          />
        )}

        {route === 'product' && (
          <ProductDetailPage
            product={selectedProduct}
            storeSettings={storeSettings}
            isSaved={savedIds.includes(selectedProduct.id)}
            onToggleSaved={handleToggleSaved}
            onAddToBag={addItemToBag}
            onNavigate={navigate}
          />
        )}

        {route === 'saved' && (
          <SavedItemsPage
            savedProducts={savedProducts}
            storeSettings={storeSettings}
            onRemoveSaved={handleRemoveSaved}
            onAddToBag={(product) => addItemToBag(product)}
            onMoveAllToBag={handleMoveAllSavedToBag}
            onOpenProduct={handleOpenProduct}
            onNavigate={navigate}
          />
        )}

        {route === 'bag' && (
          <BagCheckoutPage
            items={bagItems}
            storeSettings={storeSettings}
            shippingAddress={shippingAddress}
            onUpdateAddress={handleUpdateAddress}
            onUpdateQty={handleUpdateBagQty}
            onRemoveItem={handleRemoveBagItem}
            onOpenProduct={handleOpenProduct}
            onCompleteOrder={handleCompleteOrder}
            onNavigate={navigate}
          />
        )}

        {route === 'orders' && (
          <OrdersPage
            shippingAddress={shippingAddress}
            storeSettings={storeSettings}
            storePolicies={storePolicies}
            onProductsChanged={handleProductsChanged}
            onSettingsChanged={setStoreSettings}
            onPoliciesChanged={setStorePolicies}
            onNavigate={navigate}
            onNotify={showToast}
          />
        )}

        {route === 'about' && (
          <AboutShippingPage
            storeSettings={storeSettings}
            storePolicies={storePolicies}
            initialPolicySection={policySection}
            onNavigate={navigate}
          />
        )}
      </main>

      <Footer
        storeSettings={storeSettings}
        storePolicies={storePolicies}
        onNavigate={(nextRoute) => {
          setPolicySection(null);
          navigate(nextRoute);
        }}
        onOpenPolicy={handleOpenPolicy}
      />

      <MobileBottomNav
        currentRoute={route}
        bagCount={bagCount}
        onNavigate={(nextRoute) => navigate(nextRoute)}
      />

      {/* Offline Indicator */}
      <OfflineIndicator />

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 md:left-auto md:right-6 md:translate-x-0 z-40 rounded-full bg-light-inverse-surface text-light-inverse-on-surface px-gutter-lg py-gutter-sm font-label text-label-md shadow-md whitespace-nowrap"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
