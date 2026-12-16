import { type ReactNode, useLayoutEffect, useRef, useState } from 'react';
import { AlbumStage } from '../components/DetailOverlay';
import { ArtistHero } from '../components/SearchView';
import type { XrayMode } from '../components/DataView';
import type { SavedArtist } from '../collection/store';
import { PlayerProvider } from '../player/PlayerContext';
import { AfterRecordProvider } from '../player/AfterRecord';
import type { Artist, ArtItem, TrackEntry } from '../spotify/types';

/**
 * The album view and the artist page header, each shown in all four modes with the app's own
 * components and fixed sample data (Abbey Road / The Beatles). Each is laid out at the app's size,
 * then scaled down to fit its frame. Buttons and links are inert here (see .process-view in process.css).
 */

const ALBUM_ID = '0ETFjACtuP2ADo6LFhL6HN';
const ARTIST_ID = '3WrFJ7ztbogyGnTHbHJFl2';

const TRACKS: [string, string][] = [
  ['Come Together', '4:20'],
  ['Something', '3:02'],
  ["Maxwell's Silver Hammer", '3:28'],
  ['Oh! Darling', '3:27'],
  ["Octopus's Garden", '2:51'],
  ["I Want You (She's So Heavy)", '7:47'],
  ['Here Comes The Sun', '3:06'],
  ['Because', '2:46'],
  ['You Never Give Me Your Money', '4:03'],
  ['Sun King', '2:26'],
  ['Mean Mr Mustard', '1:07'],
  ['Polythene Pam', '1:13'],
  ['She Came In Through The Bathroom Window', '1:59'],
  ['Golden Slumbers', '1:32'],
  ['Carry That Weight', '1:36'],
  ['The End', '2:22'],
  ['Her Majesty', '0:26'],
];

const tracklist: TrackEntry[] = TRACKS.map(([title, duration], i) => ({
  rank: i + 1,
  title: `${title} - Remastered 2009`,
  duration,
  url: `https://open.spotify.com/album/${ALBUM_ID}`,
  // Sample ids: the rows only need one each so their hearts show, as on a collected artist's records
  id: `abbey-road-${i + 1}`,
}));

const IMAGE = 'https://i.scdn.co/image/ab67616d0000b273dc30583ba717007b00cceb25';
const THUMB = 'https://i.scdn.co/image/ab67616d00001e02dc30583ba717007b00cceb25';

/** A fresh item per frame: the key is the cover's layoutId. */
function albumItem(mode: XrayMode): ArtItem {
  return {
    key: `record-process-${mode}`,
    albumId: ALBUM_ID,
    image: IMAGE,
    thumb: THUMB,
    title: 'Abbey Road (Remastered 2009)',
    subtitle: 'The Beatles',
    artists: [{ id: ARTIST_ID, name: 'The Beatles' }],
    year: '1969',
    details: ['Album', '17 tracks', 'Added Dec 15, 2026'],
    url: `https://open.spotify.com/album/${ALBUM_ID}`,
    record: {
      id: ALBUM_ID,
      name: 'Abbey Road (Remastered 2009)',
      artists: [{ id: ARTIST_ID, name: 'The Beatles' }],
      year: '1969',
      type: 'album',
      totalTracks: 17,
      image: IMAGE,
      thumb: THUMB,
      url: `https://open.spotify.com/album/${ALBUM_ID}`,
    },
  } as ArtItem;
}

const artist = {
  id: ARTIST_ID,
  name: 'The Beatles',
  type: 'artist',
  uri: `spotify:artist:${ARTIST_ID}`,
  external_urls: { spotify: `https://open.spotify.com/artist/${ARTIST_ID}` },
  images: [{ url: 'https://i.scdn.co/image/ab6761610000e5eb357fdaf56c64a36a36741538', width: 640, height: 640 }],
} as unknown as Artist;

const saved: SavedArtist = {
  id: ARTIST_ID,
  name: 'The Beatles',
  image: 'https://i.scdn.co/image/ab6761610000e5eb357fdaf56c64a36a36741538',
  addedAt: 1797449190684,
  favTracks: [],
};

/** What the header's stats line shows in the app: "10+ releases · 1 in your collection". */
const SAMPLE_RELEASES = { count: 10, more: true };

const noop = () => {};

/** Lays its child out `width` px wide, then zooms it to fit the frame. */
function Scaled({ width, children }: { width: number; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [zoom, setZoom] = useState(0.5);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setZoom(el.clientWidth / width);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, [width]);
  return (
    <div ref={box} className="process-scaled">
      <div style={{ width, zoom }}>{children}</div>
    </div>
  );
}

export function AlbumView({ mode }: { mode: XrayMode }) {
  return (
    <div className="process-view process-view-album">
      <Scaled width={1180}>
        <AlbumStage
          item={albumItem(mode)}
          tracklist={tracklist}
          mode={mode}
          playable
          onPlay={noop}
          onArtist={noop}
          favArtist={saved}
          fixedInCollection
        />
      </Scaled>
    </div>
  );
}

export function ArtistView({ mode }: { mode: XrayMode }) {
  return (
    <div className="process-view process-view-artist">
      <Scaled width={1240}>
        <ArtistHero
          artist={artist}
          saved={saved}
          mode={mode}
          releases={SAMPLE_RELEASES}
          owned={1}
          fixedSaved
          layoutId={`process-artist-hero-${mode}`}
        />
      </Scaled>
    </div>
  );
}

/** Play and Suggest next need the player; this one stays idle (nothing here can start it). */
export function ViewsPlayer({ children }: { children: ReactNode }) {
  return (
    <PlayerProvider preview>
      <AfterRecordProvider>{children}</AfterRecordProvider>
    </PlayerProvider>
  );
}
