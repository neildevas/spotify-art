import { useSyncExternalStore } from 'react';
import type { Artist, ArtItem, CollectedRecord, TrackEntry } from '../spotify/types';
import type { SavedArtist } from '../collection/store';

/* ---------- X-ray: show the field behind each piece of the page. One switch for the whole app ---------- */

const XRAY_KEY = 'sleeve.xray';
const listeners = new Set<() => void>();
let xrayOn = (() => {
  try {
    return localStorage.getItem(XRAY_KEY) === '1';
  } catch {
    return false;
  }
})();

export function setXray(on: boolean) {
  xrayOn = on;
  try {
    localStorage.setItem(XRAY_KEY, on ? '1' : '0');
  } catch {
    /* private mode: just don't remember it */
  }
  listeners.forEach((l) => l());
}

/** Whether X-ray is on, shared by the artist page and the album view. */
export function useXray(): [boolean, (on: boolean) => void] {
  const on = useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => xrayOn,
  );
  return [on, setXray];
}

/** One field: key in blue, value coloured by type. */
export function XField({ k, v, dim }: { k: string; v: unknown; dim?: string }) {
  const cls = v === null || typeof v === 'boolean' ? 'j-lit' : typeof v === 'number' ? 'j-num' : 'j-str';
  return (
    <span className="xf">
      <span className="j-key">{k}</span> <span className={cls}>{JSON.stringify(v)}</span>
      {dim && <span className="xray-dim"> = {dim}</span>}
    </span>
  );
}

const when = (ms: number) =>
  new Date(ms).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/** Under the artist's name: what Spotify (and your collection) says about them. */
export function ArtistXray({ artist: a, releases, saved }: { artist: Artist; releases: number; saved?: SavedArtist }) {
  // Spotify sends type and (sometimes) genres too; the app's Artist type doesn't list them.
  const artist = a as Artist & { type?: string; genres?: string[] };
  const sizes = (artist.images ?? []).map((i) => i.width).filter(Boolean);
  return (
    <div className="xray-fields xray-artist data-mono">
      <XField k="name" v={artist.name} />
      <div className="xray-row">
        <XField k="type" v={artist.type ?? 'artist'} />
        <XField k="releases" v={releases} />
      </div>
      <span className="xray-dim">id {artist.id}</span>
      {sizes.length > 0 && <span className="xray-dim">images {sizes.join(' · ')} px</span>}
      {artist.genres && artist.genres.length > 0 && <XField k="genres" v={artist.genres} />}
      {saved && <XField k="addedAt" v={saved.addedAt} dim={when(saved.addedAt)} />}
    </div>
  );
}

/** The records grid, with each record's fields written under its cover. */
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
          <li key={it.key} className="xray-item">
            <button className="xray-cover" onClick={() => onSelect(it)} aria-label={`Open ${it.title}`}>
              {it.thumb || it.image ? <img src={it.thumb || it.image} alt="" draggable={false} loading="lazy" /> : null}
            </button>
            <RecordXray item={it} addedAt={mine?.addedAt} />
          </li>
        );
      })}
    </ul>
  );
}

/** A record's fields: under a cover in the grid, and in the album view. */
export function RecordXray({ item, addedAt }: { item: ArtItem; addedAt?: number }) {
  const rec = item.record;
  const id = rec?.id ?? item.albumId;
  return (
    <div className="xray-fields data-mono">
      <XField k="title" v={item.title} />
      <div className="xray-row">
        <XField k="year" v={item.year} />
        {rec && <XField k="type" v={rec.type} />}
      </div>
      {rec && <XField k="totalTracks" v={rec.totalTracks} />}
      {id && <span className="xray-dim">albumId {id}</span>}
      {addedAt !== undefined && <XField k="addedAt" v={addedAt} dim={when(addedAt)} />}
    </div>
  );
}

/** Under a song in the album view's tracklist. */
export function TrackXray({ t }: { t: TrackEntry }) {
  return (
    <span className="tl-xray data-mono">
      <XField k="rank" v={t.rank} /> <XField k="duration" v={t.duration} />
      {t.id && <span className="xray-dim"> id {t.id}</span>}
    </span>
  );
}
