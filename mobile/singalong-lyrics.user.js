// ==UserScript==
// @name         Singalong Lyrics
// @namespace    singalong-lyrics
// @version      0.2.0
// @description  Read Hindi and Korean lyrics in Latin letters inside YouTube Music.
// @match        https://music.youtube.com/*
// @run-at       document-idle
// @grant        GM_addStyle
// @noframes
// ==/UserScript==

(() => {
'use strict';
GM_addStyle(".singalong-lyrics-toggle {\n  border: 1px solid #777;\n  border-radius: 999px;\n  padding: 7px 13px;\n  margin: 8px 0;\n  color: inherit;\n  background: transparent;\n  font: inherit;\n  font-size: 13px;\n  cursor: pointer;\n}\n.singalong-lyrics-toggle:hover {\n  background: rgba(128, 128, 128, 0.2);\n}\n.singalong-lyrics-toggle:focus-visible {\n  outline: 2px solid currentColor;\n  outline-offset: 2px;\n}\n\n@media (pointer: coarse) {\n  .singalong-lyrics-toggle {\n    min-height: 44px;\n    max-width: 100%;\n  }\n}\n");

const romanize = (() => {
  const makeMap = (letters, sounds) =>
    new Map(Array.from(letters, (letter, i) => [letter, sounds.split(' ')[i]]));

  const consonants = makeMap(
    'कखगघङचछजझञटठडढणतथदधनपफबभमयरलवशषसहक़ख़ग़ज़ड़ढ़फ़य़',
    'k kh g gh ng ch chh j jh ny t th d dh n t th d dh n p ph b bh m y r l v sh sh s h q kh gh z r rh f y'
  );
  const dotted = makeMap('कखगजडढफय', 'q kh gh z r rh f y');
  const vowels = makeMap('अआइईउऊऋएऐओऔऑऍ', 'a aa i ee u oo ri e ai o au aw ae');
  const marks = makeMap('ािीुूृेैोौॉॅ', 'aa i ee u oo ri e ai o au aw ae');
  const velar = 'कखगघङ';
  const labial = 'पफबभम';
  const hindiWord = /[\p{Script=Devanagari}।॥\u200c\u200d]+/gu;

  function hindi(word) {
    const letters = Array.from(word.replace(/[\u200c\u200d]/g, ''));
    let result = '';
    for (let i = 0; i < letters.length; i++) {
      const letter = letters[i];
      if (consonants.has(letter)) {
        const startsWord = !result;
        let sound = consonants.get(letter);
        if (letters[i + 1] === '़') {
          sound = dotted.get(letter) ?? sound;
          i++;
        }
        const next = letters[i + 1];
        if (next === '्') {
          i++;
        } else if (marks.has(next)) {
          sound += marks.get(next);
          i++;
        } else if (startsWord || (next && next !== '।' && next !== '॥' && !/\d|[०-९]/.test(next))) {
          sound += 'a';
        }
        result += sound;
      } else if (letter === 'ं') {
        const next = letters[i + 1];
        result += next && velar.includes(next) ? 'ng' : next && labial.includes(next) ? 'm' : 'n';
      } else if (letter === 'ँ') {
        result += 'n';
      } else if (letter === 'ः') {
        result += 'h';
      } else if (letter === '।' || letter === '॥') {
        result += '.';
      } else if (letter >= '०' && letter <= '९') {
        result += letter.charCodeAt(0) - 0x0966;
      } else {
        result += vowels.get(letter) ?? letter;
      }
    }
    return result;
  }

  const initial = 'g kk n d tt r m b pp s ss _ j jj ch k t p h'.split(' ');
  const medial = 'a ae ya yae eo e yeo ye o wa wae oe yo u wo we wi yu eu ui i'.split(' ');
  const final = '_ k k k n n n t l k m l l l p l m p p t t ng t t k t p t'.split(' ');
  const liaison = '_ g kk gs n nj nh d r lg lm lb ls lt lp lh m b bs s ss _ j ch k t p h'.split(' ');

  function korean(word) {
    const syllables = Array.from(word, char => {
      const offset = char.charCodeAt(0) - 0xac00;
      return { onset: Math.floor(offset / 588), vowel: Math.floor(offset / 28) % 21, coda: offset % 28 };
    });
    let prefix = '';
    return syllables.map(({ onset, vowel, coda }, i) => {
      const start = prefix || initial[onset].replace('_', '');
      let end = final[coda].replace('_', '');
      prefix = '';
      if (syllables[i + 1]?.onset === 11 && coda && coda !== 21) {
        const moved = liaison[coda];
        end = moved.slice(0, -1);
        prefix = moved.slice(-1);
        if (moved === 'kk' || moved === 'ss' || moved === 'ch') {
          end = '';
          prefix = moved;
        }
      }
      return start + medial[vowel] + end;
    }).join('');
  }

  return text => text
    .replace(hindiWord, word => /\p{Script=Devanagari}/u.test(word) ? hindi(word.normalize('NFC')) : word)
    .replace(/[\uac00-\ud7a3]+/g, korean);
})();

(() => {
  const lyricBlocks = [
    'ytmusic-player-page ytmusic-description-shelf-renderer .description',
    'ytmusic-player-page ytmusic-lyrics-renderer .lyric-line',
    'ytmusic-player-page ytmusic-lyrics-line-renderer'
  ].join(', ');
  const state = new WeakMap();
  const activeNodes = new Set();
  const toggle = document.createElement('button');
  toggle.className = 'singalong-lyrics-toggle';
  toggle.type = 'button';
  let latin = true;
  let pending = false;

  toggle.addEventListener('click', () => {
    latin = !latin;
    update();
  });

  function update() {
    pending = false;
    activeNodes.clear();
    let firstBlock;
    for (const block of document.querySelectorAll(lyricBlocks)) {
      if (block.closest('[hidden], [aria-hidden="true"]') || !block.getClientRects().length ||
          getComputedStyle(block).visibility !== 'visible') continue;
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (activeNodes.has(node) || toggle.contains(node)) continue;
        let entry = state.get(node);
        if (!entry || (node.data !== entry.original && node.data !== entry.converted)) {
          entry = { original: node.data, converted: romanize(node.data) };
          state.set(node, entry);
        }
        if (entry.original === entry.converted) continue;
        activeNodes.add(node);
        firstBlock ??= block;
        const value = latin ? entry.converted : entry.original;
        if (node.data !== value) node.data = value;
      }
    }
    if (!firstBlock) {
      toggle.remove();
      return;
    }
    const headingAnchor = firstBlock.closest('ytmusic-lyrics-renderer, ytmusic-description-shelf-renderer') ?? firstBlock;
    if (toggle.nextElementSibling !== headingAnchor) headingAnchor.before(toggle);
    const label = latin ? 'Show original lyrics' : 'Show lyrics in Latin letters';
    if (toggle.textContent !== label) toggle.textContent = label;
  }

  const observer = new MutationObserver(() => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  });
  observer.observe(document.body, {
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['hidden', 'aria-hidden', 'selected'],
    subtree: true
  });
  update();
})();

})();
