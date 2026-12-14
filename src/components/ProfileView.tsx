import { motion } from 'framer-motion';
import { useMemo, useState } from 'react';
import { useCollection, useSavedArtists } from '../collection/store';
import type { User } from '../spotify/types';
import { Json } from './DataView';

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
      <div className="data-mono">
        <Json name="profile" value={profile} className="xray-section profile-json" />
      </div>
    </div>
  );
}
