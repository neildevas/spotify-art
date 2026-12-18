import { type ReactNode, useState } from 'react';
import { StageCode, StageData, StageTemplate, StageUI } from './AlbumStages';
import { PRINT } from './print';

/**
 * Sleeve's mode switch (UI · Code · Wiring · Data), as it looks in the app's header, for "Powered by data".
 * Its own state: clicking it here shows the Abbey Road card in that mode (the same stages as How it works),
 * and doesn't change the app's mode.
 * In the PDF: drawn as a framed figure, with each mode described.
 */

type Mode = 'ui' | 'code' | 'wiring' | 'data';

const MODES: { id: Mode; label: string; what: string }[] = [
  { id: 'ui', label: 'UI', what: 'The screen as designed' },
  { id: 'code', label: 'Code', what: 'The code behind each part of the UI' },
  { id: 'wiring', label: 'Wiring', what: 'The template: each part of the UI labelled with the data it reads' },
  { id: 'data', label: 'Data', what: 'The raw data that gets displayed in the UI' },
];

/** The Abbey Road card in each mode: the same live stages as How it works. */
const STAGES: Record<Mode, ReactNode> = {
  ui: <StageUI id="switch" />,
  code: <StageCode />,
  wiring: <StageTemplate id="switch" />,
  data: <StageData />,
};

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
      <div className="mswitch-stage process-media process-live">{STAGES[mode]}</div>
      <figcaption>
        <strong>{active.label}:</strong> {active.what}
      </figcaption>
    </figure>
  );
}
