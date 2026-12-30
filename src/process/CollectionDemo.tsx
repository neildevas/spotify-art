import { LayoutGroup } from 'framer-motion';
import { useLayoutEffect, useRef, useState } from 'react';
import { CollectionView } from '../components/CollectionView';
import { XrayScope, XraySwitch, type XrayMode } from '../components/DataView';
import type { SavedArtist } from '../collection/store';
import type { ArtItem, RecordInfo } from '../spotify/types';
import { ViewsPlayer } from './ViewStages';

/**
 * "The four viewing modes in the app": the app's own collection screen and mode switch, with a fixed
 * example collection. Nothing here signs in, calls Spotify or touches the reader's collection: the covers are
 * local files, the switch only changes this demo (XrayScope), and nothing else works except scrolling inside
 * the Code and Data cards.
 */

const DESCRIPTIONS: Record<XrayMode, [label: string, text: string]> = {
  ui: ['UI', 'The finished interface.'],
  code: ['Code', 'The code used to render the interface.'],
  wiring: ['Wiring', 'The UI template, with each element labelled according to the data it uses.'],
  data: ['Data', 'The underlying information that populates the interface.'],
};

type Row = [cover: string, albumId: string, title: string, artist: string, year: string, type: RecordInfo['type'], addedAt: number];

const ROWS: Row[] = [
  ['complementary', '2fJ8xeHTyM1AFd946hvZee', 'complementary', 'KALLITECHNIS', '2018', 'single', 1797448588241],
  ['wakelee', '0GbDeEjX8o4ZVjwVs56nvg', 'wakelee', 'wakelee', '2023', 'album', 1797447786799],
  ['section-80', '1bkN9nIkkCnXeG4yitVS1J', 'Section.80', 'Kendrick Lamar', '2011', 'album', 1797447417170],
  ['the-new-abnormal', '2xkZV2Hl1Omi8rk2D7t5lN', 'The New Abnormal', 'The Strokes', '2020', 'album', 1797447299995],
  ['reality-awaits', '6x0nmCMjHeuN3rYBmI5Bor', 'Reality Awaits', 'The Strokes', '2026', 'album', 1797447296916],
  ['lucky-song-7', '6vtYTmK07RguZCw1MEXCQa', 'Lucky (Song 7)', 'Busty and the Bass', '2024', 'single', 1797361145745],
  ['wandering-lies', '5ypRKrHR9cPkfsw1NxOlD4', 'Wandering Lies', 'Busty and the Bass', '2023', 'single', 1797361142650],
  ['forever-never-cares', '0PZsrNZyuxUaJAxVJ3eI5B', 'Forever Never Cares (Deluxe Edition)', 'Busty and the Bass', '2024', 'album', 1797361134250],
  ['abbey-road', '0ETFjACtuP2ADo6LFhL6HN', 'Abbey Road (Remastered 2009)', 'The Beatles', '1969', 'album', 1797359739241],
  ['chasing-summer', '7mU7c3lx4jCFocOYEc2rs7', 'Chasing Summer', 'SiR', '2019', 'album', 1797131827785],
];

const RECORDS: ArtItem[] = ROWS.map(([cover, albumId, title, artist, year, type, addedAt]) => {
  const src = `/process-media/covers/${cover}.jpg`;
  const url = `https://open.spotify.com/album/${albumId}`;
  const artists = [{ id: artist, name: artist }];
  return {
    // "record-": a tile in the collection, as in the app
    key: `record-${albumId}`,
    albumId,
    image: src,
    thumb: src,
    title,
    subtitle: artist,
    year,
    details: [type === 'single' ? 'Single' : 'Album'],
    url,
    artists,
    record: { id: albumId, name: title, artists, year, type, totalTracks: 1, image: src, thumb: src, url },
    addedAt,
  };
});

const artistsOf = (records: ArtItem[]): SavedArtist[] =>
  [...new Map(records.map((r) => [r.subtitle, { id: r.subtitle, name: r.subtitle, addedAt: r.addedAt! }])).values()];

/** The app's layout width, columns and records for a frame this wide; it's then scaled to fit the frame. */
function layoutFor(frame: number) {
  if (frame >= 960) return { width: Math.max(1240, frame), columns: 5, count: 10 };
  if (frame >= 560) return { width: Math.max(800, frame), columns: 3, count: 6 };
  return { width: 460, columns: 2, count: 6 };
}

const noop = () => {};

export function CollectionDemo() {
  const [mode, setMode] = useState<XrayMode>('ui');
  const [frame, setFrame] = useState(1240);
  const box = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const fit = () => setFrame(el.clientWidth);
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // The screen's own controls and covers can't be clicked or focused. After every render, as switching remounts them.
  useLayoutEffect(() => {
    box.current?.querySelectorAll<HTMLElement>('.toolbar, .collection-shelves, .tile-btn').forEach((el) => (el.inert = true));
  });
  // Nor can records be dragged: stopped here, before the tiles' own listeners
  useLayoutEffect(() => {
    const el = box.current;
    const stop = (e: Event) => (e.preventDefault(), e.stopPropagation());
    el?.addEventListener('dragstart', stop, true);
    return () => el?.removeEventListener('dragstart', stop, true);
  }, []);

  const { width, columns, count } = layoutFor(frame);
  const records = RECORDS.slice(0, count);
  const [label, text] = DESCRIPTIONS[mode];

  return (
    <XrayScope mode={mode} onMode={setMode}>
      <figure className="mswitch process-demo">
        <div className="process-demo-bar">
          <XraySwitch className="mswitch-big" />
          <p className="process-hint">Interactive preview of the collection. Use the mode switch to explore its four representations.</p>
        </div>
        <div
          ref={box}
          className={`process-demo-frame${columns === 2 ? ' is-narrow' : columns === 3 ? ' is-medium' : ''}`}
          role="group"
          aria-label={`Sleeve’s record collection in ${label} mode`}
        >
          <div style={{ width, zoom: frame / width, '--demo-columns': columns } as React.CSSProperties}>
            {/* Its own group, so its tiles and pills never animate to or from the app's */}
            <LayoutGroup id="process-demo">
              <ViewsPlayer>
                <CollectionView
                  artists={artistsOf(records)}
                  records={records}
                  totalRecords={records.length}
                  query=""
                  onQuery={noop}
                  shelf="records"
                  onShelf={noop}
                  recordsView="order"
                  onRecordsView={noop}
                  artistsSort="recent"
                  onArtistsSort={noop}
                  tileSize={240}
                  onSelect={noop}
                  onOpenArtist={noop}
                  onOpenArtistRef={noop}
                  onCollectArtist={noop}
                  onBrowse={noop}
                  onBrowseLikes={noop}
                  onArrange={noop}
                />
              </ViewsPlayer>
            </LayoutGroup>
          </div>
        </div>
        <figcaption aria-live="polite">
          <strong>{label}:</strong> {text}
        </figcaption>
      </figure>
    </XrayScope>
  );
}
