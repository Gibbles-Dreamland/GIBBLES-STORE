import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { normalizeImageUrl } from '../components/ProductImage';
import { DEFAULT_STORE_POLICIES, DEFAULT_STORE_SETTINGS } from '../data/products';
import {
  BLUEPRINT_LIMITS,
  db,
  handleFirestoreError,
  OperationType,
  toSafeFirestoreId,
} from '../firebase';
import {
  BagItem,
  CurrencyCode,
  CurrencySymbol,
  CustomerOrderRecord,
  OrderStatus,
  Product,
  ProductBadge,
  ProductCategory,
  ShippingAddress,
  StorePolicies,
  StoreSettings,
} from '../types';

function clampString(val: string, maxLen: number, fallback = ''): string {
  const trimmed = (val || fallback).trim();
  return trimmed.slice(0, maxLen);
}

function clampNumber(val: number, min: number, max: number, fallback = 0): number {
  const num = Number(val);
  if (!Number.isFinite(num)) return fallback;
  return Math.min(max, Math.max(min, num));
}

export function slugifyProductId(name: string): string {
  const slug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return slug || `product-${Date.now().toString(36)}`;
}

// --- Customer Profile, Bag, and Orders ---

export interface LoadedUserProfile {
  savedProductIds: string[];
  shippingAddress: ShippingAddress;
}

export async function ensureAndLoadUserProfile(
  user: User,
  fallbackSavedIds: string[],
  fallbackAddress: ShippingAddress
): Promise<LoadedUserProfile> {
  const path = `users/${user.uid}`;
  const userRef = doc(db, 'users', user.uid);

  try {
    const snap = await getDoc(userRef);
    if (snap.exists()) {
      const data = snap.data();
      const savedProductIds = Array.isArray(data.savedProductIds)
        ? data.savedProductIds
            .filter((x): x is string => typeof x === 'string' && x.length > 0)
            .slice(0, BLUEPRINT_LIMITS.SAVED_IDS_MAX)
        : fallbackSavedIds;
      const shippingAddress: ShippingAddress = {
        name:
          typeof data.shippingName === 'string' && data.shippingName.trim()
            ? data.shippingName
            : fallbackAddress.name,
        address:
          typeof data.shippingAddress === 'string' && data.shippingAddress.trim()
            ? data.shippingAddress
            : fallbackAddress.address,
      };
      return { savedProductIds, shippingAddress };
    }

    const sanitizedSaved = fallbackSavedIds
      .filter((x) => typeof x === 'string' && x.length > 0)
      .slice(0, BLUEPRINT_LIMITS.SAVED_IDS_MAX);
    const displayName = clampString(
      user.displayName || 'Gibbles Customer',
      BLUEPRINT_LIMITS.DISPLAY_NAME_MAX,
      'Gibbles Customer'
    );
    const email = clampString(
      user.email || 'customer@gibbles.in',
      BLUEPRINT_LIMITS.EMAIL_MAX,
      'customer@gibbles.in'
    );
    const shippingName = clampString(
      fallbackAddress.name || displayName,
      BLUEPRINT_LIMITS.SHIPPING_NAME_MAX
    );
    const shippingAddressStr = clampString(
      fallbackAddress.address,
      BLUEPRINT_LIMITS.SHIPPING_ADDRESS_MAX
    );

    await setDoc(userRef, {
      uid: user.uid,
      displayName,
      email,
      shippingName,
      shippingAddress: shippingAddressStr,
      savedProductIds: sanitizedSaved,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    return {
      savedProductIds: sanitizedSaved,
      shippingAddress: {
        name: shippingName || fallbackAddress.name,
        address: shippingAddressStr || fallbackAddress.address,
      },
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserSavedIdsInDb(
  uid: string,
  savedIds: string[]
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const sanitized = savedIds
      .filter((x) => typeof x === 'string' && x.length > 0 && x.length <= 64)
      .slice(0, BLUEPRINT_LIMITS.SAVED_IDS_MAX);
    await updateDoc(doc(db, 'users', uid), {
      savedProductIds: sanitized,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveUserShippingAddressInDb(
  uid: string,
  address: ShippingAddress
): Promise<void> {
  const path = `users/${uid}`;
  try {
    await updateDoc(doc(db, 'users', uid), {
      shippingName: clampString(address.name, BLUEPRINT_LIMITS.SHIPPING_NAME_MAX),
      shippingAddress: clampString(
        address.address,
        BLUEPRINT_LIMITS.SHIPPING_ADDRESS_MAX
      ),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function loadOrSeedBagInDb(
  uid: string,
  guestItems: BagItem[]
): Promise<BagItem[]> {
  const path = `users/${uid}/bag`;
  try {
    const bagQuery = query(collection(db, 'users', uid, 'bag'), limit(50));
    const snap = await getDocs(bagQuery);
    if (!snap.empty) {
      return snap.docs.map((d) => {
        const data = d.data();
        return {
          key: String(data.key || d.id),
          productId: String(data.productId || ''),
          name: String(data.name || ''),
          image: String(data.image || ''),
          color: String(data.color || ''),
          sizeLabel: String(data.sizeLabel || ''),
          unitPrice: Number(data.unitPrice || 0),
          quantity: Number(data.quantity || 1),
        };
      });
    }

    if (guestItems.length === 0) return [];

    const batch = writeBatch(db);
    const seeded: BagItem[] = [];
    for (const item of guestItems.slice(0, 50)) {
      const safeKey = toSafeFirestoreId(item.key);
      const ref = doc(db, 'users', uid, 'bag', safeKey);
      const nextItem: BagItem = {
        ...item,
        key: safeKey,
        quantity: Math.min(50, Math.max(1, Math.round(item.quantity))),
      };
      batch.set(ref, {
        key: safeKey,
        userId: uid,
        productId: nextItem.productId.slice(0, BLUEPRINT_LIMITS.PRODUCT_ID_MAX),
        name: nextItem.name.slice(0, BLUEPRINT_LIMITS.PRODUCT_NAME_MAX),
        image: nextItem.image.slice(0, BLUEPRINT_LIMITS.IMAGE_URL_MAX),
        color: nextItem.color.slice(0, BLUEPRINT_LIMITS.OPTION_LABEL_MAX),
        sizeLabel: nextItem.sizeLabel.slice(0, BLUEPRINT_LIMITS.OPTION_LABEL_MAX),
        unitPrice: Number(nextItem.unitPrice),
        quantity: nextItem.quantity,
        updatedAt: serverTimestamp(),
      });
      seeded.push(nextItem);
    }
    await batch.commit();
    return seeded;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function upsertBagItemInDb(
  uid: string,
  item: BagItem
): Promise<void> {
  const safeKey = toSafeFirestoreId(item.key);
  const path = `users/${uid}/bag/${safeKey}`;
  const ref = doc(db, 'users', uid, 'bag', safeKey);
  try {
    const existingSnap = await getDoc(ref);
    const clampedQty = Math.min(50, Math.max(1, Math.round(item.quantity)));
    if (existingSnap.exists()) {
      await updateDoc(ref, {
        quantity: clampedQty,
        unitPrice: Number(item.unitPrice),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        key: safeKey,
        userId: uid,
        productId: item.productId.slice(0, BLUEPRINT_LIMITS.PRODUCT_ID_MAX),
        name: item.name.slice(0, BLUEPRINT_LIMITS.PRODUCT_NAME_MAX),
        image: item.image.slice(0, BLUEPRINT_LIMITS.IMAGE_URL_MAX),
        color: item.color.slice(0, BLUEPRINT_LIMITS.OPTION_LABEL_MAX),
        sizeLabel: item.sizeLabel.slice(0, BLUEPRINT_LIMITS.OPTION_LABEL_MAX),
        unitPrice: Number(item.unitPrice),
        quantity: clampedQty,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function removeBagItemInDb(
  uid: string,
  itemKey: string
): Promise<void> {
  const safeKey = toSafeFirestoreId(itemKey);
  const path = `users/${uid}/bag/${safeKey}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'bag', safeKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function clearBagInDb(
  uid: string,
  items: BagItem[]
): Promise<void> {
  if (items.length === 0) return;
  const path = `users/${uid}/bag`;
  try {
    const batch = writeBatch(db);
    for (const item of items) {
      const safeKey = toSafeFirestoreId(item.key);
      batch.delete(doc(db, 'users', uid, 'bag', safeKey));
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function createOrderInDb(params: {
  user: User;
  orderNumber: string;
  shipTo: ShippingAddress;
  giftNote: string;
  items: BagItem[];
  subtotal: number;
  shipping: number;
  tax: number;
  total: number;
}): Promise<CustomerOrderRecord> {
  const orderId = `ord_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
  const path = `orders/${orderId}`;
  const itemsSummary = params.items
    .slice(0, BLUEPRINT_LIMITS.ITEMS_SUMMARY_MAX)
    .map((item) =>
      `${item.quantity}x ${item.name} (${item.color}, ${item.sizeLabel})`.slice(
        0,
        BLUEPRINT_LIMITS.ITEM_SUMMARY_LINE_MAX
      )
    );
  const itemCount = params.items.reduce((sum, i) => sum + i.quantity, 0);

  const shipToName = clampString(
    params.shipTo.name || params.user.displayName || 'Gibbles Customer',
    BLUEPRINT_LIMITS.SHIPPING_NAME_MAX,
    'Gibbles Customer'
  );
  const shipToAddress = clampString(
    params.shipTo.address || 'Address provided at checkout',
    BLUEPRINT_LIMITS.SHIPPING_ADDRESS_MAX,
    'Address provided at checkout'
  );
  const giftNote = clampString(params.giftNote, BLUEPRINT_LIMITS.GIFT_NOTE_MAX);
  const customerEmail = clampString(
    params.user.email || 'customer@gibbles.in',
    BLUEPRINT_LIMITS.EMAIL_MAX,
    'customer@gibbles.in'
  );
  const orderNumber = clampString(
    params.orderNumber,
    BLUEPRINT_LIMITS.ORDER_NUMBER_MAX,
    'GB-4821'
  );

  try {
    await setDoc(doc(db, 'orders', orderId), {
      orderNumber,
      userId: params.user.uid,
      customerEmail,
      shipToName,
      shipToAddress,
      giftNote,
      itemsSummary,
      itemCount,
      subtotal: Number(params.subtotal.toFixed(2)),
      shipping: Number(params.shipping.toFixed(2)),
      tax: Number(params.tax.toFixed(2)),
      total: Number(params.total.toFixed(2)),
      status: 'placed' satisfies OrderStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await clearBagInDb(params.user.uid, params.items);

    return {
      id: orderId,
      orderNumber,
      userId: params.user.uid,
      customerEmail,
      shipToName,
      shipToAddress,
      giftNote,
      itemsSummary,
      itemCount,
      subtotal: Number(params.subtotal.toFixed(2)),
      shipping: Number(params.shipping.toFixed(2)),
      tax: Number(params.tax.toFixed(2)),
      total: Number(params.total.toFixed(2)),
      status: 'placed',
      createdAtMs: Date.now(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

function mapOrderDoc(
  id: string,
  data: Record<string, unknown>
): CustomerOrderRecord {
  const createdAtRaw = data.createdAt;
  const createdAtMs =
    createdAtRaw instanceof Timestamp ? createdAtRaw.toMillis() : Date.now();
  return {
    id,
    orderNumber: String(data.orderNumber || ''),
    userId: String(data.userId || ''),
    customerEmail: String(data.customerEmail || ''),
    shipToName: String(data.shipToName || ''),
    shipToAddress: String(data.shipToAddress || ''),
    giftNote: String(data.giftNote || ''),
    itemsSummary: Array.isArray(data.itemsSummary)
      ? data.itemsSummary.map(String)
      : [],
    itemCount: Number(data.itemCount || 0),
    subtotal: Number(data.subtotal || 0),
    shipping: Number(data.shipping || 0),
    tax: Number(data.tax || 0),
    total: Number(data.total || 0),
    status: (data.status as OrderStatus) || 'placed',
    createdAtMs,
  };
}

export async function loadUserOrdersFromDb(
  uid: string
): Promise<CustomerOrderRecord[]> {
  const path = 'orders';
  try {
    const q = query(
      collection(db, 'orders'),
      where('userId', '==', uid),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapOrderDoc(d.id, d.data()))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function loadAllOrdersForAdminFromDb(): Promise<
  CustomerOrderRecord[]
> {
  const path = 'orders';
  try {
    const q = query(collection(db, 'orders'), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapOrderDoc(d.id, d.data()))
      .sort((a, b) => b.createdAtMs - a.createdAtMs);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function updateOrderStatusInDb(
  orderId: string,
  status: OrderStatus
): Promise<void> {
  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// --- Catalog Products (Public Read of Active, Admin Write) ---

const ALLOWED_CATEGORIES: ProductCategory[] = [
  'Blankets',
  'Mittens',
  'Bags',
  'Swaddles',
];

const ALLOWED_BADGES: Array<ProductBadge | ''> = [
  '',
  'Bestseller',
  'New',
  'Sale',
  'Limited',
];

function mapProductDoc(id: string, data: Record<string, unknown>): Product {
  const mainImage =
    typeof data.image === 'string' && data.image.trim()
      ? data.image.trim()
      : '/images/cloud-knit-blanket.jpg';
  const name = String(data.name || 'Gibbles Essential');

  const rawGallery = Array.isArray(data.galleryUrls)
    ? data.galleryUrls
        .filter((u): u is string => typeof u === 'string' && u.trim().length > 0)
        .slice(0, BLUEPRINT_LIMITS.GALLERY_MAX)
    : [];

  const galleryUrls = rawGallery.length > 0 ? rawGallery : [mainImage];

  const colors = Array.isArray(data.colors)
    ? data.colors
        .filter((c): c is string => typeof c === 'string' && c.trim().length > 0)
        .slice(0, BLUEPRINT_LIMITS.COLORS_MAX)
    : ['Warm Cream'];

  const sizeLabels = Array.isArray(data.sizeLabels)
    ? data.sizeLabels
        .filter((s): s is string => typeof s === 'string' && s.trim().length > 0)
        .slice(0, BLUEPRINT_LIMITS.SIZES_MAX)
    : ['Standard'];

  const sizePrices = Array.isArray(data.sizePrices)
    ? data.sizePrices.map((p) => Number(p) || 0)
    : [Number(data.price || 0)];

  const sizes = sizeLabels.map((label, idx) => ({
    id: slugifyProductId(`${label}-${idx}`),
    label,
    price: Number.isFinite(sizePrices[idx]) ? sizePrices[idx] : Number(data.price || 0),
  }));

  const rawBadge = typeof data.badge === 'string' ? data.badge : '';
  const badge =
    rawBadge && rawBadge !== '' && ALLOWED_BADGES.includes(rawBadge as ProductBadge)
      ? (rawBadge as ProductBadge)
      : undefined;

  const rawCat = String(data.category || 'Blankets');
  const category = ALLOWED_CATEGORIES.includes(rawCat as ProductCategory)
    ? (rawCat as ProductCategory)
    : 'Blankets';

  return {
    id,
    order: Number.isFinite(Number(data.order)) ? Number(data.order) : 99,
    active: data.active !== false,
    name,
    subtitle: String(data.subtitle || ''),
    category,
    price: Number(sizes[0]?.price ?? data.price ?? 0),
    organic: Boolean(data.organic),
    badge,
    isBestseller: Boolean(data.isBestseller),
    rating: clampNumber(Number(data.rating ?? 4.9), 0, 5, 4.9),
    reviewCount: Math.round(clampNumber(Number(data.reviewCount ?? 0), 0, 100000, 0)),
    description: String(data.description || ''),
    materialsAndSafety: String(data.materialsAndSafety || ''),
    careInstructions: String(data.careInstructions || ''),
    image: mainImage,
    imageAlt: String(data.imageAlt || name),
    gallery: galleryUrls.map((src, idx) => ({
      src,
      alt: `${name} photo ${idx + 1}`,
    })),
    colors: colors.length > 0 ? colors : ['Warm Cream'],
    sizes:
      sizes.length > 0
        ? sizes
        : [{ id: 'standard', label: 'Standard', price: Number(data.price || 0) }],
  };
}

function toProductPayload(product: Product, productId: string) {
  const cleanName = clampString(
    product.name,
    BLUEPRINT_LIMITS.PRODUCT_NAME_MAX,
    'Untitled Product'
  );
  const cleanImage = clampString(
    normalizeImageUrl(product.image),
    BLUEPRINT_LIMITS.IMAGE_URL_MAX,
    '/images/cloud-knit-blanket.jpg'
  );
  const rawGallery = product.gallery
    .map((g) => clampString(normalizeImageUrl(g.src), BLUEPRINT_LIMITS.IMAGE_URL_MAX))
    .filter(Boolean)
    .slice(0, BLUEPRINT_LIMITS.GALLERY_MAX);
  const galleryUrls = rawGallery.length > 0 ? rawGallery : [cleanImage];

  const colors = product.colors
    .map((c) => clampString(c, BLUEPRINT_LIMITS.OPTION_LABEL_MAX))
    .filter(Boolean)
    .slice(0, BLUEPRINT_LIMITS.COLORS_MAX);
  const safeColors = colors.length > 0 ? colors : ['Warm Cream'];

  const cleanSizes = product.sizes
    .map((s) => ({
      label: clampString(s.label, BLUEPRINT_LIMITS.OPTION_LABEL_MAX, 'Standard'),
      price: Number(clampNumber(s.price, 0, 1000000, 0).toFixed(2)),
    }))
    .filter((s) => s.label.length > 0)
    .slice(0, BLUEPRINT_LIMITS.SIZES_MAX);
  const safeSizes =
    cleanSizes.length > 0
      ? cleanSizes
      : [{ label: 'Standard', price: Number(clampNumber(product.price, 0, 1000000, 0).toFixed(2)) }];

  const basePrice = safeSizes[0].price;
  const badge: ProductBadge | '' =
    product.badge && ALLOWED_BADGES.includes(product.badge) ? product.badge : '';
  const category: ProductCategory = ALLOWED_CATEGORIES.includes(product.category)
    ? product.category
    : 'Blankets';

  return {
    id: productId,
    order: Math.round(clampNumber(product.order, 0, 9999, 1)),
    active: product.active !== false,
    name: cleanName,
    subtitle: clampString(product.subtitle, BLUEPRINT_LIMITS.PRODUCT_SUBTITLE_MAX),
    category,
    price: basePrice,
    organic: Boolean(product.organic),
    badge,
    isBestseller: Boolean(product.isBestseller),
    rating: Number(clampNumber(product.rating, 0, 5, 4.9).toFixed(1)),
    reviewCount: Math.round(clampNumber(product.reviewCount, 0, 100000, 0)),
    description: clampString(product.description, BLUEPRINT_LIMITS.PRODUCT_DESC_MAX),
    materialsAndSafety: clampString(
      product.materialsAndSafety,
      BLUEPRINT_LIMITS.PRODUCT_ACCORDION_MAX
    ),
    careInstructions: clampString(
      product.careInstructions,
      BLUEPRINT_LIMITS.PRODUCT_ACCORDION_MAX
    ),
    image: cleanImage,
    imageAlt: clampString(product.imageAlt || cleanName, BLUEPRINT_LIMITS.IMAGE_ALT_MAX),
    galleryUrls,
    colors: safeColors,
    sizeLabels: safeSizes.map((s) => s.label),
    sizePrices: safeSizes.map((s) => s.price),
  };
}

export async function loadActiveProductsFromDb(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(
      collection(db, 'products'),
      where('active', '==', true),
      limit(100)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapProductDoc(d.id, d.data()))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    console.warn('Could not load live products, using defaults:', error);
    return [];
  }
}

export async function loadAllProductsForAdminFromDb(): Promise<Product[]> {
  const path = 'products';
  try {
    const q = query(collection(db, 'products'), limit(100));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => mapProductDoc(d.id, d.data()))
      .sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveProductInDb(product: Product): Promise<Product> {
  const safeId = (product.id || slugifyProductId(product.name))
    .replace(/[^a-zA-Z0-9_\-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, BLUEPRINT_LIMITS.PRODUCT_ID_MAX);
  const finalId = safeId || `product-${Date.now().toString(36)}`;
  const path = `products/${finalId}`;
  const ref = doc(db, 'products', finalId);
  const payload = toProductPayload(product, finalId);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const { id: _id, ...updatable } = payload;
      await updateDoc(ref, {
        ...updatable,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    return mapProductDoc(finalId, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteProductInDb(productId: string): Promise<void> {
  const path = `products/${productId}`;
  try {
    await deleteDoc(doc(db, 'products', productId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedStarterProductsInDb(
  starters: Product[]
): Promise<Product[]> {
  const path = 'products';
  try {
    const batch = writeBatch(db);
    const saved: Product[] = [];
    for (const product of starters.slice(0, 10)) {
      const payload = toProductPayload(product, product.id);
      batch.set(doc(db, 'products', product.id), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      saved.push(mapProductDoc(product.id, payload));
    }
    await batch.commit();
    return saved.sort((a, b) => a.order - b.order);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Store Settings ---

const ALLOWED_CURRENCY_CODES: CurrencyCode[] = ['USD', 'INR', 'EUR', 'GBP'];
const ALLOWED_CURRENCY_SYMBOLS: CurrencySymbol[] = ['$', '₹', '€', '£'];

export async function loadStoreSettingsFromDb(): Promise<StoreSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'store'));
    if (!snap.exists()) return null;
    const d = snap.data();
    const code = ALLOWED_CURRENCY_CODES.includes(d.currencyCode as CurrencyCode)
      ? (d.currencyCode as CurrencyCode)
      : DEFAULT_STORE_SETTINGS.currencyCode;
    const symbol = ALLOWED_CURRENCY_SYMBOLS.includes(d.currencySymbol as CurrencySymbol)
      ? (d.currencySymbol as CurrencySymbol)
      : DEFAULT_STORE_SETTINGS.currencySymbol;
    return {
      currencyCode: code,
      currencySymbol: symbol,
      announcementText: String(d.announcementText ?? DEFAULT_STORE_SETTINGS.announcementText),
      freeShippingThreshold: clampNumber(
        Number(d.freeShippingThreshold ?? DEFAULT_STORE_SETTINGS.freeShippingThreshold),
        0,
        100000,
        DEFAULT_STORE_SETTINGS.freeShippingThreshold
      ),
      flatShippingFee: clampNumber(
        Number(d.flatShippingFee ?? DEFAULT_STORE_SETTINGS.flatShippingFee),
        0,
        10000,
        DEFAULT_STORE_SETTINGS.flatShippingFee
      ),
      heroBadge: String(d.heroBadge ?? DEFAULT_STORE_SETTINGS.heroBadge),
      heroTitle: String(d.heroTitle || DEFAULT_STORE_SETTINGS.heroTitle),
      heroSubtitle: String(d.heroSubtitle ?? DEFAULT_STORE_SETTINGS.heroSubtitle),
      heroImageUrl: String(d.heroImageUrl || DEFAULT_STORE_SETTINGS.heroImageUrl),
      contactEmail: String(d.contactEmail ?? DEFAULT_STORE_SETTINGS.contactEmail),
    };
  } catch (error) {
    console.warn('Could not load store settings, using defaults:', error);
    return null;
  }
}

export async function saveStoreSettingsInDb(
  settings: StoreSettings
): Promise<StoreSettings> {
  const path = 'settings/store';
  const ref = doc(db, 'settings', 'store');
  const clean: StoreSettings = {
    currencyCode: ALLOWED_CURRENCY_CODES.includes(settings.currencyCode)
      ? settings.currencyCode
      : 'USD',
    currencySymbol: ALLOWED_CURRENCY_SYMBOLS.includes(settings.currencySymbol)
      ? settings.currencySymbol
      : '$',
    announcementText: clampString(
      settings.announcementText,
      BLUEPRINT_LIMITS.ANNOUNCEMENT_MAX
    ),
    freeShippingThreshold: Number(
      clampNumber(settings.freeShippingThreshold, 0, 100000, 50).toFixed(2)
    ),
    flatShippingFee: Number(
      clampNumber(settings.flatShippingFee, 0, 10000, 6).toFixed(2)
    ),
    heroBadge: clampString(settings.heroBadge, BLUEPRINT_LIMITS.HERO_BADGE_MAX),
    heroTitle: clampString(
      settings.heroTitle,
      BLUEPRINT_LIMITS.HERO_TITLE_MAX,
      DEFAULT_STORE_SETTINGS.heroTitle
    ),
    heroSubtitle: clampString(
      settings.heroSubtitle,
      BLUEPRINT_LIMITS.HERO_SUBTITLE_MAX
    ),
    heroImageUrl: clampString(
      normalizeImageUrl(settings.heroImageUrl),
      BLUEPRINT_LIMITS.IMAGE_URL_MAX,
      DEFAULT_STORE_SETTINGS.heroImageUrl
    ),
    contactEmail: clampString(
      settings.contactEmail,
      BLUEPRINT_LIMITS.EMAIL_MAX
    ),
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// --- Store Policies, About & Addresses ---

export async function loadStorePoliciesFromDb(): Promise<StorePolicies | null> {
  try {
    const snap = await getDoc(doc(db, 'settings', 'policies'));
    if (!snap.exists()) return null;
    const d = snap.data();
    return {
      brandLegalName: String(d.brandLegalName || DEFAULT_STORE_POLICIES.brandLegalName),
      aboutStory: String(d.aboutStory ?? DEFAULT_STORE_POLICIES.aboutStory),
      shippingCardTitle: String(
        d.shippingCardTitle || DEFAULT_STORE_POLICIES.shippingCardTitle
      ),
      shippingCardText: String(
        d.shippingCardText ?? DEFAULT_STORE_POLICIES.shippingCardText
      ),
      returnsCardTitle: String(
        d.returnsCardTitle || DEFAULT_STORE_POLICIES.returnsCardTitle
      ),
      returnsCardText: String(
        d.returnsCardText ?? DEFAULT_STORE_POLICIES.returnsCardText
      ),
      careCardTitle: String(d.careCardTitle || DEFAULT_STORE_POLICIES.careCardTitle),
      careCardText: String(d.careCardText ?? DEFAULT_STORE_POLICIES.careCardText),
      supportPhone: String(d.supportPhone ?? ''),
      supportHours: String(d.supportHours ?? DEFAULT_STORE_POLICIES.supportHours),
      businessAddress: String(d.businessAddress ?? ''),
      returnAddress: String(d.returnAddress ?? ''),
      taxOrRegistrationId: String(d.taxOrRegistrationId ?? ''),
      shippingPolicy: String(
        d.shippingPolicy ?? DEFAULT_STORE_POLICIES.shippingPolicy
      ),
      returnRefundPolicy: String(
        d.returnRefundPolicy ?? DEFAULT_STORE_POLICIES.returnRefundPolicy
      ),
      privacyPolicy: String(d.privacyPolicy ?? DEFAULT_STORE_POLICIES.privacyPolicy),
      termsConditions: String(
        d.termsConditions ?? DEFAULT_STORE_POLICIES.termsConditions
      ),
      safetyDisclaimer: String(
        d.safetyDisclaimer ?? DEFAULT_STORE_POLICIES.safetyDisclaimer
      ),
      footerTagline: String(d.footerTagline ?? DEFAULT_STORE_POLICIES.footerTagline),
      footerShopHeading: String(
        d.footerShopHeading || DEFAULT_STORE_POLICIES.footerShopHeading
      ),
      footerPoliciesHeading: String(
        d.footerPoliciesHeading || DEFAULT_STORE_POLICIES.footerPoliciesHeading
      ),
      footerTrustText: String(
        d.footerTrustText ?? DEFAULT_STORE_POLICIES.footerTrustText
      ),
      grievanceOfficerName: String(d.grievanceOfficerName ?? ''),
      grievanceOfficerContact: String(d.grievanceOfficerContact ?? ''),
      countryOfOrigin: String(d.countryOfOrigin ?? ''),
      grievancePolicy: String(
        d.grievancePolicy ?? DEFAULT_STORE_POLICIES.grievancePolicy
      ),
    };
  } catch (error) {
    console.warn('Could not load store policies, using defaults:', error);
    return null;
  }
}

export async function saveStorePoliciesInDb(
  policies: StorePolicies
): Promise<StorePolicies> {
  const path = 'settings/policies';
  const ref = doc(db, 'settings', 'policies');
  const clean: StorePolicies = {
    brandLegalName: clampString(
      policies.brandLegalName,
      BLUEPRINT_LIMITS.BRAND_LEGAL_NAME_MAX,
      DEFAULT_STORE_POLICIES.brandLegalName
    ),
    aboutStory: clampString(policies.aboutStory, BLUEPRINT_LIMITS.ABOUT_STORY_MAX),
    shippingCardTitle: clampString(
      policies.shippingCardTitle,
      BLUEPRINT_LIMITS.POLICY_CARD_TITLE_MAX,
      DEFAULT_STORE_POLICIES.shippingCardTitle
    ),
    shippingCardText: clampString(
      policies.shippingCardText,
      BLUEPRINT_LIMITS.POLICY_CARD_TEXT_MAX
    ),
    returnsCardTitle: clampString(
      policies.returnsCardTitle,
      BLUEPRINT_LIMITS.POLICY_CARD_TITLE_MAX,
      DEFAULT_STORE_POLICIES.returnsCardTitle
    ),
    returnsCardText: clampString(
      policies.returnsCardText,
      BLUEPRINT_LIMITS.POLICY_CARD_TEXT_MAX
    ),
    careCardTitle: clampString(
      policies.careCardTitle,
      BLUEPRINT_LIMITS.POLICY_CARD_TITLE_MAX,
      DEFAULT_STORE_POLICIES.careCardTitle
    ),
    careCardText: clampString(
      policies.careCardText,
      BLUEPRINT_LIMITS.POLICY_CARD_TEXT_MAX
    ),
    supportPhone: clampString(
      policies.supportPhone,
      BLUEPRINT_LIMITS.SUPPORT_PHONE_MAX
    ),
    supportHours: clampString(
      policies.supportHours,
      BLUEPRINT_LIMITS.SUPPORT_HOURS_MAX
    ),
    businessAddress: clampString(
      policies.businessAddress,
      BLUEPRINT_LIMITS.STORE_ADDRESS_MAX
    ),
    returnAddress: clampString(
      policies.returnAddress,
      BLUEPRINT_LIMITS.STORE_ADDRESS_MAX
    ),
    taxOrRegistrationId: clampString(
      policies.taxOrRegistrationId,
      BLUEPRINT_LIMITS.TAX_REG_ID_MAX
    ),
    shippingPolicy: clampString(
      policies.shippingPolicy,
      BLUEPRINT_LIMITS.POLICY_BODY_MAX
    ),
    returnRefundPolicy: clampString(
      policies.returnRefundPolicy,
      BLUEPRINT_LIMITS.POLICY_BODY_MAX
    ),
    privacyPolicy: clampString(
      policies.privacyPolicy,
      BLUEPRINT_LIMITS.POLICY_BODY_MAX
    ),
    termsConditions: clampString(
      policies.termsConditions,
      BLUEPRINT_LIMITS.POLICY_BODY_MAX
    ),
    safetyDisclaimer: clampString(
      policies.safetyDisclaimer,
      BLUEPRINT_LIMITS.SAFETY_DISCLAIMER_MAX
    ),
    footerTagline: clampString(
      policies.footerTagline,
      BLUEPRINT_LIMITS.FOOTER_TAGLINE_MAX
    ),
    footerShopHeading: clampString(
      policies.footerShopHeading,
      BLUEPRINT_LIMITS.FOOTER_HEADING_MAX,
      DEFAULT_STORE_POLICIES.footerShopHeading
    ),
    footerPoliciesHeading: clampString(
      policies.footerPoliciesHeading,
      BLUEPRINT_LIMITS.FOOTER_HEADING_MAX,
      DEFAULT_STORE_POLICIES.footerPoliciesHeading
    ),
    footerTrustText: clampString(
      policies.footerTrustText,
      BLUEPRINT_LIMITS.FOOTER_TRUST_MAX
    ),
    grievanceOfficerName: clampString(
      policies.grievanceOfficerName,
      BLUEPRINT_LIMITS.GRIEVANCE_NAME_MAX
    ),
    grievanceOfficerContact: clampString(
      policies.grievanceOfficerContact,
      BLUEPRINT_LIMITS.GRIEVANCE_CONTACT_MAX
    ),
    countryOfOrigin: clampString(
      policies.countryOfOrigin,
      BLUEPRINT_LIMITS.COUNTRY_ORIGIN_MAX
    ),
    grievancePolicy: clampString(
      policies.grievancePolicy,
      BLUEPRINT_LIMITS.GRIEVANCE_POLICY_MAX
    ),
  };

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
    }
    return clean;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}
