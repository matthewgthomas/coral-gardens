// Ink drawings share the same 36-unit grid as the Methodology guide.
export const symbols = {
  book: 'M3 7Q11 5 18 10Q25 5 33 7V29Q25 27 18 32Q11 27 3 29Z M18 10V32M7 13q4 0 7 2M7 18q4 0 7 2M22 15q3 -2 7 -2M22 20q3 -2 7 -2',
  eye: 'M2 18Q18 -1 34 18Q18 37 2 18Z M12 18a6 6 0 1 0 12 0a6 6 0 1 0 -12 0 M16 18a2 2 0 1 0 4 0a2 2 0 1 0 -4 0 M18 3v3M8 6l2 3M28 6l-2 3',
  map: 'M3 8L13 4L23 8L33 4V28L23 32L13 28L3 32Z M13 4V28M23 8V32M5 24l6 -6M15 20l5 -4M25 17l6 -5',
  feather: 'M5 29C8 15 15 3 32 3Q31 23 15 27L8 28M3 33L27 8M15 21l-1 -7M19 17l7 -1M10 26l8 -2',
  voices: 'M4 19Q1 16 2 11C4 2 25 2 25 12Q25 22 11 21L5 25Z M28 12Q34 15 34 22Q34 25 31 28L32 33L25 30Q15 31 12 24 M8 11H19M8 15H16 M21 23H28',
  basket: 'M2 14Q1 12 4 12H32Q35 12 34 14L29 29Q28 31 26 31H10Q8 31 7 29Z M9 12Q17 -6 27 12 M4 18H32 M6 24H30 M11 13L14 30 M25 13L22 30 M18 13V30 M9 19L13 23L18 19L23 23L27 19',
  index: 'M4 9h28v22H4Z M8 9V5h8l3 4M20 5h8v4M9 15h3m4 0h11M9 20h3m4 0h11M9 25h3m4 0h7',
  journal: 'M8 4H30V32H8Q4 32 4 28V8Q4 4 8 4Z M4 28Q4 25 8 25H30 M10 4V25 M14 11H26 M14 16H22 M10 29H26',
  canoe: 'M3 22q15 5 30 -2l-7 8H9Z M16 24V3L29 18L16 20 M13 8L6 19H13 M4 32q3 -2 7 0t7 0t7 0t7 0',
  palm: 'M14 32Q21 21 17 11 M18 12Q6 4 2 17Q10 13 18 12Q9 12 8 24Q13 16 18 12Q24 13 28 23Q29 14 18 12Q26 9 34 13Q28 3 18 12Q18 3 9 3Q14 6 18 12 M5 33q11 -4 25 0',
  moon: 'M24 4A12 12 0 0 0 32 21A15 15 0 1 1 24 4Z M9 22q4 -3 8 0t8 0 M12 27q3 -2 6 0t6 0 M9 14h6m-3 -3v6',
  leaves: 'M18 32Q5 21 5 5Q17 9 18 32Q15 12 29 3Q31 17 18 32Z M18 32L10 13M18 32L26 11M14 23l-5 -2M22 20l5 -4M18 32v2',
};

interface Props {
  symbol: string;
  title: string;
  description: string;
  credit?: string;
  hint?: string;
}

export function NotebookSummary({ symbol, title, description, credit, hint }: Props) {
  return (
    <summary className="nb-guide__summary">
      <svg className="nb-guide__symbol" viewBox="0 0 36 36" aria-hidden="true">
        <path d={symbol} />
      </svg>
      <span>
        {credit && <span className="nb-guide__credit">{credit}</span>}
        <strong>{title}</strong>
        <span className="nb-guide__description">{description}</span>
      </span>
      <span className="nb-guide__marker" aria-hidden="true" />
      {hint && <span className="sr-only">{hint}</span>}
    </summary>
  );
}
