import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, signInAnonymously, type Auth } from 'firebase/auth';

function getFirebaseConfig() {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY;
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN;
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID;
  const appId = import.meta.env.VITE_FIREBASE_APP_ID;

  if (!apiKey || !projectId) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId,
  };
}

let cachedAuth: Auth | null = null;

export function getFirebaseClientAuth(): Auth | null {
  if (cachedAuth) {
    return cachedAuth;
  }
  const config = getFirebaseConfig();
  if (!config) {
    return null;
  }

  const app: FirebaseApp =
    getApps().length > 0 ? getApps()[0]! : initializeApp(config);
  cachedAuth = getAuth(app);
  return cachedAuth;
}

export async function getBearerToken(): Promise<string> {
  const auth = getFirebaseClientAuth();
  if (!auth) {
    throw new Error(
      'Firebase client is not configured. Set VITE_FIREBASE_* in frontend/.env.'
    );
  }

  if (!auth.currentUser) {
    await signInAnonymously(auth);
  }

  const user = auth.currentUser;
  if (!user) {
    throw new Error('Unable to acquire Firebase user session.');
  }

  return user.getIdToken();
}
