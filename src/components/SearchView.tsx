import { AnimatePresence, motion } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import type { SearchFilter } from '../hooks/useLibrary';
import { artistRecordItems, pickImageSet } from '../spotify/api';
import type { AlbumGroup, Artist, ArtItem } from '../spotify/types';
import { ArtGrid } from './ArtGrid';
import { Segmented } from './Header';
import { useCollection, useSavedArtist } from '../collection/store';
import type { SavedArtist } from '../collection/store';
import { SaveArtistButton } from './SaveArtistButton';
import { FavTracks } from './FavTracks';
import { LinerNotes } from './LinerNotes';
import { Code, CodeCard, bound, el, expr, shows } from './CodeView';
import { favTracksCode } from './FavTracks';
import { usePlayer } from '../player/PlayerContext';
import { ArtistXray, Bind, SearchArtistsXray, StateNote, Wiring, useXrayMode } from './DataView';
import type { XrayMode } from './DataView';

const ease = [0.22, 1, 0.36, 1] as const;

const GROUPS: { id: AlbumGroup; label: string }[] = [
  { id: 'album', label: 'Albums' },
  { id: 'single', label: 'Singles & EPs' },
  { id: 'all', label: 'Everything' },
];

const FILTERS: { id: SearchFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'artist', label: 'Artists' },
  { id: 'album', label: 'Albums' },
  { id: 'track', label: 'Songs' },
];

// Short enough to fit the big serif field at any width; the filter below says what's being searched.
const PLACEHOLDERS: Record<SearchFilter, string> = {
  all: 'Find something',
  artist: 'Find an artist',
  album: 'Find an album',
  track: 'Find a song',
};

type Props = {
  query: string;
  onQuery: (q: string) => void;
  filter: SearchFilter;
  onFilter: (f: SearchFilter) => void;
  results: { artists: Artist[]; loading: boolean; hasMore: boolean; error: Error | null; loadMore: () => void };
  albumItems: ArtItem[];
  songItems: ArtItem[];
  artist: Artist | null;
  onArtist: (a: Artist | null) => void;
  group: AlbumGroup;
  onGroup: (g: AlbumGroup) => void;
  albums: { items: ArtItem[]; loading: boolean; error: Error | null; hasMore: boolean; loadMore: () => void };
  tileSize: number;
  onSelect: (item: ArtItem) => void;
  /** Open a record's album view by id (favourite tracks), on that song. */
  onOpenAlbum?: (albumId: string, trackId: string | null) => void;
  /** Where the artist page's back link goes ("Search" or "Collection"). */
  backLabel?: string;
};

export function SearchView(props: Props) {
  return props.artist ? <ArtistPage {...props} artist={props.artist} /> : <SearchResults {...props} />;
}

function SearchResults({
  query,
  onQuery,
  filter,
  onFilter,
  results,
  albumItems,
  songItems,
  onArtist,
  tileSize,
  onSelect,
}: Props) {
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => input.current?.focus(), []);

  const hasQuery = !!query.trim();
  const empty = !results.artists.length && !albumItems.length && !songItems.length;
  const show = (f: SearchFilter) => filter === 'all' || filter === f;
  const [mArtists] = useXrayMode();
  const [mAlbums] = useXrayMode();
  const [mSongs] = useXrayMode();
  const xArtists = mArtists === 'data';
  const xAlbums = mAlbums === 'data';
  const xSongs = mSongs === 'data';

  return (
    <div className="search">
      <div className="search-field">
        <input
          ref={input}
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder={PLACEHOLDERS[filter]}
          spellCheck={false}
          aria-label="Search"
        />
        <motion.span
          className="search-underline"
          animate={{ scaleX: query ? 1 : 0.25, opacity: results.loading ? [0.4, 1, 0.4] : 1 }}
          transition={{
            scaleX: { duration: 0.5, ease },
            opacity: results.loading ? { duration: 1.2, repeat: Infinity } : { duration: 0.2 },
          }}
        />
      </div>

      <div className="search-filters">
        <Segmented small groupId="searchFilter" value={filter} options={FILTERS} onChange={onFilter} />
      </div>

      {!hasQuery && <p className="search-hint">Type a name, then pick something to dive in.</p>}
      {results.error && <p className="error">{results.error.message}</p>}

      {show('artist') && (hasQuery || results.artists.length > 0) && (
        <Section title="Artists" count={results.artists.length} onMore={filter === 'all' ? () => onFilter('artist') : undefined}>
          {xArtists ? (
            <SearchArtistsXray artists={results.artists} loading={results.loading} onArtist={onArtist} />
          ) : mArtists === 'code' ? (
            // Code: each row as the JSX it renders for that artist, same order, still opens the page
            <ul className="xc-artist-grid">
              {results.artists.map((a) => (
                <li key={a.id}>
                  <CodeCard node={artistRowCode(a)} onClick={() => onArtist(a)} />
                </li>
              ))}
            </ul>
          ) : (
          // Type only, no photos: names set like an index, the hovered one stays bright
          <ul className={filter === 'all' ? 'artist-index' : 'artist-list'}>
            <AnimatePresence mode="popLayout">
              {results.artists.map((a, i) => (
                <motion.li
                  key={a.id}
                  layout="position"
                  initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
                  animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                  exit={{ opacity: 0, transition: { duration: 0.15 } }}
                  transition={{ duration: 0.45, ease, delay: (i % 10) * 0.03 }}
                >
                  <button className="artist-link-row" onClick={() => onArtist(a)}>
                    <motion.span
                      className="artist-index-name"
                      layoutId={`artist-${a.id}`}
                      transition={{ type: 'spring', stiffness: 300, damping: 32 }}
                    >
                      <Wiring on={mArtists === 'wiring'}>
                        <Bind path="a.name" from="search: artists.items[].name">{a.name}</Bind>
                      </Wiring>
                    </motion.span>
                    <span className="artist-arrow" aria-hidden>
                      →
                    </span>
                  </button>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
          )}
        </Section>
      )}

      {show('album') && hasQuery && (
        <Section title="Albums" count={albumItems.length} onMore={filter === 'all' ? () => onFilter('album') : undefined}>
          <Wiring on={mAlbums === 'wiring'}>
          <ArtGrid
            xray={xAlbums}
            items={albumItems}
            loading={results.loading}
            tileSize={tileSize}
            onSelect={onSelect}
            skeletons={filter === 'all' ? 6 : 12}
            allowSingle={filter !== 'all'}
          />
          </Wiring>
        </Section>
      )}

      {show('track') && hasQuery && (
        <Section title="Songs" count={songItems.length} onMore={filter === 'all' ? () => onFilter('track') : undefined}>
          <Wiring on={mSongs === 'wiring'}>
          <ArtGrid
            xray={xSongs}
            items={songItems}
            loading={results.loading}
            tileSize={tileSize}
            onSelect={onSelect}
            captions
            skeletons={filter === 'all' ? 6 : 12}
            allowSingle={filter !== 'all'}
          />
          </Wiring>
        </Section>
      )}

      {filter !== 'all' && results.hasMore && <LoadMore key={`${query}-${filter}`} onVisible={results.loadMore} loading={results.loading} />}

      {hasQuery && !results.loading && empty && <p className="empty">Nothing found.</p>}
    </div>
  );
}

/** Code mode: one search result row's JSX, as it renders for this artist. */
const artistRowCode = (a: Artist) =>
  el(
    'motion.li',
    { key: a.id },
    el(
      'button',
      { className: 'artist-link-row', onClick: expr('() => onArtist(a)') },
      bound(el('motion.span', { className: 'artist-index-name', layoutId: `artist-${a.id}` }, a.name), 'a.name'),
      el('span', { className: 'artist-arrow' }, '→'),
    ),
  );

function Section({
  title,
  count,
  onMore,
  children,
}: {
  title: string;
  count: number;
  onMore?: () => void;
  children: React.ReactNode;
}) {
  return (
    <section className="search-section">
      <div className="search-section-head">
        <h2>{title}</h2>
        <div className="section-tools">
          {onMore && count > 0 && (
            <button className="see-all" onClick={onMore}>
              See all →
            </button>
          )}
        </div>
      </div>
      {children}
    </section>
  );
}

// After this many automatic pages, ask before loading more (each page is a request).
const AUTO_PAGES = 3;

/**
 * Loads the next page when the bottom of the list scrolls into view — only on a real scroll
 * (the observer is created once and fires on transitions), and only a few times before
 * switching to a button.
 */
function LoadMore({ onVisible, loading }: { onVisible: () => void; loading: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const latest = useRef(onVisible);
  latest.current = onVisible;
  const [autoLoads, setAutoLoads] = useState(0);
  const auto = autoLoads < AUTO_PAGES;

  useEffect(() => {
    const el = ref.current;
    if (!el || !auto) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return;
        setAutoLoads((n) => n + 1);
        latest.current();
      },
      { rootMargin: '200px' },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [auto]);

  return (
    <div ref={ref} className="load-more">
      {/* The button is always there: auto-loading only fires on a scroll, and stops after a few pages. */}
      {loading ? (
        'Loading more…'
      ) : (
        <button className="btn-ghost" onClick={() => latest.current()}>
          Load more
        </button>
      )}
    </div>
  );
}

/** The artist's photo, only on their own page. Fades in once loaded; nothing shows if Spotify has none. */
function ArtistPhoto({ artist }: { artist: Artist }) {
  const { image } = pickImageSet(artist.images);
  const [loaded, setLoaded] = useState(false);
  if (!image) {
    return (
      <div className="artist-photo artist-photo-empty" aria-hidden>
        {artist.name[0]}
      </div>
    );
  }
  return (
    <motion.div
      key={image}
      className="artist-photo"
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: loaded ? 1 : 0, scale: loaded ? 1 : 0.94 }}
      transition={{ duration: 0.6, ease }}
    >
      <img src={image} alt={artist.name} draggable={false} onLoad={() => setLoaded(true)} />
    </motion.div>
  );
}

/** The artist page's header (portrait, name, stats, save button, favourite tracks) in any of the four modes.
 *  The process page renders it with fixed data: `fixedSaved` keeps the button as shown, whatever this browser saved. */
export function ArtistHero({
  artist,
  saved,
  mode,
  releases,
  owned,
  onOpenAlbum,
  fixedSaved,
  layoutId,
}: {
  artist: Artist;
  saved?: SavedArtist;
  mode: XrayMode;
  releases: { count: number; more: boolean };
  owned: number;
  onOpenAlbum?: Props['onOpenAlbum'];
  fixedSaved?: boolean;
  layoutId?: string;
}) {
  const mArtist = mode;
  const xArtist = mArtist === 'data';
  const cArtist = mArtist === 'code';
  const player = usePlayer();
  // The JSX of the header below, with this artist's values and branches
  const heroCode = () => {
    const { image } = pickImageSet(artist.images);
    return el(
      'header',
      { className: 'artist-hero' },
      el(
        'ArtistPhoto',
        { artist: expr('artist') },
        image
          ? el('motion.div', { className: 'artist-photo' }, bound(el('img', { src: image, alt: artist.name }), 'pickImageSet(artist.images).image'))
          : el('div', { className: 'artist-photo artist-photo-empty' }, artist.name[0]),
      ),
      el(
        'div',
        { className: 'artist-hero-text' },
        saved &&
          bound(
            el('span', { className: 'eyebrow artist-since' }, `Collected · since ${new Date(saved.addedAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}`),
            'saved.addedAt',
          ),
        el('h1', { className: 'view-title artist-title' }, bound(el('motion.span', null, artist.name), 'artist.name')),
        bound(
          el(
            'span',
            { className: 'artist-stats' },
            `${releases.count}${releases.more ? '+' : ''} releases${owned ? ` · ${owned} in your collection` : ''}`,
          ),
          owned ? 'albums.items.length · yours.length' : 'albums.items.length',
        ),
        el(
          'div',
          { className: 'artist-save' },
          shows(el('SaveArtistButton', { artist: expr('artist') }), saved ? '"✓ In your collection"' : '"+ Add artist"'),
          !saved && el('span', { className: 'liner-hint' }, 'Add them to keep their card in your collection and heart favourite tracks.'),
        ),
        saved && favTracksCode(saved, player.nowPlaying?.trackId, player.nowPlaying?.paused),
      ),
    );
  };

  // Big portrait on the left; name and actions line up with its bottom edge. In Data/Code the text
  // beside it becomes the data or JSX behind it; the styled text is hidden, not unmounted.
  return (
  <Wiring on={mArtist === 'wiring'}>
  <header className={`artist-hero${xArtist || cArtist ? ' artist-hero-xray' : ''}${mArtist === 'wiring' ? ' is-wiring' : ''}`}>
    <Bind path="pickImageSet(artist.images).image" from="artist.images: largest" kind="image">
      <ArtistPhoto artist={artist} />
    </Bind>
    {xArtist && (
      <div className="artist-hero-text">
        <ArtistXray artist={artist} saved={saved} releases={releases} yours={owned} />
      </div>
    )}
    {cArtist && (
      <div className="artist-hero-text">
        <Code node={heroCode()} />
      </div>
    )}
    <div className="artist-hero-text" style={xArtist || cArtist ? { display: 'none' } : undefined}>
      {saved && (
        <span className="eyebrow artist-since">
          <Bind path={'saved && "Collected"'} from="shown once you add them to your collection">Collected</Bind>
          {' · since '}
          <Bind path="saved.addedAt" from="when you added them">
            {new Date(saved.addedAt).toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
          </Bind>
        </span>
      )}
      <h1 className="view-title artist-title">
        <motion.span layoutId={layoutId ?? `artist-${artist.id}`} transition={{ type: 'spring', stiffness: 300, damping: 32 }}>
          <Bind path="artist.name" from="artist.name">{artist.name}</Bind>
        </motion.span>
      </h1>
      <span className="artist-stats">
        <Bind path="albums.items.length" from="their releases loaded">
          {releases.count}
          {releases.more ? '+' : ''}
        </Bind>{' '}
        releases
        {owned ? (
          <>
            {' · '}
            <Bind path="yours.length" from="your records by them">{owned}</Bind> in your collection
          </>
        ) : null}
      </span>
      <div className="artist-save">
        <Bind path="saved" from="your collected artists, by artist.id" kind="slot">
          <SaveArtistButton artist={artist} fixedSaved={fixedSaved} />
        </Bind>
        <StateNote code={'saved ? "✓ In your collection" : "+ Add artist"'} shows={saved ? '"✓ In your collection"' : '"+ Add artist"'} />
        {!saved && <span className="liner-hint">Add them to keep their card in your collection and heart favourite tracks.</span>}
      </div>
      {saved && (
        <FavTracks artist={saved} onOpenRecord={onOpenAlbum} />
      )}
    </div>
  </header>
  </Wiring>
  );
}

function ArtistPage({
  artist,
  onArtist,
  group,
  onGroup,
  albums,
  tileSize,
  onSelect,
  onOpenAlbum,
  backLabel = 'Search',
}: Props & { artist: Artist }) {
  // Collected artists also get favourite tracks; everyone gets your records by them, then the discography.
  const saved = useSavedArtist(artist.id);
  const records = useCollection();
  const yours = artistRecordItems(records, artist.id);
  const owned = yours.length;
  const [mArtist] = useXrayMode();
  const [mYours] = useXrayMode();
  const [mDisco] = useXrayMode();
  const xArtist = mArtist === 'data';
  const cArtist = mArtist === 'code';
  const xYours = mYours === 'data';
  const xDisco = mDisco === 'data';

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      // Only step back to results when no album overlay is open (it handles its own Escape),
      // and not while typing liner notes.
      const typing = document.activeElement instanceof HTMLTextAreaElement;
      if (e.key === 'Escape' && !typing && !document.querySelector('.overlay')) onArtist(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onArtist]);

  return (
    <div className="artist-page">

      <div className="artist-topbar">
        <motion.button
          className="back"
          onClick={() => onArtist(null)}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
        >
          ← {backLabel}
        </motion.button>
      </div>

      <ArtistHero
        artist={artist}
        saved={saved}
        mode={mArtist}
        releases={{ count: albums.items.length, more: !!(albums.hasMore || (albums.loading && albums.items.length)) }}
        owned={owned}
        onOpenAlbum={onOpenAlbum}
      />

      {saved && (
        <Wiring on={mArtist === 'wiring'}>
          <LinerNotes artist={saved} data={xArtist} code={cArtist} />
        </Wiring>
      )}

      {(saved || owned > 0) && (
        <section className="your-records">
          <div className="section-head">
            <h2>
              Your records{' '}
              {owned > 0 && (
                <Wiring on={mYours === 'wiring'}>
                  <span className="count">
                    <Bind path="yours.length" from="your records by them">{owned}</Bind> in your collection
                  </span>
                </Wiring>
              )}
            </h2>
          </div>
          {owned ? (
            <Wiring on={mYours === 'wiring'}>
              <ArtGrid items={yours} loading={false} tileSize={tileSize} onSelect={onSelect} xray={xYours} />
            </Wiring>
          ) : (
            <p className="liner-hint">None of their records in your collection yet. Add some from the discography below.</p>
          )}
        </section>
      )}

      {/* The release filter sits with the grid it controls */}
      <div className="section-head discography-head">
        <h2>
          Discography <span className="count">+ to add a record to your collection</span>
        </h2>
        <div className="section-tools">
          <Segmented small groupId="artistGroup" value={group} options={GROUPS} onChange={onGroup} />
        </div>
      </div>

      {albums.error && <p className="error">Couldn’t load releases: {albums.error.message}</p>}

      <motion.div key={`${artist.id}-${group}`} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Wiring on={mDisco === 'wiring'}>
        <ArtGrid
          items={albums.items}
          loading={albums.loading}
          tileSize={tileSize}
          onSelect={onSelect}
          collectToggle
          xray={xDisco}
        />
        </Wiring>
      </motion.div>

      {albums.hasMore && (
        <LoadMore key={`more-${artist.id}-${group}`} onVisible={albums.loadMore} loading={albums.loading} />
      )}

      {!albums.loading && !albums.error && albums.items.length === 0 && (
        <p className="empty">Nothing in this category.</p>
      )}
    </div>
  );
}
