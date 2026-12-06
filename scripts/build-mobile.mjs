import { readFile, writeFile, mkdir } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const read = name => readFile(new URL(name, root), 'utf8');
const [manifest, css, romanize, lyrics] = await Promise.all(
  ['manifest.json', 'lyrics.css', 'romanize.js', 'lyrics.js'].map(read)
);
const { version } = JSON.parse(manifest);
const header = `// ==UserScript==
// @name         Singalong Lyrics
// @namespace    singalong-lyrics
// @version      ${version}
// @description  Read Hindi and Korean lyrics in Latin letters inside YouTube Music.
// @match        https://music.youtube.com/*
// @run-at       document-idle
// @grant        GM_addStyle
// @noframes
// ==/UserScript==`;
const bundle = `${header}

(() => {
'use strict';
GM_addStyle(${JSON.stringify(css)});

${romanize}
${lyrics}
})();
`;
await mkdir(new URL('mobile/', root), { recursive: true });
await writeFile(new URL('mobile/singalong-lyrics.user.js', root), bundle);
