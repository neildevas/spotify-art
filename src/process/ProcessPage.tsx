import { motion } from 'framer-motion';
import { type ReactNode, useState } from 'react';
import { linkProps } from '../nav';
import { Ladder } from './Ladder';
import './process.css';

/**
 * The written portfolio piece about Sleeve, at /process.
 * Works without signing in, so it can be linked to directly.
 *
 * Screenshots and videos: drop files into public/process-media/ with the names used below
 * (e.g. public/process-media/mode-ui.png). Until a file exists, its frame shows what goes there.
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

      <motion.article
        className="process-article"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="process-kicker">Process</p>
        <h1 className="process-title">Four ways to look at a record</h1>
        <p className="process-lede">
          Sleeve is a digital record collection I built on Spotify’s Web API. It started as a way to look at album
          art. It became a way to show how I think.
        </p>

        <Media name="hero" kind="video" label="Video: browsing the collection and playing a record" wide />

        <section>
          <h2>Where it started</h2>
          <p>
            I love album art. I wanted a digital record collection centred on the artwork more than on the albums
            themselves: a wall of sleeves to browse, pick from and play.
          </p>
          <p>
            Two other ideas came along with it: listening to an album from start to finish, and giving music a visual
            side.
          </p>
        </section>

        <section>
          <h2>What building it taught me</h2>
          <p>
            I worked as a software engineer for six years. While building Sleeve I noticed that the part I enjoy most is
            the bridge between data and something visual and tangible that a person can interact with: working out the
            structure, naming things, and deciding how the two connect.
          </p>
          <p>
            So I wanted the app to show what happens behind the scenes, as a way of showing where I come from and how I
            think: in data, and in the underlying structure of things.
          </p>
        </section>

        <section>
          <h2>Four modes</h2>
          <p>A switch at the top of the app shows the same screen four ways, from the surface down.</p>

          <ol className="process-modes">
            <Mode n={1} name="UI" media="mode-ui">
              The finished product: the thing you see and interact with.
            </Mode>
            <Mode n={2} name="Wiring" media="mode-wiring">
              The component as a template. Like a blank form, its fields are the same for everyone but get filled with
              different data. Each value is replaced by the name of the field it comes from.
            </Mode>
            <Mode n={3} name="Code" media="mode-code">
              The instructions the computer reads to draw the screen, with the real values filled in. Code describes a
              hierarchy: elements nested inside other elements.
            </Mode>
            <Mode n={4} name="Data" media="mode-data">
              The information itself, with no layout at all. This is the portable part: a small package that stands for
              something real, the way a record does.
            </Mode>
          </ol>

          <Media name="modes" kind="video" label="Video: flipping one screen through UI · Wiring · Code · Data" wide />
        </section>

        <section>
          <h2>Modes of representation</h2>
          <p>
            Each mode shows the same album in a different form. I connected this to “modes of representation” from my
            graphic design course: the same subject can be shown in many forms, some close to the real thing and some
            far more abstract.
          </p>
          <p>
            That turns every part of the app into a ladder of representations, and the ladder keeps going at both ends:
            back to the physical record, and down past the data to the binary the computer actually stores.
          </p>
        </section>
      </motion.article>

      <Ladder />

      <article className="process-article">
        <section>
          <h2>What I tried and dropped</h2>
          <p>Not every idea made it in. A few I built and took out again:</p>
          <ul>
            <li>A raw JSON view of the whole screen.</li>
            <li>A separate X-ray switch on every section, before settling on one switch for the whole app.</li>
            <li>Record tiles that flip over to show their data on the “back of the sleeve”.</li>
            <li>Posters made from an album, first as code, then for print, then as an interactive digital poster.</li>
            <li>Sharing an artist page as a small file that someone else could open in their own collection.</li>
          </ul>
        </section>

        <section>
          <h2>What’s next</h2>
          <p>I’d like to make posters for the bands I like. I’m still thinking it through.</p>
        </section>

        <footer className="process-end">
          <a className="process-go process-go-lg" {...linkProps('/')}>
            Go to the app <span aria-hidden>→</span>
          </a>
        </footer>
      </article>
    </div>
  );
}

function Mode({ n, name, media, children }: { n: number; name: string; media: string; children: ReactNode }) {
  return (
    <li className="process-mode">
      <Media name={media} kind="image" label={`Screenshot: one album in ${name} mode`} />
      <div className="process-mode-text">
        <span className="process-mode-n">{n}</span>
        <h3>{name}</h3>
        <p>{children}</p>
      </div>
    </li>
  );
}

/**
 * An image or video from public/process-media/. Images: <name>.png, videos: <name>.mp4.
 * If the file isn't there yet, the frame says what goes in it.
 */
function Media({ name, kind, label, wide }: { name: string; kind: 'image' | 'video'; label: string; wide?: boolean }) {
  const [missing, setMissing] = useState(false);
  const src = `/process-media/${name}.${kind === 'video' ? 'mp4' : 'png'}`;
  return (
    <figure className={`process-media ${wide ? 'process-media-wide' : ''}`}>
      {missing ? (
        <div className="process-slot">
          <span>{label}</span>
          <code>public{src}</code>
        </div>
      ) : kind === 'video' ? (
        <video src={src} autoPlay muted loop playsInline onError={() => setMissing(true)} />
      ) : (
        <img src={src} alt={label} onError={() => setMissing(true)} />
      )}
    </figure>
  );
}
