import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import type { SavedArtist } from '../collection/store';
import { buildConfig } from '../share/artistPage';
import { getMe } from '../spotify/api';
import type { Artist, CollectedRecord } from '../spotify/types';
import { Json } from './DataView';

/**
 * Give this fan page to someone: add a note, copy the page as JSON. The JSON holds only Spotify ids
 * and your words; whoever imports it gets everything else fresh from Spotify.
 */
export function GiftPanel({
  artist,
  saved,
  records,
  onClose,
}: {
  artist: Artist;
  saved?: SavedArtist;
  records: CollectedRecord[];
  onClose: () => void;
}) {
  const [note, setNote] = useState('');
  const [from, setFrom] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    getMe()
      .then((me) => setFrom((f) => f || me.display_name || ''))
      .catch(() => {});
  }, []);

  const config = buildConfig(artist.id, saved, records, { note, from });
  const copy = () =>
    navigator.clipboard.writeText(JSON.stringify(config, null, 2)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });

  return (
    <motion.section className="gift-panel" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="gift-form">
        <div className="gift-head">
          <h2>Gift this page</h2>
          <button className="gift-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <p className="liner-hint">
          Your records by {artist.name} and the songs you hearted, as a small JSON. Send it to someone; they paste it
          in Collection → Artists → Import.
        </p>
        <label className="gift-field">
          <span>Note</span>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={`This is my favourite band, you should listen to them. Start with…`}
            rows={4}
            autoFocus
          />
        </label>
        <label className="gift-field">
          <span>From</span>
          <input value={from} onChange={(e) => setFrom(e.target.value)} placeholder="Your name" />
        </label>
        <button className="gift-copy" onClick={copy}>
          {copied ? 'Copied ✓' : 'Copy JSON'}
        </button>
      </div>
      <div className="gift-json data-mono">
        <Json name="config" value={config} className="xray-section" />
      </div>
    </motion.section>
  );
}
