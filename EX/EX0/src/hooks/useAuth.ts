import { useCallback, useEffect, useState } from 'react';
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import { getFirebaseAuth, isFirebaseConfigured } from '../lib/firebase';
import type { AuthUser, RegisterPayload, SignInPayload } from '../schemas/auth';

function mapFirebaseUser(firebaseUser: User | null): AuthUser | null {
  if (!firebaseUser) {
    return null;
  }

  return {
    uid: firebaseUser.uid,
    email: firebaseUser.email,
    displayName: firebaseUser.displayName,
  };
}

function getErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) {
    return error.message;
  }
  return 'Authentication failed. Please try again.';
}

export interface UseAuthResult {
  user: AuthUser | null;
  isLoading: boolean;
  isFirebaseConfigured: boolean;
  signIn: (payload: SignInPayload) => Promise<void>;
  register: (payload: RegisterPayload) => Promise<void>;
  logout: () => Promise<void>;
}

export function useAuth(): UseAuthResult {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(isFirebaseConfigured);

  // Subscribe once on mount; never depend on form or keystroke state.
  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      setIsLoading(false);
      return;
    }

    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(mapFirebaseUser(firebaseUser));
      setIsLoading(false);
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (payload: SignInPayload): Promise<void> => {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error('Firebase is not configured. Copy .env.example to .env and set VITE_FIREBASE_* values.');
    }

    try {
      const credential = await signInWithEmailAndPassword(auth, payload.email, payload.password);
      setUser(mapFirebaseUser(credential.user));
    } catch (error: unknown) {
      throw new Error(getErrorMessage(error));
    }
  }, []);

  const register = useCallback(async (payload: RegisterPayload): Promise<void> => {
    const auth = getFirebaseAuth();
    if (!auth) {
      throw new Error('Firebase is not configured. Copy .env.example to .env and set VITE_FIREBASE_* values.');
    }

    try {
      const credential = await createUserWithEmailAndPassword(auth, payload.email, payload.password);
      await updateProfile(credential.user, { displayName: payload.username });
      setUser({
        uid: credential.user.uid,
        email: credential.user.email,
        displayName: payload.username,
      });
    } catch (error: unknown) {
      throw new Error(getErrorMessage(error));
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    const auth = getFirebaseAuth();
    if (!auth) {
      return;
    }

    await signOut(auth);
  }, []);

  return {
    user,
    isLoading,
    isFirebaseConfigured,
    signIn,
    register,
    logout,
  };
}
