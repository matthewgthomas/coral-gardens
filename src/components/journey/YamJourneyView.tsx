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
import './YamJourneyView.css';
import basketStudy from '../../assets/harvest-basket.webp';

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
    activeBranchId,
    onSelectBranch,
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

  useEffect(() => {
    setActivePromptIndex(0);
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
  const activeBranchIndex = activeBranchId === 'compare' ? 'compare'
    : Math.max(0, branches.findIndex(branch => branch.id === activeBranchId));
  const activeBranch = activeBranchIndex === 'compare' ? null : branches[activeBranchIndex];
  const giftStage = activeStage.slug === 'gift-transfer';
  const sisterGift = giftStage && activeBranchIndex === 0;
  const stageHeading = giftStage && !sisterGift ? activeBranch?.title ?? 'Where does the harvest go?' : activeStage.title;
  const basketRoute = activeStage.slug === 'yam-house'
    ? sortedStages.find(stage => stage.slug === 'gift-transfer')?.branches?.find(branch => branch.id === activeBranchId)
    : undefined;
  const recipients: Record<string, { from: string; to: string }> = {
    'branch-sister-urigubu': { from: 'The grower', to: 'His married sister’s household' },
    'branch-chiefly-tribute': { from: 'Headmen of allied sub-clans', to: 'The Tabalu chief’s central storehouse' },
    'branch-household-taytumwala': { from: 'The grower’s own harvest', to: 'The grower’s household' },
  };
  const routeLabels: Record<string, string> = {
    'branch-sister-urigubu': 'A sister’s household',
    'branch-chiefly-tribute': 'Chiefly tribute',
    'branch-household-taytumwala': 'The grower’s household',
  };

  return (
    <section className="yj-root" aria-labelledby="yj-main-heading">
      <div className="yj-container">
        <header className="yj-header">
          <h1 id="yj-main-heading" className="yj-title">The Journey of a Yam</h1>
          <p className="yj-lead">Seven moments in the life of a harvest in early twentieth-century Kiriwina.</p>
        </header>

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
                    <span className="yj-stage-tab-step">{stage.step}</span>
                    {['Seed', 'Plot', 'Cultivation', 'Harvest', 'Gift', 'Storehouse', 'Feast'][idx]}
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        <section className="journey-spread" aria-labelledby="yj-stage-heading">
          <div className="journey-caption">
            <p className="yj-stage-kilivila">{activeBranch?.kilivila ?? activeStage.kilivila}</p>
            <h2 id="yj-stage-heading" className="yj-stage-title">{stageHeading}</h2>
            {branches.length > 0 && (
              <div className="yj-branch-selector" role="group" aria-label="Documented yam transfer pathways">
                {branches.map((branch, index) => (
                  <button key={branch.id} type="button" className="yj-branch-tab"
                    aria-pressed={activeBranchIndex === index} onClick={() => onSelectBranch(branch.id)}>
                    {routeLabels[branch.id] ?? branch.title}
                  </button>
                ))}
                <button type="button" className="yj-branch-tab" aria-pressed={activeBranchIndex === 'compare'}
                  onClick={() => onSelectBranch(activeBranchIndex === 'compare' ? branches[0].id : 'compare')}>
                  Compare all pathways
                </button>
              </div>
            )}
            {giftStage ? (
              <div className="gift-reading">
                <p>{sisterGift
                  ? 'In Malinowski’s account, a grower set aside some of his finest yams for his married sister’s household. This gift was called urigubu.'
                  : activeBranch?.summary ?? 'Compare who gives, who receives, and the evidence for each documented pathway.'}</p>
                {sisterGift ? (
                  <>
                    <button className="source-link" onClick={() => onInspectPassage('p-v1-12')}>Read Malinowski’s account of the gift</button>
                    <button className="source-link" onClick={() => onNavigate('notebook', { section: 'readings' })}>Compare Malinowski and Weiner</button>
                  </>
                ) : activeBranch?.passageIds.slice(0, 1).map(id => (
                  <button key={id} className="source-link" onClick={() => onInspectPassage(id)}>Read the source for this pathway</button>
                ))}
              </div>
            ) : <p className="yj-stage-subtitle">{activeStage.subtitle}</p>}
            {basketRoute && (
              <figure className="garden-basket">
                <img src={basketStudy} alt="The harvest basket carried from the garden" />
                <figcaption>
                  <strong>{recipients[basketRoute.id]?.to}</strong>
                  <p>{basketRoute.summary}</p>
                  <button className="source-link" onClick={() => onNavigate('journey', {
                    journeySlug: 'gift-transfer', branchId: basketRoute.id,
                  })}>Return to this harvest pathway</button>
                </figcaption>
              </figure>
            )}
            {nextStage && (
              <button type="button" className="yj-next-in-caption" onClick={() => {
                if (giftStage && activeBranch) onNavigate('journey', {
                  journeySlug: nextStage.slug, entityId: nextStage.primaryEntityId, branchId: activeBranch.id,
                });
                else handleSelectStage(nextStage);
              }}>
                {giftStage && activeBranch ? 'Follow the basket into a storehouse' : `Next · ${nextStage.title}`}
              </button>
            )}
          </div>
          <JourneyStageScene
            key={activeStage.id}
            stage={activeStage}
            activePromptIndex={activePromptIndex}
            activeBranchIndex={activeBranchIndex}
            onSelectPrompt={setActivePromptIndex}
            onSelectBranch={index => onSelectBranch(branches[index].id)}
          />
        </section>

        {branches.length > 0 && (
          <section className="yj-branches-section" aria-labelledby="yj-branches-heading">
            <h2 id="yj-branches-heading" className="yj-branches-title">Households, storehouses, and sources</h2>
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
                      <h3 className="yj-branch-card-title">
                        {branch.title}
                      </h3>
                    </div>
                    {recipients[branch.id] && (
                      <dl className="yj-basket-recipients">
                        <dt>From</dt><dd>{recipients[branch.id].from}</dd>
                        <dt>Receives the harvest</dt><dd>{recipients[branch.id].to}</dd>
                      </dl>
                    )}
                    <p className="yj-branch-card-summary">
                      {branch.summary}
                    </p>
                    <div className="yj-branch-meaning-box">
                      <strong>Obligations and exchange.</strong>{' '}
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

        {/* Main Editorial Split Layout */}
        <div className="yj-stage-layout">
          {/* Left Column: Multi-Layered Scene + Inspection Prompts + Constellation */}
          <div className="yj-visual-column">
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
                        · {passage.chapter} · {passage.pages}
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
