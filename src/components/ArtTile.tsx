import { motion } from 'framer-motion';
import { memo, useEffect, useRef, useState } from 'react';
import { collection, useInCollection } from '../collection/store';
import { useTilt } from '../hooks/useTilt';
import { PlayButton } from '../player/PlayButton';
import type { ArtItem } from '../spotify/types';
import { isPlayable } from '../spotify/api';
import { Bind, RecordCard, WireOverlay, useWiring, useXrayMode } from './DataView';
import { CodeCard, bound, el } from './CodeView';
import { useLayoutMode } from './LayoutMode';

type Props = {
  item: ArtItem;
  index: number;
  onSelect: (item: ArtItem) => void;
  /** Approximate rendered width in CSS px, used to choose between the 300px and 640px covers. */
  tileWidth: number;
  collectToggle?: boolean;
  onCollectArtist?: (artist: { id: string; name: string }) => void;
  /** Drag-to-arrange handlers from the grid (Records → Your order). */
  reorder?: { start: (key: string) => void; over: (key: string, after: boolean) => void; end: () => void };
  dragging?: boolean;
  /** X-ray: the tile's data in place of the art (same size, still draggable). 'thumb' leaves out `image`. */
  xray?: 'full' | 'thumb';
};

export const ArtTile = memo(function ArtTile({
  item,
  index,
  onSelect,
  tileWidth,
  collectToggle,
  onCollectArtist,
  reorder,
  dragging,
  xray,
}: Props) {
  const [loaded, setLoaded] = useState(false);
  const liRef = useRef<HTMLLIElement>(null);
  const reorderRef = useRef(reorder);
  reorderRef.current = reorder;

  // Native drag and drop, wired by hand: framer-motion claims the onDrag* props for its own gestures.
  const canReorder = !!reorder;
  useEffect(() => {
    const el = liRef.current;
    if (!el || !canReorder) return;
    const onStart = (e: DragEvent) => {
      e.dataTransfer?.setData('text/plain', item.key);
      if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move';
      reorderRef.current?.start(item.key);
    };
    const onOver = (e: DragEvent) => {
      e.preventDefault();
      if (e.dataTransfer) e.dataTransfer.dropEffect = 'move';
      const r = el.getBoundingClientRect();
      reorderRef.current?.over(item.key, e.clientX > r.left + r.width / 2);
    };
    const onDrop = (e: DragEvent) => e.preventDefault();
    const onEnd = () => reorderRef.current?.end();
    el.addEventListener('dragstart', onStart);
    el.addEventListener('dragover', onOver);
    el.addEventListener('drop', onDrop);
    el.addEventListener('dragend', onEnd);
    return () => {
      el.removeEventListener('dragstart', onStart);
      el.removeEventListener('dragover', onOver);
      el.removeEventListener('drop', onDrop);
      el.removeEventListener('dragend', onEnd);
    };
  }, [canReorder, item.key]);

  const { rotateX, rotateY, glare, handlers, reset } = useTilt(9);
  const wiring = useWiring();
  // Songs carry their album's art; records their own.
  const src = item.details[0]?.startsWith('From ') ? 'track.album' : 'album';

  const collected = useInCollection(item.record?.id);
  // Inside the Collection view every tile is collected, so the mark would just be noise there.
  const showMark = collected && !item.key.startsWith('record-');

  const stackDepth = Math.min((item.tracks?.length ?? 1) - 1, 2);
  // Albums with several of your top tracks get a bigger slot on the wall.
  const featured = (item.tracks?.length ?? 0) >= 3;

  // While its album is open, a tile that switched to its Data or Code card leaves the cover to the
  // album view when it comes back: taking the shared layoutId then would fly the open cover into
  // this tile and hide it. It takes the layoutId again as the view closes, so the cover still zooms back.
  const open = useLayoutMode().selectedKey === item.key;
  const [xmode] = useXrayMode();
  const asCard = xmode === 'code' || !!xray;
  const [leftWhileOpen, setLeftWhileOpen] = useState(false);
  if (open && asCard && !leftWhileOpen) setLeftWhileOpen(true);
  if (!open && leftWhileOpen) setLeftWhileOpen(false);
  const quiet = open && leftWhileOpen;

  if (xmode === 'code') {
    // The JSX below, as it renders for this item (same branches, live values)
    const node = artTileNode(item, {
      featured,
      canReorder,
      stackDepth,
      showMark,
      collectArtist: !!onCollectArtist,
      collectToggle,
      collected,
    });
    return (
      <motion.li
        ref={liRef}
        draggable={canReorder || undefined}
        className={`tile${dragging ? ' tile-dragging' : ''}`}
        layout="position"
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: (index % 50) * 0.018 }}
      >
        <CodeCard node={node} onClick={() => onSelect(item)} className="xj-card-square" label={`Code for ${item.title}`} />
      </motion.li>
    );
  }

  if (xray)
    return (
      <motion.li
        ref={liRef}
        draggable={canReorder || undefined}
        className={`tile${dragging ? ' tile-dragging' : ''}`}
        layout="position"
        initial={{ opacity: 0, y: 18, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: (index % 50) * 0.018 }}
      >
        <RecordCard it={item} onSelect={onSelect} withImage={xray === 'full'} withInCollection={!!collectToggle} />
      </motion.li>
    );

  return (
    <motion.li
      ref={liRef}
      draggable={canReorder || undefined}
      className={`tile${featured ? ' tile-featured' : ''}${isPlayable(item) ? ' tile-playable' : ''}${dragging ? ' tile-dragging' : ''}${wiring ? ' wiring-on' : ''}`}
      layout="position"
      initial={{ opacity: 0, y: 18, scale: 0.94 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: (index % 50) * 0.018 }}
    >
      <motion.button
        className="tile-btn"
        {...handlers}
        onClick={() => {
          reset();
          onSelect(item);
        }}
        style={{ rotateX, rotateY }}
        whileTap={{ scale: 0.97 }}
        aria-label={`${item.title} by ${item.subtitle}`}
      >
        {/* Extra sleeves peeking out behind = more tracks from this record */}
        {Array.from({ length: stackDepth }, (_, i) => (
          <span
            key={i}
            className={`tile-stack tile-stack-${i + 1}`}
            style={{ backgroundImage: `url("${item.thumb}")` }}
            aria-hidden
          />
        ))}

        <motion.div
          key={quiet ? 'art-quiet' : 'art'}
          className="tile-art"
          layoutId={quiet ? undefined : item.key}
          transition={{ type: 'spring', stiffness: 300, damping: 32 }}
        >
          <img
            src={item.thumb}
            srcSet={item.thumb !== item.image ? `${item.thumb} 300w, ${item.image} 640w` : undefined}
            sizes={`(max-width: 760px) 50vw, ${featured ? tileWidth * 2 : tileWidth}px`}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            onLoad={() => setLoaded(true)}
            className={loaded ? 'is-loaded' : ''}
          />
          <motion.span className="tile-glare" style={{ background: glare }} />
          <WireOverlay path="item.thumb" from={`${src}.images: ≤320px`} />
        </motion.div>

        {item.rank && <span className="tile-rank"><Bind path="item.rank" from="your top tracks (index + 1)">{item.rank}</Bind></span>}
        {item.tracks && item.tracks.length > 1 && <span className="tile-count">{item.tracks.length} tracks</span>}
        {showMark &&
          (wiring ? (
            // Template: the disc stands for this binding
            <span className="tile-collected-wire wire-text" title="collected ← useInCollection(item.record.id)">{'{collected}'}</span>
          ) : (
            <span className="tile-collected" title="In your collection" aria-label="In your collection" />
          ))}
        {onCollectArtist && item.artists?.[0] && (
          // A single record can grow into the whole artist
          <span
            role="button"
            tabIndex={0}
            className="collect-artist-btn"
            title={`Add ${item.artists[0].name}`}
            onClick={(e) => {
              e.stopPropagation();
              onCollectArtist(item.artists![0]);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onCollectArtist(item.artists![0]);
              }
            }}
          >
            + Add artist
          </span>
        )}
        {collectToggle && item.record && (
          // span, not button: it sits inside the tile's button
          <span
            role="button"
            tabIndex={0}
            className={`add-btn ${collected ? 'is-in' : ''}`}
            title={collected ? 'Remove from your collection' : 'Add to your collection'}
            aria-label={collected ? `Remove ${item.title} from your collection` : `Add ${item.title} to your collection`}
            aria-pressed={collected}
            onClick={(e) => {
              e.stopPropagation();
              collection.toggle(item.record!);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                collection.toggle(item.record!);
              }
            }}
          >
            {collected ? '✓' : '+'}
          </span>
        )}
        {/* Playback starts in the Collection tab */}
        {isPlayable(item) && <PlayButton albumId={item.albumId!} />}

        <span className="tile-caption">
          <span className="tile-title"><Bind path="item.title" from={`${src === 'track.album' ? 'track' : 'album'}.name`}>{item.title}</Bind></span>
          <span className="tile-sub"><Bind path="item.subtitle" from={`${src}.artists[].name, joined`}>{item.subtitle}</Bind></span>
        </span>
      </motion.button>
    </motion.li>
  );
});

/** ArtTile's JSX as it renders for this item (same branches, live values), for Code mode. */
export function artTileNode(
  item: ArtItem,
  o: {
    featured?: boolean;
    canReorder?: boolean;
    stackDepth?: number;
    showMark?: boolean;
    collectArtist?: boolean;
    collectToggle?: boolean;
    collected?: boolean;
  } = {},
) {
  const tileCls = `tile${o.featured ? ' tile-featured' : ''}${isPlayable(item) ? ' tile-playable' : ''}`;
  return el(
    'motion.li',
    { className: tileCls, draggable: o.canReorder || undefined },
    el(
      'motion.button',
      { className: 'tile-btn' },
      ...Array.from({ length: o.stackDepth ?? 0 }, (_, i) => el('span', { className: `tile-stack tile-stack-${i + 1}` })),
      el('motion.div', { className: 'tile-art' }, bound(el('img', { src: item.thumb }), 'item.thumb')),
      item.rank && bound(el('span', { className: 'tile-rank' }, item.rank), 'item.rank'),
      item.tracks && item.tracks.length > 1 && el('span', { className: 'tile-count' }, `${item.tracks.length} tracks`),
      o.showMark && el('span', { className: 'tile-collected' }),
      o.collectArtist && item.artists?.[0] && el('span', { role: 'button', className: 'collect-artist-btn' }, '+ Add artist'),
      o.collectToggle && item.record && bound(el('span', { role: 'button', className: `add-btn ${o.collected ? 'is-in' : ''}`.trim() }, o.collected ? '✓' : '+'), 'collected'),
      isPlayable(item) && el('PlayButton', { albumId: item.albumId }),
      el(
        'span',
        { className: 'tile-caption' },
        bound(el('span', { className: 'tile-title' }, item.title), 'item.title'),
        bound(el('span', { className: 'tile-sub' }, item.subtitle), 'item.subtitle'),
      ),
    ),
  );
}
