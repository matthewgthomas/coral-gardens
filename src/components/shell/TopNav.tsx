import { useState, useRef, useEffect, type ReactNode, type MouseEvent } from 'react';
import type { PerspectiveId } from '../../types/atlas';
import { PERSPECTIVES, PERSPECTIVE_BY_ID } from '../../lib/labels';
import { ambientAudio } from '../../lib/ambientAudio';

import { buildAtlasUrl } from '../../lib/router';

export interface TopNavProps {
  discoveryMap?: ReactNode;
  activePerspective: PerspectiveId;
  onFollowLink: (event: MouseEvent<HTMLAnchorElement>) => void;
  onOpenSearch: () => void;
  onOpenAbout: () => void;
}

export function TopNav({
  discoveryMap,
  activePerspective,
  onFollowLink,
  onOpenSearch,
  onOpenAbout,
}: TopNavProps): JSX.Element {
  const [soundPlaying, setSoundPlaying] = useState(() => ambientAudio.isPlaying());
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1061px)');
    const sync = () => { if (menu.current) menu.current.open = desktop.matches; };
    sync();
    desktop.addEventListener('change', sync);
    return () => desktop.removeEventListener('change', sync);
  }, []);

  const handleToggleSound = async () => {
    const next = await ambientAudio.toggle();
    setSoundPlaying(next);
  };

  return (
    <header className="top-nav">
      <a className="top-nav__brand" href={buildAtlasUrl({ isArrival: true, perspective: 'garden' })}
        onClick={onFollowLink} title="Return to the yam study">
        <span className="top-nav__brand-title">Coral Gardens</span>
      </a>

      <details className="top-nav__destination" ref={menu} onKeyDown={event => {
        if (event.key === 'Escape' && menu.current?.open && !window.matchMedia('(min-width: 1061px)').matches) {
          menu.current.open = false;
          menu.current.querySelector('summary')?.focus();
        }
      }}>
        <summary>Atlas <span>{PERSPECTIVE_BY_ID[activePerspective].shortLabel}</span></summary>
        <nav className="top-nav__perspectives" aria-label="Atlas perspectives">
          {PERSPECTIVES.map(item => (
            <a key={item.id}
              href={buildAtlasUrl({ perspective: item.id, mode: item.id === 'garden' ? 'map' : undefined })}
              className="top-nav__tab"
              aria-current={item.id === activePerspective ? 'page' : undefined}
              onClick={event => {
                onFollowLink(event);
                if (event.defaultPrevented && menu.current?.querySelector('summary')?.getClientRects().length) {
                  if (item.id === activePerspective) menu.current.querySelector('summary')?.focus();
                  menu.current.open = false;
                }
              }}
              title={item.title}>
              {item.shortLabel}
            </a>
          ))}
        </nav>
      </details>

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
