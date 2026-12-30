# Editing the process piece (the Sleeve PDF)

The written piece is a web page in this app, at `/process`. The PDF is that page printed:
`/process?print` lays it out as landscape Letter pages, and `npm run pdf` saves it.

## Make the PDF

1. Open Terminal in this folder (`~/Code/spotify-art`).
2. Run `npm run pdf`.

It writes `~/Desktop/spotify app/Sleeve process.pdf` (it replaces the old one). To save it somewhere else:
`npm run pdf -- ~/Desktop/test.pdf`. It uses the dev server if `npm run dev` is running, and starts one
for the run if not. It needs Google Chrome installed.

## Preview while you edit

Run `npm run dev`, then open http://localhost:5173/process?print in Chrome. The page updates as you save.
File → Print shows the page breaks; the PDF itself always comes from `npm run pdf`.

## Where things are

| What | File |
| --- | --- |
| All the text: title, headings, paragraphs, captions, conclusion, video links | `src/process/ProcessPage.tsx` |
| How Sleeve works with Spotify diagram | `src/process/SpotifyDiagram.tsx` |
| Powered by data: Spotify's album object (the PDF shows `SPOTIFY_ALBUM_EXCERPT`) | `src/process/albumObject.ts` |
| How it works diagrams (album card, artist card, album view, artist page) and the current range | `src/process/HowItWorks.tsx` |
| Extending the range (seven steps) | `src/process/Ladder.tsx` |
| The data as binary | `src/process/DataBinary.tsx` |
| The electrical pulses | `src/process/Pulses.tsx` |
| Layout, sizes and page breaks (the PDF rules start at "Print:") | `src/process/process.css` |
| Video stills for the PDF | `public/process-media/` (see its README) |

Text is plain text inside the tags, so editing a sentence is a find and replace in the file. Things in the
code that read `{PRINT ? (…) : (…)}` show the first part in the PDF and the second part on the website.

## If a page overflows

Each section starts a new page. If an edit makes a section too long, it spills onto an extra page. Shorten
the text, or make the figure smaller in `process.css` (each figure's print sizes are under
"Every figure in the PDF as a framed graphic").

## The website and the PDF differ

They share most sections, but in different orders: the end of `ProcessPage` lists the sections of each. Only the
website has the opening screenshot, the app showcase (`showcase`), the live demo of the four modes (`CollectionDemo`) and
"How this was made" (`made`). The title and the last part of the Introduction also differ (`PRINT ? … : …`).

## Recordings, screenshots and placeholders (website)

- `src/process/Recording.tsx` plays the Vimeo videos: muted, only while on screen, and with a still
  (`public/process-media/poster-<name>.jpg`) in their place until they start. If a video changes, replace its poster.
- `src/process/placeholders.ts` holds a tiny blurred copy of each image, shown while the real file loads. If an image
  changes a lot, scale it to 20px wide, base64 it and replace its line.
- The contents list beside the Introduction is `CONTENTS` in `ProcessPage.tsx`; each entry is the `id` of a section.

## The four viewing modes demo (website)

`src/process/CollectionDemo.tsx` shows the app's real collection screen with ten fixed records (`ROWS`) and covers from
`public/process-media/covers/`. It never signs in or calls Spotify, and only its mode switch works. The descriptions
under it are `DESCRIPTIONS`. Changes to the app's collection screen show up here too.

If a new cover stays blank while `npm run dev` is running, restart it.

## The contact email

The Introduction ends by inviting readers to email for access, on the website and in the PDF. The address is
`CONTACT_EMAIL` at the top of `src/process/ProcessPage.tsx`.
