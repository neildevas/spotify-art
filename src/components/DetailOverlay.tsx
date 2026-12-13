import { motion } from 'framer-motion';
import { isValidElement, useEffect, useRef } from 'react';
import { useAlbumTracks } from '../hooks/useAlbumTracks';
import { PlayButton } from '../player/PlayButton';
import { usePlayer } from '../player/PlayerContext';
import { CollectButton } from './CollectButton';
import { useAfterRecord } from '../player/AfterRecord';
import { savedArtists, useSavedArtist } from '../collection/store';
import { useDominantColor } from '../hooks/useDominantColor';
import { useTilt } from '../hooks/useTilt';
import type { ArtItem } from '../spotify/types';
import { isPlayable } from '../spotify/api';
import { AlbumXray, Bind, Control, Wiring, XraySwitch, usePreview, useXrayMode } from './DataView';
import { useInCollection } from '../collection/store';

/** Where each line of item.details comes from, for the Wiring view */
function detailFrom(src: 'track' | 'album', i: number) {
  const fields = src === 'track'
    ? ['track.album.name', 'track.duration_ms, as m:ss', 'track.explicit']
    : ['album.album_type', 'album.total_tracks', 'when you saved it'];
  return fields[i] ?? 'details';
}

type Props = {
  item: ArtItem;
  onClose: () => void;
  onStep: (dir: -1 | 1) => void;
  /** Jump to an artist's page; artist names become links when this is set. */
  onArtist?: (artist: { id: string; name: string }) => void;
};

const ease = [0.22, 1, 0.36, 1] as const;

export function DetailOverlay({ item, onClose, onStep, onArtist }: Props) {
  // Grouped top tracks bring their own list; everything else fetches the album's tracklist.
  const fetched = useAlbumTracks(item.tracks ? undefined : item.albumId);
  const tracklist = item.tracks ?? fetched;
  const listRef = useRef<HTMLOListElement>(null);
  const player = usePlayer();
  // Playback is enabled for records in the Collection tab.
  const playable = isPlayable(item) && !player.needsReconnect;
  // Songs can be hearted on albums by an artist you've collected.
  const favArtist = useSavedArtist(item.albumId ? item.artists?.[0]?.id : undefined);
  const favIds = new Set((favArtist?.favTracks ?? []).map((t) => t.id));
  // Wiring: preview a heart or the add button either way, without changing anything
  const [favPick, setFavPick] = usePreview<Record<string, boolean | undefined>>();
  const isFav = (id: string) => favPick?.[id] ?? favIds.has(id);
  const [collectPick, setCollectPick] = usePreview<boolean>();
  useEffect(() => {
    listRef.current?.querySelector('.is-current')?.scrollIntoView({ block: 'nearest' });
  }, [tracklist]);

  // X-ray here is the view's own state: it lasts while the view is open, and the next album opens styled.
  // (Not the shared store: changing that as the overlay unmounts left its invisible layer over the page.)
  const [mode] = useXrayMode();
  const xray = mode === 'data';
  // Songs open their record; their title and artists come from the track, records' from the album.
  const src = item.details[0]?.startsWith('From ') ? 'track' : 'album';
  const inCollection = useInCollection(item.record?.id);

  const color = useDominantColor(item.thumb);
  // Same hover tilt + glare as the grid tiles, a little gentler at this size.
  const tilt = useTilt(6);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onStep(1);
      if (e.key === 'ArrowLeft') onStep(-1);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [onClose, onStep]);

  return (
    <motion.div
      className="overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
      onClick={onClose}
      style={{ '--ambient': color ?? 'rgb(30,30,34)' } as React.CSSProperties}
    >
      {/* Huge blurred copy of the art as the room's light */}
      <motion.div
        key={item.image}
        className="overlay-bloom"
        style={{ backgroundImage: `url("${item.thumb}")` }}
        initial={{ opacity: 0, scale: 1.2 }}
        animate={{ opacity: 0.55, scale: 1 }}
        transition={{ duration: 1.2, ease }}
      />

      <Wiring on={mode === 'wiring'}>
      <div className={`overlay-stage${xray ? ' is-xray' : ''}${mode === 'wiring' ? ' is-wiring' : ''}`} onClick={(e) => e.stopPropagation()}>
        {/* Tilt lives on wrappers so it doesn't fight the shared-layout zoom on .overlay-art */}
        <Bind path="item.image · item.thumb" from={`${src === 'track' ? 'track.album' : 'album'}.images: largest · ≤320px`} kind="image" className="wire-cover">
        <div className="overlay-art-wrap" {...tilt.handlers}>
          <motion.div className="overlay-tilt" style={{ rotateX: tilt.rotateX, rotateY: tilt.rotateY }}>
            <motion.div
              className="overlay-art"
              layoutId={item.key}
              transition={{ type: 'spring', stiffness: 300, damping: 32 }}
            >
              {/* thumb is already cached → instant; full-res fades in over it */}
              <img src={item.thumb} alt="" draggable={false} />
              <motion.img
                src={item.image}
                alt={`${item.title} artwork`}
                draggable={false}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 0.2 }}
              />
              <motion.span className="overlay-glare" style={{ background: tilt.glare }} />
            </motion.div>
          </motion.div>
        </div>
        </Bind>

        {xray && (
          <AlbumXray
            item={item}
            tracks={tracklist}
            inCollection={!!inCollection}
            playingId={player.nowPlaying?.trackId ?? undefined}
            playable={playable}
            onPlay={(i) => player.playAlbum(item.albumId!, i)}
            onArtist={onArtist}
            suggest={isPlayable(item) && item.record ? <SuggestNextButton record={item.record} plain /> : undefined}
            fav={favArtist ? { ids: favIds } : undefined}
          />
        )}
        <motion.div
          key={item.key}
          className="overlay-info"
          // Hidden, not unmounted, in X-ray: taking it out while the view was open kept the view from ever closing
          // (its exit never finished, leaving an invisible layer over the page).
          style={xray ? { display: 'none' } : undefined}
          initial="hidden"
          animate="show"
          variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}
        >
          {[
            item.rank ? (
              <p className="eyebrow" key="r">
                {item.tracks ? 'Best rank · No. ' : 'No. '}
                <Bind path="item.rank" from="your top tracks (index + 1)">{item.rank}</Bind>
              </p>
            ) : null,
            <h2 key="t">
              <Bind path="item.title" from={`${src}.name`}>
                {item.title}
              </Bind>
            </h2>,
            <p className="overlay-artist" key="a">
              {onArtist && item.artists?.length
                ? item.artists.map((a, i) => (
                    <span key={a.id}>
                      {i > 0 && ', '}
                      <button className="artist-link" onClick={() => onArtist(a)}>
                        <Bind path={`item.artists[${i}].name`} from={`${src}.artists[${i}].name`}>{a.name}</Bind>
                      </button>
                    </span>
                  ))
                : <Bind path="item.subtitle" from={`${src}.artists[].name, joined`}>{item.subtitle}</Bind>}
            </p>,
            <ul className="overlay-meta" key="m">
              {item.year && (
                <li>
                  <Bind path="item.year" from={`${src === 'track' ? 'track.album.' : ''}release_date (year)`}>{item.year}</Bind>
                </li>
              )}
              {item.details.map((d, i) => (
                <li key={d}>
                  <Bind path={`item.details[${i}]`} from={detailFrom(src, i)}>{d}</Bind>
                </li>
              ))}
            </ul>,
            tracklist?.length ? (
              <ol className="tracklist" ref={listRef} key="tl">
                {tracklist.map((t, i) => (
                  <li
                    key={t.id ?? t.rank}
                    className={[
                      t.id && t.id === item.highlightTrackId ? 'is-current' : '',
                      playable ? 'is-playable' : '',
                      t.id && t.id === player.nowPlaying?.trackId ? 'is-playing' : '',
                      t.id && item.likedTrackIds?.includes(t.id) ? 'is-liked' : '',
                    ].join(' ')}
                    onClick={playable ? () => player.playAlbum(item.albumId!, i) : undefined}
                  >
                    <span className="tl-rank">
                      {t.id && t.id === player.nowPlaying?.trackId && !player.nowPlaying.paused ? (
                        <span className="eq eq-sm" aria-label="Playing">
                          <i />
                          <i />
                          <i />
                        </span>
                      ) : (
                        <Bind path="t.rank" from="track.track_number">{t.rank}</Bind>
                      )}
                    </span>
                    {playable ? (
                      <span className="tl-title"><Bind path="t.title" from="track.name">{t.title}</Bind></span>
                    ) : (
                      <a href={t.url} target="_blank" rel="noreferrer" className="tl-title">
                        <Bind path="t.title" from="track.name">{t.title}</Bind>
                      </a>
                    )}
                    <span className="tl-dur"><Bind path="t.duration" from="track.duration_ms, as m:ss">{t.duration}</Bind></span>
                    {favArtist && t.id && (
                      <button
                        className={`tl-fav ${isFav(t.id) ? 'is-fav' : ''}`}
                        aria-pressed={isFav(t.id)}
                        aria-label={isFav(t.id) ? `Remove ${t.title} from favourites` : `Favourite ${t.title}`}
                        title={isFav(t.id) ? 'Remove from favourite tracks' : `Favourite (shows on ${favArtist.name}’s page)`}
                        onClick={(e) => {
                          e.stopPropagation();
                          savedArtists.toggleFav(favArtist.id, {
                            id: t.id!,
                            title: t.title,
                            duration: t.duration,
                            url: t.url,
                            albumId: item.albumId!,
                            albumName: item.title,
                            image: item.image,
                            thumb: item.thumb,
                          });
                        }}
                      >
                        <HeartIcon filled={isFav(t.id)} />
                      </button>
                    )}
                    {favArtist && t.id && (
                      <Control
                        name={i === 0 ? 'favIds.has(t.id)' : ''}
                        options={[false, true] as const}
                        value={isFav(t.id)}
                        live={favIds.has(t.id)}
                        onPick={(v) => setFavPick({ ...favPick, [t.id!]: v })}
                      />
                    )}
                  </li>
                ))}
              </ol>
            ) : null,
            <div className="overlay-actions" key="l">
              {isPlayable(item) && (
                <Bind path="item.albumId" from="album.id" kind="slot">
                  <PlayButton albumId={item.albumId!} variant="large" />
                </Bind>
              )}
              {isPlayable(item) && item.record && <SuggestNextButton record={item.record} />}
              {item.record && (
                <Bind path="inCollection" from="collection.has(record.id)" kind="slot">
                  <CollectButton record={item.record} isSong={!!item.highlightTrackId} preview={collectPick} />
                </Bind>
              )}

              <Bind path="item.url" from={`${src}.external_urls.spotify`} kind="slot">
                <a className="btn-ghost" href={item.url} target="_blank" rel="noreferrer">
                  Open in Spotify ↗
                </a>
              </Bind>
              {item.record && mode === 'wiring' && (
                // Local state behind the buttons, on its own line under them
                <div className="wire-controls">
                  <Control
                    name="inCollection"
                    options={[false, true] as const}
                    value={collectPick ?? !!inCollection}
                    live={!!inCollection}
                    onPick={setCollectPick}
                    note="→ the add button's label"
                  />
                </div>
              )}
            </div>,
          ]
            .filter(Boolean)
            .map((child, i) => (
              <motion.div
                key={isValidElement(child) && child.key != null ? child.key : i}
                variants={{
                  hidden: { opacity: 0, y: 14, filter: 'blur(6px)' },
                  show: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease } },
                }}
              >
                {child}
              </motion.div>
            ))}
        </motion.div>
      </div>
      </Wiring>

      <XraySwitch className="overlay-xray" />
      <button className="overlay-close" onClick={onClose} aria-label="Close">
        ×
      </button>
      <div className="overlay-hint">← → to browse · esc to close</div>
    </motion.div>
  );
}

export function HeartIcon({ filled, size = 16 }: { filled?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path
        d="M12 20.5s-7.5-4.6-9.3-9.2C1.4 8 3.4 4.5 6.9 4.5c2.1 0 3.6 1.2 5.1 3 1.5-1.8 3-3 5.1-3 3.5 0 5.5 3.5 4.2 6.8-1.8 4.6-9.3 9.2-9.3 9.2z"
        fill={filled ? 'currentColor' : 'none'}
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Make this record the one in the player's Suggest panel (same as choosing it there). */
function SuggestNextButton({ record, plain }: { record: NonNullable<ArtItem['record']>; plain?: boolean }) {
  const { nowPlaying, notify } = usePlayer();
  const { cratePick, choose, reroll } = useAfterRecord();
  // The Suggest panel lives in the player, and there's no point suggesting what's already on.
  if (!nowPlaying || nowPlaying.albumId === record.id) return null;
  const isSuggested = cratePick?.id === record.id;
  return (
    <button
      className={plain ? undefined : `btn-ghost btn-suggest ${isSuggested ? 'is-on' : ''}`}
      onClick={() => {
        if (isSuggested) {
          reroll();
          notify('Back to a random suggestion');
          return;
        }
        choose(record);
        notify(`“${record.name}” is your suggested next. It’s under Suggest in the player.`);
      }}
      title={isSuggested ? 'Swap it for a random suggestion' : 'Put this record in the player’s Suggest panel. It won’t play by itself.'}
    >
      {plain ? (
        isSuggested ? 'remove suggestion' : 'suggest next'
      ) : isSuggested ? (
        <>
          <span className="when-idle">✓ Suggested next</span>
          <span className="when-hover">Remove</span>
        </>
      ) : (
        '✦ Suggest next'
      )}
    </button>
  );
}

