import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
} from 'firebase/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
function createDb() {
  try {
    return initializeFirestore(
      app,
      {
        experimentalForceLongPolling: true,
        experimentalLongPollingOptions: {
          timeoutSeconds: 15,
        },
        ignoreUndefinedProperties: true,
      },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}
export const db = createDb();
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
  BRAND_LEGAL_NAME_MAX: 120,
  ABOUT_STORY_MAX: 2000,
  POLICY_CARD_TITLE_MAX: 100,
  POLICY_CARD_TEXT_MAX: 500,
  SUPPORT_PHONE_MAX: 40,
  SUPPORT_HOURS_MAX: 120,
  STORE_ADDRESS_MAX: 400,
  TAX_REG_ID_MAX: 80,
  POLICY_BODY_MAX: 3000,
  SAFETY_DISCLAIMER_MAX: 2000,
  FOOTER_TAGLINE_MAX: 160,
  FOOTER_HEADING_MAX: 60,
  FOOTER_TRUST_MAX: 120,
  GRIEVANCE_NAME_MAX: 120,
  GRIEVANCE_CONTACT_MAX: 200,
  COUNTRY_ORIGIN_MAX: 80,
  GRIEVANCE_POLICY_MAX: 2000,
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
  if (
    !firebaseConfig.projectId ||
    !firebaseConfig.apiKey ||
    !firebaseConfig.firestoreDatabaseId
  ) {
    console.error('Please check your Firebase configuration.');
    return;
  }
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    console.warn('Device appears offline; Firestore will reconnect when online.');
    return;
  }
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';
    if (
      code === 'not-found' ||
      code === 'invalid-argument' ||
      code === 'failed-precondition'
    ) {
      console.error('Please check your Firebase configuration.', error);
    } else if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.warn(
        'Cloud Firestore took longer than expected to respond; continuing with cached/default data until connected.'
      );
    }
  }
}

void testConnection();
