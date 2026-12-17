import { DATA } from './Ladder';
import { PRINT } from './print';

/** The ladder's data object, and the same text written out as its bits: one byte (8 bits) per character. */
const BYTES = Array.from(new TextEncoder().encode(DATA));

export function DataBinary() {
  return (
    <figure className="databin">
      {PRINT && <div className="sdiag-title">Example: Abbey Road’s data, written as binary</div>}
      <div className="databin-panels">
        <div className="databin-panel">
          <span className="databin-label">Data</span>
          <pre className="databin-json">{DATA}</pre>
        </div>
        <div className="databin-panel">
          <span className="databin-label">Binary · {BYTES.length} characters × 8 bits</span>
          <p className="databin-bits">
            {BYTES.map((b, i) => (
              <span key={i}>{b.toString(2).padStart(8, '0')}</span>
            ))}
          </p>
        </div>
      </div>
      <figcaption>The same data object, written as bits: each character, even each space and line break, is one byte (8 bits).</figcaption>
    </figure>
  );
}
