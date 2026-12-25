import React, { useRef, useState } from 'react';
import type { IncidentStory } from '../types/post';

interface StoriesCarouselProps {
  stories: IncidentStory[];
}

export const StoriesCarousel: React.FC<StoriesCarouselProps> = ({ stories }) => {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [activeStoryId, setActiveStoryId] = useState<string | null>(
    stories[0]?._id ?? null
  );

  const activeStory =
    stories.find((story) => story._id === activeStoryId) ?? stories[0] ?? null;

  const scrollTrack = (direction: -1 | 1): void => {
    trackRef.current?.scrollBy({ left: direction * 260, behavior: 'smooth' });
  };

  if (stories.length === 0) {
    return null;
  }

  return (
    <section
      className="stories-section"
      aria-labelledby="incident-stories-heading"
    >
      <div className="stories-header">
        <h2 id="incident-stories-heading">Incident Stories</h2>
        <div className="stories-controls" role="group" aria-label="Scroll stories">
          <button
            type="button"
            className="carousel-nav-button"
            aria-label="Previous stories"
            onClick={() => scrollTrack(-1)}
          >
            Prev
          </button>
          <button
            type="button"
            className="carousel-nav-button"
            aria-label="Next stories"
            onClick={() => scrollTrack(1)}
          >
            Next
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="stories-track"
        role="list"
        aria-label="Incident stories list"
      >
        {stories.map((story) => {
          const isSelected = activeStory?._id === story._id;
          return (
            <div key={story._id} role="listitem" className="story-item">
              <button
                type="button"
                className={`story-trigger${isSelected ? ' is-active' : ''}`}
                aria-pressed={isSelected}
                onClick={() => setActiveStoryId(story._id)}
              >
                <img
                  src={story.thumbnailUrl}
                  alt={story.title}
                  loading="lazy"
                  className="story-avatar"
                />
                <span className="story-username">{story.username}</span>
                <span className="story-title">{story.title}</span>
              </button>
            </div>
          );
        })}
      </div>

      {activeStory ? (
        <div className="story-detail" aria-live="polite">
          <div className="flex justify-between">
            <strong>{activeStory.title}</strong>
            <time dateTime={activeStory.createdAt}>
              {new Date(activeStory.createdAt).toLocaleDateString()}
            </time>
          </div>
          <p>{activeStory.summary}</p>
        </div>
      ) : null}
    </section>
  );
};
