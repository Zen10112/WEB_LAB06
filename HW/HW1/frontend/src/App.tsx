import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react';
import { DirectUploadForm } from './components/DirectUploadForm';
import { EvidencePostCard } from './components/EvidencePostCard';
import { StoriesCarousel } from './components/StoriesCarousel';
import { FALLBACK_POSTS, INITIAL_STORIES } from './data/sampleFeed';
import { subscribeToEvidenceFeed } from './lib/pusher';
import { feedFilterSchema, postsResponseSchema } from './schemas/feed';
import type { Post } from './types/post';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, '') ??
  'http://127.0.0.1:5000';

function upsertPostById(posts: Post[], incoming: Post): Post[] {
  const existingIndex = posts.findIndex((item) => item._id === incoming._id);
  if (existingIndex === -1) {
    return [incoming, ...posts];
  }
  const next = [...posts];
  next[existingIndex] = incoming;
  return next;
}

export function App() {
  const [posts, setPosts] = useState<Post[]>(FALLBACK_POSTS);
  const [loading, setLoading] = useState<boolean>(true);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const [searchInput, setSearchInput] = useState<string>('');
  const [validatedQuery, setValidatedQuery] = useState<string>('');
  const [searchError, setSearchError] = useState<string>('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadPosts(): Promise<void> {
      try {
        const response = await fetch(`${API_BASE_URL}/api/v2/posts`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const raw: unknown = await response.json();
        const parsed = postsResponseSchema.safeParse(raw);
        if (!parsed.success) {
          setStatusMessage('Received unexpected feed format; showing local archive.');
          return;
        }

        if (parsed.data.posts.length > 0) {
          setPosts(parsed.data.posts);
        }
        setStatusMessage('');
      } catch (error: unknown) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          return;
        }
        setStatusMessage('Offline preview mode: showing local evidence archive.');
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    void loadPosts();

    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    const unsubscribe = subscribeToEvidenceFeed((incomingPost) => {
      setPosts((prev) => upsertPostById(prev, incomingPost));
    });

    return () => {
      unsubscribe();
    };
  }, []);

  const handleOptimisticCreate = useCallback((optimisticPost: Post) => {
    setPosts((prev) => [optimisticPost, ...prev]);
  }, []);

  const handleCommitPost = useCallback((tempId: string, savedPost: Post) => {
    setPosts((prev) => {
      const withoutTemp = prev.filter((item) => item._id !== tempId);
      return upsertPostById(withoutTemp, savedPost);
    });
  }, []);

  const handleRollbackPost = useCallback((tempId: string) => {
    setPosts((prev) => prev.filter((item) => item._id !== tempId));
  }, []);

  const handleSearchChange = (event: ChangeEvent<HTMLInputElement>): void => {
    const nextValue = event.target.value;
    setSearchInput(nextValue);

    const parsed = feedFilterSchema.safeParse({ query: nextValue });
    if (!parsed.success) {
      setSearchError(parsed.error.issues[0]?.message ?? 'Invalid search input');
      return;
    }

    setSearchError('');
    setValidatedQuery(parsed.data.query.toLowerCase());
  };

  const filteredPosts = useMemo(() => {
    if (!validatedQuery) {
      return posts;
    }
    return posts.filter(
      (post) =>
        post.username.toLowerCase().includes(validatedQuery) ||
        post.caption.toLowerCase().includes(validatedQuery)
    );
  }, [posts, validatedQuery]);

  return (
    <>
      <a className="skip-link" href="#evidence-feed">
        Skip to evidence feed
      </a>

      <header className="app-header">
        <div className="app-header-inner">
          <h1 className="app-title">#JusticeForHimassTanVuu</h1>
          <p className="app-subtitle">
            Verified Community Media Evidence Feed &amp; Incident Stories
          </p>
        </div>
      </header>

      <main id="evidence-feed" className="feed-container">
        <StoriesCarousel stories={INITIAL_STORIES} />

        <DirectUploadForm
          apiBaseUrl={API_BASE_URL}
          onOptimisticCreate={handleOptimisticCreate}
          onCommitPost={handleCommitPost}
          onRollbackPost={handleRollbackPost}
        />

        <section aria-labelledby="newsfeed-heading">
          <div className="feed-section-header">
            <h2 id="newsfeed-heading">Evidence Newsfeed</h2>
          </div>

          <form
            className="filter-form"
            role="search"
            onSubmit={(event) => event.preventDefault()}
          >
            <label className="filter-label" htmlFor="evidence-search">
              Filter evidence by username or caption
            </label>
            <input
              id="evidence-search"
              type="search"
              className="filter-input"
              value={searchInput}
              onChange={handleSearchChange}
              placeholder="Search evidence posts..."
              aria-invalid={Boolean(searchError)}
              aria-describedby={searchError ? 'evidence-search-error' : undefined}
            />
            {searchError ? (
              <p id="evidence-search-error" className="field-error" role="alert">
                {searchError}
              </p>
            ) : null}
          </form>

          {loading ? (
            <p className="feed-status" role="status">
              Loading evidence feed...
            </p>
          ) : null}
          {!loading && statusMessage ? (
            <p className="feed-status" role="status">
              {statusMessage}
            </p>
          ) : null}

          <div className="evidence-list">
            {filteredPosts.length === 0 ? (
              <p className="feed-status">No matching evidence posts found.</p>
            ) : (
              filteredPosts.map((post) => (
                <EvidencePostCard key={post._id} post={post} />
              ))
            )}
          </div>
        </section>
      </main>
    </>
  );
}
