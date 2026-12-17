import { useEffect, useRef, useState } from 'react';
import { RECORD } from './Ladder';
import { PRINT } from './print';

/**
 * A simulation of the album title as a computer carries it: each character is a byte (8 bits),
 * and each bit is a voltage on a wire, high for 1 and low for 0. A playhead walks the bits in order,
 * lighting the character and bit it is on and drawing the signal as it goes.
 */

const TEXT = RECORD.title;
const BYTES = Array.from(new TextEncoder().encode(TEXT));
const BITS = BYTES.flatMap((b) => b.toString(2).padStart(8, '0').split('').map(Number));
const STEP_MS = 140;
const REST_STEPS = 12; // a pause with the whole signal drawn, before it starts again

// The signal as a square wave: one unit of width per bit, high (y=4) for 1, low (y=36) for 0
const W = BITS.length;
const hi = 4;
const lo = 36;
const wave = BITS.map((b, i) => {
  const y = b ? hi : lo;
  const prev = i === 0 ? null : BITS[i - 1] ? hi : lo;
  return `${prev === null ? `M0 ${y}` : prev !== y ? `L${i} ${prev} L${i} ${y}` : ''} L${i + 1} ${y}`;
}).join(' ');

export function Pulses() {
  const [step, setStep] = useState(0);
  const box = useRef<HTMLElement>(null);
  const [running, setRunning] = useState(false);

  // Runs only while on screen, and not at all for reduced motion (then it shows the whole signal)
  useEffect(() => {
    if (PRINT || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setStep(BITS.length);
      return;
    }
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setRunning(e.isIntersecting), { threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setStep((s) => (s + 1) % (BITS.length + REST_STEPS)), STEP_MS);
    return () => clearInterval(t);
  }, [running]);

  const at = Math.min(step, BITS.length); // bits sent so far
  const byteAt = step < BITS.length ? Math.floor(step / 8) : -1;

  return (
    <figure className="pulses" ref={box} aria-label={`“${TEXT}” as bytes, bits and electrical pulses`}>
      {PRINT && <div className="sdiag-title">Example: “{TEXT}” as characters, numbers, bits and electrical pulses</div>}
      <code className="pulses-source">
        title: <span>"{TEXT}"</span>
      </code>
      <ol className="pulses-bytes">
        {BYTES.map((b, i) => {
          const ch = TEXT[i];
          return (
            <li key={i} className={`pulses-byte${i === byteAt ? ' is-on' : ''}${i * 8 < at ? ' is-sent' : ''}`}>
              <span className="pulses-char">{ch === ' ' ? '␣' : ch}</span>
              <span className="pulses-num">{b}</span>
              <span className="pulses-bits">
                {b
                  .toString(2)
                  .padStart(8, '0')
                  .split('')
                  .map((bit, j) => {
                    const k = i * 8 + j;
                    return (
                      <i
                        key={j}
                        className={`${bit === '1' ? 'b1' : 'b0'}${k < at ? ' is-sent' : ''}${k === step ? ' is-now' : ''}`}
                      >
                        {bit}
                      </i>
                    );
                  })}
              </span>
            </li>
          );
        })}
      </ol>

      <div className="pulses-wire">
        <span className="pulses-axis" aria-hidden>
          <span>high · 1</span>
          <span>low · 0</span>
        </span>
        <svg viewBox={`0 0 ${W} 40`} preserveAspectRatio="none" aria-hidden>
          <defs>
            <clipPath id="pulses-sent">
              <rect x="0" y="0" width={at} height="40" />
            </clipPath>
          </defs>
          <path d={wave} className="pulses-wave-ghost" vectorEffect="non-scaling-stroke" />
          <path d={wave} className="pulses-wave" clipPath="url(#pulses-sent)" vectorEffect="non-scaling-stroke" />
          {step < BITS.length && <line x1={at} x2={at} y1="0" y2="40" className="pulses-head" vectorEffect="non-scaling-stroke" />}
        </svg>
      </div>

      <figcaption>
        “{TEXT}” as a computer carries it: each character is a number, stored as 8 bits, and each bit is an electrical
        pulse, high voltage for 1 and low for 0. (A simulation, slowed down: a real chip switches billions of times a
        second.)
      </figcaption>
    </figure>
  );
}
