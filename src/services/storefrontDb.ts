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
import {
  BLUEPRINT_LIMITS,
  db,
  handleFirestoreError,
  OperationType,
  toSafeFirestoreId,
} from '../firebase';
import {
  BagItem,
  CustomerOrderRecord,
  OrderStatus,
  ShippingAddress,
} from '../types';

function clampString(val: string, maxLen: number, fallback = ''): string {
  const trimmed = (val || fallback).trim();
  return trimmed.slice(0, maxLen);
}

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
        productId: nextItem.productId.slice(0, 64),
        name: nextItem.name.slice(0, 120),
        image: nextItem.image.slice(0, 500),
        color: nextItem.color.slice(0, 60),
        sizeLabel: nextItem.sizeLabel.slice(0, 60),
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
        productId: item.productId.slice(0, 64),
        name: item.name.slice(0, 120),
        image: item.image.slice(0, 500),
        color: item.color.slice(0, 60),
        sizeLabel: item.sizeLabel.slice(0, 60),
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
