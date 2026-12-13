import { useState } from 'react';
import type { SavedArtist } from '../collection/store';
import type { Artist, ArtItem, CollectedRecord } from '../spotify/types';

/* ---------- Which view the artist page shows: the records, or the data behind them ---------- */

export type ArtistView = 'records' | 'raw' | 'xray';
const VIEW_KEY = 'sleeve.artistView';

export function useArtistView(): [ArtistView, (v: ArtistView) => void] {
  const [view, setView] = useState<ArtistView>(() => {
    const v = typeof localStorage !== 'undefined' ? localStorage.getItem(VIEW_KEY) : null;
    return v === 'raw' || v === 'xray' ? v : 'records';
  });
  const set = (v: ArtistView) => {
    setView(v);
    try {
      localStorage.setItem(VIEW_KEY, v);
    } catch {
      /* private mode: just don't remember it */
    }
  };
  return [view, set];
}

/* ---------- Raw: the JSON behind the page, one part at a time ---------- */

type Section = { id: string; path: string; summary: string; source: string; value: unknown };

export function DataRaw({
  artist,
  albums,
  records,
  saved,
}: {
  artist: Artist;
  albums: { items: ArtItem[]; loading: boolean; error: Error | null; hasMore: boolean };
  /** Your collected records by this artist, as stored. */
  records: CollectedRecord[];
  saved: SavedArtist | undefined;
}) {
  const albumsState = { items: albums.items, loading: albums.loading, error: albums.error?.message ?? null, hasMore: albums.hasMore };
  const sections: Section[] = [
    {
      id: 'artist',
      path: 'artist',
      summary: `1 artist · ${Object.keys(artist).length} fields · ${artist.images?.length ?? 0} image sizes`,
      source: 'Spotify artist object',
      value: artist,
    },
    {
      id: 'albums',
      path: 'albums.items',
      summary: `${albums.items.length}${albums.hasMore ? '+' : ''} releases${yearSpan(albums.items)}`,
      source: 'Spotify releases, as Sleeve shapes them',
      value: albums.items,
    },
    {
      id: 'records',
      path: 'records',
      summary: `${records.length} record${records.length === 1 ? '' : 's'} in your collection`,
      source: 'Your Sleeve collection',
      value: records,
    },
    ...(saved
      ? [{ id: 'saved', path: 'savedArtist', summary: 'Collected artist, notes and favourite tracks', source: 'Your Sleeve collection', value: saved }]
      : []),
    {
      id: 'all',
      path: '{ … } whole page',
      summary: 'Everything above in one object',
      source: 'All of it together',
      value: { artist, albums: albumsState, records, ...(saved ? { savedArtist: saved } : {}) },
    },
  ];

  const [sel, setSel] = useState('artist');
  const [copied, setCopied] = useState(false);
  const cur = sections.find((s) => s.id === sel) ?? sections[0];
  const json = JSON.stringify(cur.value, null, 2);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(json);
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    } catch {
      /* clipboard blocked: nothing to do */
    }
  };

  return (
    <div className="data-raw">
      <aside className="data-raw-side">
        <p className="eyebrow">What this page is made of</p>
        {sections.map((s) => (
          <button key={s.id} className={`data-sec ${s.id === cur.id ? 'active' : ''}`} onClick={() => setSel(s.id)}>
            <span className="data-sec-path">{s.path}</span>
            <span className="data-sec-sum">{s.summary}</span>
            <span className="data-sec-src">{s.source}</span>
          </button>
        ))}
      </aside>
      <div className="data-code">
        <div className="data-code-bar">
          <span className="data-mono">{cur.path}</span>
          <span className="data-code-meta">
            {json.split('\n').length} lines ·{' '}
            <button className="data-link" onClick={copy}>
              {copied ? 'Copied' : 'Copy JSON'}
            </button>
          </span>
        </div>
        <div className="data-code-body data-mono" key={cur.id}>
          <JsonNode value={cur.value} depth={0} last />
        </div>
      </div>
    </div>
  );
}

function yearSpan(items: ArtItem[]) {
  const ys = items.map((i) => +i.year).filter(Boolean);
  if (!ys.length) return '';
  const lo = Math.min(...ys);
  const hi = Math.max(...ys);
  return lo === hi ? ` · ${lo}` : ` · ${lo} to ${hi}`;
}

/** One value of the tree. Objects and arrays fold when you click their bracket. */
function JsonNode({
  k,
  value,
  depth,
  last,
  startFolded,
}: {
  k?: string;
  value: unknown;
  depth: number;
  last: boolean;
  startFolded?: boolean;
}) {
  // Keep it readable: in a long list only the first entry starts open, and big lists below the top start folded.
  const [open, setOpen] = useState(() => !startFolded && (depth < 2 || !(Array.isArray(value) && value.length > 3)));
  const comma = last ? '' : ',';
  const key = k !== undefined && <span className="j-key">{JSON.stringify(k)}: </span>;
  const pad = { paddingLeft: depth ? 18 : 0 };

  if (value && typeof value === 'object') {
    const arr = Array.isArray(value);
    const entries: [string | undefined, unknown][] = arr
      ? (value as unknown[]).map((v) => [undefined, v])
      : Object.entries(value as Record<string, unknown>);
    const [o, c] = arr ? ['[', ']'] : ['{', '}'];
    // A folded object shows its name or title, so a folded list still reads like a list.
    const obj = value as Record<string, unknown>;
    const label = !arr && (typeof obj.title === 'string' ? obj.title : typeof obj.name === 'string' ? obj.name : null);
    if (!entries.length)
      return (
        <div style={pad}>
          {key}
          <span className="j-punc">{o + c}</span>
          <span className="j-punc">{comma}</span>
        </div>
      );
    return (
      <div style={pad}>
        <button className="j-fold" onClick={() => setOpen(!open)} aria-expanded={open}>
          <span className="j-caret">{open ? '▾' : '▸'}</span>
          {key}
          <span className="j-punc">{o}</span>
          {!open && (
            <>
              <span className="j-folded">
                {' '}
                {entries.length} {arr ? (entries.length === 1 ? 'item' : 'items') : entries.length === 1 ? 'key' : 'keys'}{' '}
              </span>
              {label && <span className="j-str">{JSON.stringify(label)} </span>}
              <span className="j-punc">
                {c}
                {comma}
              </span>
            </>
          )}
        </button>
        {open && (
          <>
            {entries.map(([kk, v], i) => (
              <JsonNode
                key={kk ?? i}
                k={kk}
                value={v}
                depth={depth + 1}
                last={i === entries.length - 1}
                startFolded={arr && entries.length > 3 && i > 0}
              />
            ))}
            <div>
              <span className="j-punc">
                {c}
                {comma}
              </span>
            </div>
          </>
        )}
      </div>
    );
  }

  const cls = value === null || typeof value === 'boolean' ? 'j-lit' : typeof value === 'number' ? 'j-num' : 'j-str';
  const text = JSON.stringify(value) ?? 'undefined';
  const isUrl = typeof value === 'string' && /^https:\/\//.test(value);
  return (
    <div style={pad} className="j-leaf">
      {key}
      {isUrl ? (
        <a className={cls} href={value as string} target="_blank" rel="noreferrer">
          {text}
        </a>
      ) : (
        <span className={cls}>{text}</span>
      )}
      <span className="j-punc">{comma}</span>
    </div>
  );
}

/* ---------- X-ray: the normal grid, with the field behind each piece written under it ---------- */

export function XrayGrid({
  items,
  loading,
  collected,
  onSelect,
}: {
  items: ArtItem[];
  loading: boolean;
  /** Collected records by id, for addedAt. */
  collected: Map<string, CollectedRecord>;
  onSelect: (item: ArtItem) => void;
}) {
  if (loading && !items.length) return <p className="liner-hint">Loading…</p>;
  return (
    <ul className="xray-grid">
      {items.map((it) => {
        const rec = it.record;
        const mine = rec ? collected.get(rec.id) : undefined;
        return (
          <li key={it.key} className={`xray-item ${mine ? 'mine' : ''}`}>
            <button className="xray-cover" onClick={() => onSelect(it)} aria-label={`Open ${it.title}`}>
              {it.thumb || it.image ? <img src={it.thumb || it.image} alt="" draggable={false} loading="lazy" /> : null}
              {mine && <span className="xray-badge">In collection</span>}
            </button>
            <dl className="xray-fields data-mono">
              <Field k="title" v={it.title} />
              <div className="xray-row">
                <Field k="year" v={it.year} />
                {rec && <Field k="type" v={rec.type} />}
              </div>
              {rec && <Field k="totalTracks" v={rec.totalTracks} />}
              {(rec?.id ?? it.albumId) && (
                <div className="xray-dim">
                  albumId {rec?.id ?? it.albumId}
                </div>
              )}
              {mine && (
                <div>
                  <span className="j-key">addedAt</span> <span className="j-num">{mine.addedAt}</span>{' '}
                  <span className="xray-dim">
                    = {new Date(mine.addedAt).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                  </span>
                </div>
              )}
            </dl>
          </li>
        );
      })}
    </ul>
  );
}

function Field({ k, v }: { k: string; v: string | number }) {
  return (
    <div>
      <span className="j-key">{k}</span> <span className={typeof v === 'number' ? 'j-num' : 'j-str'}>{JSON.stringify(v)}</span>
    </div>
  );
}
