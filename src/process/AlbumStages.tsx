import { ArtTile, artTileNode } from '../components/ArtTile';
import { CodeCard } from '../components/CodeView';
import { JsonCard, Wiring, ann, dateTime } from '../components/DataView';
import type { ArtItem } from '../spotify/types';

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

function Tile({ id, captions }: { id: string; captions?: boolean }) {
  return (
    // grid-captions: the app's captioned tile style (title and artist always visible, under the art)
    <ul className={`grid process-tile-grid${captions ? ' grid-captions' : ''}`}>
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
  return <Tile id={`${id}-ui`} captions />;
}
