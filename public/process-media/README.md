Screenshots and videos for the /process page. Drop files here with these names;
a missing file shows a labelled placeholder frame on the page.

Images (.png):
  album-data              Spotify album data object (Powered by data, and first step of the album flow)
  album-template, album-code, album-ui
  artist-data, artist-template, artist-code, artist-ui

Screenshots on the website (.jpg, no browser chrome; if one's size changes, update `size` in ProcessPage.tsx):
  hero-collection         the album collection, under the title (from "screenshot browsing albums.png")
  shot-album              an open record (frame from "screen recording browing album.mov")
  shot-artist             an artist page (frame from "screen recording artist page.mov")
  compare-ui, compare-code, compare-wiring, compare-data
                          the same collection screen in the four modes (frames from "x ray mode album collection.mov");
                          to replace them, take all four in one window, at one size, without scrolling
  compare-*-close         the close-ups shown on the page: the same area cropped from each frame, heading and first two records

  hero-collection-1440, shot-album-close, shot-artist-close
                          a smaller copy, and the closer crops shown on the page (selecting one opens the whole screen)
  poster-*                a still for each Vimeo recording, shown until it plays (same framing as the video)

Videos (.mp4):
  app-collection          exploring the collection, opening and playing an album
  app-artist              artist page: notes, pinned records, favourite tracks
  app-search              (maybe) searching for an artist and adding them
  modes-collection, modes-album, modes-artists, modes-artist-page   each in data, wiring, code, UI
  light                   simulation of the binary as pulsations of light

PDF (/process?print)
  The PDF version of the page shows each Vimeo video as a still with its link under it.
  Stills (.png or .jpg), same names as the videos:
    app-collection, app-artist, app-search,
    modes-collection, modes-album, modes-artists, modes-artist-page
  Until a still exists, its frame says "Video still".

  Make the PDF: npm run pdf (see docs/PROCESS.md for editing the piece).
  spotify-diagram.png  Neil's screenshot of the Spotify diagram (kept for reference; the PDF now draws it live)
