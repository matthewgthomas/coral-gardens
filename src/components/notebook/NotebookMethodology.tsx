import type { AtlasViewProps, EvidenceCategory } from '../../types/atlas';
import { NotebookSummary, symbols } from './NotebookSummary';
import { EVIDENCE_META } from '../../lib/labels';

const examples = {
  documented_account: {
    definition: 'What a fieldworker saw, measured or described.',
    example: 'Malinowski describes a gardener setting aside choice yams for his married sister’s household.',
    passageId: 'p-v1-12',
    subject: { id: 'urigubu', label: 'Explore urigubu' },
    relationship: { id: 'rel-014', label: 'Follow the harvest gift' },
    symbol: symbols.eye,
  },
  reported_knowledge: {
    definition: 'What a source attributes to Trobriand speakers.',
    example: 'Elders linked claims to village land with the place where their ancestors emerged.',
    passageId: 'p-v1-17',
    subject: { id: 'tolipwaypwaya', label: 'Explore tolipwaypwaya' },
    relationship: { id: 'rel-061', label: 'See how descent relates to land' },
    symbol: 'M6 5h21q4 0 4 4v11q0 4 -4 4H16L7 31l1 -7H6q-3 0 -3 -4V9q0 -4 3 -4Z M10 12h14M10 17h9',
  },
  malinowski_interpretation: {
    definition: 'How Malinowski explained a practice or a word.',
    example: 'He argued that several people could hold different rights to the same garden plot.',
    passageId: 'p-v1-16',
    subject: { id: 'malinowski-ethnographer', label: 'About Malinowski' },
    relationship: { id: 'rel-088', label: 'Explore rights to a plot' },
    symbol: symbols.feather,
  },
  later_scholarship: {
    definition: 'How later researchers added to or challenged an account.',
    example: 'Annette Weiner connected yam gifts with the wealth women distributed at mortuary gatherings.',
    passageId: 'p-ls-02',
    subject: { id: 'doba-womens-wealth', label: 'Explore doba' },
    relationship: { id: 'rel-089', label: 'Connect yams and women’s wealth' },
    symbol: symbols.book,
  },
  illustrative_reconstruction: {
    definition: 'What we combine into a scene or a story.',
    example: 'The garden map brings the lagoon, ridge and village into a single view.',
    passageId: 'p-ls-08',
    subject: { id: 'composite-garden-map', label: 'About the composite map' },
    relationship: { id: 'rel-111', label: 'Trace the walk to the garden' },
    symbol: symbols.map,
  },
  uncertainty: {
    definition: 'Where evidence is incomplete, disputed or varies by place.',
    example: 'Malinowski said his focus on opening rites led him to miss some later rituals.',
    passageId: 'p-v1-21',
    subject: { id: 'appendix-confessions', label: 'Explore Appendix II' },
    relationship: { id: 'rel-109', label: 'See what Malinowski missed' },
    symbol: 'M7 10A14 14 0 1 0 29 10 M12 5l1 -.5M17 4h2M23 4.5l1 .5M13 14a5 5 0 1 1 8 4q-3 2 -3 5M18 27v.6',
  },
} satisfies Record<EvidenceCategory, {
  definition: string;
  example: string;
  passageId: string;
  subject: { id: string; label: string };
  relationship: { id: string; label: string };
  symbol: string;
}>;

type Props = Pick<AtlasViewProps, 'dataset' | 'onInspectPassage' | 'onSelectEntity' | 'onNavigate'> & {
  hidden: boolean;
  onOpenStewardship: () => void;
};

export function NotebookMethodology({ dataset, onInspectPassage, onSelectEntity, onNavigate, hidden, onOpenStewardship }: Props) {
  return (
    <section className="nb-page nb-guide nb-methodology" aria-labelledby="nb-methodology-heading" hidden={hidden}>
      <header className="nb-methodology__intro">
        <h2 id="nb-methodology-heading">How to read the evidence</h2>
        <p>The notes paraphrase historical and later accounts. The maps, seasons and seven chapters bring together material recorded in different places and years. Page references are reading guides pending a full check against the printed editions.</p>
        <button id="nb-appendix" className="source-link nb-methodology__appendix" aria-haspopup="dialog"
          onClick={event => onInspectPassage('p-v1-21', event.currentTarget)}>
          1935 · Confessions of Ignorance and Failure
        </button>
      </header>

      <div className="nb-guide__sheet">
        {(Object.keys(EVIDENCE_META) as EvidenceCategory[]).map(category => {
          const entry = examples[category];
          const { label } = EVIDENCE_META[category];
          const passage = dataset.passages.find(note => note.id === entry.passageId);
          const subject = dataset.entities.find(entity => entity.id === entry.subject.id);
          const relationship = dataset.relationships.find(edge => edge.id === entry.relationship.id);

          return (
            <details id={`nb-method-${category}`} className="nb-guide__entry" key={category} data-evidence={category}>
              <NotebookSummary symbol={entry.symbol} title={label} description={entry.definition} hint="Example" />
              <div className="nb-methodology__example">
                <p>{entry.example}</p>
                {passage && (
                  <>
                    <div className="nb-methodology__credit">
                      {passage.author} · {passage.year}{passage.volume ? ` · Vol. ${passage.volume}` : ''}
                    </div>
                    <button id={`nb-source-${category}`} className="source-link nb-methodology__source" aria-haspopup="dialog"
                      onClick={event => onInspectPassage(passage.id, event.currentTarget)}>
                      Read the source note<span className="sr-only"> for {label}</span><span aria-hidden="true"> →</span>
                    </button>
                  </>
                )}
                <div className="nb-methodology__related">
                  {subject && <button className="source-link" onClick={() => onSelectEntity(subject.id)}>{entry.subject.label}</button>}
                  {relationship && (
                    <button className="source-link"
                      onClick={() => onNavigate('relations', { entityId: relationship.source, relatedId: relationship.target })}>
                      {entry.relationship.label}
                    </button>
                  )}
                </div>
              </div>
            </details>
          );
        })}
      </div>

      <section className="nb-methodology__stewardship" aria-labelledby="nb-stewardship-heading">
        <h3 id="nb-stewardship-heading">Who speaks here?</h3>
        <p>This edition draws on published accounts. No Trobriand community review is implied. Paid collaboration on wording, attribution, images and what should remain private is still to be arranged.</p>
        <button className="source-link" onClick={onOpenStewardship}>Read about cultural stewardship</button>
      </section>
    </section>
  );
}
