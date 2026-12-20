import { ambientAudio } from './lib/ambientAudio';
import { perspectiveFocus } from './lib/focus';
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { atlasDataset } from './content';
import type { AtlasNavigationOptions, LayerId, PerspectiveId } from './types/atlas';
import { PERSPECTIVE_BY_ID } from './lib/labels';
import { buildAtlasUrl, parseLocation, type BuildUrlInput } from './lib/router';
import { useDiscoveryState } from './state/useDiscoveryState';
import { ArrivalHero } from './components/shell/ArrivalHero';
import { TopNav } from './components/shell/TopNav';
import { EntitySheet } from './components/shell/EntitySheet';
import { PassageModal } from './components/shell/PassageModal';
import { GlobalSearch } from './components/shell/GlobalSearch';
import { AboutWorldDialog } from './components/shell/AboutWorldDialog';
import { LivingGardenView } from './components/garden/LivingGardenView';
import { TurningYearView } from './components/year/TurningYearView';
import { YamJourneyView } from './components/journey/YamJourneyView';
import { WebOfRelationsView } from './components/relations/WebOfRelationsView';
import { WordsAndWorldsView } from './components/words/WordsAndWorldsView';
import { FieldNotebookView } from './components/notebook/FieldNotebookView';

const entityMap = new Map(atlasDataset.entities.map(entity => [entity.id, entity]));
const validEntityIds = new Set(entityMap.keys());
const passageMap = new Map(atlasDataset.passages.map(passage => [passage.id, passage]));
const validSeasonIds = new Set(atlasDataset.calendar.map(phase => phase.id));
const defaultSeasonId = atlasDataset.calendar.find(phase => phase.gardenVisualState === 'growing')?.id
  ?? atlasDataset.calendar[0]?.id ?? 'growing';
const emptyLayers: LayerId[] = [];

function readRoute() {
  return typeof window === 'undefined'
    ? parseLocation('/', '')
    : parseLocation(window.location.pathname, window.location.search);
}

export function App(): JSX.Element {
  const [route, setRoute] = useState(readRoute);
  const { isArrival, perspective, journeySlug, branchId, mode, wordQuery, section } = route;
  const selectedEntity = route.entityId ? entityMap.get(route.entityId) ?? null : null;
  const selectedEntityId = selectedEntity?.id ?? null;
  const drawerOpen = Boolean(selectedEntityId && route.drawerOpen);
  const activeSeasonId = route.seasonId && validSeasonIds.has(route.seasonId)
    ? route.seasonId : defaultSeasonId;
  const activeLayers = route.layers ?? emptyLayers;
  const highlightedPassageId = route.passageId && passageMap.has(route.passageId) ? route.passageId : null;
  const {
    firstDiscoveryCompleted, wholeGardenOpened, completeFirstDiscovery, openWholeGarden,
  } = useDiscoveryState();

  const firstDiscoveryActive = !firstDiscoveryCompleted && !wholeGardenOpened &&
    !route.drawerOpen && !route.seasonId && !activeLayers.length && (!selectedEntityId || selectedEntityId === 'taytu');
  const gardenStudy = perspective === 'garden' && (mode === 'study' || (!mode && firstDiscoveryActive));
  const readingGarden = perspective === 'garden' && (mode === 'textual' || mode === 'split');

  const [searchOpen, setSearchOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [localPassageId, setLocalPassageId] = useState<string | null>(null);
  const inspectedPassageId = localPassageId ?? (perspective !== 'notebook' ? highlightedPassageId : null);
  const inspectedPassage = inspectedPassageId ? passageMap.get(inspectedPassageId) ?? null : null;

  useEffect(() => {
    const chapter = atlasDataset.journey.find(stage => stage.slug === journeySlug || stage.id === journeySlug);
    ambientAudio.setView(isArrival ? 'arrival' : perspective, activeSeasonId, chapter?.slug ?? 'seed-yam');
  }, [isArrival, perspective, activeSeasonId, journeySlug]);

  const pageKey = isArrival ? 'arrival' : `${perspective}/${journeySlug ?? ''}/${perspective === 'notebook' ? highlightedPassageId ?? mode ?? section ?? '' : ''}`;
  const previousPage = useRef(pageKey);
  useEffect(() => {
    if (previousPage.current === pageKey) return;
    previousPage.current = pageKey;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('atlas-main')?.focus({ preventScroll: true });
  }, [pageKey]);

  useEffect(() => {
    function onPopState() {
      setRoute(readRoute());
      setLocalPassageId(null);
      setSearchOpen(false);
      setAboutOpen(false);
    }
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (!document.querySelector('dialog[open]:not(:has(#global-search-heading))')) {
          setSearchOpen(open => !open);
        }
      } else if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        if (target?.closest('input, textarea, select, [contenteditable="true"]') || document.querySelector('dialog[open]')) return;
        e.preventDefault();
        setSearchOpen(true);
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const title = isArrival ? 'Coral Gardens & Their Magic — Interactive Ethnographic Atlas'
      : `${PERSPECTIVE_BY_ID[perspective].title} — Coral Gardens & Their Magic`;
    document.title = drawerOpen && selectedEntity ? `${selectedEntity.kilivila ?? selectedEntity.name} · ${title}` : title;
  }, [isArrival, perspective, drawerOpen, selectedEntity]);

  function visit(href: string, replace = false) {
    const next = new URL(href, window.location.origin);
    if (next.href === window.location.href) { setLocalPassageId(null); return; }
    if (replace) window.history.replaceState(null, '', next.href);
    else window.history.pushState(null, '', next.href);
    setRoute(readRoute());
    setLocalPassageId(null);
  }

  function followLink(e: MouseEvent<HTMLAnchorElement>) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    visit(e.currentTarget.href);
  }

  function go(next: BuildUrlInput, replace = false) {
    visit(buildAtlasUrl({ defaultSeasonId, ...next }), replace);
  }

  function navigate(nextPerspective: PerspectiveId, opts: AtlasNavigationOptions = {}) {
    const entityId = opts.entityId && validEntityIds.has(opts.entityId) ? opts.entityId : null;
    const focus = perspectiveFocus(nextPerspective, entityId);
    const nextSeason = opts.seasonId ?? focus.seasonId ?? activeSeasonId;
    go({
      ...focus,
      ...opts,
      perspective: nextPerspective,
      entityId,
      drawerOpen: false,
      seasonId: nextSeason,
      layers: nextPerspective === 'garden' ? activeLayers : undefined,
      mode: opts.mode ?? (nextPerspective === 'garden' && !entityId && nextSeason === defaultSeasonId ? 'map' : undefined),
    });
  }

  function selectEntity(entityId: string | null, opts?: { openDrawer?: boolean }) {
    if (entityId && !validEntityIds.has(entityId)) return;
    go({
      ...route,
      relatedId: entityId === selectedEntityId ? route.relatedId : undefined,
      isArrival: false,
      entityId,
      drawerOpen: Boolean(entityId && (opts?.openDrawer ?? true)),
      passageId: perspective === 'notebook' ? route.passageId : null,
      wordQuery: perspective === 'words' && entityId ? undefined : wordQuery,
      mode: gardenStudy ? 'study' : mode,
    });
  }

  function inspectPassage(passageId: string) {
    if (!passageMap.has(passageId)) return;
    setLocalPassageId(passageId);
  }

  function closePassage() {
    setLocalPassageId(null);
    if (!localPassageId && inspectedPassageId) go({ ...route, passageId: null });
  }

  const viewProps = {
    dataset: atlasDataset,
    selectedEntityId,
    activeLayers,
    activeSeasonId,
    activeJourneySlug: journeySlug,
    relatedId: route.relatedId && validEntityIds.has(route.relatedId) ? route.relatedId : undefined,
    activeBranchId: branchId,
    activeViewMode: mode,
    wordQuery,
    notebookSection: section,
    firstDiscoveryActive,
    onSelectEntity: selectEntity,
    onNavigate: navigate,
    onViewMode: (nextMode: string) => go({ ...route, mode: nextMode }),
    onSelectBranch: (nextBranch: string, entityId?: string) => go({ ...route, branchId: nextBranch, entityId: entityId ?? selectedEntityId, drawerOpen: false }),
    onToggleLayer: (layer: LayerId) => go({
      ...route,
      layers: activeLayers.includes(layer) ? activeLayers.filter(item => item !== layer) : [...activeLayers, layer],
    }),
    onClearLayers: () => go({ ...route, layers: null }),
    onSelectSeason: (seasonId: string) => go({ ...route, seasonId }),
    onInspectPassage: inspectPassage,
    onCompleteFirstDiscovery: () => {
      if (gardenStudy && !mode) go({ ...route, mode: 'study' }, true);
      completeFirstDiscovery();
    },
  };

  return (
    <div className="atlas-shell" data-atlas-theme={isArrival ? 'lagoon' : PERSPECTIVE_BY_ID[perspective].theme}>
      <a href="#atlas-main" className="skip-link">Skip to main content</a>
      {isArrival ? (
        <ArrivalHero returning={mode === 'return'}
          onEnterGarden={() => navigate('garden', { entityId: 'taytu', mode: 'study' })}
          onOpenSource={() => inspectPassage('p-v1-02')}
          onOpenAbout={() => setAboutOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onFollowLink={followLink}
        />
      ) : (
        <>
          <TopNav
            subject={selectedEntity}
            clearSubjectHref={buildAtlasUrl(readingGarden
              ? { perspective, mode, layers: activeLayers, seasonId: route.seasonId }
              : { perspective, mode: perspective === 'garden' ? 'map' : undefined })}
            season={route.seasonId}
            activePerspective={perspective}
            onFollowLink={followLink}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenAbout={() => setAboutOpen(true)}
          />
          <div className="atlas-workspace">
            <main id="atlas-main" className="atlas-main" tabIndex={-1}>
              {perspective === 'garden' && <LivingGardenView {...viewProps} onOpenWholeGarden={openWholeGarden} />}
              {perspective === 'year' && <TurningYearView {...viewProps} />}
              {perspective === 'journey' && <YamJourneyView {...viewProps} onReturn={() => go({isArrival:true, perspective:'garden', mode:'return'})} />}
              {perspective === 'relations' && <WebOfRelationsView key={route.relatedId} {...viewProps} />}
              {perspective === 'words' && <WordsAndWorldsView {...viewProps} />}
              {perspective === 'notebook' && <FieldNotebookView {...viewProps} highlightedPassageId={highlightedPassageId} />}
            </main>
            <EntitySheet
              entity={selectedEntity}
              open={drawerOpen}
              dataset={atlasDataset}
              activePerspective={perspective}
              onClose={() => go({ ...route, drawerOpen: false })}
              onFollowEntity={id => {
                if (firstDiscoveryActive) completeFirstDiscovery();
                selectEntity(id);
              }}
              onNavigate={navigate}
              onInspectPassage={inspectPassage}
            />
          </div>
        </>
      )}
      <GlobalSearch
        open={searchOpen}
        dataset={atlasDataset}
        onClose={() => setSearchOpen(false)}
        onSelectEntity={(id, target) => {
          if (target) navigate(target, { entityId: id });
          else selectEntity(id);
        }}
        onSelectBook={id => navigate('notebook',{mode:id})}
        onSelectPassage={(id) => {
          if (isArrival) navigate('notebook', { passageId: id });
          else inspectPassage(id);
        }}
        onSelectJourneyStage={(slug, id) => navigate('journey', { journeySlug: slug, entityId: id })}
      />
      <PassageModal
        passage={inspectedPassage}
        dataset={atlasDataset}
        onClose={closePassage}
        onSelectEntity={id => {
          if (atlasDataset.lexicon.some(entry => entry.entityId === id)) navigate('words',{entityId:id});
          else selectEntity(id);
        }}
        onOpenInNotebook={(id) => navigate('notebook', { passageId: id, entityId:selectedEntityId })}
      />
      <AboutWorldDialog open={aboutOpen} onClose={() => setAboutOpen(false)} onOpenNotebook={() => navigate('notebook',{mode:'method'})} />
    </div>
  );
}
