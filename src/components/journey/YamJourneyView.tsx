import { useEffect, useMemo, useState, type JSX } from 'react';
import type {
  AtlasEntity,
  AtlasViewProps,
  EvidenceCategory,
  JourneyBranch,
  JourneyStage,
  SourcePassage,
} from '../../types/atlas';
import { BotanicalArt } from '../illustrations/BotanicalArt';
import { JourneyStageScene } from './JourneyStageScene';
import { MeaningConstellation } from './MeaningConstellation';
import { VerticalSliceTrail } from './VerticalSliceTrail';
import './YamJourneyView.css';

const EVIDENCE_LABELS: Record<EvidenceCategory, string> = {
  documented_account: 'Documented account',
  reported_knowledge: 'Reported knowledge',
  malinowski_interpretation: "Malinowski's interpretation",
  later_scholarship: 'Later scholarship',
  illustrative_reconstruction: 'Illustrative reconstruction',
  uncertainty: 'Interpretive uncertainty',
};

export function YamJourneyView(props: AtlasViewProps): JSX.Element {
  const {
    dataset,
    selectedEntityId,
    activeJourneySlug,
    onSelectEntity,
    onNavigate,
    onInspectPassage,
  } = props;

  const sortedStages = useMemo(
    () => [...dataset.journey].sort((a, b) => a.step - b.step),
    [dataset.journey]
  );

  const entityMap = useMemo(() => {
    const map = new Map<string, AtlasEntity>();
    for (const entity of dataset.entities) {
      map.set(entity.id, entity);
    }
    return map;
  }, [dataset.entities]);

  const passageMap = useMemo(() => {
    const map = new Map<string, SourcePassage>();
    for (const passage of dataset.passages) {
      map.set(passage.id, passage);
    }
    return map;
  }, [dataset.passages]);

  const activeIndex = useMemo(() => {
    if (!activeJourneySlug) return 0;
    const idx = sortedStages.findIndex(
      (stage) =>
        stage.slug === activeJourneySlug || stage.id === activeJourneySlug
    );
    return idx >= 0 ? idx : 0;
  }, [sortedStages, activeJourneySlug]);

  const activeStage = sortedStages[activeIndex] ?? null;

  const [activePromptIndex, setActivePromptIndex] = useState<number>(0);
  const [activeBranchIndex, setActiveBranchIndex] = useState<number | 'compare'>(
    0
  );

  useEffect(() => {
    setActivePromptIndex(0);
    setActiveBranchIndex(0);
  }, [activeStage?.id]);

  const handleSelectStage = (stage: JourneyStage) => {
    onNavigate('journey', {
      journeySlug: stage.slug,
      entityId: stage.primaryEntityId,
    });
  };

  const linkedCalendarPhase = useMemo(() => {
    if (!activeStage) return null;
    return (
      dataset.calendar.find((p) => p.id === activeStage.calendarPhaseId) ?? null
    );
  }, [dataset.calendar, activeStage]);

  const stageEntities = useMemo(() => {
    if (!activeStage) return [];
    const ids = Array.from(
      new Set([activeStage.primaryEntityId, ...activeStage.connectedEntityIds])
    );
    return ids
      .map((id) => entityMap.get(id))
      .filter((item): item is AtlasEntity => Boolean(item));
  }, [activeStage, entityMap]);

  const stagePassages = useMemo(() => {
    if (!activeStage) return [];
    return activeStage.passageIds
      .map((id) => passageMap.get(id))
      .filter((item): item is SourcePassage => Boolean(item));
  }, [activeStage, passageMap]);

  if (!activeStage) {
    return (
      <section className="yj-root" aria-labelledby="yj-main-heading">
        <div className="yj-container">
          <h1 id="yj-main-heading" className="yj-title">
            The Journey of a Yam
          </h1>
          <p className="yj-lead">No guided narrative stages are loaded.</p>
        </div>
      </section>
    );
  }

  const prevStage = activeIndex > 0 ? sortedStages[activeIndex - 1] : null;
  const nextStage =
    activeIndex < sortedStages.length - 1 ? sortedStages[activeIndex + 1] : null;
  const activePrompt =
    activeStage.inspectionPrompts[activePromptIndex] ??
    activeStage.inspectionPrompts[0] ??
    null;
  const branches = activeStage.branches ?? [];

  return (
    <section className="yj-root" aria-labelledby="yj-main-heading">
      <div className="yj-container">
        {/* Editorial Monograph Header */}
        <header className="yj-header">
          <div className="yj-header-main">
            <div className="yj-eyebrow-row">
              <span className="yj-eyebrow">
                Perspective III · Flagship Guided Narrative
              </span>
              <span className="yj-framing-badge">
                Illustrative Route · 5–8 Min Reading &amp; Inquiry
              </span>
            </div>
            <h1 id="yj-main-heading" className="yj-title">
              The Journey of a Yam
            </h1>
            <p className="yj-lead">
              A yam is never merely a yam. Follow a single <em>taytu</em> tuber
              through seven documented contexts in early twentieth-century
              Kiriwina as it gathers botanical, legal, ritual, affinal, and
              political meanings.
            </p>
          </div>

          <aside
            className="yj-editorial-note"
            aria-label="Ethnographic framing note"
          >
            <strong>Editorial framing:</strong> This sequence traces documented
            contexts from Malinowski&rsquo;s 1915–1918 fieldwork and subsequent
            Trobriand scholarship. It does not claim every tuber follows one
            uniform route, nor does it invent fictionalized dialogue or personal
            motives.
          </aside>
        </header>

        {/* Complete Vertical Slice Pathway Banner (SPEC Section 19) */}
        <VerticalSliceTrail
          dataset={dataset}
          activeStageStep={activeStage.step}
          onSelectEntity={onSelectEntity}
          onNavigate={onNavigate}
          onInspectPassage={onInspectPassage}
        />

        {/* 7-Stage Stepping Navigation Bar */}
        <nav
          className="yj-stage-stepper"
          aria-label="Stages in The Journey of a Yam"
        >
          <ol className="yj-stage-list">
            {sortedStages.map((stage, idx) => {
              const isCurrent = stage.id === activeStage.id;
              const isPassed = idx < activeIndex;
              return (
                <li key={stage.id} className="yj-stage-list-item">
                  <button
                    type="button"
                    className={[
                      'yj-stage-tab',
                      isCurrent ? 'yj-stage-tab--active' : '',
                      isPassed ? 'yj-stage-tab--passed' : '',
                    ]
                      .filter(Boolean)
                      .join(' ')}
                    aria-current={isCurrent ? 'step' : undefined}
                    onClick={() => handleSelectStage(stage)}
                  >
                    <span className="yj-stage-tab-step">Stage {stage.step}</span>
                    <span className="yj-stage-tab-kilivila">
                      {stage.kilivila}
                    </span>
                    <span className="yj-stage-tab-title">{stage.title}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Main Editorial Split Layout */}
        <div className="yj-stage-layout">
          {/* Left Column: Multi-Layered Scene + Inspection Prompts + Constellation */}
          <div className="yj-visual-column">
            <JourneyStageScene
              stage={activeStage}
              activePromptIndex={activePromptIndex}
              activeBranchIndex={activeBranchIndex}
              onSelectPrompt={setActivePromptIndex}
              onSelectBranch={(idx) => setActiveBranchIndex(idx)}
            />

            {/* Interactive Inspection Prompts (Hotspot Cards) */}
            {activeStage.inspectionPrompts.length > 0 && (
              <section
                className="yj-prompts-panel"
                aria-labelledby="yj-prompts-heading"
              >
                <div className="yj-prompts-head">
                  <h2 id="yj-prompts-heading" className="yj-section-subtitle">
                    Inspect Layers in This Scene
                  </h2>
                  <span className="yj-prompts-hint">
                    Select a detail to reveal what lies beneath the surface
                  </span>
                </div>

                <div
                  className="yj-prompt-tabs"
                  role="group"
                  aria-label="Scene inspection hotspots"
                >
                  {activeStage.inspectionPrompts.map((prompt, idx) => {
                    const isSelected = idx === activePromptIndex;
                    return (
                      <button
                        key={`${activeStage.id}-prompt-${idx}`}
                        type="button"
                        className={
                          isSelected
                            ? 'yj-prompt-btn yj-prompt-btn--active'
                            : 'yj-prompt-btn'
                        }
                        aria-pressed={isSelected}
                        onClick={() => setActivePromptIndex(idx)}
                      >
                        <span className="yj-prompt-num">{idx + 1}</span>
                        <span>{prompt.label}</span>
                      </button>
                    );
                  })}
                </div>

                {activePrompt && (
                  <div className="yj-prompt-detail" aria-live="polite">
                    <p className="yj-prompt-detail-text">
                      {activePrompt.detail}
                    </p>
                    {entityMap.has(activePrompt.entityId) && (
                      <button
                        type="button"
                        className="yj-inline-entity-link"
                        onClick={() =>
                          onSelectEntity(activePrompt.entityId, {
                            openDrawer: true,
                          })
                        }
                      >
                        Inspect{' '}
                        <em>
                          {entityMap.get(activePrompt.entityId)?.kilivila ??
                            entityMap.get(activePrompt.entityId)?.name}
                        </em>{' '}
                        in Entity Folio &rarr;
                      </button>
                    )}
                  </div>
                )}
              </section>
            )}

            {/* Accumulating Meaning Constellation */}
            <MeaningConstellation
              stages={sortedStages}
              activeStep={activeStage.step}
              onSelectStage={handleSelectStage}
            />
          </div>

          {/* Right Column: Monograph Reading Surface, Branches, Social Questions & Evidence */}
          <article
            className="yj-reading-folio"
            aria-labelledby="yj-stage-heading"
          >
            <div className="yj-folio-top">
              <div className="yj-folio-meta-row">
                <span className="yj-stage-pill">
                  Stage {activeStage.step} of {sortedStages.length}
                </span>
                {linkedCalendarPhase && (
                  <button
                    type="button"
                    className="yj-calendar-chip"
                    onClick={() =>
                      onNavigate('year', {
                        seasonId: linkedCalendarPhase.id,
                        entityId: activeStage.primaryEntityId,
                      })
                    }
                  >
                    Calendar phase: <em>{linkedCalendarPhase.kilivila}</em>{' '}
                    &rarr;
                  </button>
                )}
              </div>

              <p className="yj-stage-kilivila">{activeStage.kilivila}</p>
              <h2 id="yj-stage-heading" className="yj-stage-title">
                {activeStage.title}
              </h2>
              <p className="yj-stage-subtitle">{activeStage.subtitle}</p>

              {/* Cross-Perspective Context Bridges */}
              <div className="yj-perspective-bridges">
                <button
                  type="button"
                  className="yj-bridge-btn yj-bridge-btn--primary"
                  onClick={() =>
                    onNavigate('garden', {
                      seasonId: activeStage.calendarPhaseId,
                      entityId: activeStage.primaryEntityId,
                    })
                  }
                >
                  Locate in The Living Garden &rarr;
                </button>
                <button
                  type="button"
                  className="yj-bridge-btn"
                  onClick={() =>
                    onNavigate('relations', {
                      entityId: activeStage.primaryEntityId,
                    })
                  }
                >
                  Trace in Web of Relations
                </button>
                <button
                  type="button"
                  className="yj-bridge-btn"
                  onClick={() =>
                    onNavigate('words', {
                      entityId: activeStage.primaryEntityId,
                    })
                  }
                >
                  Explore in Words &amp; Worlds
                </button>
              </div>
            </div>

            {/* Long-Form Ethnographic Narrative */}
            <div className="yj-narrative-prose">
              {activeStage.narrative.map((paragraph, pIdx) => (
                <p key={`${activeStage.id}-p-${pIdx}`}>{paragraph}</p>
              ))}
            </div>

            {/* Interactive Branching Pathways (Stage 5 Transfer or any stage with branches) */}
            {branches.length > 0 && (
              <section
                className="yj-branches-section"
                aria-labelledby="yj-branches-heading"
              >
                <div className="yj-branches-header">
                  <div>
                    <span className="yj-branches-kicker">
                      Multiple Documented Pathways
                    </span>
                    <h3 id="yj-branches-heading" className="yj-branches-title">
                      Choose Where This Harvest Moves Next
                    </h3>
                    <p className="yj-branches-intro">
                      Harvested yams do not follow a single uniform destiny.
                      Choose among the documented transfer routes below — or
                      compare all pathways side by side — to see how the same
                      tuber expresses distinct social relationships.
                    </p>
                  </div>

                  <button
                    type="button"
                    className={
                      activeBranchIndex === 'compare'
                        ? 'yj-compare-toggle yj-compare-toggle--active'
                        : 'yj-compare-toggle'
                    }
                    aria-pressed={activeBranchIndex === 'compare'}
                    onClick={() =>
                      setActiveBranchIndex(
                        activeBranchIndex === 'compare' ? 0 : 'compare'
                      )
                    }
                  >
                    {activeBranchIndex === 'compare'
                      ? 'Showing all pathways'
                      : 'Compare all pathways'}
                  </button>
                </div>

                <div
                  className="yj-branch-selector"
                  role="group"
                  aria-label="Documented yam transfer pathways"
                >
                  {branches.map((branch, idx) => {
                    const isSelected = activeBranchIndex === idx;
                    return (
                      <button
                        key={branch.id}
                        type="button"
                        className={
                          isSelected
                            ? 'yj-branch-tab yj-branch-tab--active'
                            : 'yj-branch-tab'
                        }
                        aria-pressed={isSelected}
                        onClick={() => setActiveBranchIndex(idx)}
                      >
                        <span className="yj-branch-tab-num">
                          Pathway {idx + 1}
                        </span>
                        {branch.kilivila && (
                          <span className="yj-branch-tab-kilivila">
                            {branch.kilivila}
                          </span>
                        )}
                        <span className="yj-branch-tab-title">
                          {branch.title}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div
                  className={
                    activeBranchIndex === 'compare'
                      ? 'yj-branch-cards yj-branch-cards--compare'
                      : 'yj-branch-cards'
                  }
                >
                  {(activeBranchIndex === 'compare'
                    ? branches
                    : [branches[activeBranchIndex] ?? branches[0]]
                  )
                    .filter((b): b is JourneyBranch => Boolean(b))
                    .map((branch) => (
                      <div key={branch.id} className="yj-branch-card">
                        <div className="yj-branch-card-head">
                          {branch.kilivila && (
                            <span className="yj-branch-card-kilivila">
                              {branch.kilivila}
                            </span>
                          )}
                          <h4 className="yj-branch-card-title">
                            {branch.title}
                          </h4>
                        </div>
                        <p className="yj-branch-card-summary">
                          {branch.summary}
                        </p>
                        <div className="yj-branch-meaning-box">
                          <strong>Social meaning acquired:</strong>{' '}
                          {branch.socialMeaning}
                        </div>

                        <div className="yj-branch-links">
                          {branch.entityIds.map((eid) => {
                            const ent = entityMap.get(eid);
                            if (!ent) return null;
                            return (
                              <button
                                key={eid}
                                type="button"
                                className="yj-mini-entity-chip"
                                onClick={() =>
                                  onSelectEntity(eid, { openDrawer: true })
                                }
                              >
                                {ent.kilivila ? (
                                  <>
                                    <em>{ent.kilivila}</em> · {ent.name}
                                  </>
                                ) : (
                                  ent.name
                                )}
                              </button>
                            );
                          })}
                          {branch.passageIds.map((pid) => {
                            const pass = passageMap.get(pid);
                            if (!pass) return null;
                            return (
                              <button
                                key={pid}
                                type="button"
                                className="yj-mini-passage-chip"
                                onClick={() => onInspectPassage(pid)}
                              >
                                Cite:{' '}
                                {pass.volume
                                  ? `Vol. ${pass.volume === 1 ? 'I' : 'II'}, `
                                  : ''}
                                pp. {pass.pages}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                </div>
              </section>
            )}

            {/* Social Questions Revealed at This Stage (SPEC Section 10) */}
            {activeStage.questionsRevealed.length > 0 && (
              <section
                className="yj-questions-section"
                aria-labelledby="yj-questions-heading"
              >
                <h3 id="yj-questions-heading" className="yj-folio-subhead">
                  Social Relations Revealed at Stage {activeStage.step}
                </h3>
                <div className="yj-questions-grid">
                  {activeStage.questionsRevealed.map((qa, qIdx) => (
                    <div
                      key={`${activeStage.id}-qa-${qIdx}`}
                      className="yj-question-card"
                    >
                      <h4 className="yj-question-prompt">{qa.question}</h4>
                      <p className="yj-question-answer">{qa.answer}</p>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Connected Atlas Entities */}
            <section
              className="yj-entities-section"
              aria-labelledby="yj-entities-heading"
            >
              <h3 id="yj-entities-heading" className="yj-folio-subhead">
                Connected Objects, Roles &amp; Concepts
              </h3>
              <div className="yj-entity-grid">
                {stageEntities.map((entity) => {
                  const isPrimary = entity.id === activeStage.primaryEntityId;
                  const isSelected = entity.id === selectedEntityId;
                  return (
                    <button
                      key={entity.id}
                      type="button"
                      className={[
                        'yj-entity-card',
                        isPrimary ? 'yj-entity-card--primary' : '',
                        isSelected ? 'yj-entity-card--selected' : '',
                      ]
                        .filter(Boolean)
                        .join(' ')}
                      onClick={() =>
                        onSelectEntity(entity.id, { openDrawer: true })
                      }
                    >
                      <span className="yj-entity-art" aria-hidden="true">
                        <BotanicalArt name={entity.illustration} size={36} />
                      </span>
                      <span className="yj-entity-copy">
                        {entity.kilivila && (
                          <span className="yj-entity-kilivila">
                            {entity.kilivila}
                          </span>
                        )}
                        <span className="yj-entity-name">{entity.name}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Ethnographic Evidence & Source Citations */}
            <section
              className="yj-evidence-section"
              aria-labelledby="yj-evidence-heading"
            >
              <h3 id="yj-evidence-heading" className="yj-folio-subhead">
                Direct Ethnographic Evidence
              </h3>
              <div className="yj-passage-cards">
                {stagePassages.map((passage) => (
                  <div key={passage.id} className="yj-passage-card">
                    <div className="yj-passage-top">
                      <span className="yj-passage-cite">
                        {passage.author} ({passage.year}){' '}
                        {passage.volume
                          ? `· Vol. ${passage.volume === 1 ? 'I' : 'II'}`
                          : ''}{' '}
                        · {passage.chapter} · pp. {passage.pages}
                      </span>
                      <span className="yj-passage-badge">
                        {EVIDENCE_LABELS[passage.evidenceCategory]}
                      </span>
                    </div>
                    <p className="yj-passage-summary">
                      {passage.contextSummary}
                    </p>
                    <button
                      type="button"
                      className="yj-passage-inspect-btn"
                      onClick={() => onInspectPassage(passage.id)}
                    >
                      Inspect source passage &amp; editorial notes &rarr;
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Stage Footer Navigation */}
            <footer className="yj-stage-footer">
              {prevStage ? (
                <button
                  type="button"
                  className="yj-footer-nav-btn"
                  onClick={() => handleSelectStage(prevStage)}
                >
                  <span className="yj-footer-nav-dir">&larr; Previous stage</span>
                  <span className="yj-footer-nav-name">
                    Stage {prevStage.step}: {prevStage.kilivila} ({prevStage.title})
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  className="yj-footer-nav-btn"
                  onClick={() =>
                    onNavigate('garden', { entityId: activeStage.primaryEntityId })
                  }
                >
                  <span className="yj-footer-nav-dir">&larr; Spatial hub</span>
                  <span className="yj-footer-nav-name">
                    Return to The Living Garden
                  </span>
                </button>
              )}

              {nextStage ? (
                <button
                  type="button"
                  className="yj-footer-nav-btn yj-footer-nav-btn--next"
                  onClick={() => handleSelectStage(nextStage)}
                >
                  <span className="yj-footer-nav-dir">Next stage &rarr;</span>
                  <span className="yj-footer-nav-name">
                    Stage {nextStage.step}: {nextStage.kilivila} ({nextStage.title})
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  className="yj-footer-nav-btn yj-footer-nav-btn--next"
                  onClick={() =>
                    onNavigate('relations', {
                      entityId: activeStage.primaryEntityId,
                    })
                  }
                >
                  <span className="yj-footer-nav-dir">
                    Continue across the Atlas &rarr;
                  </span>
                  <span className="yj-footer-nav-name">
                    Explore The Web of Relations
                  </span>
                </button>
              )}
            </footer>
          </article>
        </div>
      </div>
    </section>
  );
}
