import type { MouseEvent } from 'react';
import { buildAtlasUrl } from '../../lib/router';
import { PERSPECTIVES } from '../../lib/labels';
import type { PerspectiveId } from '../../types/atlas';
import { SoundToggle } from './SoundToggle';
import yamStudy from '../../assets/taytu.webp';

type ContentsItem = PerspectiveId | 'about';

const contentsIcons: Record<ContentsItem, JSX.Element> = {
  garden: <path d="M12 21v-7C12 7 15 4 22 3c0 6-3 10-10 10M12 17C6 17 2 14 2 8c6 0 10 3 10 9M6 21h12" />,
  year: <>
    <circle cx="12" cy="12" r="5" />
    <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" />
  </>,
  journey: <>
    <circle cx="5" cy="19" r="2.5" /><circle cx="19" cy="5" r="2.5" />
    <path d="M7.5 19H17a3.5 3.5 0 0 0 0-7H7a3.5 3.5 0 0 1 0-7h9.5" />
  </>,
  relations: <>
    <circle cx="12" cy="5" r="3" /><circle cx="5" cy="18" r="3" /><circle cx="19" cy="18" r="3" />
    <path d="M10.5 7.7l-4 7.6M13.5 7.7l4 7.6M8 18h8" />
  </>,
  words: <path d="M21 11c0 4.5-4 8-9 8-1.3 0-2.6-.2-3.8-.7L3 21l1.5-5.5A7.5 7.5 0 0 1 3 11c0-4.5 4-8 9-8s9 3.5 9 8ZM8 9h8m-8 4h5" />,
  notebook: <>
    <rect x="5" y="3" width="15" height="18" rx="2" />
    <path d="M3 8h4m-4 4h4m-4 4h4m4-8h5" />
  </>,
  about: <><circle cx="12" cy="12" r="9.5" /><path d="M11 11h1v6m-1.5 0h3M12 7v.5" /></>,
};

function ContentsIcon({ item }: { item: ContentsItem }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {contentsIcons[item]}
    </svg>
  );
}

interface ArrivalHeroProps {
  returning: boolean;
  onEnterGarden: () => void;
  onOpenAbout: () => void;
  onOpenSearch: () => void;
  onOpenSource: () => void;
  onFollowLink: (event: MouseEvent<HTMLAnchorElement>) => void;
}

export function ArrivalHero({
  returning, onEnterGarden, onOpenAbout, onOpenSearch, onOpenSource, onFollowLink,
}: ArrivalHeroProps): JSX.Element {
  return (
    <div className="arrival">
      <header className="arrival-mast">
        <h1>Coral Gardens <span>&amp; Their Magic</span></h1>
        <div className="arrival-tools">
          <details className="arrival-index" id="atlas-index">
            <summary>Contents</summary>
            <nav aria-label="Contents">
              {PERSPECTIVES.map((item) => (
                <a key={item.id} href={buildAtlasUrl({ perspective: item.id, mode: item.id === 'garden' ? 'map' : undefined })} onClick={onFollowLink}>
                  <ContentsIcon item={item.id} />
                  {item.title}
                </a>
              ))}
              <button type="button" onClick={onOpenAbout}>
                <ContentsIcon item="about" />
                About this atlas
              </button>
            </nav>
          </details>
          <SoundToggle />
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
        <div><strong>Kiriwina, Trobriand Islands</strong><button onClick={onOpenSource}>Malinowski’s 1935 account</button></div>
        <details>
          <summary>About the illustration</summary>
          <p>AI-generated botanical study for this atlas. The form and skin of the tuber follow the species description from the <a href="https://www.jircas.go.jp/en/database/thaivege/046">Japan International Research Center for Agricultural Sciences</a>.</p>
        </details>
      </footer>
    </div>
  );
}
