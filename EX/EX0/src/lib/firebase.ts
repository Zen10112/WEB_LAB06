import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';

const firebaseConfig: FirebaseOptions = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const isNonEmptyConfigValue = (value: string | undefined): boolean =>
  typeof value === 'string' && value.trim().length > 0 && !value.startsWith('your_');

export const isFirebaseConfigured: boolean =
  isNonEmptyConfigValue(firebaseConfig.apiKey) &&
  isNonEmptyConfigValue(firebaseConfig.authDomain) &&
  isNonEmptyConfigValue(firebaseConfig.projectId) &&
  isNonEmptyConfigValue(firebaseConfig.appId);

let cachedAuth: Auth | null = null;

export function getFirebaseAuth(): Auth | null {
  if (!isFirebaseConfigured) {
    return null;
  }

  if (!cachedAuth) {
    const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
    cachedAuth = getAuth(app);
  }

  return cachedAuth;
}
