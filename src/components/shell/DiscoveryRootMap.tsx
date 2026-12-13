import { useRef, useState, type MouseEvent } from 'react';
import type { AtlasDataset, AtlasEntity } from '../../types/atlas';

import { getNormalizedBase, parseLocation } from '../../lib/router';
import { PERSPECTIVE_BY_ID } from '../../lib/labels';

export interface DiscoveryRootMapProps {
  entityMap: Map<string, AtlasEntity>;
  onReset: () => void;
  dataset: AtlasDataset;
  recentStops: string[];
  sharedStops: string[];
  onFollowLink: (event: MouseEvent<HTMLAnchorElement>) => void;
}


function describeStop(href: string, dataset: AtlasDataset, entities: Map<string, AtlasEntity>) {
  const base = getNormalizedBase();
  const url = new URL(href, window.location.origin);
  if (url.origin !== window.location.origin || !url.pathname.startsWith(base) || url.pathname === base) return null;
  const route = parseLocation(url.pathname, url.search);
  url.searchParams.delete('stop');
  const entity = route.entityId && entities.get(route.entityId);
  const stage = dataset.journey.find(item => item.slug === route.journeySlug);
  const branch = stage?.branches?.find(item => item.id === route.branchId);
  const passage = dataset.passages.find(item => item.id === route.passageId);
  const phase = dataset.calendar.find(item => item.id === route.seasonId);
  const title = PERSPECTIVE_BY_ID[route.perspective].title;
  const label = passage?.chapter ?? branch?.title ?? stage?.title
    ?? (entity ? (entity.kilivila ?? entity.name) : null) ?? phase?.kilivila
    ?? (route.section === 'readings' ? 'Who receives the harvest?' : null) ?? title;
  return { href: url.pathname + url.search, label, title };
}

export function DiscoveryRootMap({
  entityMap,
  onReset,
  dataset, recentStops, sharedStops, onFollowLink,
}: DiscoveryRootMapProps): JSX.Element {
  const [expanded, setExpanded] = useState(sharedStops.length > 0);
  const [shareHref, setShareHref] = useState('');
  const [copied, setCopied] = useState(false);
  const stops = (sharedStops.length ? sharedStops : recentStops).flatMap(href => {
    try {
      const stop = describeStop(href, dataset, entityMap);
      return stop ? [stop] : [];
    } catch {
      return [];
    }
  });

  async function shareTrail() {
    const last = stops.at(-1);
    if (!last) return;
    const url = new URL(last.href, window.location.origin);
    for (const stop of stops) url.searchParams.append('stop', stop.href);
    setShareHref(url.href);
    try {
      await navigator.clipboard.writeText(url.href);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeMap = () => {
    setShareHref('');
    setExpanded(false);
    triggerRef.current?.focus();
  };
  return (
    <div className="discovery-map" role="region" aria-label="Your trail"
      onKeyDown={(e) => {
        if (expanded && e.key === 'Escape') closeMap();
      }}>
        <button
          type="button"
          ref={triggerRef}
          className="discovery-map__trigger"
          onClick={() => expanded ? closeMap() : setExpanded(true)}
          aria-expanded={expanded}
          aria-label="Your trail"
          title="Revisit objects and words you have explored"
        >
          <span><span className="discovery-map__your">Your </span>trail</span>
        </button>
      {expanded && (
        <div className="discovery-map__panel">
          <div className="discovery-map__header">
            <h2 className="discovery-map__title">{sharedStops.length ? 'Shared trail' : 'Your trail'}</h2>
            {!sharedStops.length && stops.length > 0 && <button onClick={() => { onReset(); setShareHref(''); }}>Clear trail</button>}
            <button onClick={closeMap} aria-label="Close trail">Close</button>
          </div>
          {!stops.length && <p className="discovery-map__note">Your last six stops will appear here on this device.</p>}
          {stops.length > 0 && (
            <section className="discovery-stops" aria-label={sharedStops.length ? 'Shared trail stops' : 'Recent trail stops'}>
              <ol>
                {stops.map((stop, index) => (
                  <li key={`${index}-${stop.href}`}>
                    <a href={stop.href} onClick={event => {
                      onFollowLink(event);
                      if (event.defaultPrevented) closeMap();
                    }}>{stop.label}</a>
                    {stop.title !== stop.label && <small>{stop.title}</small>}
                  </li>
                ))}
              </ol>
              <button type="button" onClick={shareTrail}>Share this trail</button>
              {shareHref && (
                <label>{copied ? 'Trail link copied' : 'Copy this trail link'}
                  <input readOnly value={shareHref} onFocus={event => event.currentTarget.select()} />
                </label>
              )}
            </section>
          )}
        </div>
      )}
    </div>
  );
}
