import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, initializeFirestore } from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

export const OWNER_EMAIL = 'alukdj3@gmail.com';

const app = initializeApp(firebaseConfig);

function createFirestoreDb() {
  try {
    return initializeFirestore(
      app,
      { experimentalForceLongPolling: true },
      firebaseConfig.firestoreDatabaseId
    );
  } catch {
    return getFirestore(app, firebaseConfig.firestoreDatabaseId);
  }
}

export const db = createFirestoreDb();
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function formatAuthError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = error instanceof Error ? error.message : String(error ?? '');

  if (msg.includes('Pending promise was never set') || code === 'auth/internal-error') {
    return 'Google Sign-In was interrupted while verifying your session. Please tap "Sign in with Google" once and finish inside the popup.';
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'The sign-in popup was closed before completing login. Please try again.';
  }
  if (code === 'auth/cancelled-popup-request') {
    return 'A Google Sign-In popup was already opening. Please wait a moment and tap once.';
  }
  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the sign-in popup. Please allow popups for this site and try again.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This domain is not yet authorized in Firebase Authentication settings.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Network connection was interrupted during sign-in. Please check your connection and try again.';
  }
  return msg || 'Google Sign-In failed. Please try again.';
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

export function isOfflineFirestoreError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code || '')
      : '';
  const msg = (error instanceof Error ? error.message : String(error ?? '')).toLowerCase();
  return (
    code === 'unavailable' ||
    msg.includes('the client is offline') ||
    msg.includes('could not reach cloud firestore') ||
    msg.includes('network error')
  );
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid ?? null,
      email: auth.currentUser?.email ?? null,
      emailVerified: auth.currentUser?.emailVerified ?? null,
      isAnonymous: auth.currentUser?.isAnonymous ?? null,
      tenantId: auth.currentUser?.tenantId ?? null,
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
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

void testConnection();

export const STUDIO_ASSET_LIBRARY: { label: string; url: string }[] = [
  { label: 'Ivory Rose Two-Tier Hero Cake', url: '/src/assets/images/hero_luxury_cake_1797176790072.jpg' },
  { label: 'Chocolate Truffle Cake', url: '/src/assets/images/cake_chocolate_truffle_1797176790377.jpg' },
  { label: 'Red Velvet Cake', url: '/src/assets/images/cake_red_velvet_1797176790119.jpg' },
  { label: 'Black Forest Cake', url: '/src/assets/images/cake_black_forest_1797248134620.jpg' },
  { label: 'White Forest Cake', url: '/src/assets/images/cake_white_forest_1797248136912.jpg' },
  { label: 'Strawberry Cream Cake', url: '/src/assets/images/cake_strawberry_cream_1797176790278.jpg' },
  { label: 'Blueberry Cheesecake', url: '/src/assets/images/cake_blueberry_cheesecake_1797176791620.jpg' },
  { label: 'Vanilla Birthday Cake', url: '/src/assets/images/cake_vanilla_birthday_1797248134771.jpg' },
  { label: 'Premium Oreo Cake', url: '/src/assets/images/cake_premium_oreo_1797248134698.jpg' },
  { label: 'Blush Floral Wedding Cake', url: '/src/assets/images/cake_wedding_custom_1797176792209.jpg' },
  { label: 'Assorted Gourmet Cupcakes', url: '/src/assets/images/cake_gourmet_cupcakes_1797248135016.jpg' },
];

/**
 * Compresses any uploaded photo file client-side to a crisp JPEG data URL
 * strictly under 145,000 characters so Firestore rules (160,000 maxLength) and
 * free-tier read/write budgets stay fast and within limits.
 */
export async function compressImageFile(file: File, maxChars = 145000): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (JPG, PNG, or WebP).');
  }

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read selected image file.'));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Could not decode selected image.'));
    image.src = dataUrl;
  });

  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Browser canvas is unavailable for image compression.');
  }

  let maxDim = 900;
  let quality = 0.84;

  for (let attempt = 0; attempt < 8; attempt++) {
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    canvas.width = Math.max(1, Math.round(img.width * scale));
    canvas.height = Math.max(1, Math.round(img.height * scale));
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const compressed = canvas.toDataURL('image/jpeg', quality);
    if (compressed.length <= maxChars) {
      return compressed;
    }

    if (quality > 0.5) {
      quality -= 0.12;
    } else {
      maxDim = Math.round(maxDim * 0.78);
    }
  }

  throw new Error('Image is still too large after compression. Please choose a smaller photo or paste an image URL.');
}
