import { COVER, RECORD } from './Ladder';

/**
 * How Sleeve works with Spotify, for people who don't code:
 * Spotify keeps the data about music; Sleeve asks for it through the Web API and draws it its own way.
 */
export function SpotifyDiagram() {
  return (
    <figure className="sdiag" aria-label="Diagram: Sleeve asks Spotify for an album, Spotify answers with plain data, Sleeve designs how it looks">
      <div className="sdiag-row">
        {/* Spotify */}
        <div className="sdiag-node">
          <span className="sdiag-kicker">Spotify</span>
          <div className="sdiag-box">
            <div className="sdiag-store">
              <strong>Data about music</strong>
              <span>every album, artist and song: names, years, tracklists, cover images</span>
            </div>
            <div className="sdiag-store">
              <strong>Your listening</strong>
              <span>your top tracks and liked songs (only with your permission)</span>
            </div>
            <div className="sdiag-api">
              <strong>Web API</strong>
              <span>the door other apps use to ask for this data</span>
            </div>
          </div>
        </div>

        {/* The conversation */}
        <div className="sdiag-wire">
          <div className="sdiag-msg">
            <span className="sdiag-n">1</span>
            <p>
              Sleeve asks through the Web API:
              <br />
              <em>“Tell me about this album.”</em>
            </p>
            <span className="sdiag-arrow sdiag-arrow-left" aria-hidden>←</span>
          </div>
          <div className="sdiag-msg">
            <span className="sdiag-n">2</span>
            <p>Spotify answers with plain data. No fonts, no colours, no layout:</p>
            <pre className="sdiag-data">{`name: "${RECORD.title}"
artist: "${RECORD.subtitle}"
year: "${RECORD.year}"
cover: "https://i.scdn.co/…"`}</pre>
            <span className="sdiag-arrow" aria-hidden>→</span>
          </div>
        </div>

        {/* Sleeve */}
        <div className="sdiag-node">
          <span className="sdiag-kicker">Sleeve</span>
          <div className="sdiag-box sdiag-box-sleeve">
            <div className="sdiag-msg sdiag-msg-inline">
              <span className="sdiag-n">3</span>
              <p>Sleeve decides how it looks: its own fonts, layout, colours and motion.</p>
            </div>
            <div className="sdiag-tile">
              <div className="sdiag-cover" style={{ background: COVER }} />
              <strong>{RECORD.title}</strong>
              <span>
                {RECORD.subtitle} · {RECORD.year}
              </span>
            </div>
          </div>
        </div>
      </div>

    </figure>
  );
}
