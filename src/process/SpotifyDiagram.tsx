import type { ReactNode } from 'react';

/**
 * How Sleeve gets its data from Spotify, for people who don't code.
 * A worked example (Abbey Road): Sleeve asks through the Web API, Spotify answers with plain data,
 * and Sleeve displays that data in its own design. Layout follows Neil's "example diagram.pdf".
 */
const ALBUM = {
  name: 'Abbey Road',
  // Spotify's ID for Abbey Road (Remastered 2009), as in ViewStages.tsx
  id: '0ETFjACtuP2ADo6LFhL6HN',
  artist: 'The Beatles',
  year: '1969',
  // Local copy (from Wikipedia), not Spotify's image URL: this page isn't a Spotify-attributed app view.
  image: '/process-media/abbey-road.jpg',
};

/** Two of Spotify's album entries: Abbey Road, which Sleeve asks for, and another */
const ENTRIES = [
  { id: ALBUM.id, name: ALBUM.name, artist: ALBUM.artist, asked: true },
  { id: '1bt6q2SruMsBtcerNVtpZB', name: 'Rumours', artist: 'Fleetwood Mac', asked: false },
];

export function SpotifyDiagram() {
  return (
    <figure
      className="sdiag"
      aria-label="Diagram: Sleeve asks Spotify's Web API for Abbey Road, Spotify answers with plain data, Sleeve displays it in its own design"
    >
      <figcaption className="sdiag-title">Example: getting Abbey Road through the Spotify Web API</figcaption>

      <div className="sdiag-row">
        {/* Sleeve */}
        <div className="sdiag-node">
          <span className="sdiag-kicker">Sleeve</span>
          <div className="sdiag-box">
            <Step n={3}>Sleeve takes the data from Spotify and displays it in its own way.</Step>
            <div className="sdiag-tile">
              <img className="sdiag-cover" src={ALBUM.image} alt="Abbey Road cover" />
              <strong>{ALBUM.name}</strong>
              <span>
                {ALBUM.artist} · {ALBUM.year}
              </span>
            </div>
          </div>
        </div>

        {/* The exchange */}
        <div className="sdiag-wire">
          <div className="sdiag-leg">
            <Step n={1}>Sleeve asks Spotify for an album through the Web API, by its Spotify ID:</Step>
            {/* The real request, its ID shortened like the image URL below */}
            <pre className="sdiag-data sdiag-request">
              <span className="sdiag-verb">GET</span>
              {` /v1/albums/${ALBUM.id.slice(0, 10)}…
`}
              <span className="sdiag-comment">{'// Abbey Road, The Beatles'}</span>
            </pre>
            <div className="sdiag-line sdiag-line-right" aria-hidden />
          </div>
          <div className="sdiag-leg">
            <div className="sdiag-line sdiag-line-left" aria-hidden />
            <Step n={2}>Spotify answers with plain data. No fonts, no colors, no layout:</Step>
            <pre className="sdiag-data">{`name:   "${ALBUM.name}"
artist: "${ALBUM.artist}"
year:   "${ALBUM.year}"
image:  "https://i.scdn.co/…"
`}
              <span className="sdiag-comment">{'// simplified example'}</span>
            </pre>
          </div>
        </div>

        {/* Spotify */}
        <div className="sdiag-node">
          <span className="sdiag-kicker">Spotify</span>
          <div className="sdiag-box">
            <div className="sdiag-api">Web API</div>
            <div className="sdiag-store">
              <strong>Data about music</strong>
              <span>every album, artist and song: names, years, tracklists, cover images</span>
              {/* Two of its entries: the one Sleeve asks for (same ID as the request), and another */}
              <ul className="sdiag-entries">
                {ENTRIES.map((e) => (
                  <li key={e.id} className={e.asked ? 'is-asked' : ''}>
                    <code>{`albums/${e.id.slice(0, 10)}…`}</code>
                    <span>{e.name}</span>
                    <span className="sdiag-entry-artist">{e.artist}</span>
                  </li>
                ))}
                <li className="sdiag-entries-more">… millions more</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </figure>
  );
}

function Step({ n, children }: { n: number; children: ReactNode }) {
  return (
    <div className="sdiag-step">
      <span className="sdiag-n">{n}</span>
      <p>{children}</p>
    </div>
  );
}
