import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { buildAtlasUrl } from '../../lib/router';
import { PERSPECTIVES } from '../../lib/labels';
import type { PerspectiveId } from '../../types/atlas';
import { SoundToggle } from './SoundToggle';
import { GardenMark, ForwardArrow } from './GardenMark';
import { plates } from '../illustrations/plates';
import landscape from '../../assets/garden-cover.webp';
import portrait from '../../assets/garden-cover-portrait.webp';
import square from '../../assets/garden-cover-square.webp';
import './ArrivalHero.css';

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
  onFollowLink: (event: MouseEvent<HTMLAnchorElement>) => void;
}

const landmarks = [
  {
    id: 'taytu', name: 'Taytu', meaning: 'A staple yam', scene: 'seed-yam',
    description: 'A family in northern Kiriwina could save a yam for planting, keep it for food or give it to another household.',
    link: 'Follow the seed yam', subject: 'yagogu',
  },
  {
    id: 'baleko', name: 'Baleko', meaning: 'A garden plot', scene: 'garden-plot',
    description: 'A plot had its own name. At the garden council, people decided who would work each plot for the coming season.',
    link: 'Explore the plot', subject: 'baleko',
  },
  {
    id: 'bwayma', name: 'Bwayma', meaning: 'A yam storehouse', scene: 'yam-house',
    description: 'Air could pass between the logs to keep the yams dry. Through those same gaps, neighbours could see the harvest gifts inside.',
    link: 'Enter the storehouse', subject: 'bwayma',
  },
];

function CoverLandmarks({ onFollowLink }: Pick<ArrivalHeroProps, 'onFollowLink'>) {
  const study = useRef<HTMLDialogElement>(null);
  const [selected, setSelected] = useState(landmarks[0]);
  const plate = plates[selected.scene];
  return (
    <>
      <section className="cover-landmarks" aria-label="Explore the illustration">
        <svg className="cover-thread" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <path className="thread-wide" pathLength="1" d="M14 81C25 69 27 92 40 74S62 92 86 70" />
          <path className="thread-square" pathLength="1" d="M13 81C25 70 25 86 36 72S65 87 86 69" />
          <path className="thread-portrait" pathLength="1" d="M16 90C29 84 34 90 46 83S68 88 83 87" />
        </svg>
        {landmarks.map(item => (
          <h2 key={item.id} className={`cover-pin cover-pin--${item.id}`}>
            <button type="button" aria-haspopup="dialog" onClick={() => {
              setSelected(item);
              requestAnimationFrame(() => study.current?.showModal());
            }}>
              <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" aria-hidden="true">
                <circle cx="10" cy="10" r="9" />
                <path d="M10 5v10M5 10h10" strokeWidth="1.5" />
              </svg>
              {item.name}
            </button>
          </h2>
        ))}
      </section>
      <dialog className="cover-study" ref={study} aria-labelledby="cover-study-name"
        onClick={event => { if (event.target === event.currentTarget) study.current?.close(); }}>
        <div className="cover-study__page">
          <button className="cover-study__close" type="button" aria-label="Close study" onClick={() => study.current?.close()}>
            <svg width="20" height="20" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              <path d="M3 3l14 14M3 17 17 3" />
            </svg>
          </button>
          <figure className="specimen-image">
            <img key={selected.id} src={plate.src} alt={plate.alt} loading="lazy" width="1536" height="1024" />
            {selected.id === 'taytu' && <figcaption lang="la">Dioscorea esculenta</figcaption>}
          </figure>
          <div>
            <h2 id="cover-study-name">{selected.name}</h2>
            <p className="cover-study__meaning">{selected.meaning}</p>
            <p>{selected.description}</p>
            <a className="garden-entry" href={buildAtlasUrl({
              perspective: 'journey', journeySlug: selected.scene, entityId: selected.subject, drawerOpen: false,
            })} onClick={onFollowLink}>{selected.link} <ForwardArrow /></a>
          </div>
        </div>
      </dialog>
    </>
  );
}

function ReturnToYam({ onFollowLink }: Pick<ArrivalHeroProps, 'onFollowLink'>) {
  return (
    <div className="yam-reprise">
      <figure className="specimen-image">
        <img src={plates['seed-yam'].src} width="1536" height="1024" alt={plates['seed-yam'].alt} />
        <figcaption lang="la">Dioscorea esculenta</figcaption>
      </figure>
      <div>
        <h1>Taytu</h1>
        <p>What can you see in a yam now?</p>
        <nav className="yam-return" aria-label="Seven connections">
          {[
            ['seed-yam', 'yagogu', 'A seed kept for next year'],
            ['garden-plot', 'baleko', 'A claim to a plot'],
            ['cultivation', 'kavatam', 'Work shared in the garden'],
            ['harvest', 'taytumwala', 'Food set aside at home'],
            ['gift-transfer', 'urigubu', 'A brother’s obligation'],
            ['yam-house', 'bwayma', 'Wealth on public view'],
            ['consumption-feast', 'sagali', 'A distribution at a feast'],
          ].map(([journeySlug, entityId, meaning]) =>
            <a key={entityId} onClick={onFollowLink} href={buildAtlasUrl({ perspective: 'journey', journeySlug, entityId, drawerOpen: false })}>
              <i>{entityId}</i> {meaning}
            </a>)}
        </nav>
        <a className="garden-entry" href={buildAtlasUrl({ perspective: 'garden', isArrival: true })} onClick={onFollowLink}>
          Start again <ForwardArrow />
        </a>
      </div>
    </div>
  );
}

export function ArrivalHero({
  returning, onEnterGarden, onOpenAbout, onOpenSearch, onFollowLink,
}: ArrivalHeroProps): JSX.Element {
  const index = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    const closeOutside = (event: Event) => {
      const menu = index.current;
      if (menu?.open && !menu.contains(event.target as Node)) menu.open = false;
    };
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
    };
  }, []);

  return (
    <div className={returning ? 'arrival arrival--return' : 'arrival'}>
      <header className="arrival-mast">
        <details className="arrival-index" ref={index} onKeyDown={event => {
          if (event.key === 'Escape') {
            event.currentTarget.open = false;
            event.currentTarget.querySelector('summary')?.focus();
          }
        }}>
          <summary>
            <svg width="21" height="21" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 6Q7 3 1.5 5v14Q7 17 12 20q5-3 10.5-1V5Q17 3 12 6v14" />
            </svg>
            Contents
          </summary>
          <nav aria-label="Contents">
            <p>An interactive atlas of the Trobriand Islands, drawn from Bronisław Malinowski’s 1935 account and later readings.</p>
            {PERSPECTIVES.map(item => (
              <a key={item.id} href={buildAtlasUrl({ perspective: item.id, mode: item.id === 'garden' ? 'map' : undefined })} onClick={onFollowLink}>
                <ContentsIcon item={item.id} />
                {item.title}
              </a>
            ))}
            <button type="button" onClick={() => {
              index.current?.querySelector('summary')?.focus();
              onOpenAbout();
            }}>
              <ContentsIcon item="about" />
              About this atlas
            </button>
          </nav>
        </details>
        <div className="arrival-tools">
          <SoundToggle />
          <button onClick={onOpenSearch} aria-label="Search the atlas">
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
              <circle cx="10.5" cy="10.5" r="7" /><path d="m16 16 5 5" />
            </svg>
          </button>
        </div>
      </header>
      <main className="specimen" id="atlas-main" tabIndex={-1}>
        <picture className="cover-art">
          <source media="(max-aspect-ratio: 7/10)" srcSet={portrait} />
          <source media="(max-aspect-ratio: 5/4)" srcSet={square} />
          <img src={landscape} alt={returning ? '' : 'An imagined view of Kiriwina. A path winds between staked yam vines and a thatched storehouse towards a turquoise lagoon.'} />
        </picture>
        {returning ? <ReturnToYam onFollowLink={onFollowLink} /> : <>
          <div className="cover-title">
            <GardenMark />
            <h1>Coral Gardens <span>&amp; Their Magic</span></h1>
            <p>What can one yam tell us about life in the Trobriand Islands a century ago?</p>
            <button className="garden-entry" onClick={onEnterGarden}>
              Find it in the garden <ForwardArrow />
            </button>
          </div>
          <CoverLandmarks onFollowLink={onFollowLink} />
        </>}
      </main>
    </div>
  );
}
