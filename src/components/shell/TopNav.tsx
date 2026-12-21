import { perspectiveFocus } from '../../lib/focus';
import type { AtlasEntity } from '../../types/atlas';
import { useRef, useEffect, type MouseEvent } from 'react';
import type { PerspectiveId } from '../../types/atlas';
import { PERSPECTIVES, PERSPECTIVE_BY_ID } from '../../lib/labels';
import { SoundToggle } from './SoundToggle';
import { GardenMark } from './GardenMark';

import { buildAtlasUrl } from '../../lib/router';

export interface TopNavProps {
  subject: AtlasEntity | null;
  clearSubjectHref: string;
  season: string | null;
  activePerspective: PerspectiveId;
  onFollowLink: (event: MouseEvent<HTMLAnchorElement>) => void;
  onOpenSearch: () => void;
  onOpenAbout: () => void;
}

export function TopNav({
  subject, clearSubjectHref, season,
  activePerspective,
  onFollowLink,
  onOpenSearch,
  onOpenAbout,
}: TopNavProps): JSX.Element {
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1061px)');
    const sync = () => { if (menu.current) menu.current.open = desktop.matches; };
    sync();
    desktop.addEventListener('change', sync);
    return () => desktop.removeEventListener('change', sync);
  }, []);

  return (
    <>
    <header className="top-nav">
      <a className="top-nav__brand" href={buildAtlasUrl({ isArrival: true, perspective: 'garden' })}
        onClick={onFollowLink} title="Return to the atlas cover">
        <GardenMark />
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
              href={buildAtlasUrl({ perspective: item.id, drawerOpen:false, seasonId:season, ...perspectiveFocus(item.id, subject?.id ?? null) })}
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
        <button
          type="button"
          className="top-nav__search-btn"
          onClick={onOpenSearch}
          aria-label="Search the atlas, Kilivila terms and source notes"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><circle cx="10" cy="10" r="6.2" /><path d="m15 15 5 5" /></svg>
          <span className="top-nav__btn-label-desktop">Search</span>
          <kbd className="top-nav__kbd">/</kbd>
        </button>

        <SoundToggle className="top-nav__icon-btn" />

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
    {subject && <div className="subject-line">
      Following <i>{subject.kilivila ?? subject.name}</i>
      <a href={clearSubjectHref}
        onClick={onFollowLink} aria-label="Clear subject and browse this view" title="Clear subject">×</a>
    </div>}
    </>
  );
}
