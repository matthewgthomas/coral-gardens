import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { atlasDataset } from './content';
import type { LayerId, PerspectiveId } from './types/atlas';
import { PERSPECTIVE_BY_ID } from './lib/labels';
import { buildAtlasUrl, parseLocation } from './lib/router';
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

const DEFAULT_LAYERS: LayerId[] = [];

export function App(): JSX.Element {
  const validEntityIds = useMemo(
    () => new Set(atlasDataset.entities.map((e) => e.id)),
    []
  );
  const entityMap = useMemo(
    () => new Map(atlasDataset.entities.map((e) => [e.id, e])),
    []
  );
  const passageMap = useMemo(
    () => new Map(atlasDataset.passages.map((p) => [p.id, p])),
    []
  );
  const validSeasonIds = useMemo(
    () => new Set(atlasDataset.calendar.map((c) => c.id)),
    []
  );

  const defaultSeasonId = useMemo(() => {
    const growing = atlasDataset.calendar.find(
      (c) => c.gardenVisualState === 'growing'
    );
    return growing?.id ?? atlasDataset.calendar[0]?.id ?? 'growing';
  }, []);

  const initialRoute = useMemo(() => {
    if (typeof window === 'undefined') {
      return parseLocation('/', '');
    }
    return parseLocation(window.location.pathname, window.location.search);
  }, []);

  const {
    discoveredEntityIds,
    firstDiscoveryCompleted,
    wholeGardenOpened,
    recordDiscovery,
    completeFirstDiscovery,
    openWholeGarden,
  } = useDiscoveryState(validEntityIds);

  const hasSeenWholeGarden = firstDiscoveryCompleted || wholeGardenOpened;

  const [isArrival, setIsArrival] = useState<boolean>(initialRoute.isArrival);
  const [perspective, setPerspective] = useState<PerspectiveId>(
    initialRoute.perspective
  );
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(
    initialRoute.entityId && validEntityIds.has(initialRoute.entityId)
      ? initialRoute.entityId
      : null
  );
  const [drawerOpen, setDrawerOpen] = useState<boolean>(
    Boolean(
      initialRoute.drawerOpen &&
        initialRoute.entityId &&
        validEntityIds.has(initialRoute.entityId)
    )
  );
  const [activeLayers, setActiveLayers] = useState<LayerId[]>(
    initialRoute.layers ?? DEFAULT_LAYERS
  );
  const [activeSeasonId, setActiveSeasonId] = useState<string>(
    initialRoute.seasonId && validSeasonIds.has(initialRoute.seasonId)
      ? initialRoute.seasonId
      : defaultSeasonId
  );
  const [activeJourneySlug, setActiveJourneySlug] = useState<string | undefined>(
    initialRoute.journeySlug
  );
  const [highlightedPassageId, setHighlightedPassageId] = useState<string | null>(
    initialRoute.passageId && passageMap.has(initialRoute.passageId)
      ? initialRoute.passageId
      : null
  );
  const [inspectedPassageId, setInspectedPassageId] = useState<string | null>(
    initialRoute.passageId &&
      initialRoute.perspective !== 'notebook' &&
      passageMap.has(initialRoute.passageId)
      ? initialRoute.passageId
      : null
  );
  const [firstDiscoveryActive, setFirstDiscoveryActive] = useState<boolean>(
    !initialRoute.isArrival &&
      initialRoute.perspective === 'garden' && !hasSeenWholeGarden &&
      !initialRoute.drawerOpen && !initialRoute.seasonId &&
      (!initialRoute.entityId || initialRoute.entityId === 'taytu')
  );

  const [searchOpen, setSearchOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const pageKey = isArrival ? 'arrival' : perspective + (activeJourneySlug ?? '');
  const previousPage = useRef(pageKey);
  useEffect(() => {
    if (previousPage.current === pageKey) return;
    previousPage.current = pageKey;
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.getElementById('atlas-main')?.focus({ preventScroll: true });
  }, [pageKey]);

  // Record initial deep-linked entity into discovery history
  useEffect(() => {
    if (selectedEntityId && validEntityIds.has(selectedEntityId)) {
      recordDiscovery(selectedEntityId, perspective);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Push browser URL without duplicate history entries
  const pushRouteUrl = useCallback(
    (next: {
      isArrival: boolean;
      perspective: PerspectiveId;
      entityId: string | null;
      drawerOpen: boolean;
      seasonId: string;
      journeySlug?: string;
      passageId?: string | null;
    }) => {
      if (typeof window === 'undefined') return;
      const nextUrl = buildAtlasUrl({
        isArrival: next.isArrival,
        perspective: next.perspective,
        entityId: next.entityId,
        drawerOpen: next.drawerOpen,
        seasonId: next.seasonId,
        defaultSeasonId,
        journeySlug: next.journeySlug,
        passageId: next.passageId,
      });
      const currentUrl = `${window.location.pathname}${window.location.search}`;
      if (nextUrl !== currentUrl) {
        window.history.pushState(null, '', nextUrl);
      }
    },
    [defaultSeasonId]
  );

  // Handle browser Back / Forward deterministically
  useEffect(() => {
    const onPopState = () => {
      const parsed = parseLocation(
        window.location.pathname,
        window.location.search
      );
      const validEnt =
        parsed.entityId && validEntityIds.has(parsed.entityId)
          ? parsed.entityId
          : null;
      setIsArrival(parsed.isArrival);
      setFirstDiscoveryActive(!parsed.isArrival && parsed.perspective === 'garden' && !hasSeenWholeGarden &&
        !parsed.drawerOpen && !parsed.seasonId && (!validEnt || validEnt === 'taytu'));
      setPerspective(parsed.perspective);
      setSelectedEntityId(validEnt);
      setDrawerOpen(Boolean(validEnt && parsed.drawerOpen));
      if (parsed.seasonId && validSeasonIds.has(parsed.seasonId)) {
        setActiveSeasonId(parsed.seasonId);
      } else if (!parsed.isArrival && parsed.perspective === 'year') {
        setActiveSeasonId(defaultSeasonId);
      }
      setActiveJourneySlug(parsed.journeySlug);
      if (parsed.layers) {
        setActiveLayers(parsed.layers);
      }
      if (parsed.passageId && passageMap.has(parsed.passageId)) {
        setHighlightedPassageId(parsed.passageId);
      } else {
        setHighlightedPassageId(null);
      }
      setInspectedPassageId(null);
    };

    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [validEntityIds, validSeasonIds, defaultSeasonId, passageMap, hasSeenWholeGarden]);

  // Global keyboard shortcuts: `/` or `Cmd/Ctrl + K` opens search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      if (e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT' ||
          target?.isContentEditable
        ) {
          return;
        }
        if (document.querySelector('dialog[open]')) {
          return;
        }
        e.preventDefault();
        setSearchOpen(true);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Keep document.title synchronized with active state
  useEffect(() => {
    if (isArrival) {
      document.title = 'Coral Gardens & Their Magic — Interactive Ethnographic Atlas';
      return;
    }
    const entity = selectedEntityId ? entityMap.get(selectedEntityId) : null;
    const pMeta = PERSPECTIVE_BY_ID[perspective];
    if (entity && drawerOpen) {
      const label = entity.kilivila
        ? `${entity.kilivila} (${entity.name})`
        : entity.name;
      document.title = `${label} · ${pMeta.title} — Coral Gardens`;
    } else {
      document.title = `${pMeta.title} — Coral Gardens & Their Magic`;
    }
  }, [isArrival, perspective, selectedEntityId, drawerOpen, entityMap]);

  const handleEnterGarden = useCallback(() => {
    setIsArrival(false);
    setPerspective('garden');
    setSelectedEntityId('taytu');
    setDrawerOpen(false);
    setFirstDiscoveryActive(!hasSeenWholeGarden);
    recordDiscovery('taytu', 'garden');
    pushRouteUrl({
      isArrival: false,
      perspective: 'garden',
      entityId: 'taytu',
      drawerOpen: false,
      seasonId: activeSeasonId,
    });
  }, [recordDiscovery, activeSeasonId, pushRouteUrl, hasSeenWholeGarden]);

  const handleReturnArrival = useCallback(() => {
    setIsArrival(true);
    setDrawerOpen(false);
    pushRouteUrl({
      isArrival: true,
      perspective: 'garden',
      entityId: null,
      drawerOpen: false,
      seasonId: activeSeasonId,
    });
  }, [activeSeasonId, pushRouteUrl]);

  const handleSelectEntity = useCallback(
    (
      entityId: string | null,
      opts?: { openDrawer?: boolean; viaRelationLabel?: string }
    ) => {
      if (!entityId) {
        setSelectedEntityId(null);
        setDrawerOpen(false);
        pushRouteUrl({
          isArrival: false,
          perspective,
          entityId: null,
          drawerOpen: false,
          seasonId: activeSeasonId,
          journeySlug: activeJourneySlug,
        });
        return;
      }

      if (!validEntityIds.has(entityId)) return;

      const nextDrawer = opts?.openDrawer ?? true;
      setIsArrival(false);
      setSelectedEntityId(entityId);
      setDrawerOpen(nextDrawer);
      recordDiscovery(entityId, perspective, opts?.viaRelationLabel);

      pushRouteUrl({
        isArrival: false,
        perspective,
        entityId,
        drawerOpen: nextDrawer,
        seasonId: activeSeasonId,
        journeySlug: activeJourneySlug,
      });
    },
    [
      validEntityIds,
      perspective,
      activeSeasonId,
      activeJourneySlug,
      recordDiscovery,
      pushRouteUrl,
    ]
  );

  const handleFollowEntityFromSheet = useCallback(
    (targetEntityId: string, viaRelationLabel?: string) => {
      if (firstDiscoveryActive) {
        completeFirstDiscovery();
        setFirstDiscoveryActive(false);
      }
      handleSelectEntity(targetEntityId, {
        openDrawer: true,
        viaRelationLabel,
      });
    },
    [firstDiscoveryActive, completeFirstDiscovery, handleSelectEntity]
  );

  const handleNavigate = useCallback(
    (
      nextPerspective: PerspectiveId,
      opts?: { entityId?: string | null; seasonId?: string; journeySlug?: string }
    ) => {
      const hasExplicitEntity = opts !== undefined && 'entityId' in opts;
      const nextEntityId = hasExplicitEntity
        ? opts?.entityId && validEntityIds.has(opts.entityId)
          ? opts.entityId
          : null
        : selectedEntityId;

      const nextSeason =
        opts?.seasonId && validSeasonIds.has(opts.seasonId)
          ? opts.seasonId
          : activeSeasonId;

      const nextJourneySlug =
        nextPerspective === 'journey'
          ? opts?.journeySlug ?? activeJourneySlug
          : undefined;

      // On narrow viewports or Guided Journey, avoid obstructing the new canvas unless explicitly opening an entity
      const keepDrawerOpen =
        Boolean(nextEntityId) &&
        (hasExplicitEntity
          ? !['journey', 'relations', 'words'].includes(nextPerspective)
          : drawerOpen && !['journey', 'relations', 'words'].includes(nextPerspective));

      setIsArrival(false);
      setPerspective(nextPerspective);
      setHighlightedPassageId(null);
      if (nextPerspective === 'garden') setFirstDiscoveryActive(false);
      setSelectedEntityId(nextEntityId);
      setDrawerOpen(keepDrawerOpen);
      setActiveSeasonId(nextSeason);
      setActiveJourneySlug(nextJourneySlug);

      if (nextEntityId) {
        recordDiscovery(nextEntityId, nextPerspective);
      }

      pushRouteUrl({
        isArrival: false,
        perspective: nextPerspective,
        entityId: nextEntityId,
        drawerOpen: keepDrawerOpen,
        seasonId: nextSeason,
        journeySlug: nextJourneySlug,
      });
    },
    [
      validEntityIds,
      validSeasonIds,
      selectedEntityId,
      activeSeasonId,
      activeJourneySlug,
      drawerOpen,
      recordDiscovery,
      pushRouteUrl,
    ]
  );

  const handleToggleLayer = useCallback((layer: LayerId) => {
    setActiveLayers((prev) =>
      prev.includes(layer) ? prev.filter((l) => l !== layer) : [...prev, layer]
    );
  }, []);

  const handleSelectSeason = useCallback(
    (seasonId: string) => {
      if (!validSeasonIds.has(seasonId)) return;
      setActiveSeasonId(seasonId);
      pushRouteUrl({
        isArrival: false,
        perspective,
        entityId: selectedEntityId,
        drawerOpen,
        seasonId,
        journeySlug: activeJourneySlug,
      });
    },
    [
      validSeasonIds,
      perspective,
      selectedEntityId,
      drawerOpen,
      activeJourneySlug,
      pushRouteUrl,
    ]
  );

  const handleInspectPassage = useCallback(
    (passageId: string) => {
      if (!passageMap.has(passageId)) return;
      setHighlightedPassageId(passageId);
      setInspectedPassageId(passageId);
    },
    [passageMap]
  );

  const handleCompleteFirstDiscovery = useCallback(() => {
    completeFirstDiscovery();
    setFirstDiscoveryActive(false);
  }, [completeFirstDiscovery]);

  const activeTheme = isArrival
    ? 'lagoon'
    : PERSPECTIVE_BY_ID[perspective].theme;

  const selectedEntity = selectedEntityId
    ? entityMap.get(selectedEntityId) ?? null
    : null;
  const inspectedPassage = inspectedPassageId
    ? passageMap.get(inspectedPassageId) ?? null
    : null;

  const viewProps = {
    dataset: atlasDataset,
    selectedEntityId,
    activeLayers,
    activeSeasonId,
    activeJourneySlug,
    discoveredEntityIds,
    firstDiscoveryActive,
    onSelectEntity: handleSelectEntity,
    onNavigate: handleNavigate,
    onToggleLayer: handleToggleLayer,
    onSelectSeason: handleSelectSeason,
    onInspectPassage: handleInspectPassage,
    onCompleteFirstDiscovery: handleCompleteFirstDiscovery,
  };

  return (
    <div className="atlas-shell" data-atlas-theme={activeTheme}>
      <a href="#atlas-main" className="skip-link">
        Skip to main content
      </a>

      {isArrival ? (
        <ArrivalHero
          onEnterGarden={handleEnterGarden}
          onOpenSource={() => handleInspectPassage('p-v1-02')}
          onOpenAbout={() => setAboutOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onSelectPerspective={(p) => handleNavigate(p)}
        />
      ) : (
        <>
          <TopNav
            activePerspective={perspective}
            onSelectPerspective={(p) => handleNavigate(p)}
            onReturnArrival={handleReturnArrival}
            onOpenSearch={() => setSearchOpen(true)}
            onOpenAbout={() => setAboutOpen(true)}
          />

          <div className="atlas-workspace">
            <main id="atlas-main" className="atlas-main" tabIndex={-1}>
              {perspective === 'garden' && (
                <LivingGardenView {...viewProps} onOpenWholeGarden={openWholeGarden} />
              )}
              {perspective === 'year' && <TurningYearView {...viewProps} />}
              {perspective === 'journey' && <YamJourneyView {...viewProps} />}
              {perspective === 'relations' && <WebOfRelationsView {...viewProps} />}
              {perspective === 'words' && <WordsAndWorldsView {...viewProps} />}
              {perspective === 'notebook' && (
                <FieldNotebookView
                  {...viewProps}
                  highlightedPassageId={highlightedPassageId}
                />
              )}
            </main>

            <EntitySheet
              entity={selectedEntity}
              open={drawerOpen && Boolean(selectedEntity)}
              dataset={atlasDataset}
              activePerspective={perspective}
              onClose={() => {
                setDrawerOpen(false);
                pushRouteUrl({
                  isArrival: false,
                  perspective,
                  entityId: selectedEntityId,
                  drawerOpen: false,
                  seasonId: activeSeasonId,
                  journeySlug: activeJourneySlug,
                });
              }}
              onFollowEntity={handleFollowEntityFromSheet}
              onNavigate={handleNavigate}
              onInspectPassage={handleInspectPassage}
            />
          </div>


        </>
      )}

      <GlobalSearch
        open={searchOpen}
        dataset={atlasDataset}
        onClose={() => setSearchOpen(false)}
        onSelectEntity={(entId, targetPerspective) => {
          if (targetPerspective) {
            handleNavigate(targetPerspective, { entityId: entId });
            setDrawerOpen(true);
          } else {
            if (isArrival) {
              setIsArrival(false);
              setPerspective('garden');
            }
            handleSelectEntity(entId, { openDrawer: true });
          }
        }}
        onSelectPassage={(pid) => {
          if (isArrival) {
            setIsArrival(false);
            setPerspective('notebook');
            setHighlightedPassageId(pid);
            pushRouteUrl({
              isArrival: false,
              perspective: 'notebook',
              entityId: null,
              drawerOpen: false,
              seasonId: activeSeasonId,
              passageId: pid,
            });
          } else {
            handleInspectPassage(pid);
          }
        }}
        onSelectJourneyStage={(slug, entId) => {
          handleNavigate('journey', {
            journeySlug: slug,
            entityId: entId,
          });
        }}
      />

      <PassageModal
        passage={inspectedPassage}
        dataset={atlasDataset}
        onClose={() => setInspectedPassageId(null)}
        onSelectEntity={(entId) =>
          handleSelectEntity(entId, { openDrawer: true })
        }
        onOpenInNotebook={(pid) => {
          setHighlightedPassageId(pid);
          setIsArrival(false);
          setPerspective('notebook');
          pushRouteUrl({
            isArrival: false,
            perspective: 'notebook',
            entityId: selectedEntityId,
            drawerOpen,
            seasonId: activeSeasonId,
            passageId: pid,
          });
        }}
      />

      <AboutWorldDialog
        open={aboutOpen}
        onClose={() => setAboutOpen(false)}
        onOpenNotebook={() => handleNavigate('notebook')}
      />
    </div>
  );
}
