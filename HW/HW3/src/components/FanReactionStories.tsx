import React, { useMemo, useState } from 'react';
import type { FanMood, FanStory } from '../types/tracker';

interface FanReactionStoriesProps {
  stories: readonly FanStory[];
}

const MOOD_FILTERS: Array<{ value: 'all' | FanMood; label: string }> = [
  { value: 'all', label: 'All Reactions' },
  { value: 'frustrated', label: 'Frustrated' },
  { value: 'analytical', label: 'Analytical' },
  { value: 'hopeful', label: 'Hopeful' },
];

export const FanReactionStories: React.FC<FanReactionStoriesProps> = ({
  stories,
}) => {
  const [selectedMood, setSelectedMood] = useState<'all' | FanMood>('all');

  const visibleStories = useMemo(() => {
    if (selectedMood === 'all') {
      return stories;
    }
    return stories.filter((story) => story.mood === selectedMood);
  }, [selectedMood, stories]);

  return (
    <section
      className="panel"
      aria-labelledby="fan-reactions-heading"
    >
      <div className="panel-header">
        <h2 id="fan-reactions-heading">Post-Match Fan Reaction Stories</h2>
        <div
          className="filter-group"
          role="group"
          aria-label="Filter fan reactions by mood"
        >
          {MOOD_FILTERS.map((filter) => {
            const active = selectedMood === filter.value;
            return (
              <button
                key={filter.value}
                type="button"
                className={`chip-button${active ? ' is-active' : ''}`}
                aria-pressed={active}
                onClick={() => setSelectedMood(filter.value)}
              >
                {filter.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="stories-grid">
        {visibleStories.map((story) => (
          <article key={story.id} className="story-card">
            <header className="story-card-header">
              <h3>{story.headline}</h3>
              <span className={`mood-badge mood-${story.mood}`}>
                {story.mood}
              </span>
            </header>
            <p className="story-quote">&ldquo;{story.quote}&rdquo;</p>
            <footer className="story-meta">
              <span>{story.author}</span>
              <time dateTime={story.postedAt}>
                {new Date(story.postedAt).toLocaleDateString()}
              </time>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
};
