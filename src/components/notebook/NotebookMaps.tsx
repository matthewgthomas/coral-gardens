import { useRef, useState } from 'react';
import shores from '../../assets/maps/trobriands.json';
import world from '../../assets/maps/world.svg';
import papua from '../../assets/maps/papua.svg';
import './NotebookMaps.css';

const senft = 'https://pure.mpg.de/rest/items/item_60923_3/component/file_60924/content';

type Island = Exclude<keyof typeof shores, 'islets'>;
type Place = {
  name: string;
  island: Island;
  village?: boolean;
  point: [number, number];
  leader: [number, number];
  label: [number, number];
  note: string;
} & ({ passage: string } | { page: number });

// A detail from the same chart links the paired readings to the full map.
export function NotebookMapDetail() {
  const village = places.find(place => place.name === 'Omarakana')!;
  return <svg aria-hidden="true" className="nb-chart" viewBox="65 12 650 318">
    <g stroke="currentColor" strokeWidth="1.5" opacity=".45">
      <path d="M110 88H695 M110 210H695 M215 30V305 M425 30V305 M635 30V305" strokeDasharray="5 7" />
      <path d="M155 36V160 M125 106H185" />
      <path d="M155 44L141 109L155 97L169 109Z" fill="currentColor"/>
    </g>
    <g stroke="currentColor" strokeWidth="2.5" fill="#ddce9e">
      {Object.entries(shores).map(([island,d]) => <path key={island} d={d}/>)}
    </g>
    <path d={`M${village.point} L462 136 H690`} fill="none" stroke="#984526" strokeWidth="3"/>
    <circle cx={village.point[0]} cy={village.point[1]} r="9" fill="#984526" />
    <text x="470" y="113" fill="currentColor" fontFamily="var(--font-display)" fontStyle="italic" fontSize="44">{village.name}</text>
  </svg>;
}

// Points and type positions are in the local chart's 720 × 610 coordinate system.
const places: Place[] = [
  {
    name: 'Kiriwina', island: 'kiriwina', point: [352, 173], leader: [424, 110], label: [468, 77],
    note: 'Kiriwina, the largest island, lies between Kaile’una and Kitava. Malinowski studied yam gardening at Omarakana in northern Kiriwina.',
    passage: 'p-v1-03',
  },
  {
    name: 'Omarakana', island: 'kiriwina', village: true, point: [392, 189], leader: [450, 202], label: [551, 208],
    note: 'In northern Kiriwina, Malinowski drew a plan of Omarakana. Yam storehouses lined the central clearing, with family houses in a second ring behind them.',
    passage: 'p-v1-04',
  },
  {
    name: 'Sinaketa', island: 'kiriwina', village: true, point: [383, 377], leader: [303, 381], label: [223, 382],
    note: 'Sinaketa faces the lagoon in southern Kiriwina. Malinowski described how fishing and voyages shaped the time people could spend in their gardens here.',
    passage: 'p-v1-15',
  },
  {
    name: 'Vakuta', island: 'vakuta', point: [463, 538], leader: [513, 519], label: [590, 514],
    note: 'A narrow channel separates Vakuta from Kiriwina’s southern tip. Malinowski compared the gardening rites he recorded here with those at Omarakana.',
    passage: 'p-v1-22',
  },
  {
    name: 'Kitava', island: 'kitava', point: [600, 326], leader: [600, 380], label: [600, 411],
    note: 'Kitava lies east of Kiriwina across open water. A coral ridge rises about 30 metres in the centre of the island, well above most of the archipelago.',
    page: 2,
  },
  {
    name: 'Kaile’una', island: 'kaileuna', point: [257, 232], leader: [201, 211], label: [107, 215],
    note: 'Kaile’una lies west of Kiriwina. In 2004, six men in the village of Tauwema helped linguist Gunter Senft record local names for gardens, wells and passages through the reef.',
    page: 1,
  },
  {
    name: 'Tuma', island: 'tuma', point: [183, 89], leader: [147, 103], label: [87, 107],
    note: 'Tuma lies northwest of Kiriwina. In accounts Malinowski recorded on Kiriwina, ancestral spirits travelled from Tuma to visit their home villages after the harvest.',
    passage: 'p-1916-baloma',
  },
];

function IslandChart({ selected, select }: { selected: Place; select: (place: Place) => void }) {
  return <figure className="island-chart">
    <div className="island-sheet" role="group" aria-label="Islands and villages of the Trobriands" aria-describedby="chart-description">
      <p className="sr-only" id="chart-description">
        Kiriwina lies between Kaile’una to the west and Kitava to the east. Tuma is northwest and Vakuta is just south.
        Select a name to read its note.
      </p>
      <svg viewBox="0 0 720 610" aria-hidden="true">
        <defs>
          <linearGradient id="lagoon-wash" x2=".8" y2="1">
            <stop stopColor="#b4d6d4"/><stop offset=".47" stopColor="#d3e9e0"/><stop offset="1" stopColor="#a9cece"/>
          </linearGradient>
          <pattern id="island-hatching" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <path d="M0 0V5" stroke="#324d39" strokeWidth="1.3" opacity=".45"/>
          </pattern>
          <filter id="chart-grain">
            <feTurbulence type="fractalNoise" baseFrequency=".45" numOctaves="3" stitchTiles="stitch"/>
            <feColorMatrix type="saturate" values="0"/>
          </filter>
          <path id="island-shores" d={places.filter(p => !p.village).map(p => shores[p.island]).join('')}/>
        </defs>
        <rect width="720" height="610" fill="url(#lagoon-wash)"/>
        <g fill="none" stroke="#426d70" strokeWidth=".8" opacity=".44">
          <path d="M82 0V610M303 0V610M524 0V610M0 171H720M0 394H720" strokeDasharray="2 5"/>
          <rect x="9" y="9" width="702" height="592"/>
        </g>
        <g className="chart-coordinates" textAnchor="middle">
          <text x="82" y="32">150°45′ E</text><text x="303" y="32">151° E</text><text x="524" y="32">151°15′ E</text>
          <text x="47" y="165">8°30′ S</text><text x="47" y="388">8°45′ S</text>
        </g>
        <g strokeLinejoin="round">
          <path d={shores.islets} stroke="#f6f3d6" strokeWidth="4"/>
          <path d={shores.islets} fill="#a3b777" stroke="#385b45" strokeWidth="1.4"/>
          <use href="#island-shores" stroke="#f8f6d6" strokeWidth="26" opacity=".28"/>
          <use href="#island-shores" stroke="#5da99e" strokeWidth="15" opacity=".4"/>
          <use href="#island-shores" stroke="#f6f3d6" strokeWidth="8" opacity=".95"/>
          <use href="#island-shores" fill="#a3b777" stroke="#385b45" strokeWidth="1.7"/>
          <path d={shores[selected.island]} fill="#eab376" stroke="#923e20" strokeWidth="2.5"/>
          <use href="#island-shores" fill="url(#island-hatching)"/>
        </g>
        <rect width="720" height="610" filter="url(#chart-grain)" opacity=".32" style={{mixBlendMode:'multiply'}}/>
        <text className="chart-sea" x="100" y="473" transform="rotate(8 100 473)">Solomon Sea</text>
        <g transform="translate(643 88)" stroke="#274b48" fill="#274b48">
          <text y="-41" stroke="none" textAnchor="middle" fontSize="20">N</text>
          <circle r="22" fill="none"/><circle r="25" fill="none" strokeDasharray="1 3"/>
          <path d="M-17 -17L17 17M-17 17L17 -17"/>
          <path d="M0 -35L6 -6L32 0L6 6L0 35L-6 6L-32 0L-6 -6Z" fill="#f2f0d7"/>
          <path d="M0 0V-35L6 -6ZM0 0H32L6 6ZM0 0V35L-6 6ZM0 0H-32L-6 -6Z"/>
        </g>
        <g transform="translate(48 547)" fill="#244a49">
          <rect width="80.4" height="7" stroke="#244a49" fill="#faf9e9"/><rect width="40.2" height="7"/>
          <text x="40" y="-9" textAnchor="middle" className="chart-scale">10 km</text>
        </g>
        {places.map(place => {
          const [x,y] = place.point;
          return <g key={place.name} className="chart-mark" data-selected={place === selected} onClick={() => select(place)}>
            {place.village ? <circle cx={x} cy={y} r="20" fill="transparent"/> : <path d={shores[place.island]} fill="transparent"/>}
            <path d={`M${x} ${y}L${place.leader}`} fill="none" stroke="currentColor" strokeWidth="1.6"/>
            {place === selected && <circle cx={x} cy={y} r="12" fill="none" stroke="currentColor" strokeWidth="2"/>}
            <circle cx={x} cy={y} r={place.village ? 5 : 6.5} fill="currentColor" stroke="#fffced" strokeWidth="2"/>
          </g>;
        })}
      </svg>
      {places.map(place => <button key={place.name} className="chart-name" data-village={place.village}
        style={{ left: place.label[0] / 720 * 100 + '%', top: place.label[1] / 610 * 100 + '%' }}
        aria-pressed={place === selected} aria-controls="place-note" onClick={() => select(place)}>
        {place.name}
      </button>)}
    </div>
    <figcaption>Select a place to read its note.</figcaption>
  </figure>;
}

function Locator() {
  const [regional, setRegional] = useState(false);
  return <div className="map-locator">
    <svg viewBox="0 0 500 250" role="img" aria-label={regional
      ? 'The Trobriand Islands off the eastern end of mainland Papua New Guinea, north of Australia'
      : 'World map locating the Trobriands in the southwest Pacific, just south of the equator and northeast of Australia'}>
      <image width="500" height="250" href={regional ? papua : world}/>
      {regional ? <>
        <text x="225" y="76">Papua</text><text x="225" y="96">New Guinea</text>
        <text x="79" y="56">Indonesia</text><text x="153" y="229">Australia</text>
        <text x="411" y="175">Solomon Islands</text>
        <text className="locator-target" x="351" y="53">Trobriands</text>
      </> : <>
        <text x="151" y="62">Asia</text><text x="221" y="187">Australia</text>
        <text x="68" y="106">Africa</text><text x="372" y="52">N. America</text>
        <text className="locator-target" x="294" y="109">Trobriands</text>
      </>}
    </svg>
    <div role="group" aria-label="Locator map scale" className="atlas-study__actions">
      <button className="atlas-study__tab" aria-pressed={!regional} onClick={() => setRegional(false)}>World</button>
      <button className="atlas-study__tab" aria-pressed={regional} onClick={() => setRegional(true)}>Papua New Guinea</button>
    </div>
  </div>;
}

export function NotebookMaps({ onInspectPassage }: { onInspectPassage: (id: string) => void }) {
  const [name, setName] = useState('Kiriwina');
  const selected = places.find(place => place.name === name) ?? places[0];
  const note = useRef<HTMLElement>(null);
  function select(place: Place) {
    setName(place.name);
    requestAnimationFrame(() => note.current?.scrollIntoView({ block: 'nearest' }));
  }
  return <section className="notebook-maps" aria-labelledby="map-title">
    <header>
      <h2 id="map-title">The Trobriand Islands</h2>
      <p>The Trobriands lie northeast of Australia in the southwest Pacific. They form part of Papua New Guinea’s Milne Bay Province.</p>
    </header>
    <IslandChart selected={selected} select={select}/>
    <article ref={note} id="place-note" aria-live="polite" aria-atomic="true">
      <h3>{selected.name}</h3>
      <p>{selected.note}</p>
      {'passage' in selected ? <button className="source-link" onClick={() => onInspectPassage(selected.passage)}>Read the source note</button>
        : <a className="source-link" href={senft + '#page=' + selected.page} target="_blank" rel="noreferrer">Read Senft’s study (PDF)</a>}
    </article>
    <Locator/>
    <details className="map-sources">
      <summary>Map sources and scale</summary>
      <p>The island chart shows selected places on modern coastlines. Village markers are approximate. The scale bar applies to the island chart only.</p>
      <p>Coastlines adapted from the Papua New Guinea National Statistics Office and OCHA ROAP, 2019, via <a href="https://www.geoboundaries.org/api/current/gbOpen/PNG/ADM1/">geoBoundaries</a> (<a href="https://creativecommons.org/licenses/by/3.0/igo/">CC BY 3.0 IGO</a>). The world and regional maps use <a href="https://www.naturalearthdata.com/">Natural Earth</a> land outlines.</p>
      <p>For island names and geography, see <a href="https://ehrafworldcultures.yale.edu/cultures/ol06/summary">eHRAF’s Trobriands overview</a> and <a href={senft}>Gunter Senft’s study of place names on Kaile’una (PDF)</a>.</p>
    </details>
  </section>;
}
