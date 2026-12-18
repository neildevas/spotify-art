import { useState } from 'react';
import { PRINT } from './print';

/**
 * Sleeve's mode switch (UI · Code · Wiring · Data), as it looks in the app's header, for "Powered by data".
 * Its own state: clicking it here moves the highlight and the description, not the app's mode.
 * In the PDF: drawn as a framed figure, with each mode described.
 */

type Mode = 'ui' | 'code' | 'wiring' | 'data';

const MODES: { id: Mode; label: string; what: string }[] = [
  { id: 'ui', label: 'UI', what: 'The screen as designed' },
  { id: 'code', label: 'Code', what: 'Each part shown as the code that draws it' },
  { id: 'wiring', label: 'Wiring', what: 'The template: each piece labelled with the data it reads' },
  { id: 'data', label: 'Data', what: 'The raw data behind each part' },
];

export function ModeSwitch() {
  const [mode, setMode] = useState<Mode>('ui');
  const active = MODES.find((m) => m.id === mode)!;

  if (PRINT) {
    return (
      <figure className="sdiag pfig pfig-switch">
        <figcaption className="sdiag-title">The mode switch in Sleeve’s header</figcaption>
        <div className="xray-switch is-on mswitch-big" aria-hidden>
          {MODES.map((m) => (
            <span key={m.id} className={`mswitch-seg${m.id === 'ui' ? ' is-active' : ''}`}>
              {m.label}
            </span>
          ))}
        </div>
        <dl className="mswitch-list">
          {MODES.map((m) => (
            <div key={m.id}>
              <dt>{m.label}</dt>
              <dd>{m.what}</dd>
            </div>
          ))}
        </dl>
      </figure>
    );
  }

  return (
    <figure className="mswitch">
      <div className="xray-switch is-on mswitch-big" role="group" aria-label="Mode">
        {MODES.map((m) => (
          <button key={m.id} className={m.id === mode ? 'is-active' : ''} aria-pressed={m.id === mode} onClick={() => setMode(m.id)}>
            {m.label}
          </button>
        ))}
      </div>
      <figcaption>
        <strong>{active.label}:</strong> {active.what}. The switch in Sleeve’s header.
      </figcaption>
    </figure>
  );
}
