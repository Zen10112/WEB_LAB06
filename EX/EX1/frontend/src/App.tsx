import { useCallback, useEffect, useId, useState, type FormEvent } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from 'firebase/auth';
import { ImageUpload } from './components/ImageUpload';
import { getFirebaseAuth, isFirebaseConfigured } from './lib/firebase';
import { fetchPosts } from './services/mediaApi';
import type { CreatedPost } from './types/media';

export default function App() {
  const emailId = useId();
  const passwordId = useId();

  const [user, setUser] = useState<User | null>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [isSigningIn, setIsSigningIn] = useState(false);

  const [posts, setPosts] = useState<CreatedPost[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    const auth = getFirebaseAuth();
    if (!auth) {
      return;
    }
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
    });
    return () => {
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchPosts(controller.signal)
      .then((items) => {
        setPosts(items);
        setLoadError(null);
      })
      .catch((error: unknown) => {
        if (controller.signal.aborted) {
          return;
        }
        setLoadError(error instanceof Error ? error.message : 'Unable to fetch posts.');
      });

    return () => {
      controller.abort();
    };
  }, []);

  const handleSignIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSigningIn) {
      return;
    }
    const auth = getFirebaseAuth();
    if (!auth) {
      setAuthError('Firebase is not configured in frontend/.env.');
      return;
    }

    setAuthError(null);
    setIsSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      setPassword('');
    } catch (error: unknown) {
      setAuthError(error instanceof Error ? error.message : 'Sign in failed.');
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    const auth = getFirebaseAuth();
    if (auth) {
      await signOut(auth);
    }
  };

  const getIdToken = useCallback(async (): Promise<string | null> => {
    if (!user) {
      return null;
    }
    return user.getIdToken();
  }, [user]);

  const handlePostCreated = (post: CreatedPost) => {
    setPosts((prev) => [post, ...prev.filter((item) => item._id !== post._id)]);
  };

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>EX1 — Signed Direct Media Upload</h1>
          <p className="subtitle">Express 5 Presigned URL + R2/Cloudinary Direct Upload + MongoDB</p>
        </div>
        {user && (
          <div className="user-bar">
            <span>{user.email ?? user.uid}</span>
            <button type="button" className="btn-secondary" onClick={handleSignOut}>
              Sign Out
            </button>
          </div>
        )}
      </header>

      <main className="app-main">
        {!user && (
          <section className="auth-card" aria-label="Firebase sign in">
            <h2>Sign In for Upload Authorization</h2>
            {!isFirebaseConfigured && (
              <p className="notice" role="status">
                Configure <code>EX/EX1/frontend/.env</code> with <code>VITE_FIREBASE_*</code> to
                sign in and obtain a Firebase Bearer token.
              </p>
            )}
            <form className="auth-inline-form" onSubmit={handleSignIn}>
              <div className="form-field">
                <label htmlFor={emailId}>Email</label>
                <input
                  id={emailId}
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label htmlFor={passwordId}>Password</label>
                <input
                  id={passwordId}
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
              </div>
              {authError && (
                <p className="error-text" role="alert">
                  {authError}
                </p>
              )}
              <button type="submit" className="btn-primary" disabled={isSigningIn}>
                {isSigningIn ? 'Signing in...' : 'Sign In'}
              </button>
            </form>
          </section>
        )}

        <ImageUpload getIdToken={getIdToken} onPostCreated={handlePostCreated} />

        <section className="posts-section" aria-label="Published media posts">
          <h2>Published Posts</h2>
          {loadError && (
            <p className="notice" role="status">
              Backend feed unavailable: {loadError}
            </p>
          )}
          {posts.length === 0 ? (
            <p className="subtitle">No posts saved in MongoDB yet.</p>
          ) : (
            <div className="post-grid">
              {posts.map((post) => (
                <article key={post._id} className="post-card">
                  <img
                    className="post-card__img"
                    src={post.mediaUrl}
                    alt={post.caption}
                    loading="lazy"
                  />
                  <p className="post-card__caption">{post.caption}</p>
                  <time className="subtitle" dateTime={post.createdAt}>
                    {new Date(post.createdAt).toLocaleString()}
                  </time>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
