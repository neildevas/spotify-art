import { motion } from 'framer-motion';
import { type SavedArtist, useCollection } from '../collection/store';
import { ArtistCard, Bind, WireOverlay, useXrayMode } from './DataView';
import { CodeCard, bound, el } from './CodeView';

const ease = [0.22, 1, 0.36, 1] as const;

/** Collected artists as portrait "sleeves": photo with a number, a thin rule, then the name. */
export function ArtistCards({
  artists,
  onOpenArtist,
  xray,
}: {
  artists: SavedArtist[];
  onOpenArtist: (a: SavedArtist) => void;
  /** X-ray: each card becomes a block of its data, same size. */
  xray?: boolean;
}) {
  // How many of each artist's records you've also collected
  const records = useCollection();
  const ownedBy = new Map<string, number>();
  records.forEach((r) => r.artists.forEach((x) => ownedBy.set(x.id, (ownedBy.get(x.id) ?? 0) + 1)));

  const code = useXrayMode()[0] === 'code';

  return (
    <ul className="artists-grid">
      {artists.map((a, i) => (
        <motion.li
          key={a.id}
          layout="position"
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease, delay: Math.min(i, 15) * 0.03 }}
        >
          {code ? (
            <CodeCard node={artistCardNode(a, i, ownedBy.get(a.id))} onClick={() => onOpenArtist(a)} className="xj-card-portrait" />
          ) : xray ? (
            <ArtistCard a={a} n={i + 1} owned={ownedBy.get(a.id) ?? 0} onOpen={() => onOpenArtist(a)} />
          ) : (
            <ArtistCardButton a={a} i={i} owned={ownedBy.get(a.id)} onOpen={() => onOpenArtist(a)} />
          )}
        </motion.li>
      ))}
    </ul>
  );
}

const since = (addedAt: string | number) =>
  new Date(addedAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });

/** One artist card (photo, number, name, records or "since"). `layoutId` defaults to the artist's, for the page transition. */
export function ArtistCardButton({
  a,
  i,
  owned,
  onOpen,
  layoutId = `artist-${a.id}`,
}: {
  a: SavedArtist;
  i: number;
  owned?: number;
  onOpen: () => void;
  layoutId?: string;
}) {
  return (
    <button className="artists-card" onClick={onOpen}>
      <span className="artists-photo">
        {a.image ? (
          <img src={a.image} alt="" loading="lazy" draggable={false} />
        ) : (
          <span className="artists-initial">{a.name[0]}</span>
        )}
        <span className="artists-num" aria-hidden>
          <Bind path="i + 1" from="position in the list">{String(i + 1).padStart(2, '0')}</Bind>
        </span>
        <WireOverlay path="a.image" from="artist.images: largest" />
      </span>
      <span className="artists-label">
        <motion.span className="artists-name" layoutId={layoutId} transition={{ type: 'spring', stiffness: 300, damping: 32 }}>
          <Bind path="a.name" from="artist.name">{a.name}</Bind>
        </motion.span>
        <span className="artists-meta">
          {owned ? (
            <>
              <Bind path="ownedBy.get(a.id)" from="your records by them">{owned}</Bind>
              {owned === 1 ? ' record' : ' records'}
            </>
          ) : (
            <>
              Since <Bind path="a.addedAt" from="when you added them">{since(a.addedAt)}</Bind>
            </>
          )}
        </span>
      </span>
    </button>
  );
}

/** Code mode: the card's JSX, as it renders for this artist. */
export function artistCardNode(a: SavedArtist, i: number, owned?: number) {
  return el(
    'motion.li',
    null,
    el(
      'button',
      { className: 'artists-card' },
      el(
        'span',
        { className: 'artists-photo' },
        a.image ? bound(el('img', { src: a.image }), 'a.image') : bound(el('span', { className: 'artists-initial' }, a.name[0]), 'a.name[0]'),
        bound(el('span', { className: 'artists-num' }, String(i + 1).padStart(2, '0')), 'i + 1'),
      ),
      el(
        'span',
        { className: 'artists-label' },
        bound(el('motion.span', { className: 'artists-name' }, a.name), 'a.name'),
        owned
          ? bound(el('span', { className: 'artists-meta' }, `${owned}${owned === 1 ? ' record' : ' records'}`), 'ownedBy.get(a.id)')
          : bound(el('span', { className: 'artists-meta' }, `Since ${since(a.addedAt)}`), 'a.addedAt'),
      ),
    ),
  );
}
