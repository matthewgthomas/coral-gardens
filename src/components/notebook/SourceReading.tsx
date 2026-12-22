import { passages } from '../../content';
import { EVIDENCE_META } from '../../lib/labels';
import { normalizeSearch } from '../../lib/search';
import type { AtlasDataset, SourcePassage } from '../../types/atlas';

export function SourceLinks({ ids, onRead, compact }: { ids: string[]; onRead: (id:string) => void; compact?:boolean }) {
  return <div className="source-links">{ids.map(id => {
    const passage = passages.find(p => p.id === id);
    return passage && <button key={id} onClick={() => onRead(id)}>
      <span>{passage.author} · {passage.year}{passage.volume ? ' · Vol. ' + passage.volume : ''}</span>
      {!compact && passage.chapter}
    </button>;
  })}</div>;
}

interface Props {
  passage: SourcePassage;
  dataset: AtlasDataset;
  onTerm: (id:string) => void;
  onOpenPublication?: (id: string) => void;
  modal?: boolean;
}

export function SourceReading({ passage:p, dataset, onTerm, modal, onOpenPublication }: Props) {
  const reconstruction = p.evidenceCategory === 'illustrative_reconstruction';
  const books = onOpenPublication ? dataset.bibliography.filter(book => book.passageIds.includes(p.id)) : [];
  return <article className="source-reading" id={modal ? undefined : 'notebook-passage-' + p.id}>
    <div className="source-byline">{p.author} · {p.year}{p.volume ? ' · Volume ' + p.volume : ''}</div>
    <h2 id={modal ? 'passage-modal-title' : undefined}>{p.chapter}</h2>
    <cite>{p.sourceTitle}</cite>
    {onOpenPublication && books.map(book => (
      <button key={book.id} className="source-link source-reading__book" onClick={() => onOpenPublication(book.id)}>
        {books.length === 1 ? 'View in Bibliography' : `View ${book.shortTitle ?? book.title} (${book.year}) in Bibliography`}
        <span aria-hidden="true"> →</span>
      </button>
    ))}
    <h3>{reconstruction ? 'How we drew the map' : 'Paraphrase'}</h3>
    <p>{p.excerpt}</p>
    <h3>{EVIDENCE_META[p.evidenceCategory].label}</h3>
    <p>{p.contextSummary}</p>
    {p.editorialNotes && <p className="reading-margin">{p.editorialNotes}</p>}
    {p.indigenousTerms.length > 0 && <ul aria-label="Attested Kilivila terms">
      {p.indigenousTerms.map(term => {
        const normalizedTerm = normalizeSearch(term);
        const entry = dataset.lexicon.find(word => normalizeSearch(word.term) === normalizedTerm)
          ?? dataset.lexicon.find(word => word.altSpellings.some(spelling => normalizeSearch(spelling) === normalizedTerm));
        const id = entry?.entityId ?? dataset.entities.find(e => e.id === term || e.kilivila?.toLowerCase() === term.toLowerCase())?.id;
        return <li key={term}>{id ? <button className="source-link" onClick={() => onTerm(id)}>{term}</button> : <i>{term}</i>}</li>;
      })}
    </ul>}
    {!reconstruction && <footer>
      <p>{p.edition} · {p.pages}</p>
      <p>Page ranges guide further reading. Check the original before quoting or citing a particular claim.</p>
      {p.scanUrl && <a href={p.scanUrl} target="_blank" rel="noreferrer">Open the source record ↗</a>}
    </footer>}
  </article>;
}
