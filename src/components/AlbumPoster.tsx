import { Fragment, useEffect, useLayoutEffect, useRef, type ReactNode } from 'react';
import type { ArtItem, TrackEntry } from '../spotify/types';

/**
 * A poster of a record: its cover, whole and untouched, above the data object the app holds for it,
 * printed on the colour sampled from the cover.
 */
export function AlbumPoster({
  item,
  tracks,
  color,
  onClose,
}: {
  item: ArtItem;
  tracks: TrackEntry[] | null;
  color: string;
  onClose: () => void;
}) {
  useEffect(() => {
    // Esc closes the poster first (capture, so the album view doesn't close too)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      onClose();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [onClose]);

  const value = {
    title: item.title,
    artists: item.artists?.length ? item.artists.map((a) => a.name) : [item.subtitle],
    year: item.year || undefined,
    type: item.record?.type,
    id: item.albumId,
    tracks: tracks?.map((t) => ({ rank: t.rank, title: t.title, duration: t.duration })) ?? null,
    url: item.url,
    image: item.image,
  };
  const ink = isLight(color) ? 'dark' : 'light';

  // The whole object always fits: the small type steps down until nothing is cut off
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
  return (
    <div className="poster-room" onClick={onClose}>
      <figure className={`poster poster-ink-${ink}`} style={{ background: color }} onClick={(e) => e.stopPropagation()}>
        <div className="poster-sheet">
          <img className="poster-cover" src={item.image} alt={`${item.title} artwork`} draggable={false} />
          {/* The record's object, without its outer braces: each property a row, keys in one column */}
          <div className="poster-code" ref={codeRef}>
            {rows.map(([k, v], i) => (
              <Fragment key={k}>
                <span className="pc-key">{k}:</span>
                <span className={`pc-val pc-${k}`}>
                  {k === 'tracks' && value.tracks ? (
                    <Tracks tracks={value.tracks} comma={i < rows.length - 1} />
                  ) : (
                    <>
                      {scalarOrList(v)}
                      {i < rows.length - 1 && <P>,</P>}
                    </>
                  )}
                </span>
              </Fragment>
            ))}
          </div>
        </div>
      </figure>
      <button className="overlay-close poster-close" onClick={onClose} aria-label="Close poster">
        ×
      </button>
    </div>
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

/** One track per line, its fields lined up in columns. */
function Tracks({ tracks, comma }: { tracks: { rank: number; title: string; duration: string }[]; comma: boolean }) {
  return (
    <>
      <span className="pc-line"><P>[</P></span>
      <span className="pc-tracklist">
        {tracks.map((t, j) => (
          <Fragment key={j}>
            <span><P>{'{ '}</P><span className="pc-k">rank</span><P>: </P><span className="pc-lit">{t.rank}</span><P>,</P></span>
            <span><span className="pc-k">title</span><P>: </P><span className="pc-str">"{t.title}"</span><P>,</P></span>
            <span><span className="pc-k">duration</span><P>: </P><span className="pc-str">"{t.duration}"</span><P>{' }'}{j < tracks.length - 1 ? ',' : ''}</P></span>
          </Fragment>
        ))}
      </span>
      <span className="pc-line"><P>]{comma ? ',' : ''}</P></span>
    </>
  );
}
