import { PERSPECTIVES } from '../../lib/labels';
import type { PerspectiveId } from '../../types/atlas';
import yamStudy from '../../assets/taytu.webp';

interface ArrivalHeroProps {
  onEnterGarden: () => void;
  onOpenAbout: () => void;
  onOpenSearch: () => void;
  onOpenSource: () => void;
  onSelectPerspective: (perspective: PerspectiveId) => void;
}

export function ArrivalHero({
  onEnterGarden, onOpenAbout, onOpenSearch, onOpenSource, onSelectPerspective,
}: ArrivalHeroProps): JSX.Element {
  return (
    <div className="arrival">
      <header className="arrival-mast">
        <h1>Coral Gardens <span>&amp; Their Magic</span></h1>
        <div className="arrival-tools">
          <details className="arrival-index">
            <summary>Atlas index</summary>
            <nav aria-label="Atlas index">
              {PERSPECTIVES.map((item) => (
                <button key={item.id} onClick={() => onSelectPerspective(item.id)}>{item.title}</button>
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
          <p>A staple yam of Kiriwina.</p>
          <button className="garden-entry" onClick={onEnterGarden}>Find it in the garden</button>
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
