import type { AtlasViewProps, JourneyStage } from '../../types/atlas';
import { gardenLandmarkId } from '../../lib/focus';
import { plates } from '../illustrations/plates';
import { ThreadPlate } from '../illustrations/ThreadPlate';
import { SourceLinks } from '../notebook/SourceReading';
import './YamJourneyView.css';

const names = ['Seed', 'Plot', 'Cultivation', 'Harvest', 'Gift', 'Storehouse', 'Feast'];
const shortNames = ['Seed','Plot','Growing','Harvest','Gift','Storage','Feast'];
const recipients = ['His married sister’s household', 'The Tabalu chief’s central storehouse', 'The grower’s household'];

export function YamJourneyView(props: AtlasViewProps & { onReturn: () => void }) {
  const { dataset, activeJourneySlug, activeBranchId, onNavigate } = props;
  const stages = dataset.journey;
  const stage = stages.find(s => s.slug === activeJourneySlug || s.id === activeJourneySlug) ?? stages[0];
  const next = stages[stage.step];
  const previous = stages[stage.step - 2];
  const branches = stages.find(s => s.branches)?.branches ?? [];
  const route = stage.branches && !activeBranchId
    ? stage.inspectionPrompts.findIndex(c => c.entityId === props.selectedEntityId)
    : branches.findIndex(b => b.id === activeBranchId);
  const choiceIndex = Math.max(0, stage.branches
    ? route : stage.inspectionPrompts.findIndex(c => c.entityId === props.selectedEntityId));
  const activeId = stage.inspectionPrompts[choiceIndex].entityId;
  const compare = Boolean(stage.branches && activeBranchId === 'compare');

  function visit(target: JourneyStage) {
    const carry = (target.step === 6 && stage.step === 5) || (target.step === 5 && stage.step === 6);
    const targetChoice = target.inspectionPrompts[carry && target.step === 5 ? Math.max(0, route) : 0];
    onNavigate('journey', {
      journeySlug: target.slug, entityId: targetChoice.entityId,
      branchId: carry ? branches[Math.max(0, route)]?.id : undefined,
      seasonId: target.calendarPhaseId,
    });
  }

  return <section className="atlas-study yj-root">
    <div className="atlas-study__container">
      <header className="yj-mast">
        <h1>The Journey of a Yam</h1>
        <select className="yj-mobile-stage" aria-label="Journey chapter" value={stage.step} onChange={e => visit(stages[Number(e.target.value)-1])}>
          {stages.map(s => <option key={s.id} value={s.step}>{s.step}/7 · {shortNames[s.step-1]}</option>)}
        </select>
        <nav aria-label="Stages in The Journey of a Yam">
          {stages.map(s => <button key={s.id} className="yj-stage-tab" onClick={() => visit(s)}
            aria-label={`${s.step} ${names[s.step-1]}`}
            aria-current={s === stage ? 'step' : undefined}>
            {s.step < stages.length && (
              <svg viewBox="0 0 120 36" preserveAspectRatio="none" aria-hidden="true"
                className="yj-thread" data-traced={s.step < stage.step}>
                <path vectorEffect="non-scaling-stroke" d="M0 18 C36 18 41 3 59 12 S49 29 56 18 S100 15 120 18" />
              </svg>
            )}
            <img src={plates[s.slug].src} alt="" />
            <span><small>{s.step}</small> {names[s.step-1]}</span>
          </button>)}
        </nav>
      </header>
      <div className="yj-spread">
        <h2>{stage.question}</h2>
        <Chapter key={stage.id} {...props} stage={stage} route={route} choiceIndex={choiceIndex} compare={compare} />
      </div>
      <div className="yj-turn">
        {previous && <button className="atlas-study__action" onClick={() => visit(previous)}>Back to {names[stage.step-2].toLowerCase()}</button>}
        {next ? <button className="yj-next" onClick={() => visit(next)}>
          {stage.branches ? 'Follow the basket into a storehouse' : next.question}
        </button> : <button className="yj-next" onClick={props.onReturn}>Return to the yam</button>}
      </div>
      <details key={stage.slug} className="yj-notes">
        <summary>Field notes and sources</summary>
        <div className="yj-note-columns">
          <div>
            <h3>{stage.title}</h3>
            <p>{stage.subtitle}</p>
            <div className="atlas-study__actions">
              <button className="atlas-study__action" onClick={() => onNavigate('year', { seasonId: stage.calendarPhaseId, entityId: activeId })}>Locate this moment in the year</button>
              {!compare && gardenLandmarkId(dataset.hotspots, activeId) && (
                <button className="atlas-study__action" onClick={() => onNavigate('garden', { mode: 'map', entityId: activeId, seasonId: stage.calendarPhaseId })}>Find it in the garden</button>
              )}
            </div>
            <h4>People, places and words</h4>
            <div className="atlas-study__actions">{[stage.primaryEntityId, ...stage.connectedEntityIds].map(id => {
              const e = dataset.entities.find(item => item.id === id);
              return <button key={id} className="atlas-study__action" onClick={() => props.onSelectEntity(id)}>{e?.kilivila ?? e?.name}</button>;
            })}</div>
          </div>
          <div>
            <h3>Reading the evidence</h3>
            <SourceLinks ids={stage.passageIds} onRead={props.onInspectPassage} />
            <button className="atlas-study__action" onClick={() => onNavigate('notebook', {passageId:'p-v1-21'})}>What Malinowski didn’t know</button>
          </div>
        </div>
      </details>
    </div>
  </section>;
}

function Chapter({ stage, route, choiceIndex, compare, dataset, onSelectBranch, onSelectEntity, onNavigate, onInspectPassage }:
  AtlasViewProps & { stage: JourneyStage; route: number; choiceIndex: number; compare: boolean }) {
  const { inspectionPrompts: choices, branches } = stage;
  const selected = choices[choiceIndex];
  const note = stage.questionsRevealed[0];
  const showGift = branches && choiceIndex === 0 && !compare;
  return <>
    <ThreadPlate scene={stage.slug} name={branches ? 'Documented yam transfer pathways' : stage.question}
      choices={choices.map(c => ({id:c.entityId, term:dataset.entities.find(e => e.id === c.entityId)?.kilivila?.split(' / ')[0] ?? c.entityId, label:c.label}))}
      selected={compare ? null : selected.entityId}
      onChoose={id => {
        const branch = branches?.[choices.findIndex(c => c.entityId === id)];
        if (branch) onSelectBranch(branch.id, id);
        else onSelectEntity(id, {openDrawer:false});
      }} inspect={stage.step === 6} />
    <div className="yj-reading">
      {stage.step === 6 && route >= 0 && <p className="yj-arrival">{recipients[route]}</p>}
      <div aria-live="polite">
        {branches && compare ? branches.map(b => <p key={b.id}><strong>{b.title}.</strong> {b.socialMeaning}</p>) :
          <>
            <h3>{showGift ? stage.title : selected.label}</h3>
            <p>{selected.detail}</p>
            <div className="atlas-study__actions">
              <button className="atlas-study__action" onClick={() => onInspectPassage(selected.passageId)}>
                {showGift ? 'Read Malinowski’s account of the gift' : 'Inspect source passage'}
              </button>
              <button className="atlas-study__action" onClick={() => onNavigate('relations', { entityId: selected.entityId })}>Trace the connections</button>
            </div>
          </>}
      </div>
      {branches && <button className="atlas-study__action" aria-pressed={!!compare}
        onClick={() => onSelectBranch(compare ? branches[0].id : 'compare', stage.primaryEntityId)}>
        {compare ? 'Return to the gift' : 'Compare all pathways'}
      </button>}
      <details key={selected.entityId}>
        <summary>{note.question}</summary>
        <p>{note.answer}</p>
        <SourceLinks ids={stage.passageIds.filter(id => id.startsWith('p-ls') || id === 'p-v1-21')} onRead={onInspectPassage} compact />
      </details>
      {showGift && <button className="atlas-study__action" onClick={() => onNavigate('notebook', { section:'readings', entityId:'urigubu' })}>Compare Malinowski and Weiner</button>}
    </div>
  </>;
}

const harvestNotes = [
  ['How did gardeners plant it?', 'A gardener loosened soil between pieces of coral, broke up the clods by hand and laid the yam at a slant.', 'p-v1-08'],
  ['How much stayed at home?', 'Sorting tells us what these shares meant. It gives us no fixed proportion for every household or every season.', 'p-v1-21'],
  ['What happened after the yams arrived?', 'Annette Weiner asked how a gift of yams connected to the wealth that women later distributed at mortuary gatherings.', 'p-ls-02'],
];

export function HarvestStudy({dataset, onNavigate, onInspectPassage, onSelectEntity, selectedEntityId}: AtlasViewProps) {
  const choices = dataset.journey.find(s => s.slug === 'harvest')!.inspectionPrompts;
  const index = choices.findIndex(c => c.entityId === selectedEntityId);
  const selected = index < 0 ? 2 : index;
  const note = harvestNotes[selected];
  const item = choices[selected];
  return <section className="harvest-reading" aria-label="Three uses for the harvest">
    <ThreadPlate scene="gift-transfer" name="Follow the harvest" selected={item.entityId}
      choices={choices.map(c => ({id:c.entityId, term:c.entityId, label:c.label}))}
      onChoose={id => onSelectEntity(id, {openDrawer:false})} />
    <div key={item.entityId} className="harvest-story" aria-live="polite">
      <p>{item.detail}</p>
      <details>
        <summary>{note[0]}</summary>
        <p>{note[1]}</p>
        <SourceLinks ids={[note[2]]} compact onRead={onInspectPassage} />
      </details>
      <div className="atlas-study__actions">
        <button className="atlas-study__action" onClick={() => onNavigate('journey', {
          entityId:item.entityId, journeySlug:selected === 0 ? 'seed-yam' : 'gift-transfer',
          branchId:selected === 1 ? 'branch-household-taytumwala' : undefined,
        })}>{['Follow the seed yam', 'Follow the household share', 'Follow the urigubu gift'][selected]}</button>
        <button className="atlas-study__action" onClick={() => onInspectPassage(item.passageId)}>
          {selected === 2 ? 'Read Malinowski’s account of the gift' : 'Read about the harvest'}</button>
      </div>
    </div>
  </section>;
}
