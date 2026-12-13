import { motion } from 'framer-motion';
import { type SavedArtist, useCollection } from '../collection/store';
import { ArtistCard, Bind, WireOverlay } from './DataView';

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

  const metaFor = (a: SavedArtist) => {
    const owned = ownedBy.get(a.id) ?? 0;
    return owned
      ? `${owned} record${owned === 1 ? '' : 's'}`
      : `Since ${new Date(a.addedAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`;
  };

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
          {xray ? (
            <ArtistCard a={a} n={i + 1} owned={ownedBy.get(a.id) ?? 0} onOpen={() => onOpenArtist(a)} />
          ) : (
          <button className="artists-card" onClick={() => onOpenArtist(a)}>
            <span className="artists-photo">
              {a.image ? (
                <img src={a.image} alt="" loading="lazy" draggable={false} />
              ) : (
                <span className="artists-initial">{a.name[0]}</span>
              )}
              <span className="artists-num" aria-hidden>
                {String(i + 1).padStart(2, '0')}
              </span>
              <WireOverlay tags={[['a.image', 'artist.images: largest'], ['i + 1', 'position in the list']]} />
            </span>
            <span className="artists-label">
              <motion.span
                className="artists-name"
                layoutId={`artist-${a.id}`}
                transition={{ type: 'spring', stiffness: 300, damping: 32 }}
              >
                <Bind path="a.name" from="artist.name">{a.name}</Bind>
              </motion.span>
              <span className="artists-meta">
                <Bind path={ownedBy.get(a.id) ? 'ownedBy.get(a.id)' : 'a.addedAt'} from={ownedBy.get(a.id) ? 'your records by them' : 'when you added them'} tag="below">
                  {metaFor(a)}
                </Bind>
              </span>
            </span>
          </button>
          )}
        </motion.li>
      ))}
    </ul>
  );
}
