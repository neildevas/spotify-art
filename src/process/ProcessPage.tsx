import { motion } from 'framer-motion';
import { Fragment, type ReactNode, useState } from 'react';
import { linkProps } from '../nav';
import { Ladder } from './Ladder';
import './process.css';

/**
 * The written portfolio piece about Sleeve, at /process.
 * Works without signing in, so it can be linked to directly.
 *
 * Layout follows Neil's mockup ("spotify app writen piece.pdf"): one section per page of it.
 * Text marked <Note> is still a note-to-self from the mockup, not final copy.
 *
 * Screenshots and videos: drop files into public/process-media/ with the names used below
 * (e.g. public/process-media/app-collection.mp4). Until a file exists, its frame says what goes there.
 */
export function ProcessPage() {
  return (
    <div className="process">
      <header className="process-bar">
        <a className="wordmark wordmark-sm process-home" {...linkProps('/')}>
          Sleeve
        </a>
        <a className="process-go" {...linkProps('/')}>
          Go to app <span aria-hidden>→</span>
        </a>
      </header>

      {/* 1 · Title */}
      <motion.section
        className="pslide pslide-title"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="process-kicker">Process</p>
        <h1 className="process-title">
          Sleeve: Exploring the inner workings and range of representations in a computer application
        </h1>
      </motion.section>

      {/* 2 · Motivation: text left, diagram right */}
      <section className="pslide pslide-split">
        <div className="pslide-text">
          <h2>Motivation</h2>
          <Note>Talk about the app here? Give a high level summary.</Note>
          <Note>Explain how it’s an app I built with Spotify data. Make a simple diagram to explain how that works.</Note>
          <Note>
            (I think it’s worth spending the time to give a good explanation to people. That is the communication part,
            and it might be a very underrated skill, and something that differentiates me if there are many people with
            the same background as me.)
          </Note>
          <Note>
            Consider and ask AI how much background to give, and what the simplest way of explaining this is. Would it be
            worth it to do something live? Or make a coding thing? Or show a recording?
          </Note>
        </div>
        <Media name="how-it-works" kind="image" label="Diagram: how Sleeve works with Spotify data" tall />
      </section>

      {/* 3 · The app: text top left, three videos staggered below */}
      <section className="pslide">
        <div className="pslide-text">
          <h2>The app</h2>
          <p>
            Sleeve started out for me as a way to show appreciation for album cover art. In my mind I wanted to build a
            “digital record collection” to show off and see some of my favorite albums I love and the artwork, similar
            to the way people collect physical vinyl records now.
          </p>
        </div>
        <div className="pslide-trio">
          <Media
            name="app-collection"
            kind="video"
            label="Video"
            caption="Video exploring the album collection and viewing an album and playing it."
            className="trio-low"
          />
          <Media
            name="app-artist"
            kind="video"
            label="Video"
            caption="Video showing the artist page, and “customizing” it by adding notes, pinning records, and favoriting tracks."
            className="trio-lower"
          />
          <Media
            name="app-search"
            kind="video"
            label="Video (maybe)"
            caption="(Maybe) a video showing search: searching for an artist and adding them."
            className="trio-high"
          />
        </div>
      </section>

      {/* 4 · Powered by data: text left, data object right */}
      <section className="pslide pslide-split">
        <div className="pslide-text">
          <h2>Powered by data</h2>
          <p>
            I realized while working on this that one of the aspects I have loved most as a coder is coding the UI:
            taking data and then writing the code to show off that data in useful, and sometimes visually interesting,
            ways.
          </p>
          <p>
            I love and have gotten good at understanding how to structure and write the UI code based on the data fields
            that are available.
          </p>
        </div>
        <Media name="album-data" kind="image" label="Image" caption="Spotify album data object" tall />
      </section>

      {/* 5 · Data → template → code → UI, for an album and an artist */}
      <section className="pslide">
        <h3 className="pflow-title">Album</h3>
        <Flow steps={pipeline('album')} />
        <h3 className="pflow-title">Artist</h3>
        <Flow steps={pipeline('artist')} />
      </section>

      {/* 6 · In the app */}
      <section className="pslide pslide-split">
        <div className="pslide-text">
          <h2>In the app</h2>
          <p>
            I wanted to show in the app this process: how the app is built by transforming its underlying data into a
            design, into code, and finally into the final product that the user sees on the screen. So I built an
            “x-ray” mode into the app.
          </p>
        </div>
      </section>

      {/* 7 · The modes in the app, 2 × 2 */}
      <section className="pslide">
        <div className="pslide-grid">
          <Media name="modes-collection" kind="video" label="Video" caption="Showing album collection in data, wiring, code, UI view" />
          <Media name="modes-album" kind="video" label="Video" caption="Opening album and showing in data, wiring, code, UI view" />
          <Media name="modes-artists" kind="video" label="Video" caption="Showing artist collection in data, wiring, code, UI" />
          <Media name="modes-artist-page" kind="video" label="Video" caption="Opening an artist page and showing in data, wiring, code, UI view" />
        </div>
      </section>

      {/* 8 · Ranges of representation */}
      <section className="pslide">
        <div className="pslide-text pslide-text-wide">
          <h2>Ranges of representation</h2>
          <p>
            While building the app I had a revelation. I tied these different views to the concept of “ranges of
            representation” I had learned in a graphic design course: the idea that one object or idea could be
            displayed in multiple ways, ranging from concrete to abstract. In many ways, this is exactly what is
            happening when we use any digital application. We can represent something real in the world with a digital
            representation of it, or code, or a design mockup, or simply an underlying data structure.
          </p>
          <p>
            In the digital realm, if we go even further, we can represent it in binary code. If we go down to the lowest
            level of computing, this simply becomes pulsations of light.
          </p>
          <Note>Potential todo: show all the modes of representing in digital, binary, hex, machine code, etc.</Note>
        </div>
        <Flow steps={pipeline('album')} />
        <p className="pflow-caption">The current range of representations in Sleeve</p>
      </section>

      {/* 9 · The range extended at both ends: binary ← data → … → UI → physical record */}
      <section className="pslide">
        <Ladder />
      </section>

      {/* 10 · The data as light */}
      <section className="pslide pslide-split pslide-split-right">
        <div />
        <Media
          name="light"
          kind="video"
          label="Simulation"
          caption="The data as it is read through a computer processor. (Simulation of the binary code as pulsations of light.)"
          accent
          tall
        />
      </section>

      {/* 11 · Conclusion */}
      <section className="pslide">
        <div className="pslide-text">
          <h2>Conclusion</h2>
          <Note>TODO</Note>
        </div>
        <footer className="process-end">
          <a className="process-go process-go-lg" {...linkProps('/')}>
            Go to the app <span aria-hidden>→</span>
          </a>
        </footer>
      </section>
    </div>
  );
}

/** A note-to-self carried over from the mockup: shown, but clearly not final copy. */
function Note({ children }: { children: ReactNode }) {
  return <p className="process-note">{children}</p>;
}

type Step = { name: string; label: string; caption: string };

function pipeline(kind: 'album' | 'artist'): Step[] {
  return [
    {
      name: `${kind}-data`,
      label: 'Data',
      caption: `Spotify ${kind} data object (or Sleeve’s, with just the fields we need, or both)`,
    },
    { name: `${kind}-template`, label: 'Template', caption: 'UI template / design that shows how we want to display this data' },
    { name: `${kind}-code`, label: 'Code', caption: 'Code gets written to display the data in the intended way' },
    { name: `${kind}-ui`, label: 'UI', caption: 'Final UI gets output' },
  ];
}

/** A row of steps joined by arrows. */
function Flow({ steps }: { steps: Step[] }) {
  return (
    <div className="pflow" style={{ gridTemplateColumns: steps.map(() => 'minmax(0, 1fr)').join(' auto ') }}>
      {steps.map((s, i) => (
        <Fragment key={s.name}>
          {i > 0 && (
            <span className="pflow-arrow" aria-hidden>
              →
            </span>
          )}
          <Media name={s.name} kind="image" label={s.label} caption={s.caption} />
        </Fragment>
      ))}
    </div>
  );
}

/**
 * An image or video from public/process-media/. Images: <name>.png, videos: <name>.mp4.
 * If the file isn't there yet, the frame says what goes in it.
 */
export function Media({
  name,
  kind,
  label,
  caption,
  tall,
  accent,
  className = '',
}: {
  name: string;
  kind: 'image' | 'video';
  label: string;
  caption?: string;
  tall?: boolean;
  accent?: boolean;
  className?: string;
}) {
  const [missing, setMissing] = useState(false);
  const src = `/process-media/${name}.${kind === 'video' ? 'mp4' : 'png'}`;
  return (
    <figure className={`process-media ${tall ? 'process-media-tall' : ''} ${accent ? 'process-media-accent' : ''} ${className}`}>
      {missing ? (
        <div className="process-slot">
          <span>{label}</span>
          <code>public{src}</code>
        </div>
      ) : kind === 'video' ? (
        <video src={src} autoPlay muted loop playsInline onError={() => setMissing(true)} />
      ) : (
        <img src={src} alt={caption ?? label} onError={() => setMissing(true)} />
      )}
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}
