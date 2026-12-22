import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore } from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

// Blueprint validation constants synchronized with firebase-blueprint.json
export const BLUEPRINT_LIMITS = {
  UID_MAX: 128,
  DISPLAY_NAME_MAX: 120,
  EMAIL_MAX: 200,
  SHIPPING_NAME_MAX: 120,
  SHIPPING_ADDRESS_MAX: 300,
  GIFT_NOTE_MAX: 300,
  SAVED_IDS_MAX: 50,
  ITEMS_SUMMARY_MAX: 30,
  ITEM_SUMMARY_LINE_MAX: 200,
  BAG_KEY_MAX: 128,
  ORDER_NUMBER_MAX: 24,
  PRODUCT_ID_MAX: 64,
  PRODUCT_NAME_MAX: 120,
  PRODUCT_SUBTITLE_MAX: 120,
  PRODUCT_DESC_MAX: 1500,
  PRODUCT_ACCORDION_MAX: 1000,
  IMAGE_URL_MAX: 800,
  IMAGE_ALT_MAX: 200,
  GALLERY_MAX: 6,
  COLORS_MAX: 12,
  SIZES_MAX: 10,
  OPTION_LABEL_MAX: 60,
  ANNOUNCEMENT_MAX: 160,
  HERO_BADGE_MAX: 60,
  HERO_TITLE_MAX: 120,
  HERO_SUBTITLE_MAX: 300,
  SAFE_ID_REGEX: /^[a-zA-Z0-9_\-]+$/,
} as const;

export function toSafeFirestoreId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]+/g, '_').replace(/^_+|_+$/g, '');
  const base = cleaned.slice(0, 100) || 'item';
  let hash = 0;
  for (let i = 0; i < raw.length; i++) {
    hash = (hash * 31 + raw.charCodeAt(i)) >>> 0;
  }
  return `${base}_${hash.toString(36)}`.slice(0, BLUEPRINT_LIMITS.BAG_KEY_MAX);
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();
