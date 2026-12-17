Screenshots and videos for the /process page. Drop files here with these names;
a missing file shows a labelled placeholder frame on the page.

Images (.png):
  album-data              Spotify album data object (Powered by data, and first step of the album flow)
  album-template, album-code, album-ui
  artist-data, artist-template, artist-code, artist-ui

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

  Make the PDF (dev server running):
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu \
      --no-pdf-header-footer --window-size=1354,1046 --virtual-time-budget=20000 \
      --print-to-pdf="Sleeve process.pdf" "http://localhost:5173/process?print"

  Screenshots that replace a live part in the PDF only (when the file exists):
    views-album    the Album view's four modes (Data, Template, Code, UI), as one image
    views-artist   the Artist page's four modes, as one image
