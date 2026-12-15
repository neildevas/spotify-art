import { motion } from 'framer-motion';
import { collection, useInCollection } from '../collection/store';
import type { Like } from '../hooks/useLikes';
import { usePlayer } from '../player/PlayerContext';
import type { ArtItem } from '../spotify/types';
import { Bind, JsonKV, StateNote, Wiring, useXrayMode } from './DataView';
import { CodeNote, CodeSwap, bound, el } from './CodeView';

export type LikeRow = { like: Like; item: ArtItem };

type Props = {
  rows: LikeRow[]; // newest like first
  total: number;
  loading: boolean;
  refreshing: boolean;
  error: Error | null;
  backLabel: string;
  onBack: () => void;
  onOpenRecord: (item: ArtItem) => void;
  onRefresh: () => void;
};

const TYPE: Record<string, string> = { album: 'Album', single: 'Single', compilation: 'Compilation' };

/**
 * Your Spotify liked songs, much like Spotify shows them: click one to open its record, or add the
 * record. A Spotify extra reached from the profile menu, not part of the main tabs.
 */
export function LikesView({ rows, total, loading, refreshing, error, backLabel, onBack, onOpenRecord, onRefresh }: Props) {
  const player = usePlayer();
  const playingId = player.nowPlaying?.trackId;
  const [mode] = useXrayMode();
  const showEmpty = !loading && !error && rows.length === 0;

  return (
    <Wiring on={mode === 'wiring'}>
      <motion.button className="back" onClick={onBack} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
        ← {backLabel}
      </motion.button>
      <div className="toolbar">
        <motion.h1 className="view-title" initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
          Liked songs
          <CodeSwap
            node={
              loading && total
                ? bound(el('span', { className: 'count' }, `Loading ${rows.length.toLocaleString()} of ${total.toLocaleString()}…`), 'rows.length · total')
                : bound(el('span', { className: 'count' }, `${rows.length.toLocaleString()} songs, from Spotify`), 'rows.length')
            }
          >
          <span className="count">
            {loading && total ? (
              <>
                Loading <Bind path="rows.length" from="liked songs loaded so far">{rows.length.toLocaleString()}</Bind> of{' '}
                <Bind path="total" from="saved tracks: total">{total.toLocaleString()}</Bind>…
              </>
            ) : (
              <>
                <Bind path="rows.length" from="your liked songs">{rows.length.toLocaleString()}</Bind> songs, from Spotify
              </>
            )}
          </span>
          </CodeSwap>
        </motion.h1>
        <div className="collection-tools">
          <StateNote code={'refreshing ? "Refreshing…" : "Refresh"'} shows={refreshing ? '"Refreshing…"' : '"Refresh"'} />
          <CodeNote node={el('button', { className: 'text-btn', disabled: loading || refreshing }, refreshing ? 'Refreshing…' : 'Refresh')} />
          <button className="text-btn" onClick={onRefresh} disabled={loading || refreshing} title="Check Spotify for new likes">
            {refreshing ? 'Refreshing…' : 'Refresh'}
          </button>
        </div>
      </div>

      {error && <p className="error">Couldn’t load your liked songs: {error.message}</p>}

      {mode === 'wiring' && (
        <div className="likes-state">
          <StateNote code={'each row: owned ? "✓ In your collection" : "+ Add record"'} />
        </div>
      )}
      {showEmpty ? (
        <p className="search-hint">No liked songs on Spotify yet.</p>
      ) : (
        <div className="likes-table" role="table" aria-label="Your liked songs">
          <div className="likes-row likes-head" role="row">
            <span>#</span>
            <span />
            <span>Song</span>
            <span>Record</span>
            <span>Time</span>
            <span />
          </div>
          {rows.map((r, i) => (
            <LikeItem
              key={r.like.trackId}
              row={r}
              n={i + 1}
              playing={r.like.trackId === playingId}
              paused={!!player.nowPlaying?.paused}
              onOpenRecord={() => onOpenRecord(r.item)}
              data={mode === 'data'}
            />
          ))}
          {loading && <div className="likes-loading">Loading more liked songs…</div>}
        </div>
      )}
    </Wiring>
  );
}

function LikeItem({
  row,
  n,
  playing,
  paused,
  onOpenRecord,
  data,
}: {
  row: LikeRow;
  n: number;
  playing: boolean;
  paused: boolean;
  onOpenRecord: () => void;
  /** Data mode: the row holds what it reads, on one line */
  data?: boolean;
}) {
  const { like, item } = row;
  const record = item.record!;
  const owned = useInCollection(record.id);
  const open = (e: React.MouseEvent) => {
    e.stopPropagation();
    onOpenRecord();
  };
  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    collection.toggle(record);
  };
  if (data)
    return (
      <div className="likes-row likes-row-data data-mono" role="row" tabIndex={0} onClick={onOpenRecord} onKeyDown={(e) => e.key === 'Enter' && onOpenRecord()} title={`Open ${record.name}`}>
        {/* The row's data, set in the same columns as the row it replaces */}
        <span className="likes-n">{n}</span>
        <span className="likes-data-cell likes-data-song">
          <JsonKV k="like.name" v={like.name} />
          <JsonKV k="like.artists" v={like.artists} />
          <JsonKV k="like.duration" v={like.duration} />
        </span>
        <span className="likes-data-cell">
          <JsonKV k="record.name" v={record.name} />
          <JsonKV k="record.type" v={record.type} />
          {item.thumb ? (
            <span className="xj xj-kv">
              <span className="j-key">item.thumb</span>:{' '}
              <a className="j-str j-url" href={item.thumb} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()}>
                "{item.thumb}" ↗
              </a>
            </span>
          ) : (
            <JsonKV k="item.thumb" v={null} />
          )}
        </span>
        <span className="likes-data-cell likes-data-end">
          <JsonKV k="owned" v={!!owned} />
          <button className="likes-data-action" onClick={toggle}>
            {owned ? 'remove record' : 'add record'}
          </button>
        </span>
      </div>
    );
  return (
    <div
      className={`likes-row ${playing ? 'is-playing' : ''}`}
      role="row"
      tabIndex={0}
      onClick={onOpenRecord}
      onKeyDown={(e) => e.key === 'Enter' && onOpenRecord()}
      title={`Open ${record.name}`}
    >
      <span className="likes-n">
        {playing && !paused ? (
          <span className="eq eq-sm" aria-label="Playing">
            <i />
            <i />
            <i />
          </span>
        ) : (
          <>
            <span className="likes-num"><Bind path="n" from="position, newest like first">{n}</Bind></span>
          </>
        )}
      </span>
      <button className="likes-cover-btn" onClick={open} title={`Open ${record.name}`}>
        <Bind path="item.thumb" from="album.images: ≤320px" kind="image" className="fav-thumb-wire">
          {item.thumb ? <img className="likes-cover" src={item.thumb} alt="" loading="lazy" /> : <span className="likes-cover" />}
        </Bind>
      </button>
      <span className="likes-song">
        <span className="likes-title"><Bind path="like.name" from="track.name">{like.name}</Bind></span>
        <span className="likes-sub"><Bind path="like.artists" from="track.artists[].name, joined">{like.artists}</Bind></span>
      </span>
      <span className="likes-record">
        <button className="likes-record-link" onClick={open} title={`Open ${record.name}`}>
          <Bind path="record.name" from="track.album.name">{record.name}</Bind>
        </button>
        <span className="likes-type"> · <Bind path="record.type" from="album.album_type">{TYPE[record.type] ?? 'Album'}</Bind></span>
      </span>
      <span className="likes-meta"><Bind path="like.duration" from="track.duration_ms, as m:ss">{like.duration}</Bind></span>
      <button
        className={`likes-add ${owned ? 'is-in' : ''}`}
        onClick={toggle}
        title={owned ? 'Remove this record from your collection' : 'Add this record to your collection'}
      >
        {owned ? (
          <>
            <span className="when-idle">✓ In your collection</span>
            <span className="when-hover">Remove</span>
          </>
        ) : (
          '+ Add record'
        )}
      </button>
    </div>
  );
}
