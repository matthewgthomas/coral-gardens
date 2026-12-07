import { useState } from 'react';
import type { PerspectiveId } from '../../types/atlas';
import { PERSPECTIVES } from '../../lib/labels';
import { ambientAudio } from '../../lib/ambientAudio';

export interface TopNavProps {
  activePerspective: PerspectiveId;
  onSelectPerspective: (perspective: PerspectiveId) => void;
  onReturnArrival: () => void;
  onOpenSearch: () => void;
  onOpenAbout: () => void;
}

export function TopNav({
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
        title="Return to Arrival panorama"
      >
        <svg
          className="top-nav__brand-emblem"
          viewBox="0 0 36 36"
          aria-hidden="true"
        >
          <circle
            cx="18"
            cy="18"
            r="16.5"
            fill="#102E32"
            stroke="#54B9B2"
            strokeWidth="1.4"
          />
          <path
            d="M18 7 C12 10.5, 10 16, 18 21.5 C26 16, 24 10.5, 18 7 Z"
            fill="#B6CB87"
          />
          <path
            d="M18 10 L18 29 M18 22 C14 24.5, 11 26.5, 9 29 M18 23.5 C22 25.5, 25 27, 27 29"
            fill="none"
            stroke="#E8C879"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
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
        <button
          type="button"
          className="top-nav__search-btn"
          onClick={onOpenSearch}
          aria-label="Search entities, Kilivila terms, and source passages"
        >
          <span aria-hidden="true">⌕</span>
          <span>Search</span>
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
          <span aria-hidden="true">{soundPlaying ? '◉' : '◌'}</span>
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
