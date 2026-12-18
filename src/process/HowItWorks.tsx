import { Fragment, type ReactNode } from 'react';

/**
 * How it works, for the PDF: drawn as diagrams in the style of the Spotify diagram (SpotifyDiagram).
 * One thing (an album card, an artist card, the album view, the artist page) going Data → Template → Code → UI,
 * each step a numbered box, two by two, read like text: 1 → 2, then back down to 3 → 4.
 * Plain HTML and text (no app components), so it prints as vector graphics. Only the photos are images.
 */

export type HowKind = 'album' | 'artist' | 'albumView' | 'artistPage';

const ABBEY = '/process-media/abbey-road.jpg';
const BEATLES_PHOTO = 'https://i.scdn.co/image/ab6761610000e5eb357fdaf56c64a36a36741538';

/** Code with {expressions} picked out (the data going in) and tags dimmed. */
export function Code({ children }: { children: string }) {
  const parts = children.split(/(\{[^{}]*\}|<\/?[A-Za-z][\w.]*|\/?>)/g);
  return (
    <pre className="hiw-code">
      <code>
        {parts.map((p, i) =>
          p.startsWith('{') && p.length > 2 ? (
            <span key={i} className="hiw-bind">
              {p}
            </span>
          ) : /^(<|\/?>)/.test(p) ? (
            <span key={i} className="hiw-tag">
              {p}
            </span>
          ) : (
            p
          ),
        )}
      </code>
    </pre>
  );
}

function Data({ children }: { children: string }) {
  return (
    <pre className="hiw-code">
      <code>{children}</code>
    </pre>
  );
}

function Pill({ children, big }: { children: ReactNode; big?: boolean }) {
  return <span className={`hiw-pill ${big ? 'hiw-pill-big' : ''}`}>{children}</span>;
}

type Step = { caption: string; art: ReactNode };

const DIAGRAMS: Record<HowKind, { title: string; steps: [Step, Step, Step, Step] }> = {
  album: {
    title: 'Example: an album card (Abbey Road), from data to screen',
    steps: [
      {
        caption: 'Sleeve’s album data: the fields it takes from Spotify',
        art: (
          <Data>{`{
  title: "Abbey Road",
  artist: "The Beatles",
  year: "1969",
  image: "https://i.scdn.co/…"
}`}</Data>
        ),
      },
      {
        caption: 'A template that shows where each field goes',
        art: (
          <div className="hiw-tile">
            <div className="hiw-ph">
              <Pill>album.image</Pill>
            </div>
            <Pill>album.title</Pill>
            <Pill>album.artist</Pill>
            <Pill>album.year</Pill>
          </div>
        ),
      },
      {
        caption: 'Code that puts the data into the template',
        art: (
          <Code>{`<li className="tile">
  <img src={album.image} />
  <h3>{album.title}</h3>
  <p>{album.artist}</p>
  <p>{album.year}</p>
</li>`}</Code>
        ),
      },
      {
        caption: 'The card you see in your collection',
        art: (
          <div className="hiw-tile">
            <img className="hiw-img" src={ABBEY} alt="" />
            <strong>Abbey Road</strong>
            <span>The Beatles</span>
            <span>1969</span>
          </div>
        ),
      },
    ],
  },

  artist: {
    title: 'Example: an artist card (The Beatles), from data to screen',
    steps: [
      {
        caption: 'Sleeve’s artist data: the fields it takes from Spotify, plus its own',
        art: (
          <Data>{`{
  name: "The Beatles",
  image: "https://i.scdn.co/…",
  records: 1,
  addedAt: "Dec 16, 2026"
}`}</Data>
        ),
      },
      {
        caption: 'A template that shows where each field goes',
        art: (
          <div className="hiw-tile hiw-tile-portrait">
            <div className="hiw-ph">
              <Pill>artist.image</Pill>
            </div>
            <Pill>artist.name</Pill>
            <Pill>artist.records</Pill>
          </div>
        ),
      },
      {
        caption: 'Code that puts the data into the template',
        art: (
          <Code>{`<button className="artist">
  <img src={artist.image} />
  <h3>{artist.name}</h3>
  <p>{artist.records} record</p>
</button>`}</Code>
        ),
      },
      {
        caption: 'The card you see in your collection',
        art: (
          <div className="hiw-tile hiw-tile-portrait">
            <img className="hiw-img" src={BEATLES_PHOTO} alt="" />
            <strong>The Beatles</strong>
            <span>1 record</span>
          </div>
        ),
      },
    ],
  },

  albumView: {
    title: 'Example: the album view (Abbey Road), from data to screen',
    steps: [
      {
        caption: 'The album view’s data: the record and its tracks from Spotify, and whether it’s in your collection',
        art: (
          <Data>{`{
  title: "Abbey Road (Remastered 2009)",
  artists: ["The Beatles"],
  year: "1969",
  details: ["Album", "17 tracks", "Added Dec 15, 2026"],
  inCollection: true,
  tracks: [
    { rank: 1, title: "Come Together", duration: "4:20" },
    { rank: 2, title: "Something", duration: "3:02" },
    { rank: 3, title: "Oh! Darling", duration: "3:27" },
    … 14 more
  ],
  url: "https://open.spotify.com/album/…",
  image: "https://i.scdn.co/…"
}`}</Data>
        ),
      },
      {
        caption: 'The layout, with a slot for each field',
        art: (
          <div className="hiw-view">
            <div className="hiw-ph hiw-view-cover">
              <Pill>item.image</Pill>
            </div>
            <div className="hiw-view-info">
              <Pill big>item.title</Pill>
              <Pill>item.artists[0].name</Pill>
              <div className="hiw-wrap">
                <Pill>item.year</Pill>
                <Pill>item.details[0]</Pill>
                <Pill>item.details[1]</Pill>
              </div>
              <div className="hiw-tracks">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="hiw-track">
                    <Pill>t.rank</Pill>
                    <Pill>t.title</Pill>
                    <span className="hiw-grow" />
                    <Pill>t.duration</Pill>
                    <span className="hiw-heart">♡</span>
                  </div>
                ))}
              </div>
              <div className="hiw-wrap">
                <span className="hiw-btn hiw-btn-ph">Play · item.albumId</span>
                <span className="hiw-btn hiw-btn-ph">inCollection</span>
                <span className="hiw-btn hiw-btn-ph">item.url</span>
              </div>
            </div>
          </div>
        ),
      },
      {
        caption: 'Code that fills the layout with the data',
        art: (
          <Code>{`<div className="overlay-stage">
  <img src={item.image} />
  <h2>{item.title}</h2>
  <p>{item.artists[0].name}</p>
  <ul className="overlay-meta">
    <li>{item.year}</li>
    {item.details.map((d) => <li>{d}</li>)}
  </ul>
  <ol className="tracklist">
    {tracks.map((t) => (
      <li>{t.rank} {t.title} {t.duration} ♡</li>
    ))}
  </ol>
  <PlayButton albumId={item.albumId} />
  <a href={item.url}>Open in Spotify ↗</a>
</div>`}</Code>
        ),
      },
      {
        caption: 'The album view you see',
        art: (
          <div className="hiw-view">
            <img className="hiw-img hiw-view-cover" src={ABBEY} alt="" />
            <div className="hiw-view-info">
              <h4 className="hiw-serif">Abbey Road (Remastered 2009)</h4>
              <span className="hiw-dim">The Beatles</span>
              <div className="hiw-wrap">
                <span className="hiw-chip">1969</span>
                <span className="hiw-chip">Album</span>
                <span className="hiw-chip">17 tracks</span>
              </div>
              <div className="hiw-tracks">
                {[
                  ['Come Together', '4:20'],
                  ['Something', '3:02'],
                  ["Maxwell's Silver Hammer", '3:28'],
                  ['Oh! Darling', '3:27'],
                  ["Octopus's Garden", '2:51'],
                ].map(([t, d], i) => (
                  <div key={t} className="hiw-track">
                    <span className="hiw-dim hiw-rank">{i + 1}</span>
                    <span>{t}</span>
                    <span className="hiw-grow" />
                    <span className="hiw-dim">{d}</span>
                    <span className="hiw-heart">♡</span>
                  </div>
                ))}
              </div>
              <div className="hiw-wrap">
                <span className="hiw-btn hiw-btn-solid">▶ Play</span>
                <span className="hiw-btn">✓ In your collection</span>
                <span className="hiw-btn">Open in Spotify ↗</span>
              </div>
            </div>
          </div>
        ),
      },
    ],
  },

  artistPage: {
    title: 'Example: the artist page (The Beatles), from data to screen',
    steps: [
      {
        caption: 'The artist page’s data: the artist from Spotify, plus what Sleeve keeps once you add them',
        art: (
          <Data>{`{
  name: "The Beatles",
  type: "artist",
  id: "3WrFJ7ztbogyGnTHbHJFl2",
  uri: "spotify:artist:3WrFJ7ztbogyGnTHbHJFl2",
  url: "https://open.spotify.com/artist/…",
  image: "https://i.scdn.co/…",
  releases: 10,  // loaded so far, more to come: "10+"
  yours: 1,      // your records by them
  saved: {
    addedAt: "Dec 16, 2026",
    note: null,
    favTracks: []
  }
}`}</Data>
        ),
      },
      {
        caption: 'The layout, with a slot for each field',
        art: (
          <div className="hiw-hero">
            <div className="hiw-ph hiw-hero-photo">
              <Pill>artist.images[0].url</Pill>
            </div>
            <Pill>{'saved && "Collected" · since {saved.addedAt}'}</Pill>
            <Pill big>artist.name</Pill>
            <Pill>{'{albums.items.length}+ releases · {yours.length} in your collection'}</Pill>
            <span className="hiw-btn hiw-btn-ph">SaveArtistButton · saved</span>
            <span className="hiw-eyebrow">Favourite tracks</span>
            <Pill>saved.favTracks</Pill>
          </div>
        ),
      },
      {
        caption: 'Code that fills the layout with the data',
        art: (
          <Code>{`<header className="artist-hero">
  <img src={artist.images[0].url} />
  {saved && <span>Collected · since {saved.addedAt}</span>}
  <h1>{artist.name}</h1>
  <span>
    {albums.items.length}+ releases ·
    {yours.length} in your collection
  </span>
  <SaveArtistButton artist={artist} />
  <FavTracks tracks={saved.favTracks} />
</header>`}</Code>
        ),
      },
      {
        caption: 'The artist page you see',
        art: (
          <div className="hiw-hero">
            <div className="hiw-hero-photo hiw-hero-img">
              <img src={BEATLES_PHOTO} alt="" />
            </div>
            <span className="hiw-eyebrow">Collected · since Dec 2026</span>
            <h4 className="hiw-serif hiw-serif-lg">The Beatles</h4>
            <span className="hiw-dim">10+ releases · 1 in your collection</span>
            <span className="hiw-btn">✓ In your collection</span>
            <span className="hiw-eyebrow hiw-rule">Favourite tracks</span>
            <span className="hiw-dim">Open any album and tap ♡ next to a song to keep it here.</span>
          </div>
        ),
      },
    ],
  },
};

const LABELS = ['Data', 'Template', 'Code', 'UI'];

export function HowItWorksDiagram({
  kind,
  row,
  title,
  captions,
}: {
  kind: HowKind;
  row?: boolean;
  title?: string;
  /** Captions in place of the steps' own, e.g. for the range of representations */
  captions?: string[];
}) {
  const d = DIAGRAMS[kind];
  const label = title ?? d.title;
  const node = (i: number) => {
    const s = d.steps[i];
    return (
      <div className="sdiag-node">
        <span className="sdiag-kicker hiw-kicker">{LABELS[i]}</span>
        <div className="sdiag-box hiw-box">
          <div className="hiw-art">{s.art}</div>
          <div className="sdiag-step">
            <span className="sdiag-n">{i + 1}</span>
            <p>{captions?.[i] ?? s.caption}</p>
          </div>
        </div>
      </div>
    );
  };
  const arrow = (
    <div className="hiw-arrow" aria-hidden>
      <div className="sdiag-line sdiag-line-right" />
    </div>
  );
  return (
    <figure
      className={`sdiag hiw hiw-${kind}${row ? ' hiw-in-row' : ''}`}
      aria-label={`Diagram: ${label}: data, template, code, UI`}
    >
      <figcaption className="sdiag-title">{label}</figcaption>
      {row ? (
        // All four in one row: the range, read left to right
        <div className="hiw-row">
          {[0, 1, 2, 3].map((i) => (
            <Fragment key={i}>
              {i > 0 && arrow}
              {node(i)}
            </Fragment>
          ))}
        </div>
      ) : (
        <div className="hiw-grid">
          {[0, 1].map((r) => (
            <Fragment key={r}>
              {r === 1 && (
                <div className="hiw-return" aria-hidden>
                  <span className="hiw-return-a" />
                  <span className="hiw-return-b" />
                </div>
              )}
              {node(r * 2)}
              {arrow}
              {node(r * 2 + 1)}
            </Fragment>
          ))}
        </div>
      )}
    </figure>
  );
}
