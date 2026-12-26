import { motion } from 'framer-motion';
import { Fragment, type ReactNode, useState } from 'react';
import { linkProps } from '../nav';
import { Ladder } from './Ladder';
import { Pulses } from './Pulses';
import { DataBinary } from './DataBinary';
import { SpotifyDiagram } from './SpotifyDiagram';
import { HowItWorksDiagram } from './HowItWorks';
import { ModeSwitch } from './ModeSwitch';
import { SPOTIFY_ALBUM_EXCERPT, SPOTIFY_ALBUM_OBJECT } from './albumObject';
import {
  ArtistStageCode,
  ArtistStageData,
  ArtistStageTemplate,
  ArtistStageUI,
  StageCode,
  StageData,
  StageTemplate,
  StageUI,
} from './AlbumStages';
import { AlbumView, ArtistView, ViewsPlayer } from './ViewStages';
import type { XrayMode } from '../components/DataView';
import './process.css';
import { PRINT } from './print';

/**
 * The contact address under the title (website and PDF). Kept out of the repo, which is public:
 * VITE_CONTACT_EMAIL in .env.local for `npm run pdf`, and in Render's environment for the live site.
 */
const CONTACT_EMAIL = import.meta.env.VITE_CONTACT_EMAIL as string | undefined;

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
        // No fade in the PDF: Chrome would print the title mid-fade, greyed out
        initial={PRINT ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="process-kicker">Process</p>
        <h1 className="process-title">
          Sleeve: Exploring the range of representations in a record collection app
        </h1>
        {(PRINT || CONTACT_EMAIL) && (
          <div className="process-live-note">
            <p>
              {PRINT && (
                <>
                  For the full experience, visit{' '}
                  <a href="https://sleeve-9oo8.onrender.com/process">sleeve-9oo8.onrender.com/process</a>: a live,
                  interactive version of this document, with diagrams built from the app’s own UI components.{' '}
                </>
              )}
              {CONTACT_EMAIL && (
                <>
                  If you’d like to try the app itself, email me at{' '}
                  <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
                </>
              )}
            </p>
          </div>
        )}
      </motion.section>

      {/* 2 · Introduction: how it started and where it went */}
      <section className="pslide">
        <div className="pslide-text pslide-text-wide">
          <h2>Introduction</h2>
          <p>
            Sleeve began as a music app centered around cover art. I wanted a way to recreate the feeling of having a
            physical record collection, where I could collect and display my favorite records, the way people
            collect vinyl today.
          </p>
          <p>
            As I built it, the project became something else. As a software engineer, I realized I enjoyed building the
            app as much as using it, especially taking raw information and giving it a visual form. So Sleeve grew into
            a way to reveal the data, design and code behind its screens. That led me to think about all the forms one
            record can take, from a physical object down to the ones and zeros in a computer, which I explore at the end
            of this piece.
          </p>
        </div>
      </section>

      {/* 3 · How it works with Spotify, for non-technical readers */}
      <section className="pslide">
        <div className="pslide-text pslide-text-wide">
          <h2>How Sleeve works with Spotify</h2>
          <p>
            Sleeve is an app that I designed and built on top of Spotify’s music data, with help from Claude, an AI assistant. Spotify keeps a huge store of data about music, and shares it
            through its Web API.
            <sup className="process-fnref">
              <a href="#fn-api" id="fnref-api" aria-label="Footnote 1">
                1
              </a>
            </sup>{' '}
            The Spotify developer documentation explains it best:
          </p>
          <blockquote className="process-quote">
            <p>
              “The Web API lets you read and write Spotify data — search the catalog, manage playlists, and control
              playback. Whether you're building a music discovery app, a playlist tool, or integrating Spotify into an
              existing product, this is where you start.”
            </p>
            <cite>
              <a href="https://developer.spotify.com/documentation/web-api" target="_blank" rel="noreferrer">
                Spotify for Developers, Web API documentation
              </a>
            </cite>
          </blockquote>
          <p>
            Sleeve uses the Web API to request data about albums and artists from Spotify. Then it displays that data in
            its own way:
          </p>
          <p className="process-footnote" id="fn-api">
            <a href="#fnref-api" aria-label="Back to the text">
              1
            </a>{' '}
            API stands for application programming interface: a set of rules that lets two pieces of software talk to
            each other and share data.
          </p>
        </div>
        {/* In the PDF the diagram gets a page of its own, drawn full size */}
        <div className="sdiag-page">
          <SpotifyDiagram />
        </div>
        <p className="pflow-caption">
          Spotify supplies the data. Everything you see is Sleeve’s design. Your collection itself is kept by Sleeve,
          not saved to Spotify.
        </p>
      </section>

      {/* 4 · The app: three videos, staggered */}
      <section className="pslide">
        <div className="pslide-text">
          <h2>The app</h2>
          <p>The main features of Sleeve: browsing the collection, playing a record, and making an artist page your own.</p>
        </div>
        <div className="pslide-trio">
          <Media
            name="app-collection"
            kind="video"
            vimeo="1255919528"
            ratio={64.64}
            label="Video"
            caption="Exploring the collection, then opening an album and playing it."
            className="trio-low"
          />
          <Media
            name="app-artist"
            kind="video"
            vimeo="1255924850"
            ratio={64.64}
            label="Video"
            caption="Making an artist page your own: adding notes, pinning records and favoriting tracks."
            className="trio-lower"
          />
          <Media
            name="app-search"
            kind="video"
            vimeo="1255927003"
            ratio={64.64}
            label="Video"
            caption="Searching, then collecting an artist and an album."
            className="trio-high"
          />
        </div>
      </section>

      {/* 5 · Powered by data: text left, data object right */}
      <section className="pslide pslide-split">
        <div className="pslide-text">
          <h2>Powered by data</h2>
          <p>
            While working on Sleeve, I realized that one of the parts I liked most was how it worked underneath:
            giving raw data visual form and turning it into something striking.
          </p>
          <p>
            I wanted the app itself to show this process: how its underlying data becomes a design, then code, and
            finally the screen you see. So I built a switch into Sleeve that shows its main screens in four ways: UI,
            Code, Wiring, and Data.
          </p>
          <ModeSwitch />
        </div>
        {PRINT ? (
          // The full object is too long for a page: the PDF shows its top level, nested parts folded
          <figure className="sdiag pfig pfig-object">
            <figcaption className="sdiag-title">Spotify’s album data object (excerpt)</figcaption>
            <pre className="pfig-code">{SPOTIFY_ALBUM_EXCERPT}</pre>
            <p className="pfig-note">
              Folded: <code>…</code> marks nested parts left out. The full object is in Spotify’s{' '}
              <a href="https://developer.spotify.com/documentation/web-api/reference/get-an-album">Web API reference</a>{' '}
              (developer.spotify.com/documentation/web-api/reference/get-an-album).
            </p>
          </figure>
        ) : (
          <figure className="process-media">
            <pre className="process-code">{SPOTIFY_ALBUM_OBJECT}</pre>
            <figcaption>
              Spotify album data object, from the{' '}
              <a href="https://developer.spotify.com/documentation/web-api/reference/get-an-album" target="_blank" rel="noreferrer">
                Web API reference
              </a>
            </figcaption>
          </figure>
        )}
      </section>

      {/* 6 · Data → template → code → UI, for an album and an artist (the album view and artist page follow on
          the website, as part of the same section) */}
      <section className="pslide pslide-joined">
        <div className="pslide-text pslide-text-wide">
          <h2>How it works</h2>
          <p>
            Most applications, from music players, to banking apps, to AI chat tools, turn data into what you see in
            a few steps. The data is the “what”: the raw facts the app works with, such as names, dates, images or
            messages. A UI design (the template) sets out how that data will be shown. The code tells the computer how
            to display it in the intended way. And finally, the UI is the screen you see.
          </p>
          <p>Here’s how that process looks in Sleeve, where the data about albums, artists and tracks comes from Spotify:</p>
        </div>
        {PRINT ? (
          // The PDF draws the steps as diagrams, not the app's live components
          <>
            {/* Captions as on the website: the album card's for the album view, the artist card's for the artist page */}
            <HowItWorksDiagram kind="album" captions={stepCaptions('album')} />
            {(
              [
                ['artist', 'artist'],
                ['albumView', 'album'],
                ['artistPage', 'artist'],
              ] as const
            ).map(([k, of]) => (
              <div key={k} className="hiw-page">
                <HowItWorksDiagram kind={k} captions={stepCaptions(of)} />
              </div>
            ))}
          </>
        ) : (
          <>
            <h3 className="pflow-title">Album</h3>
            <Flow steps={pipeline('album')} />
            <h3 className="pflow-title">Artist</h3>
            <Flow steps={pipeline('artist')} />
          </>
        )}
      </section>

      {/* 6b · The same four steps for whole screens: the album view and the artist page header */}
      {/* In the PDF, How it works above draws these two as diagrams instead */}
      {!PRINT && (
        <ViewsPlayer>
          <section className="pslide">
            <h3 className="pflow-title">Album view</h3>
            <Views render={(mode) => <AlbumView mode={mode} />} />
            <h3 className="pflow-title">Artist page</h3>
            <Views render={(mode) => <ArtistView mode={mode} />} />
          </section>
        </ViewsPlayer>
      )}

      {/* 8 · In the app: the modes, 2 × 2 */}
      <section className="pslide">
        <div className="pslide-text pslide-text-wide">
          <h2>In the app</h2>
        </div>
        <div className="pslide-grid">
          <Media name="modes-collection" kind="video" vimeo="1256215648" ratio={64.52} label="Video" caption="The album collection in UI, Code, Wiring and Data" />
          <Media name="modes-album" kind="video" vimeo="1256222868" ratio={64.52} label="Video" caption="An open album in UI, Code, Wiring and Data" />
          <Media name="modes-artists" kind="video" vimeo="1256225526" ratio={64.52} label="Video" caption="The artist collection in UI, Code, Wiring and Data" />
          <Media name="modes-artist-page" kind="video" vimeo="1256229917" ratio={64.52} label="Video" caption="An artist page in UI, Code, Wiring and Data" />
        </div>
      </section>

      {/* 9 · Ranges of representations */}
      <section className="pslide pslide-part">
        <div className="pslide-text pslide-text-wide">
          <h2 className="process-part-title">Ranges of representations</h2>
          <p>
            While building the app, I connected these views to the “range of representations,” an idea I learned about in a
            graphic design course: one object or idea can be shown in many ways, from concrete to abstract. In Sleeve, a
            physical album in the real world can be represented as a digital record, a design mockup, code, or an
            underlying data structure.
          </p>
        </div>
        {PRINT ? (
          <HowItWorksDiagram
            kind="album"
            row
            title="The current range of representations in Sleeve"
            captions={RANGE_CAPTIONS}
          />
        ) : (
          <>
            <Flow steps={pipeline('album', 'range', RANGE_CAPTIONS)} />
            <p className="pflow-caption">The current range of representations in Sleeve</p>
          </>
        )}
      </section>

      {/* 10 · The range extended at both ends: binary ← data → … → UI → physical record */}
      <section className="pslide">
        <div className="pslide-text pslide-text-wide">
          <p className="process-part-of">Ranges of representations</p>
          <h3 className="process-sub-title">Extending the range</h3>
          <p>
            We can go further still, in both directions. Toward the concrete, the digital record in Sleeve stands in for
            a physical one: the vinyl record that many albums are pressed on, and that Sleeve’s collection is modelled
            after. Toward the abstract, the data behind that digital record can be written in binary code, as 1s and
            0s. Inside a computer, those bits are electrical: tiny switches turning a current on and off.
          </p>
        </div>
        <Ladder />
      </section>

      {/* 11 · The data as binary and electrical pulses */}
      <section className="pslide">
        <div className="pslide-text pslide-text-wide">
          <p className="process-part-of">Ranges of representations</p>
          <h3 className="process-sub-title">The data as binary and electrical pulses</h3>
          <p>The same data object, written as 1s and 0s, and those 1s and 0s as pulses of electricity.</p>
        </div>
        <DataBinary />
        {/* In the PDF the pulses start a page of their own */}
        <div className="pfig-page">
          <Pulses />
        </div>
      </section>

      {/* 12 · Conclusion */}
      <section className="pslide">
        <div className="pslide-text pslide-text-wide">
          <h2>Conclusion</h2>
          <p>
            There’s still more I want to do with Sleeve. I’d love to explore the data, code and UI behind the music
            itself: the audio that plays through the app. I’d also love to add a social aspect, so people can share
            their collections with each other.
          </p>
          <p>
            Making this app was a rewarding process, especially exposing its underlying workings. While building Sleeve,
            I realized that the code and data can also serve as design material, shown in a way that’s as visually
            compelling as the app itself. I hope to explore this idea in future projects.
          </p>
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

type Step = { name: string; label: string; caption: string; live?: ReactNode };

/** The range of representations: the same four steps, captioned as forms of the album */
const RANGE_CAPTIONS = [
  'The album as a data object',
  'The album as a UI design',
  'The album as code',
  'The album in its final, digital form',
];

/** The website's captions for the four steps, for the PDF's diagrams */
function stepCaptions(kind: 'album' | 'artist'): string[] {
  return pipeline(kind).map((st) => st.caption);
}

function pipeline(kind: 'album' | 'artist', id: string = kind, captions?: string[]): Step[] {
  const album = kind === 'album';
  const steps: Step[] = [
    {
      name: `${kind}-data`,
      label: 'Data',
      caption: `Sleeve’s ${kind} data object: the fields it takes from Spotify, plus its own, like when you added it`,
      live: album ? <StageData /> : <ArtistStageData />,
    },
    {
      name: `${kind}-template`,
      label: 'Template',
      caption: 'UI template / design that shows how we want to display this data',
      live: album ? <StageTemplate id={id} /> : <ArtistStageTemplate id={id} />,
    },
    {
      name: `${kind}-code`,
      label: 'Code',
      caption: 'Code gets written to display the data in the intended way',
      live: album ? <StageCode /> : <ArtistStageCode />,
    },
    { name: `${kind}-ui`, label: 'UI', caption: 'Final UI gets output', live: album ? <StageUI id={id} /> : <ArtistStageUI id={id} /> },
  ];
  return captions ? steps.map((st, i) => ({ ...st, caption: captions[i] ?? st.caption })) : steps;
}

const VIEW_STEPS: { mode: XrayMode; label: string }[] = [
  { mode: 'data', label: 'Data' },
  { mode: 'wiring', label: 'Template' },
  { mode: 'code', label: 'Code' },
  { mode: 'ui', label: 'UI' },
];

/** One screen in the four steps, two by two, in reading order. */
function Views({ render }: { render: (mode: XrayMode) => ReactNode }) {
  return (
    <div className="process-views">
      {VIEW_STEPS.map((s, i) => (
        <figure key={s.mode} className="process-media process-live">
          {render(s.mode)}
          <figcaption>
            {i + 1} · {s.label}
          </figcaption>
        </figure>
      ))}
    </div>
  );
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
          {s.live ? (
            <figure className="process-media process-live">
              {s.live}
              <figcaption>{s.caption}</figcaption>
            </figure>
          ) : (
            <Media name={s.name} kind="image" label={s.label} caption={s.caption} />
          )}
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
  vimeo,
  ratio = 64.64,
  className = '',
}: {
  name: string;
  kind: 'image' | 'video';
  label: string;
  caption?: string;
  tall?: boolean;
  accent?: boolean;
  /** A Vimeo video id: embeds that video instead of a local file. */
  vimeo?: string;
  /** Height as a % of width for the Vimeo frame (Vimeo's embed code gives it). */
  ratio?: number;
  className?: string;
}) {
  const [missing, setMissing] = useState(false);
  const src = `/process-media/${name}.${kind === 'video' ? 'mp4' : 'png'}`;
  return (
    <figure className={`process-media ${tall ? 'process-media-tall' : ''} ${accent ? 'process-media-accent' : ''} ${className}`}>
      {vimeo && PRINT ? (
        <VideoStill name={name} ratio={ratio} />
      ) : vimeo ? (
        <div className="process-vimeo" style={{ paddingTop: `${ratio}%` }}>
          <iframe
            src={`https://player.vimeo.com/video/${vimeo}?autoplay=1&muted=1&loop=1&autopause=0&byline=0&title=0&portrait=0`}
            allow="autoplay; fullscreen; picture-in-picture"
            referrerPolicy="strict-origin-when-cross-origin"
            title={caption ?? label}
          />
        </div>
      ) : missing ? (
        <div className="process-slot">
          <span>{label}</span>
          <code>public{src}</code>
        </div>
      ) : kind === 'video' ? (
        <video src={src} autoPlay muted loop playsInline onError={() => setMissing(true)} />
      ) : (
        <img src={src} alt={caption ?? label} onError={() => setMissing(true)} />
      )}
      {caption && (
        <figcaption>
          {caption}
          {vimeo && PRINT && (
            <>
              {' '}
              <a className="process-video-link" href={`https://vimeo.com/${vimeo}`}>
                Watch: vimeo.com/{vimeo}
              </a>
            </>
          )}
        </figcaption>
      )}
    </figure>
  );
}

/** In print, a video is a still: public/process-media/<name>.png (or .jpg), or a labelled frame until there is one. */
function VideoStill({ name, ratio }: { name: string; ratio: number }) {
  const [ext, setExt] = useState<'png' | 'jpg' | null>('png');
  // Once the still loads, the frame takes its shape, so nothing is cropped
  const [shape, setShape] = useState(ratio);
  return (
    <div className="process-vimeo process-still" style={{ paddingTop: `${shape}%` }}>
      {ext ? (
        <img
          src={`/process-media/${name}.${ext}`}
          alt=""
          onLoad={(e) => setShape((e.currentTarget.naturalHeight / e.currentTarget.naturalWidth) * 100)}
          onError={() => setExt(ext === 'png' ? 'jpg' : null)}
        />
      ) : (
        <div className="process-slot">
          <span>Video still</span>
          <code>public/process-media/{name}.png</code>
        </div>
      )}
    </div>
  );
}
