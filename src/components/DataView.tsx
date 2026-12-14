import { createContext, Fragment, useContext, useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type MouseEvent, type ReactNode } from 'react';
import { pickImageSet } from '../spotify/api';
import type { Artist, ArtItem, TrackEntry } from '../spotify/types';
import { collection, savedArtists, useCollection, type SavedArtist } from '../collection/store';

/* ---------- X-ray: one switch for the whole app that shows how each part is built ---------- */

/** What the app shows: the styled UI, the UI as a template tied to its data, or the data itself. */
export type XrayMode = 'ui' | 'wiring' | 'data';

const listeners = new Set<() => void>();
/** The app-wide mode. Kept in memory only: a reload opens styled. */
let current: XrayMode = 'ui';

export function setXrayMode(mode: XrayMode) {
  if (current === mode) return;
  current = mode;
  // Wiring always opens with the values filled in
  filled = true;
  listeners.forEach((l) => l());
}

/** Wiring: show the bound values in place of their bindings (everywhere). Memory only. */
let filled = true;

export function setWireFilled(on: boolean) {
  if (filled === on) return;
  filled = on;
  listeners.forEach((l) => l());
}

export function useWireFilled(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => filled,
  );
  return [on, setWireFilled];
}

/**
 * One binding's own flip: a click shows its value (or its binding again when all values are filled in).
 * It resets whenever the global Template / Values switch moves.
 */
function useFlip() {
  const [all] = useWireFilled();
  const [flipped, setFlipped] = useState(false);
  useEffect(() => setFlipped(false), [all]);
  const toggle = (e: { stopPropagation: () => void; preventDefault: () => void }) => {
    // Bindings sit inside tiles and links: flip, don't open
    e.stopPropagation();
    e.preventDefault();
    setFlipped((f) => !f);
  };
  const onKey = (e: { key: string; stopPropagation: () => void; preventDefault: () => void }) => {
    if (e.key === 'Enter' || e.key === ' ') toggle(e);
  };
  return { shown: all !== flipped, toggle, onKey };
}

/** The app-wide mode: 'ui', 'wiring' or 'data'. */
export function useXrayMode(): [XrayMode, (m: XrayMode) => void] {
  const mode = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => current,
  );
  return [mode, setXrayMode];
}

const MODES: { id: XrayMode; label: string; title: string }[] = [
  { id: 'ui', label: 'UI', title: 'The section as designed' },
  { id: 'wiring', label: 'Wiring', title: 'Label each piece with the data it reads' },
  { id: 'data', label: 'Data', title: 'Show the data behind each part' },
];

/** The X-ray switch (UI · Wiring · Data). It sets the mode for the whole app. */
export function XraySwitch({ className = '' }: { className?: string }) {
  const [mode, set] = useXrayMode();
  return (
    <div className={`xray-switch ${mode !== 'ui' ? 'is-on' : ''} ${className}`} role="group" aria-label="X-ray" onClick={(e) => e.stopPropagation()}>
      {MODES.map((m) => (
        <button key={m.id} className={m.id === mode ? 'is-active' : ''} aria-pressed={m.id === mode} title={m.title} onClick={() => set(m.id)}>
          {m.label}
        </button>
      ))}
      {mode === 'wiring' && <FillSwitch />}
    </div>
  );
}

/** Wiring only: the template with its bindings, `{a.name}`, or with the values filled in. */
function FillSwitch() {
  const [on, set] = useWireFilled();
  return (
    <span className="xray-fill" role="group" aria-label="Wiring shows">
      <button className={on ? 'is-active' : ''} aria-pressed={on} title="Fill in every value" onClick={() => set(true)}>
        abc
      </button>
      <button className={!on ? 'is-active' : ''} aria-pressed={!on} title="Show each binding, {a.name}" onClick={() => set(false)}>
        {'{ }'}
      </button>
    </span>
  );
}

/* ---------- State (Wiring): the logic behind what's on screen, read-only ---------- */

/**
 * A purple note in Wiring: the state or condition that decides what this part shows, written as in the
 * code, with its live value. The real UI next to it shows the state itself.
 */
export function StateNote({
  code,
  value,
  shows,
  className = '',
}: {
  code?: string;
  /** The live value of a piece of state. */
  value?: unknown;
  /** For a condition: the branch it's rendering now. */
  shows?: string;
  className?: string;
}) {
  if (useXrayMode()[0] !== 'wiring') return null;
  const v = value === undefined ? undefined : typeof value === 'string' ? `"${value}"` : value && typeof value === 'object' ? '{…}' : String(value);
  return (
    <span className={`state-note ${className}`} onClick={(e) => e.stopPropagation()}>
      {code && <span className="sn-code">{code}</span>}
      {v !== undefined && <span className="sn-value">= {v}</span>}
      {shows && <span className="sn-value">→ {shows}</span>}
    </span>
  );
}

/* ---------- Wiring: the styled UI, each piece labelled with the field it reads ---------- */

const WiringCtx = createContext(false);

/** Turns Wiring on for everything inside. */
export function Wiring({ on, children }: { on: boolean; children: ReactNode }) {
  return <WiringCtx.Provider value={on}>{children}</WiringCtx.Provider>;
}

export const useWiring = () => useContext(WiringCtx);

/**
 * Marks a piece of UI as showing `path` (what the component reads), which came from `from`
 * (the field in Spotify's response, or where else it's worked out).
 * In Wiring the component shows as a template, like in Storybook:
 *  - text: the value is replaced by its binding, `{a.name}`, in the same type;
 *  - image: the picture is replaced by a placeholder named after its binding;
 *  - slot: a whole component (a button, a list) stays, outlined, with its binding under it.
 * The same elements are rendered in every mode, so switching never remounts what's inside.
 */
export function Bind({
  path,
  from,
  kind,
  block = false,
  className = '',
  children,
}: {
  path: string;
  from?: string;
  kind?: 'text' | 'image' | 'slot';
  /** Wrap in a block (pictures, lists) rather than inline (text). */
  block?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const on = useContext(WiringCtx);
  const { shown, toggle, onKey } = useFlip();
  const k = kind ?? (block ? 'slot' : 'text');
  const El = block || k === 'image' ? 'div' : 'span';
  // Filled in: the real value, marked as bound; click to see the binding again
  const fill = on && shown && k !== 'slot';
  const hint = on && k !== 'slot' ? `${path}${from ? ` ← ${from}` : ''} · click to ${shown ? 'show the binding' : 'fill in the value'}` : undefined;
  return (
    <El className={on ? `wire wire-k-${k}${fill ? ' wire-filled' : ''} ${className}` : 'wire-off'} title={on && from && k === 'slot' ? `${path} ← ${from}` : undefined}>
      {fill && k === 'text' ? (
        <span className="wire-fill-text" role="button" tabIndex={0} title={hint} onClick={toggle} onKeyDown={onKey}>
          {children}
        </span>
      ) : (
        <span className={on && k !== 'slot' && !fill ? 'wire-value-hidden' : 'wire-value'}>{children}</span>
      )}
      {on && k === 'text' && !fill && (
        <span className="wire-text wire-flip" role="button" tabIndex={0} title={hint} onClick={toggle} onKeyDown={onKey}>{`{${path}}`}</span>
      )}
      {on && k === 'image' && (fill ? <FillTag path={path} title={hint} onClick={toggle} onKey={onKey} /> : <Placeholder path={path} from={from} title={hint} onClick={toggle} onKey={onKey} />)}
      {on && k === 'slot' && (
        <span className="wire-tag" aria-hidden>
          {path}
          {from && <span className="wire-from"> ← {from}</span>}
        </span>
      )}
    </El>
  );
}

type FlipProps = { title?: string; onClick?: (e: MouseEvent) => void; onKey?: (e: KeyboardEvent) => void };

/** A filled-in picture keeps a small tag with its binding; click it to cover the picture again. */
function FillTag({ path, title, onClick, onKey }: { path: string } & FlipProps) {
  return (
    <span className="wire-fill-tag wire-flip" role="button" tabIndex={0} title={title} onClick={onClick} onKeyDown={onKey}>
      {`{${path}}`}
    </span>
  );
}

function Placeholder({ path, from, title, onClick, onKey }: { path: string; from?: string } & FlipProps) {
  return (
    <span className="wire-placeholder" aria-hidden={!onClick}>
      {/* Only the binding is clickable, so the rest of a tile still opens it */}
      <span className={`wire-ph-path${onClick ? ' wire-flip' : ''}`} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} title={title} onClick={onClick} onKeyDown={onKey}>{`{${path}}`}</span>
      {from && <span className="wire-ph-from">← {from}</span>}
    </span>
  );
}

/**
 * For a picture that can't be wrapped without changing its layout (a tile's absolutely placed art):
 * a placeholder laid over it. Only in Wiring.
 */
export function WireOverlay({ path, from }: { path: string; from?: string }) {
  const on = useContext(WiringCtx);
  const { shown, toggle, onKey } = useFlip();
  if (!on) return null;
  const hint = `${path}${from ? ` ← ${from}` : ''} · click to ${shown ? 'show the binding' : 'fill in the value'}`;
  return shown ? (
    <FillTag path={path} title={hint} onClick={toggle} onKey={onKey} />
  ) : (
    <Placeholder path={path} from={from} title={hint} onClick={toggle} onKey={onKey} />
  );
}

/* ---------- A small JSON printer: real indentation and line breaks, so it reads (and copies) as clean JSON ---------- */

type Opts = {
  /** Click the line (array items) or the value (strings). */
  onClick?: () => void;
  /** A note after the value: a line comment at the end of its line, or a block comment inside a one-line object. */
  comment?: string;
  /** Show this instead of the value (e.g. "loading…"). */
  node?: ReactNode;
  /** A last line inside an array (e.g. "…load more"). */
  more?: ReactNode;
  /** A link at the end of an object's first line (e.g. favourite a track). */
  action?: ReactNode;
  /** Object keys that open something when clicked. */
  keyClick?: Record<string, () => void>;
};
class Ann {
  constructor(
    public value: unknown,
    public o: Opts,
  ) {}
}
/** Attach display options to a value. */
const ann = (value: unknown, o: Opts) => new Ann(value, o);
const unwrap = (v: unknown): [unknown, Opts] => (v instanceof Ann ? [v.value, v.o] : [v, {}]);
const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const isScalar = (v: unknown) => !isObj(unwrap(v)[0]) && !Array.isArray(unwrap(v)[0]);
const entries = (o: Record<string, unknown>) => Object.entries(o).filter(([, v]) => v !== undefined);
const keyText = (k: string) => (/^[A-Za-z_$][\w$]*$/.test(k) ? k : JSON.stringify(k));

const K = ({ k }: { k: string }) => <span className="j-key">{keyText(k)}: </span>;

/** A plain value, coloured by type, as JSON writes it. URLs are links. */
function Scalar({ v, onClick }: { v: unknown; onClick?: () => void }) {
  const text = JSON.stringify(v ?? null);
  if (typeof v === 'string' && /^https?:\/\//.test(v))
    return (
      <a className="j-str j-url" href={v} target="_blank" rel="noreferrer" draggable={false} onClick={(e) => e.stopPropagation()}>
        {text}
      </a>
    );
  const cls = v === null || v === undefined || typeof v === 'boolean' ? 'j-lit' : typeof v === 'number' ? 'j-num' : 'j-str';
  if (onClick)
    return (
      <button className={`xa-link ${cls}`} onClick={(e) => (e.stopPropagation(), onClick())}>
        {text}
      </button>
    );
  return <span className={cls}>{text}</span>;
}

/** A value on one line: `{ a: 1, b: "x" }`, `["a", "b"]`. */
function inline(v: unknown): ReactNode {
  const [val, o] = unwrap(v);
  if (o.node) return o.node;
  let out: ReactNode;
  if (Array.isArray(val)) {
    out = val.length ? (
      <>
        [{val.map((x, i) => (<Fragment key={i}>{i > 0 && ', '}{inline(x)}</Fragment>))}]
      </>
    ) : (
      '[]'
    );
  } else if (isObj(val)) {
    const es = entries(val);
    out = es.length ? (
      <>
        {'{ '}
        {es.map(([k, x], i) => (
          <Fragment key={k}>
            {i > 0 && ', '}
            <K k={k} />
            {inline(x)}
          </Fragment>
        ))}
        {' }'}
      </>
    ) : (
      '{}'
    );
  } else {
    out = <Scalar v={val} onClick={o.onClick} />;
  }
  return o.comment && !isObj(val) && !Array.isArray(val) ? (
    <>
      {out}
      <span className="xray-dim">{` /* ${o.comment} */`}</span>
    </>
  ) : (
    out
  );
}

type Line = { depth: number; parts: ReactNode; group?: number; sig: string };

/** The plain value behind a (possibly annotated) value, for comparing renders. */
const plain = (v: unknown): unknown => {
  const [val] = unwrap(v);
  if (Array.isArray(val)) return val.map(plain);
  if (isObj(val)) return Object.fromEntries(entries(val).map(([k, x]) => [k, plain(x)]));
  return val;
};
type Groups = { next: number; click: Map<number, () => void> };

/**
 * Lay a value out as lines, formatted like code: one property per line, arrays of plain values on one line.
 * A clickable array item (an object) becomes a group of lines that is clicked and highlighted as one.
 */
function emit(v: unknown, depth: number, head: ReactNode, tail: string, out: Line[], g: Groups, group?: number, path = '') {
  const [val, o] = unwrap(v);
  let grp = group;
  if (o.onClick && group === undefined && (isObj(val) || Array.isArray(val)) && !o.node) {
    grp = g.next++;
    g.click.set(grp, o.onClick);
  }
  if (!o.node && Array.isArray(val) && (val.length || o.more) && !(val.length && val.every(isScalar))) {
    out.push({ depth, parts: <>{head}[</>, group: grp, sig: `${path}[` });
    val.forEach((x, i) => emit(x, depth + 1, null, i < val.length - 1 || o.more ? ',' : '', out, g, grp, `${path}[${i}]`));
    if (o.more) out.push({ depth: depth + 1, parts: o.more, group: grp, sig: `${path}…` });
    out.push({ depth, parts: `]${tail}`, group: grp, sig: `${path}]` });
    return;
  }
  if (!o.node && isObj(val) && entries(val).length) {
    const es = entries(val);
    out.push({
      depth,
      parts: (
        <>
          {head}
          {'{'}
          {o.action && (
            <span className="xj-action" onClick={(e) => e.stopPropagation()}>
              {'  '}
              {o.action}
            </span>
          )}
        </>
      ),
      group: grp,
      sig: `${path}{`,
    });
    es.forEach(([k, x], i) => {
      const click = o.keyClick?.[k];
      const key = click ? (
        <>
          <button className="xa-link j-key" onClick={(e) => (e.stopPropagation(), click())}>
            {keyText(k)}
          </button>
          <span className="j-key">: </span>
        </>
      ) : (
        <K k={k} />
      );
      emit(x, depth + 1, key, i < es.length - 1 ? ',' : '', out, g, grp, `${path}.${k}`);
    });
    out.push({ depth, parts: `}${tail}`, group: grp, sig: `${path}}` });
    return;
  }
  const lineComment = o.comment && !o.node;
  const shown = lineComment ? inline(new Ann(val, { ...o, comment: undefined })) : inline(v);
  out.push({
    depth,
    parts: (
      <>
        {head}
        {shown}
        {tail}
        {lineComment && <span className="xray-dim">{` // ${o.comment}`}</span>}
      </>
    ),
    group: grp,
    sig: `${path}=${o.node ? '…' : JSON.stringify(plain(val))}`,
  });
}

/** Print a value as indented JSON. With `name`, it prints as `name: value`. */
function Json({ value, name, className = '' }: { value: unknown; name?: string; className?: string }) {
  const lines: Line[] = [];
  const g: Groups = { next: 0, click: new Map() };
  emit(value, 0, name ? <K k={name} /> : null, '', lines, g);
  // Lines that weren't there last render (a value changed, a key appeared) flash, so you can watch the data change.
  const sigs = lines.map((l) => l.sig);
  const prev = useRef<Set<string> | null>(null);
  const changed = useRef<Set<string>>(new Set());
  const [, bump] = useState(0);
  const key = sigs.join('\n');
  const lastKey = useRef(key);
  if (lastKey.current !== key) {
    const before = prev.current ?? new Set(lastKey.current.split('\n'));
    changed.current = new Set(sigs.filter((x) => !before.has(x)));
    lastKey.current = key;
  }
  prev.current = new Set(sigs);
  useEffect(() => {
    if (!changed.current.size) return;
    const t = setTimeout(() => {
      changed.current = new Set();
      bump((n) => n + 1);
    }, 1600);
    return () => clearTimeout(t);
  }, [key]);
  const row = (l: Line, i: number) => (
    <div
      key={changed.current.has(l.sig) ? `${i}:${l.sig}` : i}
      className={`xj-line${changed.current.has(l.sig) ? ' xj-changed' : ''}`}
      style={{ '--d': l.depth } as React.CSSProperties}
    >
      {'  '.repeat(l.depth)}
      {l.parts}
    </div>
  );
  // Consecutive lines of the same clickable item go in one block.
  const blocks: ReactNode[] = [];
  for (let i = 0; i < lines.length; ) {
    const grp = lines[i].group;
    const click = grp !== undefined ? g.click.get(grp) : undefined;
    if (!click) {
      blocks.push(row(lines[i], i));
      i++;
      continue;
    }
    const start = i;
    while (i < lines.length && lines[i].group === grp) i++;
    blocks.push(
      <div key={`g${start}`} className="xj-item is-playable" onClick={click}>
        {lines.slice(start, i).map((l, j) => row(l, start + j))}
      </div>,
    );
  }
  return <div className={`xj data-mono ${className}`}>{blocks}</div>;
}

const dateTime = (ms: number) =>
  new Date(ms).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

const loading = ann(null, { node: <span className="xray-dim">loading…</span> });

/* ---------- The sections ---------- */

/** The album view in X-ray: the picture and its URLs, then what the view shows as one object. */
export function AlbumXray({
  item,
  tracks,
  inCollection,
  playingId,
  playable,
  onPlay,
  onArtist,
  suggest,
  fav,
}: {
  item: ArtItem;
  tracks: TrackEntry[] | null;
  inCollection: boolean;
  playingId?: string;
  playable: boolean;
  onPlay: (index: number) => void;
  onArtist?: (a: { id: string; name: string }) => void;
  /** The "Suggest next" action, when the record view shows it. */
  suggest?: ReactNode;
  /** Favourite track ids, when the record's artist is collected (the record view's hearts read these). */
  fav?: { ids: Set<string> };
}) {
  const value = {
    rank: item.rank || undefined,
    title: item.title,
    artists: item.artists?.length
      ? item.artists.map((a) => (onArtist ? ann(a.name, { onClick: () => onArtist(a) }) : a.name))
      : item.subtitle,
    year: item.year || undefined,
    details: item.details,
    inCollection: item.record ? inCollection : undefined,
    tracks: tracks
      ? tracks.map((t, i) =>
          ann(
            {
              rank: t.rank,
              title: t.title,
              duration: t.duration,
              highlighted: t.id && t.id === item.highlightTrackId ? true : undefined,
              liked: t.id && item.likedTrackIds?.includes(t.id) ? true : undefined,
              playing: t.id && t.id === playingId ? true : undefined,
              favourite: fav && t.id ? fav.ids.has(t.id) : undefined,
            },
            { onClick: playable ? () => onPlay(i) : undefined },
          ),
        )
      : null,
    url: item.url,
    thumb: item.thumb ? ann(item.thumb, { comment: 'small, shows at once' }) : undefined,
    image: item.image ? ann(item.image, { comment: 'full size, fades in over the thumb' }) : undefined,
  };
  // Only the info beside the cover: the cover itself stays as it is in the album view.
  return (
    <div className="xray-album xray-album-info">
      <Json value={value} />
      <div className="xa-actions">
        {/* The same actions as the record view, as plain links */}
        {playable && <button onClick={() => onPlay(0)}>play</button>}
        {suggest}
        {item.record && (
          <button onClick={() => collection.toggle(item.record!)}>{inCollection ? 'remove record' : 'add record'}</button>
        )}
        <a href={item.url} target="_blank" rel="noreferrer">
          open in Spotify ↗
        </a>
      </div>
    </div>
  );
}

/** The artist header in X-ray: what Spotify says about them and what you've kept. */
export function ArtistXray({ artist: a, saved }: { artist: Artist; saved?: SavedArtist }) {
  // Spotify also sends type, uri and href; the app's Artist type doesn't list them.
  const artist = a as Artist & { type?: string; uri?: string; href?: string; genres?: string[] };
  const value = {
    name: artist.name,
    type: artist.type,
    id: artist.id,
    uri: artist.uri,
    url: artist.external_urls?.spotify || undefined,
    image: ann(pickImageSet(artist.images ?? []).image, { comment: 'the largest of images[]' }),
    genres: artist.genres?.length ? artist.genres : undefined,
    // The page reads this as `saved` (useSavedArtist(artist.id)): null until you add them
    saved: saved
      ? {
          addedAt: ann(saved.addedAt, { comment: dateTime(saved.addedAt) }),
          note: saved.note ?? null,
          // Each song as stored (FavTrack). There's no liked flag: being in this list is what fills its ♡.
          favTracks: (saved.favTracks ?? []).map((t) => ({
            id: ann(t.id, { comment: 'in favTracks, so ♡ is filled' }),
            title: t.title,
            duration: t.duration,
            url: t.url,
            albumId: t.albumId,
            albumName: t.albumName,
            image: t.image,
            thumb: t.thumb ? ann(t.thumb, { comment: 'shows in the row' }) : t.thumb,
          })),
        }
      : null,
  };
  return (
    <div className="xray-section data-mono">
      <Json value={value} />
      <div className="xa-actions">
        <ArtistToggle artist={a} saved={saved} />
      </div>
    </div>
  );
}

/** Add or remove the artist, like the page's Add artist button (and, like it, asks before losing liner notes). */
function ArtistToggle({ artist, saved }: { artist: Artist; saved?: SavedArtist }) {
  const [confirming, setConfirming] = useState(false);
  if (confirming && saved)
    return (
      <>
        <span className="xray-dim">your liner notes go too.</span>
        <button
          onClick={() => {
            setConfirming(false);
            savedArtists.toggle(artist);
          }}
        >
          remove artist
        </button>
        <button onClick={() => setConfirming(false)}>keep</button>
      </>
    );
  return (
    <button onClick={() => (saved?.note ? setConfirming(true) : savedArtists.toggle(artist))}>
      {saved ? 'remove artist' : 'add artist'}
    </button>
  );
}

/** A list of releases as one key (yourRecords, discography): one line each, click to open. */
export function ReleasesXray({
  name,
  items,
  loading: isLoading = false,
  error = null,
  hasMore = false,
  loadMore,
  onSelect,
}: {
  name: string;
  items: ArtItem[];
  loading?: boolean;
  error?: Error | null;
  hasMore?: boolean;
  loadMore?: () => void;
  onSelect: (it: ArtItem) => void;
}) {
  const records = useCollection();
  const owned = new Set(records.map((r) => r.id));
  const more =
    hasMore && loadMore ? (
      <button className="xa-link-plain" onClick={loadMore} disabled={isLoading}>
        {isLoading ? '…loading' : '…load more'}
      </button>
    ) : undefined;
  const value = error
    ? { error: error.message }
    : isLoading && !items.length
      ? loading
      : ann(
          items.map((it) =>
            ann(
              {
                title: it.title,
                year: it.year,
                type: it.record?.type,
                totalTracks: it.record?.totalTracks,
                inCollection: it.record ? owned.has(it.record.id) : undefined,
                // The tile reads both: thumb, and image in its srcSet.
                thumb: it.thumb || undefined,
                image: it.image || undefined,
              },
              { onClick: () => onSelect(it) },
            ),
          ),
          { more },
        );
  return <Json name={name} value={value} className="xray-section" />;
}

/** Collection › Records in X-ray: the list in your order, or grouped by artist like the folders. */
export function RecordsXray({
  items,
  byArtist,
  onSelect,
  onOpenArtist,
}: {
  items: ArtItem[];
  byArtist: boolean;
  onSelect: (it: ArtItem) => void;
  onOpenArtist: (a: { id: string; name: string }) => void;
}) {
  const records = useCollection();
  const added = new Map(records.map((r) => [r.id, r.addedAt]));
  // Grid tiles read thumb and image; folders only the thumb.
  const line = (it: ArtItem) => {
    const at = it.record ? added.get(it.record.id) : undefined;
    return ann(
      {
        title: it.title,
        artist: it.subtitle,
        year: it.year,
        type: it.record?.type,
        addedAt: at !== undefined ? ann(at, { comment: dateTime(at) }) : undefined,
        thumb: it.thumb || undefined,
        image: byArtist ? undefined : it.image || undefined,
      },
      { onClick: () => onSelect(it) },
    );
  };

  if (!byArtist) return <Json name="records" value={items.map(line)} className="xray-section" />;

  // Same grouping as the folders: by the record's first artist, in the order they first appear.
  const groups = new Map<string, { artist: { id: string; name: string }; items: ArtItem[] }>();
  for (const it of items) {
    const a = it.artists?.[0] ?? { id: it.subtitle, name: it.subtitle };
    const g = groups.get(a.id) ?? { artist: a, items: [] };
    g.items.push(it);
    groups.set(a.id, g);
  }
  const obj: Record<string, unknown> = {};
  const keyClick: Record<string, () => void> = {};
  for (const g of groups.values()) {
    obj[g.artist.name] = g.items.map(line);
    keyClick[g.artist.name] = () => onOpenArtist(g.artist);
  }
  return <Json name="byArtist" value={ann(obj, { keyClick })} className="xray-section" />;
}

/** Collection › Artists in X-ray: each collected artist as a line. */
export function ArtistsXray({ artists, onOpenArtist }: { artists: SavedArtist[]; onOpenArtist: (a: SavedArtist) => void }) {
  const value = artists.map((a) =>
    ann(
      {
        name: a.name,
        id: a.id,
        favTracks: a.favTracks?.length || undefined,
        addedAt: ann(a.addedAt, { comment: dateTime(a.addedAt) }),
        image: a.image || undefined,
      },
      { onClick: () => onOpenArtist(a) },
    ),
  );
  return <Json name="artists" value={value} className="xray-section" />;
}

/** One search section (artists, albums or songs) in X-ray: one line per result. */
export function SearchSectionXray({
  name,
  artists,
  items,
  loading: isLoading,
  onSelect,
  onArtist,
}: {
  name: string;
  artists?: Artist[];
  items?: ArtItem[];
  loading: boolean;
  onSelect: (it: ArtItem) => void;
  onArtist: (a: Artist) => void;
}) {
  const n = artists?.length ?? items?.length ?? 0;
  // Artists are listed by name only (no photo); album and song tiles read thumb and image.
  const value =
    !n && isLoading
      ? loading
      : artists
        ? artists.map((a) => ann({ name: a.name, id: a.id }, { onClick: () => onArtist(a) }))
        : (items ?? []).map((it) =>
            ann(
              {
                title: it.title,
                artist: it.subtitle,
                year: it.year || undefined,
                details: it.details.length ? it.details : undefined,
                thumb: it.thumb || undefined,
                image: it.image || undefined,
              },
              { onClick: () => onSelect(it) },
            ),
          );
  return <Json name={name} value={value} className="xray-section xj-block" />;
}

/** A value on one line, coloured like the JSON blocks: for rows of data in a list. */
export function JsonInline({ value }: { value: unknown }) {
  return <span className="xj">{inline(value)}</span>;
}

/** One property on its own line: `key: value`, coloured like the JSON blocks. */
export function JsonKV({ k, v }: { k: string; v: unknown }) {
  return (
    <span className="xj xj-kv">
      <span className="j-key">{k}</span>: {inline(v)}
    </span>
  );
}

/** Search artists as data, laid out like the UI's list: one row per artist, its data on one line. */
export function SearchArtistsXray({
  artists,
  loading: isLoading,
  onArtist,
}: {
  artists: Artist[];
  loading: boolean;
  onArtist: (a: Artist) => void;
}) {
  if (!artists.length) return <Json name="artists" value={isLoading ? loading : []} className="xray-section xj-block" />;
  return (
    <ul className="artist-list xj-rows data-mono">
      {artists.map((a) => (
        <li key={a.id}>
          <button className="artist-link-row" onClick={() => onArtist(a)}>
            <span className="xj">{inline({ name: a.name, id: a.id })}</span>
            <span className="artist-arrow" aria-hidden>
              →
            </span>
          </button>
        </li>
      ))}
    </ul>
  );
}

/* ---------- X-ray as cards: each tile's UI replaced by its data, at the same size ---------- */

/** A block the size of the tile it replaces, holding that tile's data. */
function JsonCard({
  value,
  onClick,
  className = '',
  actions,
}: {
  value: unknown;
  onClick?: () => void;
  className?: string;
  /** Links pinned to the bottom of the block (the tile's own buttons). */
  actions?: ReactNode;
}) {
  return (
    <div
      className={`xj-card ${onClick ? 'is-playable' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={onClick ? (e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onClick()) : undefined}
    >
      <Json value={value} />
      {actions && (
        <div className="xj-card-actions" onClick={(e) => e.stopPropagation()}>
          {actions}
        </div>
      )}
    </div>
  );
}

/** A record tile as data: what the tile reads (thumb, and image in its srcSet; title and artist in its caption). */
export function RecordCard({
  it,
  onSelect,
  withImage = true,
  withInCollection = false,
}: {
  it: ArtItem;
  onSelect: (it: ArtItem) => void;
  withImage?: boolean;
  /** Discography tiles read it for their + / ✓. */
  withInCollection?: boolean;
}) {
  const records = useCollection();
  const at = it.record ? records.find((r) => r.id === it.record!.id)?.addedAt : undefined;
  const value = {
    title: it.title,
    artist: it.subtitle,
    year: it.year || undefined,
    type: it.record?.type,
    inCollection: withInCollection && it.record ? at !== undefined : undefined,
    addedAt: at !== undefined ? ann(at, { comment: dateTime(at) }) : undefined,
    thumb: it.thumb || undefined,
    image: withImage ? it.image || undefined : undefined,
  };
  // Discography tiles have a + / ✓ to add or remove the record; the block keeps it as a link.
  const actions =
    withInCollection && it.record ? (
      <button onClick={() => collection.toggle(it.record!)}>{at !== undefined ? 'remove record' : 'add record'}</button>
    ) : undefined;
  return <JsonCard value={value} onClick={() => onSelect(it)} className="xj-card-square" actions={actions} />;
}

/** An artist folder as data: its name and the records inside (the folder shows their thumbs). */
export function FolderCard({ name, items, onOpen }: { name: string; items: ArtItem[]; onOpen: () => void }) {
  const value = {
    name,
    records: items.map((it) => ({ title: it.title, thumb: it.thumb || undefined })),
  };
  return <JsonCard value={value} onClick={onOpen} className="xj-card-square" />;
}

/** A collected-artist card as data: name, number, and what its caption says (records you own, or since when). */
export function ArtistCard({ a, n, owned, onOpen }: { a: SavedArtist; n: number; owned: number; onOpen: () => void }) {
  const value = {
    n,
    name: a.name,
    id: a.id,
    records: owned,
    addedAt: ann(a.addedAt, { comment: dateTime(a.addedAt) }),
    favTracks: a.favTracks?.length ?? 0,
    image: a.image || undefined,
  };
  return <JsonCard value={value} onClick={onOpen} className="xj-card-portrait" />;
}
