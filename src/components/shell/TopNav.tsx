import { useState, type ReactNode } from 'react';
import type { PerspectiveId } from '../../types/atlas';
import { PERSPECTIVES } from '../../lib/labels';
import { ambientAudio } from '../../lib/ambientAudio';

export interface TopNavProps {
  discoveryMap?: ReactNode;
  activePerspective: PerspectiveId;
  onSelectPerspective: (perspective: PerspectiveId) => void;
  onReturnArrival: () => void;
  onOpenSearch: () => void;
  onOpenAbout: () => void;
}

export function TopNav({
  discoveryMap,
  activePerspective,
  onSelectPerspective,
  onReturnArrival,
  onOpenSearch,
  onOpenAbout,
}: TopNavProps): JSX.Element {
  const [soundPlaying, setSoundPlaying] = useState(false);

  const handleToggleSound = async () => {
    const next = await ambientAudio.toggle();
    setSoundPlaying(next);
  };

  return (
    <header className="top-nav">
      <button
        type="button"
        className="top-nav__brand"
        onClick={onReturnArrival}
        title="Return to the yam study"
      >
        <span className="top-nav__brand-title">Coral Gardens</span>
      </button>

      <nav className="top-nav__perspectives" aria-label="Atlas perspectives">
        {PERSPECTIVES.map((item) => {
          const isActive = item.id === activePerspective;
          return (
            <button
              key={item.id}
              type="button"
              className="top-nav__tab"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => onSelectPerspective(item.id)}
              title={`${item.title} — ${item.question}`}
            >
              <span>{item.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <div className="top-nav__actions">
        {discoveryMap}
        <button
          type="button"
          className="top-nav__search-btn"
          onClick={onOpenSearch}
          aria-label="Search entities, Kilivila terms, and source passages"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6.2" /><path d="m15 15 5 5" /></svg>
          <span className="top-nav__btn-label-desktop">Search</span>
          <kbd className="top-nav__kbd">/</kbd>
        </button>

        <button
          type="button"
          className="top-nav__icon-btn"
          aria-pressed={soundPlaying}
          onClick={handleToggleSound}
          aria-label={
            soundPlaying
              ? 'Mute optional ambient lagoon water soundscape'
              : 'Enable optional ambient lagoon water soundscape (currently off)'
          }
          title="Optional environmental lagoon ambience (no voice or ritual audio)"
        >
          <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <path d="M3 9h4l5-4v14l-5-4H3z" />
            <path d={soundPlaying ? 'M16 8q4 4 0 8 M19 5q7 7 0 14' : 'm16 9 6 6m0-6-6 6'} />
          </svg>
          <span className="top-nav__btn-label-desktop">
            {soundPlaying ? 'Ambience On' : 'Sound Off'}
          </span>
        </button>

        <button
          type="button"
          className="top-nav__icon-btn"
          onClick={onOpenAbout}
          aria-label="About this world — historical, colonial, and cultural context"
        >
          <span aria-hidden="true">ⓘ</span>
          <span className="top-nav__btn-label-desktop">About</span>
        </button>
      </div>
    </header>
  );
}
