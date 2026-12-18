import { useEffect, useRef, useState } from 'react';
import { AuthDialog } from './components/AuthDialog';
import { EvidenceUploadForm } from './components/EvidenceUploadForm';
import { PostStream } from './components/PostStream';
import { StoriesStrip } from './components/StoriesStrip';
import { INITIAL_POSTS, INITIAL_STORIES } from './data/initialFeed';
import { useAuth } from './hooks/useAuth';
import { usePusherDelta } from './hooks/usePusherDelta';
import type { AuthMode } from './schemas/auth';
import type { PostProps } from './types/feed';

const PUSHER_CHANNEL = 'evidence-feed';
const PUSHER_EVENT = 'post-created';

export default function App() {
  const { user, isLoading, isFirebaseConfigured, signIn, register, logout } = useAuth();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [authMode, setAuthMode] = useState<AuthMode>('signIn');
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const [selectedStoryId, setSelectedStoryId] = useState<string | null>(
    INITIAL_STORIES[0]?._id ?? null,
  );
  const { posts, setPosts, prependPost } = usePusherDelta(INITIAL_POSTS, {
    channelName: PUSHER_CHANNEL,
    eventName: PUSHER_EVENT,
  });
  const createdObjectUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    const urls = createdObjectUrlsRef.current;
    return () => {
      for (const url of urls) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const openDialog = (mode: AuthMode) => {
    setAuthMode(mode);
    setIsDialogOpen(true);
  };

  const handleLogout = async () => {
    setLogoutError(null);
    try {
      await logout();
    } catch (error: unknown) {
      setLogoutError(error instanceof Error ? error.message : 'Sign out failed.');
    }
  };

  const handleSelectStory = (storyId: string) => {
    setSelectedStoryId((prev) => (prev === storyId ? null : storyId));
  };

  const handleSubmitEvidence = (formData: FormData) => {
    const authorEntry = formData.get('author');
    const captionEntry = formData.get('caption');
    const fileEntry = formData.get('evidenceFile');

    const author = typeof authorEntry === 'string' && authorEntry.trim() ? authorEntry : 'Guest Reporter';
    const caption = typeof captionEntry === 'string' ? captionEntry.trim() : '';
    if (!caption) {
      return;
    }

    let mediaUrl: string | undefined;
    let mediaAlt: string | undefined;
    if (fileEntry instanceof File && fileEntry.size > 0) {
      mediaUrl = URL.createObjectURL(fileEntry);
      createdObjectUrlsRef.current.push(mediaUrl);
      mediaAlt = `Evidence screenshot uploaded by ${author}: ${fileEntry.name}`;
    }

    const newPost: PostProps = {
      _id: `post-${crypto.randomUUID()}`,
      author,
      authorRole: 'community',
      caption,
      mediaUrl,
      mediaAlt,
      createdAt: new Date().toISOString(),
      likesCount: 0,
      verificationsCount: 0,
      sharesCount: 0,
      isLiked: false,
      isVerified: false,
      isShared: false,
    };

    prependPost(newPost);
  };

  const handleToggleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post._id !== postId) {
          return post;
        }
        const nextLiked = !post.isLiked;
        return {
          ...post,
          isLiked: nextLiked,
          likesCount: Math.max(0, post.likesCount + (nextLiked ? 1 : -1)),
        };
      }),
    );
  };

  const handleToggleVerify = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post._id !== postId) {
          return post;
        }
        const nextVerified = !post.isVerified;
        return {
          ...post,
          isVerified: nextVerified,
          verificationsCount: Math.max(0, post.verificationsCount + (nextVerified ? 1 : -1)),
        };
      }),
    );
  };

  const handleToggleShare = (postId: string) => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post._id !== postId) {
          return post;
        }
        const nextShared = !post.isShared;
        return {
          ...post,
          isShared: nextShared,
          sharesCount: Math.max(0, post.sharesCount + (nextShared ? 1 : -1)),
        };
      }),
    );
  };

  const currentAuthorName = user?.displayName ?? user?.email ?? 'Community Reporter';

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <h1>#JusticeForHimassTanVuu</h1>
          <p className="app-subtitle">Social Evidence Feed &amp; Match Incident Dossier</p>
        </div>

        <div className="app-header__actions">
          {isLoading ? (
            <span className="status-text" aria-live="polite">
              Checking session...
            </span>
          ) : user ? (
            <>
              <span className="user-badge">
                {user.displayName ?? user.email ?? user.uid}
              </span>
              <button type="button" className="btn-secondary" onClick={handleLogout}>
                Sign Out
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => openDialog('signIn')}
              >
                Sign In
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => openDialog('register')}
              >
                Register
              </button>
            </>
          )}
        </div>
      </header>

      <main className="app-main">
        {!isFirebaseConfigured && (
          <p className="config-notice" role="status">
            Firebase client variables are not configured. Copy <code>.env.example</code> to{' '}
            <code>.env</code> and set <code>VITE_FIREBASE_*</code> to test live authentication.
          </p>
        )}

        {logoutError && (
          <p className="form-error" role="alert">
            {logoutError}
          </p>
        )}

        <StoriesStrip
          stories={INITIAL_STORIES}
          selectedStoryId={selectedStoryId}
          onSelectStory={handleSelectStory}
        />

        <EvidenceUploadForm
          authorName={currentAuthorName}
          onSubmitEvidence={handleSubmitEvidence}
        />

        <PostStream
          posts={posts}
          onToggleLike={handleToggleLike}
          onToggleVerify={handleToggleVerify}
          onToggleShare={handleToggleShare}
        />
      </main>

      <AuthDialog
        isOpen={isDialogOpen}
        mode={authMode}
        onModeChange={setAuthMode}
        onClose={() => setIsDialogOpen(false)}
        onSignIn={signIn}
        onRegister={register}
      />
    </div>
  );
}
