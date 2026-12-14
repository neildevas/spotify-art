import { motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { type ArtistPageConfig, type HydratedPage, hydrate, parseConfig } from '../share/artistPage';
import type { ArtItem } from '../spotify/types';
import { ArtGrid } from './ArtGrid';
import { ArtistPhoto } from './SearchView';
import { Bind, Json, StateNote, Wiring, useXrayMode } from './DataView';

type Props = {
  tileSize: number;
  backLabel: string;
  onBack: () => void;
  onSelect: (item: ArtItem) => void;
  onOpenAlbum: (albumId: string, trackId: string | null) => void;
  /** The records shown, so the album view can step through them. */
  onItems: (items: ArtItem[]) => void;
};

type Load = { status: 'idle' } | { status: 'loading' } | { status: 'ready'; page: HydratedPage } | { status: 'error'; message: string };

/**
 * Opens an artist page someone exported: a small file of Spotify ids. The page is rebuilt here from
 * Spotify, in three steps: read the config, fetch what its ids point at, render.
 */
export function SharedPageView({ tileSize, backLabel, onBack, onSelect, onOpenAlbum, onItems }: Props) {
  const [config, setConfig] = useState<ArtistPageConfig | null>(null);
  const [load, setLoad] = useState<Load>({ status: 'idle' });
  const [mode] = useXrayMode();

  useEffect(() => {
    if (!config) return setLoad({ status: 'idle' });
    let live = true;
    setLoad({ status: 'loading' });
    hydrate(config)
      .then((page) => live && setLoad({ status: 'ready', page }))
      .catch((e: Error) => live && setLoad({ status: 'error', message: e.message }));
    return () => {
      live = false;
    };
  }, [config]);

  const page = load.status === 'ready' ? load.page : null;
  useEffect(() => onItems(page?.records ?? []), [page, onItems]);

  return (
    <div className="artist-page shared-page">
      <div className="artist-topbar">
        <motion.button className="back" onClick={onBack} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}>
          ← {backLabel}
        </motion.button>
        {config && (
          <button className="shared-other" onClick={() => setConfig(null)}>
            Open another file
          </button>
        )}
      </div>

      {!config ? (
        <Uploader onConfig={setConfig} />
      ) : (
        <>
          <Pipeline config={config} load={load} />
          {load.status === 'error' && <p className="error">Couldn’t load from Spotify: {load.message}</p>}
          {load.status === 'loading' && <p className="liner-hint">Fetching from Spotify…</p>}
          {mode === 'data' ? (
            <div className="shared-data data-mono">
              <div className="shared-data-col">
                <span className="eyebrow">The file</span>
                <Json name="config" value={config} className="xray-section" />
              </div>
              <div className="shared-data-col">
                <span className="eyebrow">From Spotify</span>
                {page ? <Json name="page" value={hydratedData(page)} className="xray-section" /> : <p className="liner-hint">Not fetched yet.</p>}
              </div>
            </div>
          ) : (
            page && (
              <Wiring on={mode === 'wiring'}>
                <Rendered page={page} config={config} tileSize={tileSize} onSelect={onSelect} onOpenAlbum={onOpenAlbum} />
              </Wiring>
            )
          )}
        </>
      )}
    </div>
  );
}

/** The three steps, with what each one has done. */
function Pipeline({ config, load }: { config: ArtistPageConfig; load: Load }) {
  const n = (k: number, one: string, many = `${one}s`) => `${k} ${k === 1 ? one : many}`;
  const page = load.status === 'ready' ? load.page : null;
  const missing = page ? page.missing.records.length + page.missing.favTracks.length : 0;
  return (
    <ol className="shared-pipeline">
      <li className="is-done">
        <span className="sp-step">1 · Config</span>
        <span className="sp-what">
          1 artist, {n(config.records.length, 'record')}, {n(config.favTracks.length, 'song')}
          {config.note ? ', a note' : ''}
        </span>
      </li>
      <li className={page ? 'is-done' : load.status === 'loading' ? 'is-active' : ''}>
        <span className="sp-step">2 · Fetch from Spotify</span>
        <span className="sp-what">
          {page
            ? `${1 + config.records.length + config.favTracks.length - missing} requests answered${missing ? `, ${missing} not found` : ''}`
            : load.status === 'loading'
              ? 'fetching…'
              : load.status === 'error'
                ? 'failed'
                : 'waiting'}
        </span>
      </li>
      <li className={page ? 'is-done' : ''}>
        <span className="sp-step">3 · Render</span>
        <span className="sp-what">{page ? 'the page below' : 'waiting'}</span>
      </li>
    </ol>
  );
}

/** What Spotify sent back, trimmed to the fields the page reads. */
function hydratedData(p: HydratedPage) {
  return {
    artist: { id: p.artist.id, name: p.artist.name, images: p.artist.images.length },
    records: p.records.map((r) => ({ id: r.albumId, title: r.title, year: r.year, thumb: r.thumb })),
    favTracks: p.favTracks,
    missing: p.missing,
  };
}

function Rendered({
  page,
  config,
  tileSize,
  onSelect,
  onOpenAlbum,
}: {
  page: HydratedPage;
  config: ArtistPageConfig;
  tileSize: number;
  onSelect: (item: ArtItem) => void;
  onOpenAlbum: (albumId: string, trackId: string | null) => void;
}) {
  const { artist, records, favTracks } = page;
  return (
    <>
      <header className="artist-hero">
        <Bind path="artist.images" from="config.artist → GET /artists/{id}" kind="image">
          <ArtistPhoto artist={artist} />
        </Bind>
        <div className="artist-hero-text">
          <span className="eyebrow artist-since">Someone’s page</span>
          <h1 className="view-title artist-title">
            <Bind path="artist.name" from="config.artist → GET /artists/{id}">{artist.name}</Bind>
          </h1>
          <span className="artist-stats">
            <Bind path="records.length" from="config.records">{records.length}</Bind> records ·{' '}
            <Bind path="favTracks.length" from="config.favTracks">{favTracks.length}</Bind> favourite songs
          </span>
          <StateNote className="sn-block" code="config.note && <blockquote>" shows={config.note ? '<blockquote>' : 'nothing'} />
          {config.note && (
            <blockquote className="shared-note">
              <Bind path="config.note" from="written by them, in the file">{config.note}</Bind>
            </blockquote>
          )}
          <div className="fav-setlist">
            <div className="fav-setlist-head">
              <span className="eyebrow">Favourite tracks</span>
            </div>
            <StateNote className="sn-block" code="favTracks.length ? <ol>…</ol> : nothing" shows={favTracks.length ? '<ol>…</ol>' : 'nothing'} />
            {favTracks.length > 0 && (
              <ol className="fav-setlist-list">
                {favTracks.map((t, i) => (
                  <li key={t.id} onClick={() => onOpenAlbum(t.albumId, t.id)} title={`Open ${t.albumName}`}>
                    <span className="fav-num">{String(i + 1).padStart(2, '0')}</span>
                    <Bind path="t.thumb" from="config.favTracks[i] → GET /tracks/{id} → album.images" kind="image" className="fav-thumb-wire">
                      {t.thumb ? <img className="fav-thumb" src={t.thumb} alt="" /> : <span className="fav-thumb" />}
                    </Bind>
                    <span className="fav-text">
                      <span className="fav-title"><Bind path="t.title" from="GET /tracks/{id} → name">{t.title}</Bind></span>
                      <span className="fav-album"><Bind path="t.albumName" from="GET /tracks/{id} → album.name">{t.albumName}</Bind></span>
                    </span>
                    <span className="fav-dur"><Bind path="t.duration" from="GET /tracks/{id} → duration_ms, as m:ss">{t.duration}</Bind></span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      </header>

      <section className="your-records">
        <div className="section-head">
          <h2>
            Their records <span className="count">fetched from Spotify by id</span>
          </h2>
        </div>
        <StateNote className="sn-block" code={'records.length ? <ArtGrid /> : "No records"'} shows={records.length ? '<ArtGrid />' : '"No records"'} />
        {records.length ? (
          <ArtGrid items={records} loading={false} tileSize={tileSize} onSelect={onSelect} />
        ) : (
          <p className="liner-hint">No records in this page.</p>
        )}
      </section>
    </>
  );
}

/** Drop a .sleeve.json, pick one, or paste its text. */
function Uploader({ onConfig }: { onConfig: (c: ArtistPageConfig) => void }) {
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState('');
  const [over, setOver] = useState(false);
  const input = useRef<HTMLInputElement>(null);

  const read = (t: string) => {
    try {
      onConfig(parseConfig(t));
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const readFile = (f: File | undefined) => f && f.text().then(read);

  return (
    <div className="shared-upload">
      <h1 className="view-title">Open a page</h1>
      <p className="liner-hint">
        A page file holds only Spotify ids: the artist, their records and the songs someone hearted. Opening it fetches
        everything else from Spotify and builds the page.
      </p>
      <div
        className={`shared-drop${over ? ' is-over' : ''}`}
        onDragOver={(e) => (e.preventDefault(), setOver(true))}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          readFile(e.dataTransfer.files[0]);
        }}
        onClick={() => input.current?.click()}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && input.current?.click()}
      >
        <span>Drop a .sleeve.json file here, or click to choose one</span>
        <input ref={input} type="file" accept=".json,application/json" hidden onChange={(e) => readFile(e.target.files?.[0])} />
      </div>
      <div className="shared-paste">
        <textarea
          className="data-mono"
          placeholder='…or paste it: { "sleeve": "artist-page", "v": 1, … }'
          value={text}
          onChange={(e) => setText(e.target.value)}
          spellCheck={false}
          rows={6}
        />
        <button className="shared-open" disabled={!text.trim()} onClick={() => read(text)}>
          Open
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
