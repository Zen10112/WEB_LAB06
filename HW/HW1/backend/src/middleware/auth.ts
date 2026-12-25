import type { NextFunction, Request, Response } from 'express';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

export interface AuthenticatedUser {
  uid: string;
  email?: string;
  name?: string;
}

export interface AuthenticatedRequest extends Request {
  user?: AuthenticatedUser;
}

export type TokenVerifier = (idToken: string) => Promise<AuthenticatedUser>;

function getFirebaseAuth() {
  if (getApps().length === 0) {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

    if (projectId && clientEmail && privateKey) {
      initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
      });
    } else if (projectId) {
      initializeApp({ projectId });
    } else {
      throw new Error('Firebase Admin is not configured');
    }
  }
  return getAuth();
}

async function defaultVerifyToken(idToken: string): Promise<AuthenticatedUser> {
  const decoded = await getFirebaseAuth().verifyIdToken(idToken);
  return {
    uid: decoded.uid,
    email: decoded.email,
    name: typeof decoded.name === 'string' ? decoded.name : undefined,
  };
}

export function createVerifyFirebaseToken(verifier: TokenVerifier = defaultVerifyToken) {
  return async function verifyFirebaseToken(
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Unauthorized: missing Bearer token' });
      return;
    }

    const token = authHeader.slice('Bearer '.length).trim();
    if (!token) {
      res.status(401).json({ error: 'Unauthorized: empty Bearer token' });
      return;
    }

    try {
      req.user = await verifier(token);
      next();
    } catch {
      res.status(401).json({ error: 'Unauthorized: invalid or expired token' });
    }
  };
}

export const verifyFirebaseToken = createVerifyFirebaseToken();
