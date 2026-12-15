import { motion } from 'framer-motion';
import { type SavedArtist, savedArtists } from '../collection/store';
import { usePlayer } from '../player/PlayerContext';
import type { FavTrack } from '../spotify/types';
import { HeartIcon } from './DetailOverlay';
import { Bind } from './DataView';
import { bound, el, expr, type JNode } from './CodeView';

type Props = {
  artist: SavedArtist;
  /** Open the song's record in the album view (songs don't play on their own). */
  onOpenRecord?: (albumId: string, trackId: string | null) => void;
};

const EMPTY_HINT = 'Open any album and tap ♡ next to a song to keep it here.';

/** The JSX FavTracks renders below, for Code mode. */
export function favTracksCode(artist: SavedArtist, playingId?: string | null, paused?: boolean): JNode {
  const favs = artist.favTracks ?? [];
  return el(
    'FavTracks',
    { artist: expr('saved') },
    el(
      'div',
      { className: 'fav-setlist' },
      el('div', { className: 'fav-setlist-head' }, el('span', { className: 'eyebrow' }, 'Favourite tracks')),
      favs.length
        ? el(
            'ol',
            { className: 'fav-setlist-list' },
            ...favs.map((t, i) =>
              el(
                'motion.li',
                { className: t.id === playingId ? 'is-playing' : undefined },
                el('span', { className: 'fav-num' }, t.id === playingId && !paused ? el('span', { className: 'eq eq-sm' }) : String(i + 1).padStart(2, '0')),
                t.thumb ? bound(el('img', { className: 'fav-thumb', src: t.thumb }), 't.thumb') : el('span', { className: 'fav-thumb' }),
                el(
                  'span',
                  { className: 'fav-text' },
                  bound(el('span', { className: 'fav-title' }, t.title), 't.title'),
                  bound(el('span', { className: 'fav-album' }, t.albumName), 't.albumName'),
                ),
                bound(el('span', { className: 'fav-dur' }, t.duration), 't.duration'),
                el('button', { className: 'fav-heart' }, el('HeartIcon', { filled: true, size: 15 })),
              ),
            ),
          )
        : el('p', { className: 'liner-hint' }, EMPTY_HINT),
    ),
  );
}

/** Songs you hearted for this artist, as a setlist in the hero. Clicking one opens its record. */
export function FavTracks({ artist, onOpenRecord }: Props) {
  const favs = artist.favTracks ?? [];
  const player = usePlayer();
  const playingId = player.nowPlaying?.trackId;

  const rank = (t: FavTrack, i: number) =>
    t.id === playingId && !player.nowPlaying?.paused ? (
      <span className="eq eq-sm" aria-label="Playing">
        <i />
        <i />
        <i />
      </span>
    ) : (
      String(i + 1).padStart(2, '0')
    );

  const unfav = (t: FavTrack) => (
    <button
      className="fav-heart"
      aria-label={`Remove ${t.title} from favourites`}
      title="Remove from favourite tracks"
      onClick={(e) => {
        e.stopPropagation();
        savedArtists.toggleFav(artist.id, t);
      }}
    >
      <HeartIcon filled size={15} />
    </button>
  );

  return (
    <div className="fav-setlist">
      <div className="fav-setlist-head">
        <span className="eyebrow">Favourite tracks</span>
      </div>
      {favs.length ? (
        <ol className="fav-setlist-list">
          {favs.map((t, i) => (
            <motion.li
              key={t.id}
              layout
              className={t.id === playingId ? 'is-playing' : ''}
              onClick={() => onOpenRecord?.(t.albumId, t.id)}
              title={`Open ${t.albumName}`}
            >
              <span className="fav-num">{rank(t, i)}</span>
              <Bind path="t.thumb" from="album.images: ≤320px, saved when you hearted it" kind="image" className="fav-thumb-wire">
                {t.thumb ? <img className="fav-thumb" src={t.thumb} alt="" /> : <span className="fav-thumb" />}
              </Bind>
              <span className="fav-text">
                <span className="fav-title"><Bind path="t.title" from="track.name">{t.title}</Bind></span>
                <span className="fav-album"><Bind path="t.albumName" from="album.name">{t.albumName}</Bind></span>
              </span>
              <span className="fav-dur"><Bind path="t.duration" from="track.duration_ms, as m:ss">{t.duration}</Bind></span>
              {unfav(t)}
            </motion.li>
          ))}
        </ol>
      ) : (
        <p className="liner-hint">{EMPTY_HINT}</p>
      )}
    </div>
  );
}
