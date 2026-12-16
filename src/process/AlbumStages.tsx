import { ArtTile, artTileNode } from '../components/ArtTile';
import { ArtistCardButton, artistCardNode } from '../components/ArtistCards';
import { CodeCard } from '../components/CodeView';
import { ArtistCard, JsonCard, Wiring, ann, dateTime } from '../components/DataView';
import type { SavedArtist } from '../collection/store';
import type { ArtItem, FavTrack } from '../spotify/types';

/**
 * One record (complementary by KALLITECHNIS) shown four ways with the app's own components:
 * Data (Data mode's JSON card), Template (the tile in Wiring), Code (Code mode's JSX) and UI (the tile).
 * The tiles respond to hover like in the app, but don't open anything.
 */
const ADDED_AT = 1797448588241;

const record = {
  id: 'complementary',
  name: 'complementary',
  artists: [{ id: 'kallitechnis', name: 'KALLITECHNIS' }],
  year: '2018',
  type: 'single' as const,
  totalTracks: 1,
  image: 'https://i.scdn.co/image/ab67616d0000b273f054b91da5fca8b91ce50ddf',
  thumb: 'https://i.scdn.co/image/ab67616d00001e02f054b91da5fca8b91ce50ddf',
  url: '',
};

/** A fresh item per tile: each needs its own key (the tile's layoutId). */
function sampleItem(key: string): ArtItem {
  return {
    key: `process-${key}`,
    image: record.image,
    thumb: record.thumb,
    title: record.name,
    subtitle: record.artists[0].name,
    year: record.year,
    details: [],
    url: record.url,
    record,
  };
}

const noop = () => {};

export function StageData() {
  const value = {
    title: record.name,
    artist: record.artists[0].name,
    year: record.year,
    type: record.type,
    addedAt: ann(ADDED_AT, { comment: dateTime(ADDED_AT) }),
    thumb: record.thumb,
    image: record.image,
  };
  return <JsonCard value={value} className="xj-card-square" />;
}

function Tile({ id }: { id: string }) {
  return (
    <ul className="grid process-tile-grid">
      <ArtTile item={sampleItem(id)} index={0} onSelect={noop} tileWidth={300} />
    </ul>
  );
}

export function StageTemplate({ id }: { id: string }) {
  return (
    <Wiring on>
      <Tile id={`${id}-wiring`} />
    </Wiring>
  );
}

export function StageCode() {
  return <CodeCard node={artTileNode(sampleItem('code'))} className="xj-card-square" />;
}

export function StageUI({ id }: { id: string }) {
  return <Tile id={`${id}-ui`} />;
}

/* ---------- The same four stages for an artist card (KALLITECHNIS, 6th in the list) ---------- */

/** Only the count of favourite tracks shows on the card, so these stand in for the two real ones. */
const twoFavs = [0, 1].map((n) => ({ id: `fav-${n}`, title: '', duration: '', url: '', albumId: '', albumName: '' })) as FavTrack[];

const artist: SavedArtist = {
  id: '6i3sYlO1zUHf5IWHpXt4Sl',
  name: 'KALLITECHNIS',
  addedAt: 1797020480555,
  favTracks: twoFavs,
  image: 'https://i.scdn.co/image/ab6761610000e5eb6e227f4271c61a8709bce383',
};
const ARTIST_INDEX = 5; // shown as 06
const ARTIST_RECORDS = 3;

export function ArtistStageData() {
  return <ArtistCard a={artist} n={ARTIST_INDEX + 1} owned={ARTIST_RECORDS} onOpen={noop} />;
}

function ArtistTile({ id }: { id: string }) {
  return (
    <ul className="artists-grid process-tile-grid">
      <li>
        <ArtistCardButton a={artist} i={ARTIST_INDEX} owned={ARTIST_RECORDS} onOpen={noop} layoutId={`process-artist-${id}`} />
      </li>
    </ul>
  );
}

export function ArtistStageTemplate({ id }: { id: string }) {
  return (
    <Wiring on>
      <ArtistTile id={`${id}-wiring`} />
    </Wiring>
  );
}

export function ArtistStageCode() {
  return <CodeCard node={artistCardNode(artist, ARTIST_INDEX, ARTIST_RECORDS)} className="xj-card-portrait" />;
}

export function ArtistStageUI({ id }: { id: string }) {
  return <ArtistTile id={`${id}-ui`} />;
}
