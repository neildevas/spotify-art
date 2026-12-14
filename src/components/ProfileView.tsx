import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useCollection, useSavedArtists } from '../collection/store';
import type { User } from '../spotify/types';
import { Bind, Json, StateNote, Wiring, ann, useXrayMode } from './DataView';
import type { CollectedRecord } from '../spotify/types';
import type { SavedArtist } from '../collection/store';

type Props = { user: User | null; backLabel: string; onBack: () => void };

const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`;

const read = (key: string) => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? undefined : JSON.parse(raw);
  } catch {
    return undefined;
  }
};

/** Where each part of the profile is kept. Everything else the app stores is a cache of Spotify or sign-in. */
const SOURCES: [string, string][] = [
  ['user', 'Spotify, GET /me'],
  ['records', 'sleeve.collection.v1'],
  ['recordOrder', 'sleeve.collectionOrder'],
  ['artists', 'sleeve.artists.v1'],
  ['lastPlayed', 'sleeve.lastPlayed'],
  ['settings', 'sleeve.view, sleeve.tile, …'],
];

/**
 * Your whole profile as one object. The app keeps it in separate places (mostly this browser's
 * localStorage); this puts them together. Caches of Spotify data and the sign-in token are left out.
 */
export function ProfileView({ user, backLabel, onBack }: Props) {
  const records = useCollection();
  const artists = useSavedArtists();
  const [copied, setCopied] = useState(false);

  const profile = useMemo(
    () => ({
      user: user ? { id: user.id, display_name: user.display_name } : null,
      records,
      recordOrder: read('sleeve.collectionOrder') ?? [],
      artists,
      lastPlayed: read('sleeve.lastPlayed') ?? {},
      settings: {
        view: read('sleeve.view'),
        tileSize: read('sleeve.tile'),
        collectionShelf: read('sleeve.collectionShelf.v2'),
        recordsView: read('sleeve.recordsView'),
        artistsSort: read('sleeve.artistsSort'),
        range: read('sleeve.range'),
        trackMode: read('sleeve.trackMode'),
        artistGroup: read('sleeve.artistGroup'),
        searchFilter: read('sleeve.searchFilter'),
        volume: read('sleeve.volume'),
      },
    }),
    [user, records, artists],
  );

  const text = () => JSON.stringify(profile, null, 2) + '\n';
  const copy = () =>
    navigator.clipboard.writeText(text()).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    });
  const download = () => {
    const url = URL.createObjectURL(new Blob([text()], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sleeve-profile.json';
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="profile-page">
      <div className="artist-topbar">
        <motion.button className="back" onClick={onBack} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
          ← {backLabel}
        </motion.button>
        <div className="profile-actions">
          <button onClick={copy}>{copied ? 'Copied' : 'Copy JSON'}</button>
          <button onClick={download}>Download ↓</button>
        </div>
      </div>
      <h1 className="view-title">
        Your profile <span className="count">{plural(records.length, 'record')} · {plural(artists.length, 'artist')}</span>
      </h1>
      <p className="liner-hint profile-hint">
        Everything Sleeve keeps about you, as one object. The app stores it in a few places, listed here; Spotify caches
        and your sign-in are left out.
      </p>
      <dl className="profile-sources data-mono">
        {SOURCES.map(([k, src]) => (
          <div key={k}>
            <dt>{k}</dt>
            <dd>{src}</dd>
          </div>
        ))}
      </dl>
      <SleeveSummary name={user?.display_name ?? null} records={records} artists={artists} order={profile.recordOrder} />

      <div className="section-head profile-data-head">
        <h2>
          The data <span className="count">everything above is worked out from this</span>
        </h2>
      </div>
      <div className="data-mono profile-code">
        <Json name="profile" value={profile} className="xray-section" />
      </div>
    </div>
  );
}

const monthYear = (t: number) => new Date(t).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

/** The numbers and pictures the summary card shows, all worked out from the profile. */
function summarize(records: CollectedRecord[], artists: SavedArtist[], order: string[]) {
  // Records in your order (as on the Records shelf): arranged ones first, then newest added.
  const at = new Map(order.map((id, i) => [id, i]));
  const ordered = records
    .map((r, i) => ({ r, i }))
    .sort((a, b) => (at.get(a.r.id) ?? -1) - (at.get(b.r.id) ?? -1) || a.i - b.i)
    .map(({ r }) => r);
  // Top artists: who has the most records in your collection.
  const counts = new Map<string, { id: string; name: string; records: number }>();
  for (const r of records)
    for (const a of r.artists) {
      const c = counts.get(a.id) ?? { id: a.id, name: a.name, records: 0 };
      c.records += 1;
      counts.set(a.id, c);
    }
  const photo = new Map(artists.map((a) => [a.id, a.image]));
  const topArtists = [...counts.values()]
    .sort((a, b) => b.records - a.records || a.name.localeCompare(b.name))
    .slice(0, 3)
    .map((a) => ({ ...a, image: photo.get(a.id) ?? null }));
  const firstAdded = Math.min(...records.map((r) => r.addedAt), ...artists.map((a) => a.addedAt));
  return {
    records: records.length,
    albums: records.filter((r) => r.type === 'album').length,
    singles: records.filter((r) => r.type === 'single').length,
    artists: artists.length,
    favTracks: artists.reduce((n, a) => n + (a.favTracks?.length ?? 0), 0),
    since: Number.isFinite(firstAdded) ? firstAdded : null,
    topArtists,
    covers: ordered.slice(0, 6).map((r) => ({ id: r.id, name: r.name, thumb: r.thumb })),
  };
}

/** A small "wrapped" for your collection. UI, Data and Wiring follow the app-wide switch. */
function SleeveSummary({
  name,
  records,
  artists,
  order,
}: {
  name: string | null;
  records: CollectedRecord[];
  artists: SavedArtist[];
  order: string[];
}) {
  const [mode] = useXrayMode();
  const s = useMemo(() => summarize(records, artists, order), [records, artists, order]);

  if (mode === 'data') {
    // The summary object, each value with the line of logic that produced it.
    const value = {
      records: ann(s.records, { comment: 'profile.records.length' }),
      albums: ann(s.albums, { comment: 'records where type == "album"' }),
      singles: ann(s.singles, { comment: 'records where type == "single"' }),
      artists: ann(s.artists, { comment: 'profile.artists.length' }),
      favTracks: ann(s.favTracks, { comment: 'sum of artists[].favTracks.length' }),
      since: s.since === null ? null : ann(s.since, { comment: `earliest addedAt: ${monthYear(s.since)}` }),
      topArtists: s.topArtists,
      covers: s.covers,
    };
    return (
      <div className="sleeve-summary-data data-mono profile-code">
        <Json name="summary" value={value} className="xray-section" />
      </div>
    );
  }

  return (
    <Wiring on={mode === 'wiring'}>
      <section className={`sleeve-summary${mode === 'wiring' ? ' is-wiring' : ''}`}>
        <div className="ss-head">
          <span className="eyebrow">
            Sleeve
            {s.since !== null && (
              <>
                {' · since '}
                <Bind path="summary.since" from="earliest addedAt in records and artists">{monthYear(s.since)}</Bind>
              </>
            )}
          </span>
          <h2 className="ss-title">
            <Bind path="user.display_name" from="Spotify, GET /me">{name ?? 'Your'}</Bind>
            {name ? '’s' : ''} collection
          </h2>
        </div>

        <div className="ss-stats">
          <div>
            <span className="ss-num"><Bind path="summary.records" from="profile.records.length">{s.records}</Bind></span>
            <span className="ss-label">
              records · <Bind path="summary.albums" from='type == "album"'>{s.albums}</Bind> albums,{' '}
              <Bind path="summary.singles" from='type == "single"'>{s.singles}</Bind> singles
            </span>
          </div>
          <div>
            <span className="ss-num"><Bind path="summary.artists" from="profile.artists.length">{s.artists}</Bind></span>
            <span className="ss-label">artists collected</span>
          </div>
          <div>
            <span className="ss-num"><Bind path="summary.favTracks" from="sum of artists[].favTracks.length">{s.favTracks}</Bind></span>
            <span className="ss-label">favourite songs</span>
          </div>
        </div>

        <StateNote className="sn-block" code="covers = records in your order, first 6" value={s.covers.length} />
        {s.covers.length > 0 && (
          <div className="ss-covers">
            {s.covers.map((c) => (
              <Bind key={c.id} path="cover.thumb" from="records[].thumb" kind="image" className="ss-cover-wire">
                <img className="ss-cover" src={c.thumb} alt={c.name} title={c.name} draggable={false} />
              </Bind>
            ))}
          </div>
        )}

        <div className="ss-top">
          <span className="eyebrow">Top artists</span>
          <StateNote className="sn-block" code="most records in your collection, top 3" shows={s.topArtists.length ? '<ol>…</ol>' : '"Add records to see your top artists"'} />
          {s.topArtists.length ? (
            <ol className="ss-artists">
              {s.topArtists.map((a, i) => (
                <li key={a.id}>
                  <span className="ss-rank">{i + 1}</span>
                  <Bind path="a.image" from="artists[].image, if you collected them" kind="image" className="ss-avatar-wire">
                    {a.image ? <img className="ss-avatar" src={a.image} alt="" /> : <span className="ss-avatar ss-avatar-empty">{a.name[0]}</span>}
                  </Bind>
                  <span className="ss-artist-name"><Bind path="a.name" from="records[].artists[].name">{a.name}</Bind></span>
                  <span className="ss-artist-count">
                    <Bind path="a.records" from="records by them">{a.records}</Bind> {a.records === 1 ? 'record' : 'records'}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="liner-hint">Add records to see your top artists.</p>
          )}
        </div>
      </section>
    </Wiring>
  );
}
