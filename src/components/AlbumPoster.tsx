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

  // The whole object always fits: the type steps down until nothing is cut off
  const codeRef = useRef<HTMLPreElement>(null);
  const key = JSON.stringify(value);
  useLayoutEffect(() => {
    const el = codeRef.current;
    if (!el) return;
    const fit = () => {
      let size = 1.9;
      el.style.fontSize = `${size}cqw`;
      while (size > 0.8 && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) {
        size -= 0.05;
        el.style.fontSize = `${size}cqw`;
      }
    };
    fit();
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, [key]);

  return (
    <div className="poster-room" onClick={onClose}>
      <figure className={`poster poster-ink-${ink}`} style={{ background: color }} onClick={(e) => e.stopPropagation()}>
        <div className="poster-sheet">
        <img className="poster-cover" src={item.image} alt={`${item.title} artwork`} draggable={false} />
        <pre className="poster-code" ref={codeRef}>
          <Code value={value} />
        </pre>
        <figcaption className="poster-foot">
          <span className="poster-title">{item.title}</span>
          <span className="poster-meta">
            {item.subtitle}
            {item.year ? ` · ${item.year}` : ''}
          </span>
        </figcaption>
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

/* The object as code: keys and punctuation quiet, values full strength. Lists of objects, one per line. */
const K = ({ children }: { children: ReactNode }) => <span className="pc-key">{children}</span>;
const P = ({ children }: { children: ReactNode }) => <span className="pc-punct">{children}</span>;

function scalar(v: unknown): ReactNode {
  if (typeof v === 'string') return <span className="pc-str">"{v}"</span>;
  if (v === null || v === undefined) return <span className="pc-lit">{String(v)}</span>;
  return <span className="pc-lit">{String(v)}</span>;
}

function inline(o: Record<string, unknown>): ReactNode {
  const entries = Object.entries(o).filter(([, v]) => v !== undefined);
  return (
    <>
      <P>{'{ '}</P>
      {entries.map(([k, v], i) => (
        <Fragment key={k}>
          <K>{k}</K>
          <P>: </P>
          {scalar(v)}
          {i < entries.length - 1 && <P>, </P>}
        </Fragment>
      ))}
      <P>{' }'}</P>
    </>
  );
}

function Code({ value }: { value: Record<string, unknown> }) {
  const entries = Object.entries(value).filter(([, v]) => v !== undefined);
  return (
    <>
      <P>{'{'}</P>
      {'\n'}
      {entries.map(([k, v], i) => {
        const comma = i < entries.length - 1 ? <P>,</P> : null;
        if (Array.isArray(v)) {
          const objects = v.some((x) => x && typeof x === 'object');
          if (!objects)
            return (
              <Fragment key={k}>
                {'  '}<K>{k}</K><P>: [</P>
                {v.map((x, j) => (
                  <Fragment key={j}>
                    {scalar(x)}
                    {j < v.length - 1 && <P>, </P>}
                  </Fragment>
                ))}
                <P>]</P>
                {comma}
                {'\n'}
              </Fragment>
            );
          return (
            <Fragment key={k}>
              {'  '}<K>{k}</K><P>: [</P>
              {'\n'}
              {v.map((x, j) => (
                <Fragment key={j}>
                  {'    '}
                  {inline(x as Record<string, unknown>)}
                  {j < v.length - 1 && <P>,</P>}
                  {'\n'}
                </Fragment>
              ))}
              {'  '}<P>]</P>
              {comma}
              {'\n'}
            </Fragment>
          );
        }
        return (
          <Fragment key={k}>
            {'  '}<K>{k}</K><P>: </P>
            {scalar(v)}
            {comma}
            {'\n'}
          </Fragment>
        );
      })}
      <P>{'}'}</P>
    </>
  );
}
