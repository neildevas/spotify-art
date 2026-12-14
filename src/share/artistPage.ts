import { collection, getSavedArtist, savedArtists, type SavedArtist } from '../collection/store';
import { formatDuration, getAlbumItem, getArtist, getTrack, pickImageSet } from '../spotify/api';
import type { Artist, ArtItem, CollectedRecord, FavTrack } from '../spotify/types';

/**
 * An artist page as a config: the artist and what you've kept for them, as Spotify ids, plus your
 * notes. Everything else (names, covers, durations) is fetched again from Spotify when someone
 * pastes it in, so the config never carries artwork or metadata itself.
 */
export type ArtistPageConfig = {
  sleeve: 'artist-page';
  v: 1;
  /** Spotify artist id. */
  artist: string;
  /** Your records by them (Spotify album ids), oldest release first, as on the page. */
  records: string[];
  /** Your favourite tracks (Spotify track ids), in the order you added them. */
  favTracks: string[];
  /** Your notes about them. */
  note?: string;
};

/** The config for your artist page, from what you've kept. */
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

/**
 * Save the artist from a pasted config. With the config: their records go into your collection, their
 * favourite tracks join yours, and the note fills your notes (if you haven't written any). Without it:
 * just the artist, as if you'd added them from Search.
 */
export function saveFromConfig(page: HydratedPage, config: ArtistPageConfig, withConfig: boolean) {
  savedArtists.add(page.artist);
  if (!withConfig) return;
  for (const item of page.records) if (item.record) collection.add(item.record);
  savedArtists.importFavs(page.artist.id, page.favTracks);
  if (config.note) {
    const cur = getSavedArtist(page.artist.id);
    if (!cur?.note?.trim()) savedArtists.update(page.artist.id, { note: config.note });
  }
}
