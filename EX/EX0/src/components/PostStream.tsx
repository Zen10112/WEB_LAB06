import type { PostProps } from '../types/feed';

export interface PostStreamProps {
  posts: readonly PostProps[];
  onToggleLike: (postId: string) => void;
  onToggleVerify: (postId: string) => void;
  onToggleShare: (postId: string) => void;
}

export function PostStream({
  posts,
  onToggleLike,
  onToggleVerify,
  onToggleShare,
}: PostStreamProps) {
  return (
    <section className="post-stream" aria-label="Community evidence feed">
      <h2 className="section-title">Evidence Feed</h2>

      {posts.length === 0 ? (
        <p className="status-text">No evidence posts yet.</p>
      ) : (
        <div className="post-list">
          {posts.map((post) => {
            const liked = Boolean(post.isLiked);
            const verified = Boolean(post.isVerified);
            const shared = Boolean(post.isShared);

            return (
              <article key={post._id} className="post-card">
                <header className="post-card__header">
                  <div>
                    <strong className="post-card__author">{post.author}</strong>
                    {post.authorRole === 'moderator' && (
                      <span className="moderator-badge">Moderator</span>
                    )}
                  </div>
                  <time className="post-card__time" dateTime={post.createdAt}>
                    {new Date(post.createdAt).toLocaleString()}
                  </time>
                </header>

                <p className="post-card__caption">{post.caption}</p>

                {post.mediaUrl && (
                  <img
                    className="post-card__media"
                    src={post.mediaUrl}
                    alt={post.mediaAlt ?? `Evidence attached by ${post.author}`}
                    loading="lazy"
                  />
                )}

                <footer className="post-card__actions">
                  <button
                    type="button"
                    className={liked ? 'action-btn action-btn--active' : 'action-btn'}
                    aria-pressed={liked}
                    aria-label={
                      liked
                        ? `Unlike evidence post by ${post.author}, currently ${post.likesCount} likes`
                        : `Like evidence post by ${post.author}, currently ${post.likesCount} likes`
                    }
                    onClick={() => onToggleLike(post._id)}
                  >
                    Like ({post.likesCount})
                  </button>

                  <button
                    type="button"
                    className={verified ? 'action-btn action-btn--active' : 'action-btn'}
                    aria-pressed={verified}
                    aria-label={
                      verified
                        ? `Remove verification on post by ${post.author}, currently ${post.verificationsCount} verifications`
                        : `Verify evidence post by ${post.author}, currently ${post.verificationsCount} verifications`
                    }
                    onClick={() => onToggleVerify(post._id)}
                  >
                    Verify ({post.verificationsCount})
                  </button>

                  <button
                    type="button"
                    className={shared ? 'action-btn action-btn--active' : 'action-btn'}
                    aria-pressed={shared}
                    aria-label={
                      shared
                        ? `Unshare evidence post by ${post.author}, currently ${post.sharesCount} shares`
                        : `Share evidence post by ${post.author}, currently ${post.sharesCount} shares`
                    }
                    onClick={() => onToggleShare(post._id)}
                  >
                    Share ({post.sharesCount})
                  </button>
                </footer>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
