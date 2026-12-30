import { motion } from 'framer-motion';
import { Fragment, type ReactNode, useEffect, useState } from 'react';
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
import { PLACEHOLDERS } from './placeholders';
import { Recording } from './Recording';
import { CollectionDemo } from './CollectionDemo';

/** The contact address at the end of the Introduction (website and PDF) */
const CONTACT_EMAIL = 'neildevas513@gmail.com';

/**
 * The written portfolio piece about Sleeve, at /process.
 * Works without signing in, so it can be linked to directly.
 *
 * The website and the PDF (/process?print) share most sections, in different orders: see the end of ProcessPage.
 *
 * Layout follows Neil's mockup ("spotify app writen piece.pdf"): one section per page of it.
 * Text marked <Note> is still a note-to-self from the mockup, not final copy.
 *
 * Screenshots and videos: drop files into public/process-media/ with the names used below
 * (e.g. public/process-media/app-collection.mp4). Until a file exists, its frame says what goes there.
 */
export function ProcessPage() {
  // A link straight to a section (/process#the-app): the browser looks for it before the page is drawn
  useEffect(() => {
    if (window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView();
  }, []);

  const showcase = (
    <>
      {/* The app, on the website: one feature at a time: a recording for how it works, and a closer screenshot for its design */}
      <section className="process-show" id="the-app">
        <div className="process-show-inner">
          <h2 className="process-part-title">The app</h2>
          <p className="process-show-lede">
            The main features of Sleeve: building a collection, playing a record, and making an artist page your own.
          </p>
          <Feature
            beside
            id="building-a-collection"
            title="Building a record collection"
            text="Search Spotify for artists and albums and add them to a personal collection. The collection places album artwork at the center of the experience, drawing inspiration from the way physical records are collected, displayed and browsed."
          >
            <Media name="app-search" kind="video" vimeo="1255927003" ratio={64.64} label="Video" caption="Searching, then collecting an artist and an album." />
          </Feature>
          <Feature
            id="playing-a-record"
            title="Exploring and playing a record"
            text="Browse the collection, open a record to explore its artwork and tracklist, and play music through Spotify. The background draws its colors from the album artwork, giving each record its own visual atmosphere."
          >
            <Media name="app-collection" kind="video" vimeo="1255919528" ratio={64.64} label="Video" caption="Exploring the collection, then opening an album and playing it." />
            <Shot
              name="shot-album-close"
              full="shot-album"
              size={[1360, 879]}
              alt="An open record in Sleeve: the Abbey Road cover beside its title, tracklist and play button, on a background colored by the cover"
              caption="An open record: the background takes its colors from the cover."
            />
          </Feature>
          <Feature
            id="artist-pages"
            title="Making an artist page your own"
            text="I wanted the collection to feel personal, beyond simply saving music. Artist pages can be personalized by adding notes, pinning records and saving favorite tracks."
          >
            <Media name="app-artist" kind="video" vimeo="1255924850" ratio={64.64} label="Video" caption="Making an artist page your own: adding notes, pinning records and favoriting tracks." />
            <Shot
              name="shot-artist-close"
              full="shot-artist"
              size={[1360, 879]}
              alt="Kendrick Lamar’s artist page in Sleeve: a black and white portrait beside the name and a list of favorite tracks"
              caption="An artist page, with a list of favorite tracks."
            />
          </Feature>
        </div>
      </section>
    </>
  );

  const spotify = (
    <>
      {/* 3 · How it works with Spotify, for non-technical readers */}
      <section className="pslide" id="behind-the-interface">
        <div className="pslide-text pslide-text-wide">
          <h2>How Sleeve works with Spotify</h2>
          <p>
            {PRINT
              ? 'Sleeve is an app that I designed and built on top of Spotify’s music data, with help from Claude, an AI assistant.'
              : 'Sleeve is an app that I designed and made with Claude, an AI assistant, on top of Spotify’s music data.'}{' '}
            Spotify keeps a huge store of data about music, and shares it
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
          Spotify supplies the music data. Sleeve gives that data its own visual form and creates a different experience for interacting with it. The collection itself is kept by Sleeve, not saved to Spotify.
        </p>
      </section>
    </>
  );

  const printApp = (
    <>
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
    </>
  );

  const data = (
    <>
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
          {!PRINT && (
            <p className="process-hint process-hint-switch">
              Use the switch below to explore four representations of the same album card.
            </p>
          )}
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
            <p className="process-hint">Scroll inside the panel to see the whole object.</p>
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
    </>
  );

  const howItWorks = (
    <>
      {/* 6 · Data → template → code → UI, for an album and an artist (the album view and artist page follow on
          the website, as part of the same section) */}
      <section className="pslide pslide-joined">
        <div className="pslide-text pslide-text-wide">
          <h2>How it works</h2>
          <p>What we see on a screen is one representation of the information underneath it. Data contains the information itself. A UI template defines how that information should be arranged, and code instructs the computer how to render it. The interface is the visible result.</p>
          <p>Here, a single album card illustrates the relationship between these four layers, followed by an artist card and two whole screens. It’s a simplified picture of how the layers relate, not a sequence that every application follows.</p>
          {!PRINT && (
            <p className="process-hint">
              Scroll inside the data and code panels to read more.
              <span className="process-hint-hover"> Hover over the finished album card to see its title.</span>
            </p>
          )}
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
    </>
  );

  const modes = (
    <>
      {/* 8 · In the app: the modes. Website: a live demo, then recordings. PDF: stills, 2 × 2 */}
      <section className="pslide" id="viewing-modes">
        <div className="pslide-text pslide-text-wide">
          <h2>{PRINT ? 'In the app' : 'The four viewing modes in the app'}</h2>
          {!PRINT && (
            <p>As I built Sleeve, I became interested in making the normally invisible parts of the app visible. I introduced four viewing modes: UI, Wiring, Code and Data. Each offers a different way of looking at the same screen, revealing the information and structure behind the finished interface.</p>
          )}
        </div>
        {!PRINT && (
          <>
            <CollectionDemo />
            <p className="process-demo-next">The same modes on Sleeve’s other screens:</p>
          </>
        )}
        <div className={`pslide-grid${PRINT ? '' : ' process-demo-recordings'}`}>
          {PRINT && (
            <Media name="modes-collection" kind="video" vimeo="1256215648" ratio={64.52} label="Video" caption="The album collection in UI, Code, Wiring and Data" />
          )}
          <Media name="modes-album" kind="video" vimeo="1256222868" ratio={64.52} label="Video" caption="An open album in UI, Code, Wiring and Data" />
          <Media name="modes-artists" kind="video" vimeo="1256225526" ratio={64.52} label="Video" caption="The artist collection in UI, Code, Wiring and Data" />
          <Media name="modes-artist-page" kind="video" vimeo="1256229917" ratio={64.52} label="Video" caption="An artist page in UI, Code, Wiring and Data" />
        </div>
      </section>
    </>
  );

  const ranges = (
    <>
      {/* 9 · Range of representations */}
      <section className="pslide pslide-part" id="range-of-representations">
        {/* The section's earlier address, so older links still land here */}
        <span id="ranges-of-representations" />
        <div className="pslide-text pslide-text-wide">
          <h2 className="process-part-title">Range of representations</h2>
          <p>While building Sleeve, I began to connect its four viewing modes to a concept I encountered while studying graphic design: the range of representations. A single object or idea can be represented in many different forms, from the concrete to the abstract.</p>
          <p>I began to see the different layers of an application through this lens. The same record could be represented as a visual interface, a UI template, code or an underlying data structure.</p>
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
          <p className="process-part-of">Range of representations</p>
          <h3 className="process-sub-title">Extending the range</h3>
          <p>I wanted to see how far this range could extend. In one direction is the physical record, the object that inspired Sleeve’s design. In the other direction, the information behind the digital record can be reduced to binary code and ultimately represented through electrical states within a computer.</p>
          <p>Between these two ends are different ways of representing the record and its associated information.</p>
        </div>
        {!PRINT && <p className="process-hint process-hint-ladder">Scroll sideways to see all seven forms.</p>}
        <Ladder />
      </section>

      {/* 11 · The data as binary and electrical pulses */}
      <section className="pslide" id="binary-and-pulses">
        <div className="pslide-text pslide-text-wide">
          <p className="process-part-of">Range of representations</p>
          <h3 className="process-sub-title">The data as binary and electrical pulses</h3>
          <p>
            The same data object, written as 1s and 0s, and those 1s and 0s as pulses of electricity. This is the
            information about the album, not its music.
          </p>
        </div>
        <DataBinary />
        {/* In the PDF the pulses start a page of their own */}
        <div className="pfig-page">
          <Pulses />
        </div>
      </section>
    </>
  );

  const conclusion = (
    <>
      {/* 12 · Conclusion */}
      <section className="pslide">
        <div className="pslide-text pslide-text-wide">
          <h2>Conclusion</h2>
          <p>What began as an attempt to recreate the experience of collecting physical records became an exploration of representation itself.</p>
          <p>Through building Sleeve, I began to see code and data not only as the underlying workings of an application, but as design materials in their own right. I became interested in how they could be presented in ways that are as visually compelling as the finished interface. It’s an idea I hope to explore further in future projects.</p>
          <p>
            There’s still more I want to do with Sleeve. I’d love to explore the data, code and UI behind the music
            itself: the audio that plays through the app. I’d also love to add a social aspect, so people can share
            their collections with each other.
          </p>
        </div>
      </section>
    </>
  );

  const made = (
    <>
      {/* How this was made (website) */}
      <section className="pslide" id="how-this-was-made">
        <div className="pslide-text pslide-text-wide">
          <h2>How this was made</h2>
          <p>I made Sleeve and this companion piece with Claude, an AI assistant made by Anthropic.</p>
        </div>
        <div className="process-roles">
          <div>
            <h3>What I did</h3>
            <p>I came up with the original idea for Sleeve and decided what the app should do.</p>
            <p>I set its visual direction, and iterated on the main screens using Claude’s design canvas.</p>
            <p>
              I developed the idea of exposing the app’s underlying data, code and UI structure, and connected it to the
              range of representations, a concept I learned in a graphic design course.
            </p>
            <p>I came up with the original design for this page, as a rough layout in Affinity, and directed the changes to it.</p>
            <p>I reviewed the implementation, debugged issues by hand, and made adjustments to the UI.</p>
            <p>I wrote and developed the ideas in this piece, with editorial help from Claude.</p>
          </div>
          <div>
            <h3>What Claude did</h3>
            <p>Claude generated design options, and iterated on them based on my feedback.</p>
            <p>It wrote the code for the app, including the Spotify integration and the four viewing modes.</p>
            <p>It developed my rough layout for this page into the finished version, and wrote the code for it.</p>
            <p>It helped with technical explanations, diagrams and copy editing.</p>
            <p>It also laid out and built the portfolio PDF that goes with this page.</p>
          </div>
        </div>
        <footer className="process-end">
          <a className="process-go process-go-lg" {...linkProps('/')}>
            Go to the app <span aria-hidden>→</span>
          </a>
        </footer>
      </section>
    </>
  );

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
        className={`pslide pslide-title ${PRINT ? '' : 'pslide-opening'}`}
        // No fade in the PDF: Chrome would print the title mid-fade, greyed out
        initial={PRINT ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="process-kicker">Process</p>
        {PRINT ? (
          <h1 className="process-title">
            Sleeve: Exploring the range of representations in a record collection app
          </h1>
        ) : (
          <>
            <h1 className="process-title">Sleeve</h1>
            <p className="process-subtitle">Exploring the range of representations in a record collection app</p>
            <Shot
              name="hero-collection"
              small="hero-collection-1440"
              size={[2880, 1590]}
              alt="Sleeve’s album collection: a grid of album covers on a dark background, under the heading “Your collection”"
              className="process-hero"
              eager
            />
          </>
        )}
        {PRINT && (
          <div className="process-live-note">
            <p>
              For the full experience, visit{' '}
              <a href="https://sleeve-9oo8.onrender.com/process">sleeve-9oo8.onrender.com/process</a>: a live,
              interactive version of this document, with diagrams built from the app’s own UI components.
            </p>
          </div>
        )}
      </motion.section>

      {/* 2 · Introduction: how it started and where it went */}
      <section className={`pslide ${PRINT ? '' : 'pslide-intro'}`} id="introduction">
        {!PRINT && <Contents />}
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
          {PRINT ? (
            <p>
              Spotify only lets a small number of approved people sign in to independent apps like Sleeve, so most
              readers can't try it themselves. I wrote this piece as a companion to the app: it walks through how Sleeve
              works and includes screen recordings of me using it. If you’d like to give it a try, email me at{' '}
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
            </p>
          ) : (
            <>
              <p>
                Because Sleeve uses Spotify’s Web API, access to the app is limited to a small number of approved
                Spotify users. I created this companion piece so that anyone could explore the app, see how it works,
                and understand the ideas behind it. The screen recordings and interactive diagrams on this page can be
                viewed without a Spotify account.
              </p>
              <p className="process-invite">
                If you’d like to try the app itself, email me at{' '}
                <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
              </p>
            </>
          )}
        </div>
      </section>

      {/* The PDF keeps its own order and layout; the website shows the app first, then how it works */}
      {PRINT ? (
        <>
          {spotify}
          {printApp}
          {data}
          {howItWorks}
          {modes}
          {ranges}
          {conclusion}
        </>
      ) : (
        <>
          {showcase}
          {spotify}
          {data}
          {modes}
          {howItWorks}
          {ranges}
          {conclusion}
          {made}
        </>
      )}
    </div>
  );
}

/** The website's table of contents, beside the Introduction. "Behind the interface" runs up to the ranges. */
const CONTENTS = [
  ['introduction', 'Introduction'],
  ['the-app', 'The app'],
  ['behind-the-interface', 'Behind the interface'],
  ['range-of-representations', 'Range of representations'],
  ['how-this-was-made', 'How this was made'],
];

function Contents() {
  return (
    <nav className="process-contents" aria-label="Contents">
      <p>Contents</p>
      <ol>
        {CONTENTS.map(([id, label]) => (
          <li key={id}>
            <a href={`#${id}`}>{label}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

/**
 * One feature in the app showcase: heading and description, with its recording and screenshot side by side
 * under them. `beside`: a recording alone, in the right-hand column next to its text.
 */
function Feature({ id, title, text, beside, children }: { id: string; title: string; text: string; beside?: boolean; children: ReactNode }) {
  return (
    <div id={id} className={`process-feature${beside ? ' process-feature-beside' : ''}`}>
      <div className="process-feature-text">
        <h3>{title}</h3>
        <p>{text}</p>
      </div>
      <div className="process-feature-media">{children}</div>
    </div>
  );
}

/** A screenshot of the app, public/process-media/<name>.jpg. Opens at full size when clicked. */
function Shot({
  name,
  full = name,
  small,
  size,
  alt,
  caption,
  className = '',
  eager,
}: {
  name: string;
  /** The image that opens when it's clicked, if it isn't this one */
  full?: string;
  /** A 1440px-wide copy, for screens that don't need the large one */
  small?: string;
  /** The file's width and height in pixels, so the page doesn't jump as it loads */
  size: [number, number];
  alt: string;
  caption?: ReactNode;
  className?: string;
  eager?: boolean;
}) {
  const src = `/process-media/${name}.jpg`;
  return (
    <figure className={`process-media process-screenshot ${className}`}>
      <a href={`/process-media/${full}.jpg`} target="_blank" rel="noreferrer">
        <img
          src={src}
          srcSet={small && `/process-media/${small}.jpg 1440w, ${src} ${size[0]}w`}
          sizes={small && '(min-width: 1440px) 1344px, 94vw'}
          width={size[0]}
          height={size[1]}
          alt={alt}
          loading={eager ? 'eager' : 'lazy'}
          style={{ backgroundImage: `url(${PLACEHOLDERS[name]})` }}
        />
      </a>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

type Step = { name: string; label: string; caption: string; live?: ReactNode };

/** The range of representations: the same four steps, captioned as forms of the album */
const RANGE_CAPTIONS = [
  'A structured representation of the album',
  'The album as a UI template',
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
      caption: 'UI template that shows how we want to display this data',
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
  { mode: 'wiring', label: 'UI template (Wiring mode)' },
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
        <Recording name={name} vimeo={vimeo} title={caption ?? label} ratio={ratio} />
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
          {vimeo && !PRINT && (
            <>
              {' '}
              <a className="process-vimeo-link" href={`https://vimeo.com/${vimeo}`} target="_blank" rel="noreferrer">
                Watch on Vimeo <span aria-hidden>↗</span>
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
