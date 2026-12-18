import type { StoryProps } from '../types/feed';

export interface StoriesStripProps {
  stories: readonly StoryProps[];
  selectedStoryId: string | null;
  onSelectStory: (storyId: string) => void;
}

export function StoriesStrip({
  stories,
  selectedStoryId,
  onSelectStory,
}: StoriesStripProps) {
  const activeStory = stories.find((story) => story._id === selectedStoryId) ?? null;

  return (
    <section className="stories-section" aria-label="Player incident logs">
      <h2 className="section-title">Incident Logs</h2>

      <ul className="stories-strip">
        {stories.map((story) => {
          const isSelected = story._id === selectedStoryId;
          return (
            <li key={story._id} className="stories-strip__item">
              <button
                type="button"
                className={isSelected ? 'story-card story-card--selected' : 'story-card'}
                aria-pressed={isSelected}
                aria-label={`Inspect incident log for ${story.playerName}: ${story.incidentTag}`}
                onClick={() => onSelectStory(story._id)}
              >
                <span className="story-card__player">
                  {story.playerName}
                  {story.isVerified && (
                    <span className="verified-badge" aria-label="Verified log">
                      Verified
                    </span>
                  )}
                </span>
                <span className="story-card__tag">{story.incidentTag}</span>
              </button>
            </li>
          );
        })}
      </ul>

      {activeStory && (
        <div className="story-detail" role="region" aria-live="polite">
          <strong>
            {activeStory.playerName} — {activeStory.incidentTag}:
          </strong>{' '}
          <span>{activeStory.summary}</span>
        </div>
      )}
    </section>
  );
}
