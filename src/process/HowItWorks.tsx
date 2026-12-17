import { Fragment, type ReactNode } from 'react';

/**
 * How it works, drawn as diagrams in the style of the Spotify diagram (SpotifyDiagram):
 * one record or artist going Data → Template → Code → UI, each step a box with its number.
 * Plain HTML and text (no app components), so it prints as crisp vector graphics in the PDF.
 */

function T({ children }: { children: ReactNode }) {
  return <span className="hiw-tag">{children}</span>;
}
function B({ children }: { children: ReactNode }) {
  return <span className="hiw-bind">{children}</span>;
}

type Kind = 'album' | 'artist';

const BEATLES_PHOTO = 'https://i.scdn.co/image/ab6761610000e5eb357fdaf56c64a36a36741538';

const DATA: Record<Kind, string> = {
  album: `{
  title: "Abbey Road",
  artist: "The Beatles",
  year: "1969",
  image: "https://i.scdn.co/…"
}`,
  artist: `{
  name: "The Beatles",
  image: "https://i.scdn.co/…",
  records: 1,
  addedAt: "Dec 16, 2026"
}`,
};

const CODE: Record<Kind, ReactNode> = {
  album: (
    <>
      <T>{'<li className="tile">'}</T>
      {'\n  '}
      <T>{'<img'}</T> src={'{'}
      <B>album.image</B>
      {'}'} <T>{'/>'}</T>
      {'\n  '}
      <T>{'<h3>'}</T>
      {'{'}
      <B>album.title</B>
      {'}'}
      <T>{'</h3>'}</T>
      {'\n  '}
      <T>{'<p>'}</T>
      {'{'}
      <B>album.artist</B>
      {'}'}
      <T>{'</p>'}</T>
      {'\n  '}
      <T>{'<p>'}</T>
      {'{'}
      <B>album.year</B>
      {'}'}
      <T>{'</p>'}</T>
      {'\n'}
      <T>{'</li>'}</T>
    </>
  ),
  artist: (
    <>
      <T>{'<button className="artist">'}</T>
      {'\n  '}
      <T>{'<img'}</T> src={'{'}
      <B>artist.image</B>
      {'}'} <T>{'/>'}</T>
      {'\n  '}
      <T>{'<h3>'}</T>
      {'{'}
      <B>artist.name</B>
      {'}'}
      <T>{'</h3>'}</T>
      {'\n  '}
      <T>{'<p>'}</T>
      {'{'}
      <B>artist.records</B>
      {'} record'}
      <T>{'</p>'}</T>
      {'\n'}
      <T>{'</button>'}</T>
    </>
  ),
};


export function HowItWorksDiagram({ kind }: { kind: Kind }) {
  const album = kind === 'album';
  const v = album ? 'album' : 'artist';
  const steps: { label: string; caption: string; art: ReactNode }[] = [
    {
      label: 'Data',
      caption: `Sleeve’s ${v} data: the fields it takes from Spotify, plus its own`,
      art: <pre className="hiw-code"><code>{DATA[kind]}</code></pre>,
    },
    {
      label: 'Template',
      caption: 'A template that shows where each field goes',
      art: (
        <div className={`hiw-tile ${album ? '' : 'hiw-tile-portrait'}`}>
          <div className="hiw-ph">
            <span className="hiw-pill">{v}.image</span>
          </div>
          <span className="hiw-pill">{album ? 'album.title' : 'artist.name'}</span>
          <span className="hiw-pill">{album ? 'album.artist' : 'artist.records'}</span>
          {album && <span className="hiw-pill">album.year</span>}
        </div>
      ),
    },
    {
      label: 'Code',
      caption: 'Code that puts the data into the template',
      art: <pre className="hiw-code"><code>{CODE[kind]}</code></pre>,
    },
    {
      label: 'UI',
      caption: 'The screen you see',
      art: (
        <div className={`hiw-tile ${album ? '' : 'hiw-tile-portrait'}`}>
          <img className="hiw-img" src={album ? '/process-media/abbey-road.jpg' : BEATLES_PHOTO} alt="" />
          <strong>{album ? 'Abbey Road' : 'The Beatles'}</strong>
          <span>{album ? 'The Beatles' : '1 record'}</span>
          {album && <span>1969</span>}
        </div>
      ),
    },
  ];
  return (
    <figure className="sdiag hiw" aria-label={`Diagram: ${v} data becomes a template, then code, then the UI`}>
      <figcaption className="sdiag-title">
        {album ? 'Example: Abbey Road, from data to screen' : 'Example: The Beatles, from data to screen'}
      </figcaption>
      <div className="hiw-row">
        {steps.map((s, i) => (
          <Fragment key={s.label}>
            {i > 0 && (
              <div className="hiw-arrow" aria-hidden>
                <div className="sdiag-line sdiag-line-right" />
              </div>
            )}
            <div className="sdiag-node">
              <span className="sdiag-kicker hiw-kicker">{s.label}</span>
              <div className="sdiag-box hiw-box">
                <div className="hiw-art">{s.art}</div>
                <div className="sdiag-step">
                  <span className="sdiag-n">{i + 1}</span>
                  <p>{s.caption}</p>
                </div>
              </div>
            </div>
          </Fragment>
        ))}
      </div>
    </figure>
  );
}
