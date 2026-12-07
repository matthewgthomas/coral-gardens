import { useId, type JSX } from 'react';
import gardenPanorama from '../../assets/garden-panorama.webp';
import harvestPlots from '../../assets/garden-plots-harvest.webp';
import plantingPlots from '../../assets/garden-plots-planting.webp';
import restingPlots from '../../assets/garden-plots-resting.webp';
import type { GardenVisualState } from '../../types/atlas';

interface GardenIllustratedLandscapeProps {
  season: GardenVisualState;
}

const PLOT_ART: Record<GardenVisualState, string | null> = {
  clearing: restingPlots,
  planting: plantingPlots,
  growing: null,
  harvest: harvestPlots,
  storage_festive: restingPlots,
};

// Each seasonal WebP covers pixels (464, 208) to (1040, 808) of the 1536 × 1024 panorama.
const PLOT_BOUNDS = { x: 313, y: 120, width: 389, height: 436 };

export function GardenIllustratedLandscape({ season }: GardenIllustratedLandscapeProps): JSX.Element {
  const id = useId().replace(/:/g, '');
  const plotArtwork = PLOT_ART[season];
  const plotMask = `${id}-plots`;
  const plotFeather = `${id}-feather`;
  const villageLight = `${id}-village-light`;

  return (
    <g className="cg-base-landscape" data-season={season} aria-hidden="true" pointerEvents="none">
      {/* Register the painted enclosure and village with the atlas's existing map coordinates. */}
      <image
        href={gardenPanorama}
        x="0"
        y="-31"
        width="1036"
        height="744"
        preserveAspectRatio="none"
      />

      {plotArtwork && (
        <>
          <defs>
            <filter id={plotFeather}>
              <feGaussianBlur stdDeviation="4" />
            </filter>
            <mask id={plotMask} maskUnits="userSpaceOnUse" {...PLOT_BOUNDS}>
              <rect x="320" y="127" width="375" height="422" rx="10" fill="white" filter={`url(#${plotFeather})`} />
            </mask>
          </defs>
          <image href={plotArtwork} {...PLOT_BOUNDS} preserveAspectRatio="none" mask={`url(#${plotMask})`} />
        </>
      )}

      {season === 'clearing' && (
        <g fill="none" stroke="#eee5cf" strokeLinecap="round">
          <path d="M 412 261 C 399 249 424 237 415 225 S 401 206 416 191" strokeWidth="7" opacity="0.28" />
          <path d="M 415 259 C 405 245 429 236 421 223 S 410 206 421 194" strokeWidth="3" opacity="0.54" />
          <path d="M 603 349 C 589 330 608 321 603 307 S 592 294 599 277" strokeWidth="6" opacity="0.28" />
          <path d="M 606 349 C 596 333 614 321 609 306 S 600 291 604 283" strokeWidth="2.5" opacity="0.53" />
        </g>
      )}

      {season === 'storage_festive' && (
        <>
          <defs>
            <radialGradient id={villageLight}>
              <stop stopColor="#ffcd71" stopOpacity="0.58" />
              <stop offset="1" stopColor="#ffcd71" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="1000" height="680" fill="#203251" opacity="0.53" style={{ mixBlendMode: 'multiply' }} />
          <ellipse cx="849" cy="359" rx="117" ry="159" fill={`url(#${villageLight})`} />
        </>
      )}
    </g>
  );
}
