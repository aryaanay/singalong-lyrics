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
