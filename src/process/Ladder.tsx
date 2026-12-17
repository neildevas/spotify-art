import type { ReactNode } from 'react';
import { PRINT } from './print';

/**
 * The ladder of representations: one record, from the physical object down to binary.
 * Each rung is drawn live from the same small object, so they always agree.
 */

// A sample record. The cover is a colour field (no Spotify sign-in needed on this page).
export const RECORD = {
  title: 'Abbey Road',
  subtitle: 'The Beatles',
  year: '1969',
  image: 'abbey-road.jpg',
};
// Abbey Road's colours: blue sky over dark trees, then the grey road
export const COVER = 'linear-gradient(180deg, hsl(204 62% 66%) 0%, hsl(206 45% 46%) 38%, hsl(160 22% 24%) 62%, hsl(210 6% 42%) 100%)';

export const DATA = `{
  "title": "${RECORD.title}",
  "subtitle": "${RECORD.subtitle}",
  "year": "${RECORD.year}",
  "image": "${RECORD.image}"
}`;

/** The first bytes of the data as a voltage over time: high for 1, low for 0. */
function PulseWave() {
  const bits = Array.from(new TextEncoder().encode(DATA))
    .slice(0, 4)
    .flatMap((b) => b.toString(2).padStart(8, '0').split('').map(Number));
  const y = (b: number) => (b ? 6 : 34);
  const d = bits.map((b, i) => `${i === 0 ? `M0 ${y(b)}` : bits[i - 1] !== b ? `L${i} ${y(b)}` : ''} L${i + 1} ${y(b)}`).join(' ');
  return (
    <div className="rung-pulses">
      {[0, 1, 2, 3].map((row) => (
        <svg key={row} viewBox={`${row * 8} 0 8 40`} preserveAspectRatio="none" aria-hidden>
          <path d={d} vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </div>
  );
}

function toBinary(text: string) {
  return Array.from(new TextEncoder().encode(text))
    .map((b) => b.toString(2).padStart(8, '0'))
    .join(' ');
}

// Order and captions follow the mockup, extended: electrical pulses ← binary ← data → template → code → UI → physical record.
// The arrow before each rung points left (←) or right (→); arrowAccent marks the two arrows that extend the range, accent the new physical end.
const RUNGS: { name: string; note: string; arrow?: '←' | '→'; arrowAccent?: boolean; accent?: boolean; body: ReactNode }[] = [
  {
    name: 'Electrical pulses',
    note: 'The binary as electricity: high voltage for 1, low for 0.',
    accent: true,
    body: <PulseWave />,
  },
  {
    name: 'Binary',
    note: 'The data as binary code.',
    arrow: '←',
    arrowAccent: true,
    body: <p className="rung-binary">{toBinary(DATA)}</p>,
  },
  {
    name: 'Data',
    note: 'Sleeve’s album data object: the fields it takes from Spotify.',
    arrow: '←',
    arrowAccent: true,
    body: <pre className="rung-code">{DATA}</pre>,
  },
  {
    name: 'Template',
    note: 'UI template / design that shows how we want to display this data.',
    arrow: '→',
    body: (
      <div className="rung-tile rung-wire">
        <div className="rung-cover rung-cover-wire">{'{image}'}</div>
        <strong>{'{title}'}</strong>
        <span>{'{subtitle} · {year}'}</span>
      </div>
    ),
  },
  {
    name: 'Code',
    note: 'Code gets written to display the data in the intended way.',
    arrow: '→',
    body: (
      <pre className="rung-code">
        {`<ArtTile>
  <img src="${RECORD.image}" />
  <h3>${RECORD.title}</h3>
  <p>${RECORD.subtitle} · ${RECORD.year}</p>
</ArtTile>`}
      </pre>
    ),
  },
  {
    name: 'UI',
    note: 'Final UI gets output.',
    arrow: '→',
    body: (
      <div className="rung-tile">
        <div className="rung-cover" style={{ background: COVER }} />
        <strong>{RECORD.title}</strong>
        <span>
          {RECORD.subtitle} · {RECORD.year}
        </span>
      </div>
    ),
  },
  {
    name: 'Physical record',
    note: 'The record you can hold.',
    arrow: '→',
    arrowAccent: true,
    accent: true,
    body: (
      <div className="rung-physical">
        <div className="rung-disc" />
        <div className="rung-sleeve" style={{ background: COVER }} />
      </div>
    ),
  },
];

export function Ladder() {
  return (
    <figure className="ladder" aria-label="One record shown seven ways, from electrical pulses to physical record">
      {PRINT && <div className="sdiag-title">Example: Abbey Road, from electrical pulses to the record you can hold</div>}
      <ol className="ladder-row">
        {RUNGS.map((r) => (
          <li key={r.name} className={`ladder-rung ${r.accent ? 'ladder-rung-accent' : ''}`}>
            <div className="ladder-stage-wrap">
              {r.arrow && (
                <span className={`ladder-arrow ${r.arrowAccent ? 'ladder-arrow-accent' : ''}`} aria-hidden>
                  {r.arrow}
                </span>
              )}
              <div className="ladder-stage">{r.body}</div>
            </div>
            <div className="ladder-label">
              <strong>{r.name}</strong>
              <span>{r.note}</span>
            </div>
          </li>
        ))}
      </ol>
      <figcaption>The range of representations in Sleeve, extended at both ends</figcaption>
    </figure>
  );
}
