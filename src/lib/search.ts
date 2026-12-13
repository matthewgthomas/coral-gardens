import MiniSearch from 'minisearch';
import type { AtlasDataset, PerspectiveId } from '../types/atlas';
import { ENTITY_TYPE_LABELS } from './labels';

export type SearchDocKind = 'entity' | 'lexicon' | 'passage' | 'journey';

export interface SearchIndexedDoc {
  id: string;
  kind: SearchDocKind;
  title: string;
  kilivila: string;
  altSpellingsText: string;
  summary: string;
  body: string;
  badge: string;
  entityId: string | null;
  passageId: string | null;
  journeySlug: string | null;
  targetPerspective: PerspectiveId;
}

export interface AtlasSearchHit {
  id: string;
  kind: SearchDocKind;
  title: string;
  kilivila: string;
  summary: string;
  badge: string;
  entityId: string | null;
  passageId: string | null;
  journeySlug: string | null;
  targetPerspective: PerspectiveId;
  score: number;
}

export interface AtlasSearchEngine {
  search: (query: string, kindFilter?: SearchDocKind | 'all') => AtlasSearchHit[];
  featured: AtlasSearchHit[];
}

export function normalizeSearch(text: string) {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().trim();
}

export function createAtlasSearch(dataset: AtlasDataset): AtlasSearchEngine {
  const docs: SearchIndexedDoc[] = [];

  for (const entity of dataset.entities) {
    docs.push({
      id: `entity:${entity.id}`,
      kind: 'entity',
      title: entity.name,
      kilivila: entity.kilivila ?? '',
      altSpellingsText: (entity.altSpellings ?? []).join(' '),
      summary: entity.summary,
      body: [
        entity.extended,
        entity.significance,
        entity.spatialContext ?? '',
        entity.uncertainties ?? '',
        entity.culturalSensitivityNote ?? '',
      ].join(' '),
      badge: ENTITY_TYPE_LABELS[entity.type] ?? 'Entity',
      entityId: entity.id,
      passageId: null,
      journeySlug: null,
      targetPerspective:
        entity.type === 'linguistic_concept'
          ? 'words'
          : entity.type === 'interpretation' || entity.type === 'period'
            ? 'notebook'
            : 'garden',
    });
  }

  for (const lex of dataset.lexicon) {
    docs.push({
      id: `lexicon:${lex.id}`,
      kind: 'lexicon',
      title: lex.term,
      kilivila: lex.term,
      altSpellingsText: lex.altSpellings.join(' '),
      summary: lex.gloss,
      body: [
        lex.contextOfUse,
        lex.untranslatabilityNote,
        lex.malinowskiInterpretation,
        lex.laterCommentary,
      ].join(' '),
      badge: 'Kilivila Lexicon',
      entityId: lex.entityId,
      passageId: null,
      journeySlug: null,
      targetPerspective: 'words',
    });
  }

  for (const passage of dataset.passages) {
    const volLabel = passage.volume ? `Vol. ${passage.volume === 1 ? 'I' : 'II'}, ` : '';
    docs.push({
      id: `passage:${passage.id}`,
      kind: 'passage',
      title: `${passage.author} (${passage.year}) — ${volLabel}${passage.chapter}`,
      kilivila: passage.indigenousTerms.join(', '),
      altSpellingsText: `${passage.sourceTitle} ${passage.pages}`,
      summary: passage.contextSummary,
      body: `${passage.excerpt} ${passage.editorialNotes}`,
      badge: `Source · ${passage.pages}`,
      entityId: null,
      passageId: passage.id,
      journeySlug: null,
      targetPerspective: 'notebook',
    });
  }

  for (const stage of dataset.journey) {
    docs.push({
      id: `journey:${stage.id}`,
      kind: 'journey',
      title: `Stage ${stage.step}: ${stage.title}`,
      kilivila: stage.kilivila,
      altSpellingsText: stage.slug,
      summary: stage.subtitle,
      body: [stage.question, ...stage.narrative, ...stage.connectedEntityIds, ...stage.inspectionPrompts.map(p => p.detail)].join(' '),
      badge: 'Journey of a Yam',
      entityId: stage.primaryEntityId,
      passageId: null,
      journeySlug: stage.slug,
      targetPerspective: 'journey',
    });
  }

  for (const bib of dataset.bibliography) {
    docs.push({
      id: `bib:${bib.id}`,
      kind: 'passage',
      title: `${bib.authors} (${bib.year}) — ${bib.title}`,
      kilivila: '',
      altSpellingsText: bib.publication,
      summary: bib.roleInAtlas,
      body: `${bib.authors} ${bib.title} ${bib.publication} ${bib.roleInAtlas}`,
      badge: 'Scholarship & Bibliography',
      entityId: null,
      passageId: null,
      journeySlug: null,
      targetPerspective: 'notebook',
    });
  }

  const miniSearch = new MiniSearch<SearchIndexedDoc>({
    fields: ['title', 'kilivila', 'altSpellingsText', 'summary', 'body', 'badge'],
    storeFields: [
      'id',
      'kind',
      'title',
      'kilivila',
      'summary',
      'badge',
      'entityId',
      'passageId',
      'journeySlug',
      'targetPerspective',
    ],
    searchOptions: {
      boost: {
        kilivila: 3.4,
        title: 2.8,
        altSpellingsText: 2.4,
        summary: 1.6,
        body: 1.0,
      },
      fuzzy: 0.2,
      prefix: true,
    },
  });

  miniSearch.addAll(docs);

  const featuredIds = [
    'entity:taytu',
    'entity:urigubu',
    'entity:bwayma',
    'entity:baleko',
    'entity:towosi',
    'entity:dala',
    'entity:context-of-situation',
    'entity:doba-womens-wealth',
  ];

  const docById = new Map(docs.map((d) => [d.id, d]));
  const featured: AtlasSearchHit[] = featuredIds
    .map((fid) => docById.get(fid))
    .filter((d): d is SearchIndexedDoc => Boolean(d))
    .map((d) => ({
      id: d.id,
      kind: d.kind,
      title: d.title,
      kilivila: d.kilivila,
      summary: d.summary,
      badge: d.badge,
      entityId: d.entityId,
      passageId: d.passageId,
      journeySlug: d.journeySlug,
      targetPerspective: d.targetPerspective,
      score: 1,
    }));

  if (featured.length === 0) {
    for (const d of docs.slice(0, 6)) {
      featured.push({
        id: d.id,
        kind: d.kind,
        title: d.title,
        kilivila: d.kilivila,
        summary: d.summary,
        badge: d.badge,
        entityId: d.entityId,
        passageId: d.passageId,
        journeySlug: d.journeySlug,
        targetPerspective: d.targetPerspective,
        score: 1,
      });
    }
  }

  return {
    featured,
    search(query: string, kindFilter: SearchDocKind | 'all' = 'all'): AtlasSearchHit[] {
      const trimmed = query.trim();
      if (!trimmed) {
        return kindFilter === 'all'
          ? featured
          : docs
              .filter((d) => d.kind === kindFilter)
              .slice(0, 10)
              .map((d) => ({
                id: d.id,
                kind: d.kind,
                title: d.title,
                kilivila: d.kilivila,
                summary: d.summary,
                badge: d.badge,
                entityId: d.entityId,
                passageId: d.passageId,
                journeySlug: d.journeySlug,
                targetPerspective: d.targetPerspective,
                score: 1,
              }));
      }

      const rawResults = miniSearch.search(trimmed, {
        filter:
          kindFilter === 'all'
            ? undefined
            : (result) => result.kind === kindFilter,
      });

      return rawResults.slice(0, 24).map((r) => ({
        id: String(r.id),
        kind: r.kind as SearchDocKind,
        title: String(r.title ?? ''),
        kilivila: String(r.kilivila ?? ''),
        summary: String(r.summary ?? ''),
        badge: String(r.badge ?? ''),
        entityId: (r.entityId as string | null) ?? null,
        passageId: (r.passageId as string | null) ?? null,
        journeySlug: (r.journeySlug as string | null) ?? null,
        targetPerspective: (r.targetPerspective as PerspectiveId) ?? 'garden',
        score: r.score,
      }));
    },
  };
}
