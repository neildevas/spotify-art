import { useEffect, useRef, useState } from 'react';
import { PLACEHOLDERS } from './placeholders';

/**
 * A Vimeo screen recording on the website: a still from it (public/process-media/poster-<name>.jpg) until the
 * video plays, so a slow or blocked embed still shows the screen. The player loads when it's nearly in view,
 * plays muted, and pauses while it's off screen.
 */

const VIMEO = 'https://player.vimeo.com';
/** How long a loaded player may wait to start (autoplay can be blocked) before its own play button shows */
const START_MS = 4000;

export function Recording({ name, vimeo, title, ratio }: { name: string; vimeo: string; title: string; ratio: number }) {
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [near, setNear] = useState(false);
  const [shown, setShown] = useState(false);
  const [autoplay] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  /** On screen? And has the reader paused it themselves? (Then it stays paused.) */
  const state = useRef({ ready: false, visible: false, held: !autoplay, pausing: false });

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const s = state.current;
    const send = (method: string, value?: string) =>
      frame.current?.contentWindow?.postMessage(JSON.stringify({ method, value }), VIMEO);
    const sync = () => {
      if (!s.ready || s.held) return;
      if (!s.visible) s.pausing = true;
      send(s.visible ? 'play' : 'pause');
    };

    let timer = 0;
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== VIMEO || !frame.current || e.source !== frame.current.contentWindow) return;
      let message: { event?: string; data?: { seconds?: number } } | null;
      try {
        message = typeof e.data === 'string' ? JSON.parse(e.data) : e.data;
      } catch {
        return;
      }
      const event = message?.event;
      if (event === 'ready') {
        s.ready = true;
        ['play', 'pause', 'timeupdate'].forEach((ev) => send('addEventListener', ev));
        sync();
        timer = window.setTimeout(() => setShown(true), autoplay ? START_MS : 0);
      } else if (event === 'timeupdate') {
        if ((message?.data?.seconds ?? 0) > 0.2) setShown(true); // the picture is moving, so it has been drawn
      } else if (event === 'play') {
        s.held = false;
        s.pausing = false;
        if (!s.visible) sync(); // started while off screen
      } else if (event === 'pause') {
        if (!s.pausing && s.visible) s.held = true;
        s.pausing = false;
      }
    };
    window.addEventListener('message', onMessage);

    const load = new IntersectionObserver(([e]) => e.isIntersecting && (setNear(true), load.disconnect()), { rootMargin: '600px 0px' });
    const view = new IntersectionObserver(
      ([e]) => {
        s.visible = e.isIntersecting;
        sync();
      },
      { threshold: 0.15 },
    );
    load.observe(el);
    view.observe(el);
    return () => {
      window.removeEventListener('message', onMessage);
      window.clearTimeout(timer);
      load.disconnect();
      view.disconnect();
    };
  }, [autoplay]);

  const poster = `poster-${name}`;
  return (
    <div
      ref={box}
      className={`process-vimeo process-recording${shown ? ' is-shown' : ''}`}
      style={{ paddingTop: `${ratio}%`, backgroundImage: `url(${PLACEHOLDERS[poster]})` }}
    >
      <img src={`/process-media/${poster}.jpg`} alt={shown ? '' : `Still from the recording: ${title}`} loading="lazy" />
      {near && (
        <iframe
          ref={frame}
          src={`${VIMEO}/video/${vimeo}?autoplay=${autoplay ? 1 : 0}&muted=1&loop=1&autopause=0&byline=0&title=0&portrait=0`}
          allow="autoplay; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          title={title}
        />
      )}
    </div>
  );
}
