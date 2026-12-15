import type { ReactNode } from 'react';

/**
 * The ladder of representations: one record, from the physical object down to binary.
 * Each rung is drawn live from the same small object, so they always agree.
 */

// A sample record. The cover is a colour field (no Spotify sign-in needed on this page).
const RECORD = {
  title: 'Is This It',
  subtitle: 'The Strokes',
  year: '2001',
  image: 'cover.jpg',
};
const COVER = 'linear-gradient(135deg, hsl(28 70% 52%), hsl(350 55% 22%))';

const DATA = `{
  "title": "${RECORD.title}",
  "subtitle": "${RECORD.subtitle}",
  "year": "${RECORD.year}",
  "image": "${RECORD.image}"
}`;

function toBinary(text: string) {
  return Array.from(new TextEncoder().encode(text))
    .map((b) => b.toString(2).padStart(8, '0'))
    .join(' ');
}

const RUNGS: { name: string; note: string; body: ReactNode }[] = [
  {
    name: 'Physical album',
    note: 'The record you can hold.',
    body: (
      <div className="rung-physical">
        <div className="rung-disc" />
        <div className="rung-sleeve" style={{ background: COVER }} />
      </div>
    ),
  },
  {
    name: 'Digital album',
    note: 'The tile in Sleeve (UI).',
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
    name: 'Component',
    note: 'The same tile as a template (Wiring).',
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
    note: 'What the computer reads to draw it.',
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
    name: 'Data',
    note: 'Just the information, no layout.',
    body: <pre className="rung-code">{DATA}</pre>,
  },
  {
    name: 'Binary',
    note: 'The same data as the bits the computer stores.',
    body: <p className="rung-binary">{toBinary(DATA)}</p>,
  },
];

export function Ladder() {
  return (
    <figure className="ladder" aria-label="One record shown six ways, from physical album to binary">
      <ol className="ladder-row">
        {RUNGS.map((r, i) => (
          <li key={r.name} className="ladder-rung">
            <div className="ladder-stage">{r.body}</div>
            <div className="ladder-label">
              <span className="ladder-n">{i + 1}</span>
              <strong>{r.name}</strong>
              <span>{r.note}</span>
            </div>
          </li>
        ))}
      </ol>
      <figcaption>Physical album → digital album → component → code → data → binary</figcaption>
    </figure>
  );
}
