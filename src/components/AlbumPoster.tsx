import { Fragment, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { pickImageSet } from '../spotify/api';
import type { Artist, ArtItem, TrackEntry } from '../spotify/types';
import type { SavedArtist } from '../collection/store';

type Value = Record<string, unknown>;

/**
 * A poster of a record: its cover, whole and untouched, above the data object the app holds for it,
 * printed on the colour sampled from the cover.
 */
export function AlbumPoster({ item, tracks, color, onClose }: { item: ArtItem; tracks: TrackEntry[] | null; color: string; onClose: () => void }) {
  const value: Value = {
    title: item.title,
    artists: item.artists?.length ? item.artists.map((a) => a.name) : [item.subtitle],
    year: item.year || undefined,
    type: item.record?.type,
    id: item.albumId,
    tracks: tracks?.map((t) => ({ rank: t.rank, title: t.title, duration: t.duration })) ?? null,
    url: item.url,
    image: item.image,
  };
  return <Poster image={item.image} alt={`${item.title} artwork`} color={color} value={value} onClose={onClose} />;
}

/**
 * An artist's poster: their photo, a row of the records on it, and the object: who they are,
 * the records (yours by them, or their releases when you have none), and what you've kept of theirs.
 */
export function ArtistPoster({
  artist,
  saved,
  yours,
  releases,
  color,
  onClose,
}: {
  artist: Artist;
  saved?: SavedArtist;
  yours: ArtItem[];
  releases: ArtItem[];
  color: string;
  onClose: () => void;
}) {
  const { image } = pickImageSet(artist.images);
  const shown = (yours.length ? yours : releases).slice(0, 12);
  const records = shown.map((it) => ({ year: it.year || null, title: it.title, type: it.record?.type ?? null }));
  const value: Value = {
    name: artist.name,
    id: artist.id,
    addedAt: saved ? new Date(saved.addedAt).toISOString().slice(0, 10) : undefined,
    [yours.length ? 'yours' : 'releases']: records,
    favTracks: saved?.favTracks?.length ? saved.favTracks.map((t) => ({ title: t.title, albumName: t.albumName })) : undefined,
    note: saved?.note || undefined,
    url: artist.external_urls.spotify,
    image: image || undefined,
  };
  return (
    <Poster image={image} alt={artist.name} color={color} value={value} onClose={onClose} covers={shown.slice(0, 6)} portrait />
  );
}

function Poster({
  image,
  alt,
  color,
  value,
  covers,
  portrait,
  onClose,
}: {
  image?: string;
  alt: string;
  color: string;
  value: Value;
  /** A row of record covers under the picture, each whole. */
  covers?: ArtItem[];
  portrait?: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    // Esc closes the poster first (capture, so the view under it doesn't close too)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const ink = isLight(color) ? 'dark' : 'light';

  // The whole object always fits: the type steps down until nothing is cut off
  const codeRef = useRef<HTMLDivElement>(null);
  const key = JSON.stringify(value);
  useLayoutEffect(() => {
    const el = codeRef.current;
    if (!el) return;
    const fit = () => {
      let size = 1.9;
      el.style.setProperty('--pc', `${size}cqw`);
      while (size > 0.7 && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) {
        size -= 0.05;
        el.style.setProperty('--pc', `${size}cqw`);
      }
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [key]);

  const rows = Object.entries(value).filter(([, v]) => v !== undefined);
  // On the page itself, so no transformed parent can pull it out of the viewport
  return createPortal(
    <div className="poster-room" onClick={onClose}>
      <figure className={`poster poster-ink-${ink}${portrait ? ' poster-artist' : ''}`} style={{ background: color }} onClick={(e) => e.stopPropagation()}>
        <div className="poster-sheet">
          {image ? <img className="poster-cover" src={image} alt={alt} draggable={false} /> : <div className="poster-cover poster-cover-empty" />}
          {covers && covers.length > 0 && (
            <div className="poster-covers">
              {covers.map((c) => (
                <img key={c.key} src={c.thumb} alt={c.title} draggable={false} />
              ))}
            </div>
          )}
          {/* The object, without its outer braces: each property a row, keys in one column */}
          <div className="poster-code" ref={codeRef}>
            {rows.map(([k, v], i) => {
              const comma = i < rows.length - 1;
              const objects = Array.isArray(v) && v.length > 0 && v.every((x) => x && typeof x === 'object');
              return (
                <Fragment key={k}>
                  <span className="pc-key">{k}:</span>
                  <span className="pc-val">
                    {objects ? (
                      <ObjectRows items={v as Value[]} comma={comma} />
                    ) : (
                      <>
                        {scalarOrList(v)}
                        {comma && <P>,</P>}
                      </>
                    )}
                  </span>
                </Fragment>
              );
            })}
          </div>
        </div>
      </figure>
      <button className="overlay-close poster-close" onClick={onClose} aria-label="Close poster">
        ×
      </button>
    </div>,
    document.body,
  );
}

/** Light background → dark ink. */
function isLight(rgb: string) {
  const [r, g, b] = (rgb.match(/\d+/g) ?? ['40', '40', '46']).map(Number);
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150;
}

const P = ({ children }: { children: ReactNode }) => <span className="pc-punct">{children}</span>;

function scalar(v: unknown): ReactNode {
  if (typeof v === 'string') return <span className="pc-str">"{v}"</span>;
  return <span className="pc-lit">{String(v)}</span>;
}

function scalarOrList(v: unknown): ReactNode {
  if (!Array.isArray(v)) return scalar(v);
  return (
    <>
      <P>[</P>
      {v.map((x, j) => (
        <Fragment key={j}>
          {scalar(x)}
          {j < v.length - 1 && <P>, </P>}
        </Fragment>
      ))}
      <P>]</P>
    </>
  );
}

/** A list of objects: one per line, their fields lined up in columns. */
function ObjectRows({ items, comma }: { items: Value[]; comma: boolean }) {
  const keys = Object.keys(items[0]);
  return (
    <>
      <span className="pc-line"><P>[</P></span>
      <span className="pc-rows" style={{ gridTemplateColumns: `repeat(${keys.length}, auto)` }}>
        {items.map((o, j) =>
          keys.map((k, n) => (
            <span key={`${j}-${k}`}>
              {n === 0 && <P>{'{ '}</P>}
              <span className="pc-k">{k}</span>
              <P>: </P>
              {scalar(o[k])}
              <P>{n < keys.length - 1 ? ',' : ` }${j < items.length - 1 ? ',' : ''}`}</P>
            </span>
          )),
        )}
      </span>
      <span className="pc-line"><P>]{comma ? ',' : ''}</P></span>
    </>
  );
}
