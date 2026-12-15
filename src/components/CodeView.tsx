import { Fragment, type ReactNode } from 'react';

/*
 * Code mode: a component shown as the JSX it renders, with the live values filled in.
 * Each component describes its own output (next to its real markup, so the two stay in step);
 * a value that comes from data carries its binding as a quiet note (← item.title).
 */

export type JNode = {
  tag: string;
  props?: Record<string, unknown>;
  children?: Child[];
  /** Where the text inside comes from, e.g. `item.title`. */
  bind?: string;
};
type Child = JNode | string | number | null | false | undefined;

/** Build a node: el('span', { className: 'tile-title' }, 'Is This It'). Props left undefined are dropped. */
export function el(tag: string, props?: Record<string, unknown> | null, ...children: Child[]): JNode {
  const clean = props ? Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined && v !== false && v !== null)) : undefined;
  return { tag, props: clean, children };
}

/** The same node, with the binding its text reads. */
export const bound = (node: JNode, bind: string): JNode => ({ ...node, bind });

const kids = (n: JNode) => (n.children ?? []).filter((c): c is JNode | string | number => c !== null && c !== undefined && c !== false);

function Tag({ name }: { name: string }) {
  const component = /^[A-Z]/.test(name) || name.startsWith('motion.');
  return <span className={component ? 'jc-comp' : 'jc-tag'}>{name}</span>;
}

function Props({ props }: { props?: Record<string, unknown> }) {
  if (!props) return null;
  return (
    <>
      {Object.entries(props).map(([k, v]) => (
        <Fragment key={k}>
          {' '}
          <span className="jc-attr">{k}</span>
          <span className="j-punc">=</span>
          {typeof v === 'string' ? (
            <span className="j-str">"{v}"</span>
          ) : (
            <>
              <span className="j-punc">{'{'}</span>
              <span className={typeof v === 'number' ? 'j-num' : 'j-lit'}>{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
              <span className="j-punc">{'}'}</span>
            </>
          )}
        </Fragment>
      ))}
    </>
  );
}

const Bind = ({ bind }: { bind?: string }) => (bind ? <span className="jc-bind">{`  ← ${bind}`}</span> : null);

/** One node and everything inside it, as indented lines. */
function Lines({ n, d }: { n: JNode; d: number }) {
  const c = kids(n);
  const pad = { '--d': d } as React.CSSProperties;
  const open = (
    <>
      <span className="j-punc">{'<'}</span>
      <Tag name={n.tag} />
      <Props props={n.props} />
    </>
  );
  if (!c.length)
    return (
      <div className="xc-line" style={pad}>
        {open}
        <span className="j-punc">{' />'}</span>
        <Bind bind={n.bind} />
      </div>
    );
  // Text only: on one line
  if (c.every((x) => typeof x !== 'object'))
    return (
      <div className="xc-line" style={pad}>
        {open}
        <span className="j-punc">{'>'}</span>
        <span className="jc-text">{c.join('')}</span>
        <span className="j-punc">{'</'}</span>
        <Tag name={n.tag} />
        <span className="j-punc">{'>'}</span>
        <Bind bind={n.bind} />
      </div>
    );
  return (
    <>
      <div className="xc-line" style={pad}>
        {open}
        <span className="j-punc">{'>'}</span>
      </div>
      {c.map((x, i) =>
        typeof x === 'object' ? (
          <Lines key={i} n={x} d={d + 1} />
        ) : (
          <div key={i} className="xc-line" style={{ '--d': d + 1 } as React.CSSProperties}>
            <span className="jc-text">{x}</span>
          </div>
        ),
      )}
      <div className="xc-line" style={pad}>
        <span className="j-punc">{'</'}</span>
        <Tag name={n.tag} />
        <span className="j-punc">{'>'}</span>
      </div>
    </>
  );
}

/** A component's code in a block the size of the component it stands in for. */
export function CodeCard({ node, onClick, className = '' }: { node: JNode; onClick?: () => void; className?: string; children?: ReactNode }) {
  return (
    <div
      className={`xj-card xc-card ${onClick ? 'is-playable' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick()) : undefined}
    >
      <div className="xc">
        <Lines n={node} d={0} />
      </div>
    </div>
  );
}
