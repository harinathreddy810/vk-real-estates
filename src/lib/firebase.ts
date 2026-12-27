import { initializeApp, getApps } from 'firebase/app';
import { Auth, User, browserSessionPersistence, getAuth, setPersistence } from 'firebase/auth';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || 'vk-real-estates.firebaseapp.com',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || 'vk-real-estates',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || 'vk-real-estates.firebasestorage.app',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || '99011546210',
  appId: import.meta.env.VITE_FIREBASE_APP_ID || '',
};

export const isFirebaseConfigured = Boolean(
  import.meta.env.VITE_FIREBASE_API_KEY &&
    import.meta.env.VITE_FIREBASE_APP_ID &&
    !import.meta.env.VITE_FIREBASE_API_KEY.includes('your_firebase_api_key')
);

let authInstance: Auth | null = null;
if (isFirebaseConfigured) {
  const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];
  authInstance = getAuth(app);
  // Enforce session-only persistence so admin sessions expire when the browser closes
  setPersistence(authInstance, browserSessionPersistence).catch(() => {});
}

export const auth = authInstance;

export function isEmailAllowedForAdmin(email: string | null | undefined): boolean {
  const rawList = import.meta.env.VITE_ADMIN_ALLOWED_EMAILS || '';
  const allowed = rawList
    .split(',')
    .map((e: string) => e.trim().toLowerCase())
    .filter(Boolean);

  if (allowed.length === 0) return true;
  if (!email) return false;
  return allowed.includes(email.trim().toLowerCase());
}

export async function verifyAdminUser(user: User | null): Promise<boolean> {
  if (!user) return false;
  if (!isEmailAllowedForAdmin(user.email)) return false;
  const tokenResult = await user.getIdTokenResult(true);
  return tokenResult.claims.app_role === 'admin' || tokenResult.claims.role === 'admin';
}

export async function verifyAdminClaim(): Promise<boolean> {
  return verifyAdminUser(auth?.currentUser || null);
}
