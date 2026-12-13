import { useSyncExternalStore } from 'react';
import type { Artist, ArtItem, TrackEntry } from '../spotify/types';
import { collection, savedArtists, useCollection, useInCollection, type SavedArtist } from '../collection/store';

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

/** A plain value, coloured by type, as JSON writes it. */
function V({ v }: { v: unknown }) {
  const cls = v === null || typeof v === 'boolean' ? 'j-lit' : typeof v === 'number' ? 'j-num' : 'j-str';
  return <span className={cls}>{JSON.stringify(v)}</span>;
}

const K = ({ k }: { k: string }) => <span className="j-key">{k}: </span>;

/**
 * The album view in X-ray: the same layout, but every piece shown as the plain value behind it
 * (title, artists, year, details, tracks) instead of the styled version.
 */
export function AlbumXray({
  item,
  tracks,
  inCollection,
  playingId,
  playable,
  onPlay,
  onArtist,
  onClose,
}: {
  item: ArtItem;
  tracks: TrackEntry[] | null;
  inCollection: boolean;
  playingId?: string;
  playable: boolean;
  onPlay: (index: number) => void;
  onArtist?: (a: { id: string; name: string }) => void;
  onClose: () => void;
}) {
  const artists = item.artists?.length ? item.artists : null;
  return (
    <div className="overlay-stage xray-stage data-mono" onClick={(e) => e.stopPropagation()}>
      <XrayImage src={item.thumb || item.image} urls={[['image', item.image], ['thumb', item.thumb]]} />
      <div className="xray-album">
        <div className="j-punc">{'{'}</div>
        <div className="xa-body">
          {item.rank ? <div><K k="rank" /><V v={item.rank} />,</div> : null}
          <div><K k="title" /><V v={item.title} />,</div>
          <div>
            <K k="artists" />
            {artists ? (
              <>
                [
                {artists.map((a, i) => (
                  <span key={a.id}>
                    {i > 0 && ', '}
                    {onArtist ? (
                      <button className="xa-link" onClick={() => onArtist(a)}>
                        <V v={a.name} />
                      </button>
                    ) : (
                      <V v={a.name} />
                    )}
                  </span>
                ))}
                ],
              </>
            ) : (
              <><V v={item.subtitle} />,</>
            )}
          </div>
          {item.year && <div><K k="year" /><V v={item.year} />,</div>}
          <div>
            <K k="details" />[{item.details.map((d, i) => (<span key={d}>{i > 0 && ', '}<V v={d} /></span>))}],
          </div>
          {item.record && <div><K k="inCollection" /><V v={inCollection} />,</div>}
          <div>
            <K k="tracks" />
            {tracks ? '[' : <><V v={null} />,</>}
          </div>
          {tracks && (
            <ol className="xa-tracks">
              {tracks.map((t, i) => {
                const extra: [string, unknown][] = [];
                if (t.id && t.id === item.highlightTrackId) extra.push(['highlighted', true]);
                if (t.id && item.likedTrackIds?.includes(t.id)) extra.push(['liked', true]);
                if (t.id && t.id === playingId) extra.push(['playing', true]);
                return (
                  <li key={t.id ?? t.rank} className={playable ? 'is-playable' : ''} onClick={playable ? () => onPlay(i) : undefined}>
                    {'{ '}
                    <K k="rank" /><V v={t.rank} />, <K k="title" /><V v={t.title} />, <K k="duration" /><V v={t.duration} />
                    {extra.map(([k, v]) => (
                      <span key={k}>, <K k={k} /><V v={v} /></span>
                    ))}
                    {' }'}
                    {i < tracks.length - 1 ? ',' : ''}
                  </li>
                );
              })}
            </ol>
          )}
          {tracks && <div>],</div>}
          <div><K k="url" /><a className="j-str" href={item.url} target="_blank" rel="noreferrer">{JSON.stringify(item.url)}</a></div>
        </div>
        <div className="j-punc">{'}'}</div>
        <div className="xa-actions">
          {playable && <button onClick={() => onPlay(0)}>play</button>}
          {item.record && (
            <button onClick={() => collection.toggle(item.record!)}>{inCollection ? 'remove from collection' : 'add to collection'}</button>
          )}
          <button onClick={onClose}>close</button>
        </div>
      </div>
    </div>
  );
}

/** The picture as it is (no tilt, no shadow), with the URLs it comes from written under it. */
function XrayImage({ src, urls }: { src: string; urls: [string, string][] }) {
  return (
    <div className="xray-art">
      <div className="xray-art-img">{src ? <img src={src} alt="" draggable={false} /> : null}</div>
      <div className="xray-art-urls">
        {urls
          .filter(([, u]) => u)
          .map(([k, u]) => (
            <div key={k}>
              <K k={k} />
              <a className="j-str" href={u} target="_blank" rel="noreferrer">
                {JSON.stringify(u)}
              </a>
            </div>
          ))}
      </div>
    </div>
  );
}

type Group = 'album' | 'single' | 'all';

/** One release as a single line; click it to open the album view. */
function ReleaseLine({ it, last, onSelect }: { it: ArtItem; last: boolean; onSelect: (it: ArtItem) => void }) {
  const inCol = useInCollection(it.record?.id);
  const rec = it.record;
  return (
    <li className="is-playable xl-line" onClick={() => onSelect(it)}>
      <Thumb src={it.thumb} />
      <span>
        {'{ '}
        <K k="title" /><V v={it.title} />, <K k="year" /><V v={it.year} />
        {rec && <>, <K k="type" /><V v={rec.type} />, <K k="totalTracks" /><V v={rec.totalTracks} /></>}
        {rec && inCol && <>, <K k="inCollection" /><V v={true} /></>}
        <UrlField k="thumb" u={it.thumb} />
        {' }'}
        {last ? '' : ','}
      </span>
    </li>
  );
}

/**
 * The artist page in X-ray: their photo with its URLs, then the page as one object:
 * what Spotify says about them, your records by them, and the discography.
 */
export function ArtistPageXray({
  artist: a,
  saved,
  yours,
  albums,
  group,
  groups,
  onGroup,
  onSelect,
}: {
  artist: Artist;
  saved?: SavedArtist;
  yours: ArtItem[];
  albums: { items: ArtItem[]; loading: boolean; error: Error | null; hasMore: boolean; loadMore: () => void };
  group: Group;
  groups: { id: Group; label: string }[];
  onGroup: (g: Group) => void;
  onSelect: (it: ArtItem) => void;
}) {
  // Spotify also sends type, uri and href; the app's Artist type doesn't list them.
  const artist = a as Artist & { type?: string; uri?: string; href?: string; genres?: string[] };
  const imgs = [...(artist.images ?? [])].sort((x, y) => (y.width ?? 0) - (x.width ?? 0));
  const photo = imgs.find((i) => (i.width ?? 0) <= 320)?.url ?? imgs[0]?.url ?? '';
  return (
    <div className="xray-artist-page data-mono">
      <XrayImage src={photo} urls={imgs.map((i) => [`images[${i.width ?? '?'}]`, i.url] as [string, string])} />
      <div className="xray-album">
        <div className="j-punc">{'{'}</div>
        <div className="xa-body">
          <div><K k="name" /><V v={artist.name} />,</div>
          {artist.type && <div><K k="type" /><V v={artist.type} />,</div>}
          <div><K k="id" /><V v={artist.id} />,</div>
          {artist.uri && <div><K k="uri" /><V v={artist.uri} />,</div>}
          {artist.external_urls?.spotify && (
            <div>
              <K k="url" />
              <a className="j-str" href={artist.external_urls.spotify} target="_blank" rel="noreferrer">
                {JSON.stringify(artist.external_urls.spotify)}
              </a>
              ,
            </div>
          )}
          {artist.genres && artist.genres.length > 0 && (
            <div><K k="genres" />[{artist.genres.map((g, i) => (<span key={g}>{i > 0 && ', '}<V v={g} /></span>))}],</div>
          )}
          <div>
            <K k="collected" /><V v={!!saved} />
            {saved && <>, <K k="addedAt" /><V v={saved.addedAt} /> <span className="xray-dim">{'// ' + new Date(saved.addedAt).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}</span></>}
            ,
          </div>
          {saved && !saved.favTracks?.length && <div><K k="favTracks" />[],</div>}
          {saved?.favTracks && saved.favTracks.length > 0 && (
            <>
              <div><K k="favTracks" />[</div>
              <ol className="xa-tracks">
                {saved.favTracks.map((t, i) => (
                  <li key={t.id}>
                    {'{ '}<K k="title" /><V v={t.title} />, <K k="album" /><V v={t.albumName} />{' }'}
                    {i < saved.favTracks!.length - 1 ? ',' : ''}
                  </li>
                ))}
              </ol>
              <div>],</div>
            </>
          )}
          <div><K k="yourRecords" />{yours.length ? '[' : '[],'}</div>
          {yours.length > 0 && (
            <>
              <ol className="xa-tracks xa-releases">
                {yours.map((it, i) => (
                  <ReleaseLine key={it.key} it={it} last={i === yours.length - 1} onSelect={onSelect} />
                ))}
              </ol>
              <div>],</div>
            </>
          )}
          <div>
            <K k="group" />
            {groups.map((g, i) => (
              <span key={g.id}>
                {i > 0 && <span className="j-punc"> | </span>}
                <button className={`xa-opt ${g.id === group ? 'is-on' : ''}`} onClick={() => onGroup(g.id)} aria-pressed={g.id === group}>
                  {JSON.stringify(g.id)}
                </button>
              </span>
            ))}
            ,
          </div>
          <div><K k="discography" />[</div>
          {albums.error ? (
            <div className="xa-indent"><K k="error" /><V v={albums.error.message} /></div>
          ) : albums.loading && !albums.items.length ? (
            <div className="xa-indent xray-dim">loading…</div>
          ) : (
            <ol className="xa-tracks xa-releases">
              {albums.items.map((it, i) => (
                <ReleaseLine key={it.key} it={it} last={i === albums.items.length - 1 && !albums.hasMore} onSelect={onSelect} />
              ))}
              {albums.hasMore && (
                <li>
                  <button className="xa-link-plain" onClick={albums.loadMore} disabled={albums.loading}>
                    {albums.loading ? '…loading' : '…load more'}
                  </button>
                </li>
              )}
            </ol>
          )}
          <div>]</div>
        </div>
        <div className="j-punc">{'}'}</div>
        <div className="xa-actions">
          <button onClick={() => savedArtists.toggle(a)}>{saved ? 'remove artist from collection' : 'collect artist'}</button>
        </div>
      </div>
    </div>
  );
}

const dateTime = (ms: number) =>
  new Date(ms).toLocaleString(undefined, { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });

/** One collected record as a line: what its tile shows (cover aside), plus when you added it. */
function RecordLine({ it, addedAt, last, onSelect }: { it: ArtItem; addedAt?: number; last: boolean; onSelect: (it: ArtItem) => void }) {
  return (
    <li className="is-playable xl-line" onClick={() => onSelect(it)}>
      <Thumb src={it.thumb} />
      <span>
        {'{ '}
        <K k="title" /><V v={it.title} />, <K k="artist" /><V v={it.subtitle} />, <K k="year" /><V v={it.year} />
        {it.record && <>, <K k="type" /><V v={it.record.type} /></>}
        {addedAt !== undefined && <>, <K k="addedAt" /><V v={addedAt} /> <span className="xray-dim">{'// ' + dateTime(addedAt)}</span></>}
        <UrlField k="thumb" u={it.thumb} />
        {' }'}
        {last ? '' : ','}
      </span>
    </li>
  );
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
  const at = (it: ArtItem) => (it.record ? added.get(it.record.id) : undefined);

  if (!byArtist)
    return (
      <div className="xray-list data-mono">
        <div><K k="records" />[</div>
        <ol className="xa-tracks xa-releases">
          {items.map((it, i) => (
            <RecordLine key={it.key} it={it} addedAt={at(it)} last={i === items.length - 1} onSelect={onSelect} />
          ))}
        </ol>
        <div>]</div>
      </div>
    );

  // Same grouping as the folders: by the record's first artist, in the order they first appear.
  const groups = new Map<string, { artist: { id: string; name: string }; items: ArtItem[] }>();
  for (const it of items) {
    const a = it.artists?.[0] ?? { id: it.subtitle, name: it.subtitle };
    const g = groups.get(a.id) ?? { artist: a, items: [] };
    g.items.push(it);
    groups.set(a.id, g);
  }
  const list = [...groups.values()];
  return (
    <div className="xray-list data-mono">
      <div><K k="byArtist" />{'{'}</div>
      <div className="xa-indent">
        {list.map((g, gi) => (
          <div key={g.artist.id}>
            <div>
              <button className="xa-link" onClick={() => onOpenArtist(g.artist)}>
                <span className="j-key">{JSON.stringify(g.artist.name)}</span>
              </button>
              : [
            </div>
            <ol className="xa-tracks xa-releases">
              {g.items.map((it, i) => (
                <RecordLine key={it.key} it={it} addedAt={at(it)} last={i === g.items.length - 1} onSelect={onSelect} />
              ))}
            </ol>
            <div>]{gi < list.length - 1 ? ',' : ''}</div>
          </div>
        ))}
      </div>
      <div>{'}'}</div>
    </div>
  );
}

/** Collection › Artists in X-ray: each collected artist as a line. */
export function ArtistsXray({ artists, onOpenArtist }: { artists: SavedArtist[]; onOpenArtist: (a: SavedArtist) => void }) {
  return (
    <div className="xray-list data-mono">
      <div><K k="artists" />[</div>
      <ol className="xa-tracks xa-releases">
        {artists.map((a, i) => (
          <li key={a.id} className="is-playable xl-line" onClick={() => onOpenArtist(a)}>
            <Thumb src={a.image} />
            <span>
              {'{ '}
              <K k="name" /><V v={a.name} />, <K k="id" /><V v={a.id} />
              {a.favTracks && a.favTracks.length > 0 && <>, <K k="favTracks" /><V v={a.favTracks.length} /></>}
              , <K k="addedAt" /><V v={a.addedAt} /> <span className="xray-dim">{'// ' + dateTime(a.addedAt)}</span>
              <UrlField k="image" u={a.image} />
              {' }'}
              {i < artists.length - 1 ? ',' : ''}
            </span>
          </li>
        ))}
      </ol>
      <div>]</div>
    </div>
  );
}

/** A small picture at the start of a line, and its URL as the line's last field. */
function Thumb({ src }: { src?: string }) {
  return <span className="xl-thumb">{src ? <img src={src} alt="" loading="lazy" draggable={false} /> : null}</span>;
}
function UrlField({ k, u }: { k: string; u?: string }) {
  if (!u) return null;
  return (
    <>
      , <K k={k} />
      <a className="j-str xl-url" href={u} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
        {JSON.stringify(u)}
      </a>
    </>
  );
}

/** Search results in X-ray: one key per section, one line per result. */
export function SearchXray({
  sections,
  onSelect,
  onArtist,
}: {
  sections: { key: string; artists?: Artist[]; items?: ArtItem[]; loading: boolean }[];
  onSelect: (it: ArtItem) => void;
  onArtist: (a: Artist) => void;
}) {
  return (
    <div className="xray-list data-mono search-xray">
      <div className="j-punc">{'{'}</div>
      <div className="xa-indent">
        {sections.map((sec, si) => {
          const n = sec.artists?.length ?? sec.items?.length ?? 0;
          const end = si < sections.length - 1 ? ',' : '';
          return (
            <div key={sec.key}>
              <div>
                <K k={sec.key} />
                {n ? '[' : sec.loading ? <span className="xray-dim">loading…</span> : `[]${end}`}
              </div>
              {n > 0 && (
                <>
                  <ol className="xa-tracks xa-releases">
                    {sec.artists?.map((a, i) => {
                      const imgs = [...(a.images ?? [])].sort((x, y) => (x.width ?? 0) - (y.width ?? 0));
                      const thumb = imgs.find((im) => (im.width ?? 0) >= 160)?.url ?? imgs[0]?.url;
                      return (
                        <li key={a.id} className="is-playable xl-line" onClick={() => onArtist(a)}>
                          <Thumb src={thumb} />
                          <span>
                            {'{ '}<K k="name" /><V v={a.name} />, <K k="id" /><V v={a.id} />
                            <UrlField k="image" u={thumb} />
                            {' }'}{i < n - 1 ? ',' : ''}
                          </span>
                        </li>
                      );
                    })}
                    {sec.items?.map((it, i) => (
                      <li key={it.key} className="is-playable xl-line" onClick={() => onSelect(it)}>
                        <Thumb src={it.thumb} />
                        <span>
                          {'{ '}
                          <K k="title" /><V v={it.title} />, <K k="artist" /><V v={it.subtitle} />
                          {it.year && <>, <K k="year" /><V v={it.year} /></>}
                          {it.details.length > 0 && <>, <K k="details" />[{it.details.map((d, j) => (<span key={d}>{j > 0 && ', '}<V v={d} /></span>))}]</>}
                          <UrlField k="thumb" u={it.thumb} />
                          {' }'}{i < n - 1 ? ',' : ''}
                        </span>
                      </li>
                    ))}
                  </ol>
                  <div>]{end}</div>
                </>
              )}
            </div>
          );
        })}
      </div>
      <div className="j-punc">{'}'}</div>
    </div>
  );
}
