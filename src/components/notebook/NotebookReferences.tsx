import type { AtlasViewProps, BibliographyItem, NotebookEssayCategory, SourcePassage } from '../../types/atlas';
import { NotebookSummary, symbols } from './NotebookSummary';
import { rememberToggle } from './readingPosition';
import './NotebookReferences.css';

type Illustration = keyof typeof symbols;
const essayArt: Record<NotebookEssayCategory, Illustration> = {
  historical_context: 'palm',
  methodology: 'map',
  interpretation_layers: 'eye',
  later_scholarship: 'voices',
  cultural_responsibility: 'leaves',
  corrections_process: 'feather',
};
const bookArt: Record<string, Illustration> = {
  'bib-malinowski-1935-v1': 'book',
  'bib-malinowski-1935-v2': 'voices',
  'bib-ehraf-v1': 'index',
  'bib-ehraf-v2': 'index',
  'bib-malinowski-1916': 'moon',
  'bib-malinowski-1922': 'canoe',
  'bib-malinowski-1923': 'feather',
  'bib-tambiah-1968': 'voices',
  'bib-weiner-1976': 'leaves',
  'bib-weiner-1988': 'basket',
  'bib-senft-1986': 'book',
  'bib-senft-2010': 'voices',
  'bib-young-2004': 'palm',
  'bib-mosko-2017': 'moon',
};

type Props = Pick<AtlasViewProps, 'dataset' | 'onInspectPassage'> & {
  section: 'essays' | 'bibliography';
  selected?: string;
  onOpenEssay: (slug: string, trigger: HTMLElement) => void;
  onShowAll: () => void;
  backLabel?: string;
};

function noteLabel(p: SourcePassage) {
  if (p.chapter.startsWith('Introduction · ')) return p.chapter.slice('Introduction · '.length);
  if (p.id === 'p-ls-05') return 'Senft, 1986 & 2010';
  if (p.id === 'p-v2-11') return 'Vol. II · Hereditary ownership';
  if (p.volume) return `Vol. ${p.volume === 1 ? 'I' : 'II'} · ${p.chapter.split(' · ')[0]}`;
  if (p.evidenceCategory === 'illustrative_reconstruction') return p.chapter;
  return `${p.author.split(' ').at(-1)}, ${p.year}`;
}

export function NotebookReferences({ dataset, section, selected, onInspectPassage, onOpenEssay, onShowAll, backLabel }: Props) {
  const essays = section === 'essays';
  const notes = new Map(dataset.passages.map(p => [p.id, p]));

  function noteButtons(owner: string, ids: string[], compact = false) {
    return ids.map(id => {
      const p = notes.get(id);
      if (!p) return null;
      return (
        <button key={id} id={`${owner}-${id}`} className="source-link" aria-haspopup="dialog"
          onClick={event => onInspectPassage(id, event.currentTarget)}>
          {compact ? noteLabel(p) : p.chapter}
          {!compact && p.id.startsWith('p-word-') && <span> · {p.indigenousTerms.join(', ')}</span>}
        </button>
      );
    });
  }

  function connections(book: BibliographyItem) {
    const related = dataset.essays.filter(essay => essay.passageIds.some(id => book.passageIds.includes(id)));
    const count = book.passageIds.length;
    const buttons = noteButtons(book.id, book.passageIds);
    return (
      <>
        {related.length > 0 && <div className="nb-references__links">
          <h3>Related {related.length === 1 ? 'essay' : 'essays'}</h3>
          {related.map(essay => (
            <button key={essay.id} id={`${book.id}-${essay.id}`} className="source-link"
              onClick={event => onOpenEssay(essay.slug, event.currentTarget)}>{essay.title}</button>
          ))}
        </div>}
        {count > 0 && <div className="nb-references__links">
          <h3>Source {count === 1 ? 'note' : 'notes'}</h3>
          {count > 3 ? (
            <details id={`notes-${book.id}`} className="nb-references__collection" onToggle={rememberToggle}>
              <summary><span className="nb-references__show">View all {count} notes</span>
                <span className="nb-references__hide">Hide {count} notes</span></summary>
              {buttons}
            </details>
          ) : buttons}
        </div>}
      </>
    );
  }

  const returnLinks = (
    <div className="nb-references__return">
      {backLabel && <button className="source-link" onClick={() => window.history.back()}>← {backLabel}</button>}
      <button className="source-link" onClick={onShowAll}>{essays ? 'All essays' : 'All publications'}</button>
    </div>
  );

  return (
    <section className="nb-page nb-guide nb-references" aria-labelledby="nb-references-heading">
      <h2 id="nb-references-heading">{essays ? 'Essays' : 'Bibliography'}</h2>
      <div className="nb-guide__sheet">
        {essays ? dataset.essays.map(essay => (
          <details className="nb-guide__entry" id={`entry-${essay.slug}`} key={essay.id}
            data-art={essayArt[essay.category]} open={selected === essay.slug} onToggle={rememberToggle}>
            <NotebookSummary symbol={symbols[essayArt[essay.category]]} title={essay.title} description={essay.subtitle} />
            <div className="nb-references__content">
              {essay.paragraphs.map(p => <p key={p}>{p}</p>)}
              <div className="nb-references__links nb-references__footnotes">
                <h3>Source notes</h3>
                {noteButtons(essay.id, essay.passageIds, true)}
              </div>
              {selected === essay.slug && returnLinks}
            </div>
          </details>
        )) : dataset.bibliography.map(book => {
          const art = bookArt[book.id] ?? 'journal';
          return (
            <details className="nb-guide__entry" id={`entry-${book.id}`} key={book.id}
              data-art={art} open={selected === book.id} onToggle={rememberToggle}>
              <NotebookSummary symbol={symbols[art]} credit={`${book.authors} · ${book.year}`}
                title={book.shortTitle ?? book.title} description={book.annotation} />
              <div className="nb-references__content">
                <div className="nb-references__citation">
                  <cite>{book.title}</cite>
                  <span>{book.publication} · {book.year}</span>
                  {book.url && <a className="source-link" href={book.url} target="_blank" rel="noreferrer">Open publication record ↗</a>}
                </div>
                {selected === book.id && returnLinks}
                {connections(book)}
              </div>
            </details>
          );
        })}
      </div>
    </section>
  );
}
