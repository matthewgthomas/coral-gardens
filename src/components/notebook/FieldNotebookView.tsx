import { useState } from 'react';
import type { AtlasViewProps } from '../../types/atlas';
import { normalizeSearch } from '../../lib/search';
import { EVIDENCE_META } from '../../lib/labels';
import { SourceLinks, SourceReading } from './SourceReading';
import { FieldSketch } from '../illustrations/FieldSketch';
import { NotebookMaps, NotebookMapDetail } from './NotebookMaps';
import './FieldNotebookView.css';

type Props = AtlasViewProps & { highlightedPassageId: string | null };
const tabs = { readings:'Read together', maps:'Maps', sources:'Source index', essays:'Essays', method:'Methodology', bibliography:'Bibliography' };
const pageSize = 6;
const drawings = [['basket','house'], ['house','leaves'], ['garden','shore']] as const;
const pairs = [
  ['Who receives the harvest?', 'p-v1-12', 'p-ls-02',
    'Malinowski followed the baskets from a grower’s plot to his married sister’s household. He used urigubu to describe this harvest gift.',
    'Weiner followed what happened after the yams arrived. Whose claims did the gifts create, and what did women bring to later exchanges? Even the scope of the word urigubu is contested.'],
  ['What happens to wealth at a feast?', 'p-v1-13', 'p-ls-01',
    'A storehouse displays a household’s supply of yams. At a distribution, that carefully assembled pile can disappear in a day.',
    'Weiner followed women’s bundles of banana leaves and skirts. Looking at what women give away changes whose work we see and how we understand kinship.'],
  ['What can words do?', 'p-v2-01', 'p-ls-03',
    'Malinowski asked what people were doing as they spoke. A word heard in a garden could lose its force in a list of translations.',
    'Tambiah asked how language and coordinated actions work together in ritual. The occasion and the speaker’s position matter as much as the individual words.'],
];

export function FieldNotebookView(props: Props) {
  const { dataset, selectedEntityId, highlightedPassageId, activeViewMode, notebookSection, onNavigate, onSelectEntity } = props;
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [pair, setPair] = useState(0);
  const [category,setCategory] = useState('');
  const passage = dataset.passages.find(p => p.id === highlightedPassageId);
  const essay = dataset.essays.find(e => e.slug === activeViewMode);
  const subject = dataset.entities.find(e => e.id === selectedEntityId);
  const book = dataset.bibliography.find(b => b.id === activeViewMode);
  const tab = book ? 'bibliography' : passage ? 'sources' : essay ? 'essays' : activeViewMode && Object.hasOwn(tabs,activeViewMode)
    ? activeViewMode : notebookSection ?? 'readings';
  function open(mode:string, passageId?:string) {
    onNavigate('notebook', {entityId:selectedEntityId, mode, passageId});
  }
  const read = (id:string) => open('sources', id);
  const results = dataset.passages.filter(p =>
    (!subject || subject.passageIds.includes(p.id) || p.indigenousTerms.includes(subject.id)) &&
    (!category || category === p.evidenceCategory) &&
    normalizeSearch([p.chapter,p.author,p.year,p.sourceTitle,p.excerpt,p.contextSummary,...p.indigenousTerms].join(' ')).includes(normalizeSearch(query)));
  const lastPage = Math.max(0,Math.ceil(results.length/pageSize)-1);
  const current = Math.min(page,lastPage);
  const [question,early,later,observation,revision] = pairs[pair];
  return <div className="atlas-study notebook">
    <div className="atlas-study__container">
      <header className="atlas-study__header">
        <h1>The Field Notebook</h1>
        <nav className="atlas-study__actions" aria-label="Notebook">
          {Object.entries(tabs).map(([id,label]) => <button key={id} className="atlas-study__action"
            aria-current={tab === id && !passage && !essay && !book ? 'page' : undefined} onClick={() => open(id)}>{label}</button>)}
        </nav>
      </header>

      {passage ? <div className="nb-page">
        <button className="source-link" onClick={() => open('sources')}>← Back to source index</button>
        <SourceReading passage={passage} dataset={dataset} onTerm={id => {
          if (dataset.lexicon.some(e => e.entityId === id)) onNavigate('words',{entityId:id});
          else onSelectEntity(id);
        }}/>
      </div> : essay ? <article className="nb-page">
        <button className="source-link" onClick={() => open('essays')}>← All essays</button>
        <h2>{essay.title}</h2><i>{essay.subtitle}</i>
        {essay.paragraphs.map(p => <p key={p}>{p}</p>)}
        <SourceLinks ids={essay.passageIds} onRead={read}/>
      </article> : tab === 'readings' ? <section className="notebook-reading" aria-labelledby="gift-readings">
        <div className="nb-opening">
          <h2 id="gift-readings">{question}</h2>
          <button type="button" onClick={() => open('maps')} aria-label="Explore the map of the Trobriand Islands">
            <NotebookMapDetail />
          </button>
        </div>
        <div className="reading-pair">{[early,later].map((id,index) => {
          const p = dataset.passages.find(item => item.id === id)!;
          return <article key={id}>
            <header>
              <h3>{p.author}<span>{p.year}</span></h3>
              <FieldSketch name={drawings[pair][index]} />
            </header>
            <p>{index ? revision : observation}</p>
            <button className="source-link" onClick={() => read(id)}>Read the source note<span className="sr-only"> by {p.author}</span></button>
          </article>;
        })}</div>
        <div className="nb-other">{pairs.map(([title],index) => index !== pair &&
          <button key={title} className="source-link" onClick={() => setPair(index)}>{title}</button>)}</div>
        <section className="nb-limits">
          <FieldSketch name="shore" />
          <h3>Confessions of Ignorance and Failure</h3>
          <p>Malinowski gave his gaps in knowledge an appendix of their own. Where did the record run out?</p>
          <button className="source-link" onClick={() => read('p-v1-21')}>Read the note on Appendix II</button>
        </section>
      </section> : tab === 'maps' ? <NotebookMaps onInspectPassage={props.onInspectPassage}/>
      : tab === 'sources' ? <section className="nb-page">
        <h2>{subject ? 'Sources for ' + (subject.kilivila ?? subject.name) : 'Source index'}</h2>
        <div className="nb-filter">
          <input type="search" value={query} placeholder="Search by word, author or subject" aria-label="Search source notes"
            onChange={e => {setQuery(e.target.value); setPage(0);}} />
          <select value={category} aria-label="Type of evidence" onChange={e => { setCategory(e.target.value); setPage(0); }}>
            <option value="">All evidence</option>
            {Object.entries(EVIDENCE_META).map(([id,data]) => <option key={id} value={id}>{data.label}</option>)}
          </select>
        </div>
        <div className="nb-other"><span role="status">{results.length} {results.length === 1 ? 'note' : 'notes'}</span>
          {(subject || query || category) && <button className="source-link" onClick={() => {
            setPage(0);setQuery('');setCategory('');onNavigate('notebook',{mode:'sources'});
          }}>Show all sources</button>}
        </div>
        <SourceLinks ids={results.slice(current*pageSize,(current+1)*pageSize).map(p => p.id)} onRead={read}/>
        {lastPage > 0 && <div className="nb-other">
          <button className="source-link" disabled={!current} onClick={() => setPage(current-1)}>Previous</button>
          <span>Page {current+1} of {lastPage+1}</span>
          <button className="source-link" disabled={current === lastPage} onClick={() => setPage(current+1)}>Next</button>
        </div>}
      </section> : tab === 'method' ? <section className="nb-page">
        <h2>How to read the evidence</h2>
        <p>The notes paraphrase historical and later accounts. The maps, seasons and seven chapters bring together material recorded in different places and years. Page references are reading guides pending a full check against the printed editions.</p>
        <button className="source-link" onClick={() => read('p-v1-21')}>1935 · Confessions of Ignorance and Failure</button>
        <h3>Six layers of interpretation</h3>
        {Object.entries(EVIDENCE_META).map(([id,meta]) => {
          const item = dataset.entities.find(e => id === 'uncertainty' ? e.uncertainties : e.evidenceCategory === id);
          const edge = dataset.relationships.find(r => id === 'uncertainty' ? r.uncertaintyNote : r.evidenceCategory === id);
          const example = dataset.passages.find(p => p.evidenceCategory === id);
          return <details key={id}><summary>{meta.label}</summary>
            <p>{meta.explanation}</p>
            {example && <SourceLinks ids={[example.id]} onRead={read}/>}
            {item && <button className="source-link" onClick={() => onSelectEntity(item.id)}>{item.kilivila ?? item.name}</button>}
            {edge && <p><button className="source-link" onClick={() => onNavigate('relations',{entityId:edge.source})}>{edge.label}</button></p>}
          </details>;
        })}
        <h3>Who speaks here?</h3>
        <p>This edition draws on published accounts. No Trobriand community review is implied. Paid collaboration on wording, attribution, images and what should remain private is still to be arranged.</p>
        <button className="source-link" onClick={() => open('cultural-stewardship-and-restricted-knowledge')}>Read about cultural stewardship</button>
      </section> : tab === 'essays' ? <section className="nb-page">
        <h2>Essays</h2>
        <div className="source-links">{dataset.essays.map(e => <button key={e.id} onClick={() => open(e.slug)}>{e.title}<span>{e.subtitle}</span></button>)}</div>
      </section> : <section className="nb-page"><h2>Bibliography</h2>
        {book && <button className="source-link" onClick={() => open('bibliography')}>← All publications</button>}
        {(book ? [book] : dataset.bibliography).map(b => <details key={b.id} open={book === b}><summary>{b.authors} ({b.year}) · <i>{b.title}</i></summary>
          <p>{b.publication}</p><p>{b.roleInAtlas}</p>
          {b.url && <a href={b.url} target="_blank" rel="noreferrer">Open publication record ↗</a>}
        </details>)}
      </section>}
    </div>
  </div>;
}
