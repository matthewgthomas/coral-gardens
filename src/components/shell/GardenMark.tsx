/** A germinating vine above the lagoon, cut like a bookplate. */
export function GardenMark() {
  return (
    <svg className="garden-mark" viewBox="0 0 100 60" width="92" height="55"
      fill="none" stroke="currentColor" strokeLinecap="round" aria-hidden="true">
      <g strokeWidth="1.45">
        {Array.from({ length: 17 }, (_, i) => (
          <path key={i} transform={`rotate(${(i - 8) * 10} 50 42)`}
            d={`M50 14 V${i % 2 ? 9 : 4}`} />
        ))}
        <path d="M27 42a23 23 0 0 1 46 0" />
        <path d="M4 42h92M19 47h28m6 0h28M30 52h40m-24 5h8" />
      </g>
      <path fill="currentColor" stroke="none" d="M50 43C49 32 41 28 33 29C33 38 39 42 48 41L36 31Q45 36 50 43M50 41C49 30 56 26 67 25C67 35 59 40 52 40L64 28Q54 34 50 41" />
    </svg>
  );
}

export function ForwardArrow() {
  return (
    <svg width="26" height="16" viewBox="0 0 26 16" fill="none" stroke="currentColor"
      strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 8h23m-7-6 7 6-7 6" />
    </svg>
  );
}
