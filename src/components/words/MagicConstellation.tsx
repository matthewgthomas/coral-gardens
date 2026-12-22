import type { CSSProperties } from 'react';
import { MAGIC_CONSTELLATION_LINKS, MAGIC_CONSTELLATION_NODES as topics, type MagicConstellationNode } from './wordsData';
import './MagicConstellation.css';

const byId = new Map(topics.map(topic => [topic.id, topic]));

const links = MAGIC_CONSTELLATION_LINKS.map(([from, to, curve]) => {
  const a = byId.get(from)!;
  const b = byId.get(to)!;
  return { a, b, d: `M${a.x} ${a.y} ${curve} ${b.x} ${b.y}` };
});

const stars = topics.map((topic: MagicConstellationNode) => {
  const neighbours = links.flatMap(({ a, b }) =>
    a.id === topic.id ? [b.kilivila] : b.id === topic.id ? [a.kilivila] : []);
  return { ...topic, description: `${topic.title}. Connected to ${neighbours.join(', ')}.` };
});

function Vine() {
  return (
    <svg className="magic-vine" viewBox="0 0 92 56" fill="none" stroke="currentColor"
      strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M43 54Q45 36 61 19C74 5 55 1 50 10C46 18 57 20 57 13Q57 10 55 11M45 45Q40 35 28 30" />
      <path fill="currentColor" fillOpacity=".16" d="M61 19C57 9 69 4 84 6C81 16 84 24 77 30C69 37 58 32 61 19ZM28 30C34 18 18 17 6 12C11 23 7 38 18 42C26 45 32 39 28 30Z" />
      <path d="M61 19Q74 16 84 6M61 19Q65 12 74 9M61 19Q74 21 79 15M61 19Q69 27 76 24M61 19Q64 29 68 31M28 30Q14 23 6 12M28 30Q23 22 16 20M28 30Q18 31 13 25M28 30Q20 36 15 33M28 30Q26 38 21 39" />
    </svg>
  );
}

function Star() {
  return (
    <svg className="magic-star" viewBox="-24 -24 48 48" aria-hidden="true">
      <circle className="magic-orbit" r="22" />
      <circle r="16" fill="#08273a" stroke="currentColor" />
      <path fill="currentColor" d="M0-14C1-3 2-2 12 0C2 2 1 3 0 14C-1 3-2 2-12 0C-2-2-1-3 0-14" />
      <path stroke="currentColor" d="M-8-8l3 3m10 10 3 3M-8 8l3-3m10-10 3-3" />
    </svg>
  );
}

interface MagicConstellationProps {
  active: MagicConstellationNode;
  detailsId: string;
  onChoose: (entityId: string) => void;
}

export function MagicConstellation({ active, detailsId, onChoose }: MagicConstellationProps) {
  return (
    <div className="magic-plate" role="group" aria-label="Topics in garden magic">
      <div className="magic-sky">
        <svg className="magic-threads" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {links.map(({ a, b, d }) => (
            <path key={a.id + b.id} d={d} vectorEffect="non-scaling-stroke"
              data-lit={a.id === active.id || b.id === active.id} />
          ))}
        </svg>
        {stars.map((topic) => {
          const centre = topic.id === 'mc-megwa';
          return (
            <button key={topic.id} type="button" className="magic-topic"
              data-position={centre ? 'centre' : topic.y < 50 ? 'above' : 'below'}
              style={{ left: `${topic.x}%`, top: `${topic.y}%`, '--accent': topic.accent } as CSSProperties}
              aria-label={topic.kilivila} aria-pressed={active.id === topic.id}
              aria-description={topic.description}
              aria-controls={detailsId} onClick={() => onChoose(topic.entityId)}>
              {centre ? <Vine /> : <Star />}
              <span className="magic-label">{topic.shortLabel ?? topic.kilivila}</span>
              <span className="magic-caption">{topic.caption}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
