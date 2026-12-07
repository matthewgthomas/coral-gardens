import type { PerspectiveId } from '../../types/atlas';
import { PERSPECTIVES } from '../../lib/labels';

export interface ArrivalHeroProps {
  onEnterGarden: () => void;
  onOpenAbout: () => void;
  onOpenSearch: () => void;
  onSelectPerspective: (perspective: PerspectiveId) => void;
}

export function ArrivalHero({
  onEnterGarden,
  onOpenAbout,
  onOpenSearch,
  onSelectPerspective,
}: ArrivalHeroProps): JSX.Element {
  return (
    <div className="arrival-hero">
      {/* Full-screen illustrated coral-atoll-to-Omarakana panorama */}
      <div className="arrival-hero__panorama-wrap" aria-hidden="true">
        <svg
          className="arrival-hero__panorama-svg"
          viewBox="0 0 1440 900"
          preserveAspectRatio="xMidYMid slice"
        >
          <defs>
            <linearGradient id="arr-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#091C1F" />
              <stop offset="48%" stopColor="#102E32" />
              <stop offset="100%" stopColor="#174247" />
            </linearGradient>
            <linearGradient id="arr-lagoon" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#165E63" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#54B9B2" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#102E32" stopOpacity="0.95" />
            </linearGradient>
            <linearGradient id="arr-soil" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#4A362D" />
              <stop offset="55%" stopColor="#63463A" />
              <stop offset="100%" stopColor="#3B2B24" />
            </linearGradient>
            <radialGradient id="arr-glow" cx="68%" cy="54%" r="42%">
              <stop offset="0%" stopColor="#E8C879" stopOpacity="0.22" />
              <stop offset="60%" stopColor="#54B9B2" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#102E32" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Sky & atmospheric glow */}
          <rect width="1440" height="900" fill="url(#arr-sky)" />
          <rect width="1440" height="900" fill="url(#arr-glow)" />

          {/* Fine cartographic horizon arcs */}
          <g stroke="#54B9B2" strokeOpacity="0.12" fill="none" strokeWidth="1">
            <path d="M0 240 Q 720 190 1440 250" />
            <path d="M0 280 Q 720 225 1440 290" />
            <circle cx="1050" cy="210" r="140" strokeDasharray="3 6" />
            <circle cx="1050" cy="210" r="220" strokeDasharray="2 8" />
          </g>

          {/* Distant atoll lagoon horizon & turquoise reef shelf (left -> mid) */}
          <path
            d="M0 430 Q 280 410 560 445 T 1440 460 L 1440 900 L 0 900 Z"
            fill="url(#arr-lagoon)"
          />
          <g stroke="#54B9B2" strokeOpacity="0.32" fill="none" strokeWidth="1.3">
            <path d="M20 520 Q 150 505 290 522 T 520 535" />
            <path d="M0 575 Q 180 558 340 580 T 560 595" />
            <path d="M40 640 Q 200 625 380 648" />
          </g>

          {/* Submerged branching coral structures in the coastal lagoon */}
          <g stroke="#54B9B2" strokeOpacity="0.52" fill="none" strokeLinecap="round">
            <path
              d="M110 790 C 112 745, 92 715, 72 685 M110 755 C 128 728, 146 706, 158 680 M94 720 C 82 702, 78 690, 82 674 M136 720 C 142 698, 155 690, 168 678"
              strokeWidth="2.4"
            />
            <path
              d="M235 835 C 235 785, 212 752, 192 718 M235 790 C 258 762, 278 738, 292 706 M214 755 C 204 734, 206 718, 214 704 M266 752 C 276 732, 294 724, 308 712"
              strokeWidth="2.2"
            />
            <circle cx="72" cy="685" r="3" fill="#DD826D" stroke="none" />
            <circle cx="158" cy="680" r="3" fill="#E8C879" stroke="none" />
            <circle cx="292" cy="706" r="3" fill="#DD826D" stroke="none" />
          </g>

          {/* Elevated Rayboag coral-limestone ridge & Odila coastal bush */}
          <path
            d="M310 900 L 365 555 Q 430 470 535 452 Q 645 435 760 448 L 1440 442 L 1440 900 Z"
            fill="#1D3E37"
          />
          {/* Stepped warm limestone rayboag outcrop */}
          <path
            d="M350 615 Q 425 530 520 515 L 555 565 Q 455 595 375 665 Z"
            fill="#C9BC9E"
            fillOpacity="0.28"
            stroke="#F1E9D6"
            strokeOpacity="0.35"
            strokeWidth="1.2"
          />

          {/* Sacred grove (Kaboma) & foliage silhouette on inland horizon */}
          <g fill="#294F39" stroke="#B6CB87" strokeOpacity="0.24" strokeWidth="1">
            <path d="M510 456 C 530 405, 585 402, 608 452 Z" />
            <path d="M585 452 C 612 388, 682 388, 710 450 Z" />
            <path d="M1080 448 C 1110 382, 1185 380, 1220 446 Z" />
            <path d="M1195 448 C 1235 374, 1320 378, 1365 446 Z" />
            <path d="M1325 448 C 1365 392, 1420 396, 1440 445 Z" />
          </g>

          {/* Cultivated Buyagu garden plain (center-right) */}
          <path
            d="M460 900 L 635 495 L 1165 490 L 1390 900 Z"
            fill="url(#arr-soil)"
            fillOpacity="0.88"
          />

          {/* Baleko & Gubwatala geometric plot subdivisions (tukulumwala stone lines) */}
          <g stroke="#F1E9D6" strokeOpacity="0.28" strokeWidth="1.3" fill="none">
            <path d="M635 495 L 460 900" />
            <path d="M765 493 L 685 900" />
            <path d="M900 492 L 920 900" />
            <path d="M1035 491 L 1155 900" />
            <path d="M1165 490 L 1390 900" />
            <path d="M595 585 L 1215 580" strokeDasharray="6 4" />
            <path d="M545 700 L 1280 695" strokeDasharray="6 4" />
            <path d="M495 820 L 1345 815" strokeDasharray="6 4" />
          </g>

          {/* Kali wooden garden fence & Pisila stile along garden perimeter */}
          <g stroke="#D9C7A3" strokeOpacity="0.52" strokeWidth="2" fill="none">
            <path d="M615 520 L 1180 515" />
            <path d="M608 532 L 1188 527" />
            {Array.from({ length: 19 }).map((_, idx) => {
              const x = 625 + idx * 30;
              return <line key={idx} x1={x} y1={506} x2={x} y2={540} />;
            })}
          </g>

          {/* Kamkokola magical corner prism structures at plot corners */}
          <g stroke="#E8C879" strokeOpacity="0.78" strokeWidth="2.4" strokeLinecap="round">
            {/* Left plot corner kamkokola */}
            <line x1="605" y1="585" x2="605" y2="512" />
            <line x1="582" y1="588" x2="605" y2="526" />
            <line x1="628" y1="588" x2="605" y2="526" />
            {/* Right plot corner kamkokola */}
            <line x1="1048" y1="582" x2="1048" y2="508" />
            <line x1="1025" y1="585" x2="1048" y2="522" />
            <line x1="1070" y1="585" x2="1048" y2="522" />
          </g>

          {/* Tall Kavatam poles with climbing Taytu yam vines & heart-shaped leaves */}
          {[
            { x: 745, y: 675, h: 135 },
            { x: 835, y: 660, h: 145 },
            { x: 965, y: 670, h: 138 },
            { x: 810, y: 785, h: 150 },
            { x: 995, y: 790, h: 146 },
          ].map((pole, i) => (
            <g key={i}>
              <line
                x1={pole.x}
                y1={pole.y}
                x2={pole.x}
                y2={pole.y - pole.h}
                stroke="#DFC99B"
                strokeWidth="2.6"
                strokeLinecap="round"
              />
              {/* Counter-clockwise twining vine */}
              <path
                d={`M ${pole.x} ${pole.y} C ${pole.x - 16} ${pole.y - 28}, ${pole.x + 16} ${pole.y - 56}, ${pole.x - 12} ${pole.y - 86} C ${pole.x + 14} ${pole.y - 108}, ${pole.x - 8} ${pole.y - pole.h + 12}, ${pole.x} ${pole.y - pole.h + 4}`}
                fill="none"
                stroke="#B6CB87"
                strokeWidth="2.2"
              />
              {/* Heart-shaped taytu leaves */}
              <circle cx={pole.x - 12} cy={pole.y - 42} r="6.5" fill="#527B50" stroke="#B6CB87" strokeWidth="1" />
              <circle cx={pole.x + 11} cy={pole.y - 72} r="6" fill="#527B50" stroke="#B6CB87" strokeWidth="1" />
              <circle cx={pole.x - 9} cy={pole.y - 102} r="5.5" fill="#B6CB87" />
            </g>
          ))}

          {/* Kalimomyo conical latticework yam harvest bower */}
          <g transform="translate(905, 642)">
            <polygon
              points="-26,0 26,0 0,-44"
              fill="#E8C879"
              fillOpacity="0.22"
              stroke="#E8C879"
              strokeWidth="1.6"
            />
            <circle cx="-8" cy="-8" r="5" fill="#C6955B" />
            <circle cx="4" cy="-8" r="5.5" fill="#C6955B" />
            <circle cx="-2" cy="-18" r="5" fill="#D5A66E" />
          </g>

          {/* Omarakana Village Ring & Raised Horizontal-Log Bwayma Yam Houses (inland right) */}
          <g transform="translate(1235, 535)">
            {/* Foundation stones */}
            <rect x="-34" y="8" width="12" height="8" rx="3" fill="#F1E9D6" fillOpacity="0.7" />
            <rect x="22" y="8" width="12" height="8" rx="3" fill="#F1E9D6" fillOpacity="0.7" />
            {/* Horizontal log crib with visible golden stored yams */}
            <rect x="-36" y="-26" width="72" height="34" fill="#5A3E31" stroke="#E8C879" strokeWidth="1.4" />
            <line x1="-38" y1="-18" x2="38" y2="-18" stroke="#F1E9D6" strokeOpacity="0.55" strokeWidth="2" />
            <line x1="-38" y1="-10" x2="38" y2="-10" stroke="#F1E9D6" strokeOpacity="0.55" strokeWidth="2" />
            <line x1="-38" y1="-2" x2="38" y2="-2" stroke="#F1E9D6" strokeOpacity="0.55" strokeWidth="2" />
            {/* Steep thatched gable roof */}
            <path d="M-44 -26 L 0 -76 L 44 -26 Z" fill="#3A2A21" stroke="#E8C879" strokeWidth="1.5" />
          </g>

          <g transform="translate(1335, 575) scale(0.82)">
            <rect x="-32" y="-24" width="64" height="30" fill="#5A3E31" stroke="#D9C7A3" strokeWidth="1.4" />
            <path d="M-40 -24 L 0 -68 L 40 -24 Z" fill="#3A2A21" stroke="#D9C7A3" strokeWidth="1.4" />
          </g>

          {/* Invisible World Filaments: luminous root threads linking Taytu -> Plot -> Bwayma -> Reef */}
          <g fill="none" strokeLinecap="round">
            {/* Underground taytu tuber glowing softly */}
            <ellipse
              cx="810"
              cy="808"
              rx="14"
              ry="22"
              fill="#C6955B"
              stroke="#E8C879"
              strokeWidth="2"
            />
            <path
              d="M 810 808 C 885 785, 1095 705, 1235 545"
              stroke="#E8C879"
              strokeWidth="2"
              strokeDasharray="5 5"
              strokeOpacity="0.82"
            />
            <path
              d="M 810 808 C 725 745, 655 660, 605 560"
              stroke="#DD826D"
              strokeWidth="1.8"
              strokeDasharray="4 5"
              strokeOpacity="0.78"
            />
            <path
              d="M 810 808 C 620 830, 415 805, 235 790"
              stroke="#54B9B2"
              strokeWidth="1.7"
              strokeDasharray="4 6"
              strokeOpacity="0.7"
            />
            <circle cx="810" cy="808" r="4.5" fill="#E8C879" />
            <circle cx="1235" cy="545" r="4.5" fill="#E8C879" />
            <circle cx="605" cy="560" r="4" fill="#DD826D" />
          </g>
        </svg>
        <div className="arrival-hero__scrim" />
      </div>

      {/* Top framing bar */}
      <header className="arrival-hero__topbar">
        <div className="arrival-hero__reconstruction-badge">
          <span aria-hidden="true">◇</span>
          <span>
            Illustrative Reconstruction · Landscape synthesis after Malinowski (1935, Vol. I)
          </span>
        </div>

        <button
          type="button"
          className="top-nav__search-btn"
          onClick={onOpenSearch}
          aria-label="Search entities, Kilivila terms, and source passages"
        >
          <span aria-hidden="true">⌕</span>
          <span>Search the atlas</span>
          <kbd className="top-nav__kbd">/</kbd>
        </button>
      </header>

      {/* Centerpiece editorial invitation (SPEC Section 7) */}
      <main id="atlas-main" className="arrival-hero__content">
        <p className="arrival-hero__eyebrow">
          Interactive Ethnographic Atlas · Kiriwina, Trobriand Islands (1915–1935)
        </p>
        <h1 className="arrival-hero__title">Coral Gardens &amp; Their Magic</h1>
        <p className="arrival-hero__subtitle">Every garden contains a world.</p>

        <blockquote className="arrival-hero__invitation">
          Explore a garden in the Trobriand Islands as documented in a remarkable
          ethnography. Discover how plants, people, land, language and magic become woven
          into a world of relationships.
        </blockquote>

        <div className="arrival-hero__ctas">
          <button
            type="button"
            className="arrival-hero__primary-btn"
            onClick={onEnterGarden}
          >
            <span>Enter the garden</span>
            <span aria-hidden="true">→</span>
          </button>

          <button
            type="button"
            className="arrival-hero__secondary-btn"
            onClick={onOpenAbout}
          >
            <span>About this world</span>
          </button>
        </div>
      </main>

      {/* Six interconnected ways of exploring (SPEC Section 6) */}
      <footer className="arrival-hero__footer">
        <nav
          className="arrival-hero__perspectives-strip"
          aria-label="Six ways of exploring the atlas"
        >
          <span className="arrival-hero__strip-label">Six Perspectives:</span>
          {PERSPECTIVES.map((p) => (
            <button
              key={p.id}
              type="button"
              className="arrival-hero__perspective-link"
              onClick={() =>
                p.id === 'garden' ? onEnterGarden() : onSelectPerspective(p.id)
              }
              title={p.question}
            >
              {p.title}
            </button>
          ))}
        </nav>
        <p className="arrival-hero__scope-note">
          Historical scope: Early 20th-century ethnographic documentation, distinct from
          contemporary Trobriand life.
        </p>
      </footer>
    </div>
  );
}
