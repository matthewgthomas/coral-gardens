import type { MouseEvent, ReactNode } from 'react';
import { buildAtlasUrl } from '../../lib/router';
import { PERSPECTIVES } from '../../lib/labels';
import yamStudy from '../../assets/taytu.webp';

interface ArrivalHeroProps {
  returning: boolean;
  onEnterGarden: () => void;
  onOpenAbout: () => void;
  onOpenSearch: () => void;
  onOpenSource: () => void;
  onFollowLink: (event: MouseEvent<HTMLAnchorElement>) => void;
  discoveryMap: ReactNode;
}

export function ArrivalHero({
  returning, onEnterGarden, onOpenAbout, onOpenSearch, onOpenSource, onFollowLink, discoveryMap,
}: ArrivalHeroProps): JSX.Element {
  return (
    <div className="arrival">
      <header className="arrival-mast">
        <h1>Coral Gardens <span>&amp; Their Magic</span></h1>
        <div className="arrival-tools">
          <details className="arrival-index" id="atlas-index">
            <summary>Atlas index</summary>
            <nav aria-label="Atlas index">
              {PERSPECTIVES.map((item) => (
                <a key={item.id} href={buildAtlasUrl({ perspective: item.id, mode: item.id === 'garden' ? 'map' : undefined })} onClick={onFollowLink}>{item.title}</a>
              ))}
              <button onClick={onOpenAbout}>About this atlas</button>
            </nav>
          </details>
          <button onClick={onOpenSearch} aria-label="Search the atlas">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
              <circle cx="10" cy="10" r="6.2" /><path d="m15 15 5 5" />
            </svg>
          </button>
        </div>
      </header>
      <main className="specimen" id="atlas-main" tabIndex={-1}>
        <div className="specimen-image">
          <img src={yamStudy} width="1536" height="1024" alt="An enlarged drawing of a small yam, with curling root fibres and bits of soil on its brown skin." />
        </div>
        <div className="specimen-caption">
          <h2>Taytu</h2>
          {returning ? <>
            <p>What can you see in a yam now?</p>
            <nav className="yam-return" aria-label="Seven connections">
              {[
                ['seed-yam','yagogu','A seed kept for next year'],
                ['garden-plot','baleko','A claim to a plot'],
                ['cultivation','kavatam','Work shared in the garden'],
                ['harvest','taytumwala','Food set aside at home'],
                ['gift-transfer','urigubu','A brother’s obligation'],
                ['yam-house','bwayma','Wealth on public view'],
                ['consumption-feast','sagali','A distribution at a feast'],
              ].map(([journeySlug, entityId, meaning]) =>
                <a key={entityId} onClick={onFollowLink} href={buildAtlasUrl({perspective:'journey', journeySlug, entityId, drawerOpen:false})}>
                  <i>{entityId}</i> {meaning}
                </a>)}
            </nav>
            <a className="begin-again" href={buildAtlasUrl({perspective:'garden', isArrival:true})} onClick={onFollowLink}>Start again</a>
          </> : <>
          <p>A staple yam of Kiriwina.</p>
          <p className="arrival-intro">Explore gardening, kinship, and exchange in early twentieth-century Kiriwina through Malinowski’s 1935 account and later readings.</p>
          <div className="arrival-entry-actions">
            <button className="garden-entry" onClick={onEnterGarden}>Find it in the garden</button>
            <button className="arrival-browse" type="button" onClick={() => {
              const index = document.getElementById('atlas-index') as HTMLDetailsElement;
              index.open = true;
              index.querySelector('summary')?.focus();
            }}>Browse the atlas</button>
          </div>
          </>}
        </div>
        <p className="specimen-name" lang="la">Dioscorea esculenta</p>
      </main>
      <footer className="arrival-colophon">
        {discoveryMap}
        <div><strong>Kiriwina, Trobriand Islands</strong><button onClick={onOpenSource}>Malinowski’s 1935 account</button></div>
        <details>
          <summary>About the illustration</summary>
          <p>AI-generated botanical study for this atlas. The form and skin of the tuber follow the species description from the <a href="https://www.jircas.go.jp/en/database/thaivege/046">Japan International Research Center for Agricultural Sciences</a>.</p>
        </details>
      </footer>
    </div>
  );
}
