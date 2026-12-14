import { motion } from 'framer-motion';
import { useState } from 'react';
import type { SavedArtist } from '../collection/store';
import { buildConfig } from '../share/artistPage';
import type { Artist, CollectedRecord } from '../spotify/types';
import { Json } from './DataView';

/**
 * Share your artist page as a config: the artist, your records by them, your favourite tracks (all as
 * Spotify ids) and your notes. Someone pastes it in Collection → Artists → Import.
 */
export function SharePanel({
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
  const [copied, setCopied] = useState(false);
  const config = buildConfig(artist.id, saved, records);
  const copy = () =>
    navigator.clipboard.writeText(JSON.stringify(config, null, 2)).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });

  return (
    <motion.section className="share-panel" initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }}>
      <div className="share-head">
        <span className="eyebrow">Share your artist page</span>
        <span className="liner-hint">Your page for {artist.name} as Spotify ids and your notes. Paste it in Collection → Artists → Import.</span>
        <div className="share-actions">
          <button className="shared-open" onClick={copy}>
            {copied ? 'Copied ✓' : 'Copy config'}
          </button>
          <button className="shared-other" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
      <div className="share-json data-mono">
        <Json name="config" value={config} className="xray-section" />
      </div>
    </motion.section>
  );
}
