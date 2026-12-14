import type { SavedArtist } from '../collection/store';
import { formatDuration, getAlbumItem, getArtist, getTrack, pickImageSet } from '../spotify/api';
import type { Artist, ArtItem, CollectedRecord, FavTrack } from '../spotify/types';

/**
 * Your artist page, packaged: only what's yours, as Spotify ids. Everything else (names, covers,
 * durations) is fetched again from Spotify when someone opens it, so the file never carries the
 * artwork or metadata itself.
 */
export type ArtistPageConfig = {
  sleeve: 'artist-page';
  v: 1;
  /** Spotify artist id. */
  artist: string;
  /** Your records by them (Spotify album ids), oldest release first, as on the page. */
  records: string[];
  /** Songs you hearted (Spotify track ids), in the order you added them. */
  favTracks: string[];
  /** Your liner notes, if you wrote any. */
  note?: string;
};

/** The config for an artist page, from what you've kept. */
export function buildConfig(artistId: string, saved: SavedArtist | undefined, records: CollectedRecord[]): ArtistPageConfig {
  const yours = records
    .filter((r) => r.artists.some((a) => a.id === artistId))
    .sort((x, y) => x.year.localeCompare(y.year));
  const config: ArtistPageConfig = {
    sleeve: 'artist-page',
    v: 1,
    artist: artistId,
    records: yours.map((r) => r.id),
    favTracks: (saved?.favTracks ?? []).map((t) => t.id),
  };
  if (saved?.note?.trim()) config.note = saved.note.trim();
  return config;
}

/** Save the config as a .sleeve.json file. */
export function downloadConfig(config: ArtistPageConfig, artistName: string) {
  const slug = artistName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'artist';
  const blob = new Blob([JSON.stringify(config, null, 2) + '\n'], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${slug}.sleeve.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const SPOTIFY_ID = /^[0-9A-Za-z]{22}$/;

/** Read a config from text. Throws an Error that says what's wrong, in plain words. */
export function parseConfig(text: string): ArtistPageConfig {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    throw new Error('This isn’t valid JSON.');
  }
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw new Error('Expected a JSON object.');
  const o = raw as Record<string, unknown>;
  if (o.sleeve !== 'artist-page') throw new Error('Not a Sleeve artist page: "sleeve" should be "artist-page".');
  if (o.v !== 1) throw new Error(`Unknown version ${JSON.stringify(o.v)}: this app reads version 1.`);
  if (typeof o.artist !== 'string' || !SPOTIFY_ID.test(o.artist)) throw new Error('"artist" should be a Spotify artist id.');
  const ids = (k: 'records' | 'favTracks') => {
    const v = o[k] ?? [];
    if (!Array.isArray(v) || v.some((x) => typeof x !== 'string' || !SPOTIFY_ID.test(x)))
      throw new Error(`"${k}" should be a list of Spotify ids.`);
    return [...new Set(v as string[])];
  };
  const config: ArtistPageConfig = { sleeve: 'artist-page', v: 1, artist: o.artist, records: ids('records'), favTracks: ids('favTracks') };
  if (o.note !== undefined) {
    if (typeof o.note !== 'string') throw new Error('"note" should be text.');
    if (o.note.trim()) config.note = o.note.trim();
  }
  return config;
}

/** The config with its ids filled in from Spotify. Ids Spotify no longer knows are listed in `missing`. */
export type HydratedPage = {
  artist: Artist;
  records: ArtItem[];
  favTracks: FavTrack[];
  missing: { records: string[]; favTracks: string[] };
};

/** Fetch everything the config points at, one id at a time (Spotify no longer offers batch lookups). */
export async function hydrate(config: ArtistPageConfig): Promise<HydratedPage> {
  const [artist, records, tracks] = await Promise.all([
    getArtist(config.artist),
    Promise.allSettled(config.records.map((id) => getAlbumItem(id))),
    Promise.allSettled(config.favTracks.map((id) => getTrack(id))),
  ]);
  const missing = { records: [] as string[], favTracks: [] as string[] };
  const okRecords: ArtItem[] = [];
  records.forEach((r, i) => (r.status === 'fulfilled' ? okRecords.push(r.value) : missing.records.push(config.records[i])));
  const favTracks: FavTrack[] = [];
  tracks.forEach((r, i) => {
    if (r.status !== 'fulfilled') return void missing.favTracks.push(config.favTracks[i]);
    const t = r.value;
    favTracks.push({
      id: t.id,
      title: t.name,
      duration: formatDuration(t.duration_ms),
      url: t.external_urls.spotify,
      albumId: t.album.id,
      albumName: t.album.name,
      ...pickImageSet(t.album.images),
    });
  });
  return { artist, records: okRecords, favTracks, missing };
}
