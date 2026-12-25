import React, { useState } from 'react';
import type { Post } from '../types/post';

interface PostCardProps {
  post: Post;
}

export const EvidencePostCard: React.FC<PostCardProps> = ({ post }) => {
  const [verified, setVerified] = useState<boolean>(Boolean(post.verified));

  return (
    <article className="evidence-card">
      <header className="flex justify-between evidence-card-header">
        <h3>{post.username}</h3>
        <time dateTime={post.createdAt}>
          {new Date(post.createdAt).toLocaleDateString()}
        </time>
      </header>
      <img
        src={post.mediaUrl}
        alt={post.caption}
        loading="lazy"
        className="media-preview"
      />
      <p className="evidence-caption">{post.caption}</p>
      <button
        type="button"
        className="verify-button"
        aria-pressed={verified}
        onClick={() => setVerified((prev) => !prev)}
      >
        {verified ? 'Evidence Verified' : 'Verify Evidence'}
      </button>
    </article>
  );
};
