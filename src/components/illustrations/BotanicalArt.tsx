import { useId, type JSX } from 'react';
import type { IllustrationKey } from '../../types/atlas';
import {
  renderCropsAndLandPlate,
  type CropsAndLandKey,
  type PlateRenderContext,
} from './platesCropsAndLand';
import {
  renderArchitectureAndSocietyPlate,
  type ArchitectureAndSocietyKey,
} from './platesArchitectureAndSociety';
import './BotanicalArt.css';

export const ILLUSTRATION_METADATA: Record<
  IllustrationKey,
  { title: string; kilivila: string; specimenCode: string }
> = {
  taytu: {
    title: 'Staple small yam (Dioscorea esculenta) climbing kavatam stake',
    kilivila: 'taytu',
    specimenCode: 'PL. I',
  },
  kuvi: {
    title: 'Large ceremonial yam (Dioscorea alata) in coral soil pocket',
    kilivila: 'kuvi',
    specimenCode: 'PL. II',
  },
  uri: {
    title: 'Taro (Colocasia esculenta) peltate leaves and ringed corm',
    kilivila: 'uri',
    specimenCode: 'PL. III',
  },
  yagogu: {
    title: 'Selected seed yams sprouting apical shoot on palm-frond mat',
    kilivila: 'yagogu',
    specimenCode: 'PL. IV',
  },
  bwayma: {
    title: 'Elevated round-log yam storehouse displaying stacked harvest',
    kilivila: 'bwayma',
    specimenCode: 'PL. V',
  },
  kalimomyo: {
    title: 'Conical latticework yam harvest bower in the garden',
    kilivila: 'kalimomyo',
    specimenCode: 'PL. VI',
  },
  kamkokola: {
    title: 'Monumental corner post and slanted prism poles at plot boundary',
    kilivila: 'kamkokola',
    specimenCode: 'PL. VII',
  },
  kavatam: {
    title: 'Tall hardwood yam vine support pole beside prepared mound',
    kilivila: 'kavatam',
    specimenCode: 'PL. VIII',
  },
  dayma: {
    title: 'Fire-hardened wooden digging stick turning garden soil',
    kilivila: 'dayma',
    specimenCode: 'PL. IX',
  },
  kema: {
    title: 'Elbow-hafted axe and adze bound with functional rattan lashing',
    kilivila: 'kema',
    specimenCode: 'PL. X',
  },
  kali: {
    title: 'Horizontal log garden fence bound between paired stakes with stile',
    kilivila: 'kali',
    specimenCode: 'PL. XI',
  },
  rayboag: {
    title: 'Elevated coral limestone coastal ridge with humus pocket and reef',
    kilivila: 'rayboag',
    specimenCode: 'PL. XII',
  },
  kaboma: {
    title: 'Sacred uncut grove with banyan aerial roots and dense canopy',
    kilivila: 'kaboma',
    specimenCode: 'PL. XIII',
  },
  baleko: {
    title: 'Subdivided garden plot with tula grid poles and boundary stone heaps',
    kilivila: 'baleko',
    specimenCode: 'PL. XIV',
  },
  towosi: {
    title: 'Documented implements of the garden magician: staff and herb bundle',
    kilivila: 'towosi',
    specimenCode: 'PL. XV',
  },
  urigubu: {
    title: 'Annual harvest yam gift moving in peta baskets to sister household',
    kilivila: 'urigubu',
    specimenCode: 'PL. XVI',
  },
  kayaku: {
    title: 'Pre-season garden council on the circular baku with plot tallies',
    kilivila: 'kayaku',
    specimenCode: 'PL. XVII',
  },
  vilamalia: {
    title: 'Prosperity rite anchor stones beneath stacked tubers in yam house',
    kilivila: 'vilamalia',
    specimenCode: 'PL. XVIII',
  },
  milamala: {
    title: 'Harvest moon festival and ceremonial food display on the baku',
    kilivila: 'milamala',
    specimenCode: 'PL. XIX',
  },
  dala: {
    title: 'Matrilineal sub-clan root continuity emerging from limestone locus',
    kilivila: 'dala',
    specimenCode: 'PL. XX',
  },
  peta: {
    title: 'Plaited palm-frond harvest carrying basket filled with yams',
    kilivila: 'peta',
    specimenCode: 'PL. XXI',
  },
  baku: {
    title: 'Concentric village plan of Omarakana with central plaza and yam houses',
    kilivila: 'baku',
    specimenCode: 'PL. XXII',
  },
};

const CROPS_AND_LAND_SET = new Set<CropsAndLandKey>([
  'taytu',
  'kuvi',
  'uri',
  'yagogu',
  'kavatam',
  'dayma',
  'kema',
  'kali',
  'rayboag',
  'kaboma',
  'baleko',
]);

const PALETTE: PlateRenderContext = {
  ink: '#231C17',
  inkSoft: '#5A483C',
  earth: '#795648',
  green: '#527B50',
  leaf: '#B6CB87',
  coral: '#DD826D',
  turquoise: '#54B9B2',
  gold: '#E8C879',
  indigo: '#242C4B',
  lagoon: '#102E32',
  paper: '#F5EFE1',
};

export function BotanicalArt({
  name,
  className,
  size = 120,
}: {
  name: IllustrationKey;
  className?: string;
  size?: number;
}): JSX.Element {
  const uid = useId().replace(/:/g, '');
  const paperGradId = `cg-paper-${uid}`;
  const clipId = `cg-plate-clip-${uid}`;
  const meta = ILLUSTRATION_METADATA[name] ?? ILLUSTRATION_METADATA.taytu;
  const isCropsPlate = CROPS_AND_LAND_SET.has(name as CropsAndLandKey);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 160 160"
      role="img"
      aria-label={`Illustrative botanical plate (${meta.kilivila}): ${meta.title}`}
      focusable="false"
      className={className ? `cg-botanical-art ${className}` : 'cg-botanical-art'}
    >
      <defs>
        <radialGradient id={paperGradId} cx="48%" cy="42%" r="65%">
          <stop offset="0%" stopColor="#F8F3E7" />
          <stop offset="72%" stopColor="#F1E9D6" />
          <stop offset="100%" stopColor="#E4D8BF" />
        </radialGradient>
        <clipPath id={clipId}>
          <rect x="8" y="8" width="144" height="144" rx="14" />
        </clipPath>
      </defs>

      {/* Warm limestone copperplate specimen ground */}
      <rect
        x="6"
        y="6"
        width="148"
        height="148"
        rx="15"
        fill={`url(#${paperGradId})`}
        stroke="#795648"
        strokeOpacity="0.42"
        strokeWidth="1.2"
      />
      {/* Fine inner copperplate engraving plate border */}
      <rect
        x="11"
        y="11"
        width="138"
        height="138"
        rx="11"
        fill="none"
        stroke="#795648"
        strokeOpacity="0.24"
        strokeWidth="0.75"
      />
      {/* Subtle botanical registration corner ticks */}
      <path
        d="M 16 23 L 16 16 L 23 16 M 137 16 L 144 16 L 144 23 M 16 137 L 16 144 L 23 144 M 137 144 L 144 144 L 144 137"
        fill="none"
        stroke="#795648"
        strokeOpacity="0.45"
        strokeWidth="0.85"
      />

      {/* Plate artwork */}
      <g clipPath={`url(#${clipId})`}>
        {isCropsPlate
          ? renderCropsAndLandPlate(name as CropsAndLandKey, PALETTE)
          : renderArchitectureAndSocietyPlate(
              name as ArchitectureAndSocietyKey,
              PALETTE
            )}
      </g>

      {/* Specimen plate index whisper when rendered at medium/large size */}
      {size >= 92 && (
        <g aria-hidden="true">
          <text
            x="22"
            y="24"
            fill="#6C5344"
            fontSize="7.5"
            fontFamily="'DM Sans', system-ui, sans-serif"
            letterSpacing="0.08em"
            opacity="0.72"
          >
            {meta.specimenCode}
          </text>
          <text
            x="138"
            y="144"
            textAnchor="end"
            fill="#4B382C"
            fontSize="8.5"
            fontStyle="italic"
            fontFamily="'Fraunces', Georgia, serif"
            opacity="0.78"
          >
            {meta.kilivila}
          </text>
        </g>
      )}
    </svg>
  );
}
