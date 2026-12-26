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

## The contact email under the title

The title ends with "If you'd like to try the app itself, email me at …", on the website and in the PDF. The
address isn't in the code, because the repository is public: it comes from `VITE_CONTACT_EMAIL`. Set it in
`.env.local` (which git ignores) for `npm run pdf` and local previews, and in Render's environment settings for
the live site (then redeploy). Without it, that sentence is left out.
