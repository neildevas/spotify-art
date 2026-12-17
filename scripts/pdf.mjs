// Makes the PDF of the process piece: prints /process?print with headless Chrome.
// Uses the dev server on port 5173 if it is running, otherwise starts one for the run.
//   npm run pdf                      → ~/Desktop/spotify app/Sleeve process.pdf
//   npm run pdf -- path/to/file.pdf  → somewhere else
import { spawn, execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { homedir } from 'node:os';
import { resolve } from 'node:path';

const PORT = 5173;
const URL = `http://localhost:${PORT}/process?print`;
const out = resolve(process.argv[2] ?? `${homedir()}/Desktop/spotify app/Sleeve process.pdf`);
const CHROME = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
].find(existsSync);
if (!CHROME) {
  console.error('Google Chrome not found in /Applications.');
  process.exit(1);
}

async function up() {
  try {
    return (await fetch(`http://localhost:${PORT}/`)).ok;
  } catch {
    return false;
  }
}

let server;
if (!(await up())) {
  console.log('Starting the dev server…');
  server = spawn('npx', ['vite', '--port', String(PORT), '--strictPort'], { stdio: 'ignore' });
  for (let i = 0; i < 60 && !(await up()); i++) await new Promise((r) => setTimeout(r, 500));
  if (!(await up())) {
    server.kill();
    console.error(`The dev server didn't start on port ${PORT}.`);
    process.exit(1);
  }
}

try {
  execFileSync(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-pdf-header-footer',
      '--window-size=1354,1046',
      '--virtual-time-budget=20000',
      `--print-to-pdf=${out}`,
      URL,
    ],
    { stdio: ['ignore', 'ignore', 'ignore'] },
  );
  console.log(`Wrote ${out}`);
} finally {
  server?.kill();
}
