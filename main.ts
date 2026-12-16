// Top-10 word frequency: read the one input file, count lowercase
// ASCII words in a Map (so "constructor" counts like any other word),
// then keep the ten best by count descending, word ascending.
//
// The whole file is read as latin1 and words are pulled with one
// regex pass: inputs are a few MB, so this beats chunked reading and
// never splits a word across a boundary.  Selection walks the Map
// once maintaining a small sorted top-10 instead of sorting every
// distinct word.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
mkdirSync(outDir, { recursive: true });

for (const name of readdirSync(inDir)) {
  if (!name.endsWith('.in')) continue;
  const text = readFileSync(join(inDir, name), 'latin1');
  const counts = new Map();
  const words = text.match(/[a-z]+/g);
  if (words) {
    for (let i = 0; i < words.length; i++) {
      const w = words[i];
      counts.set(w, (counts.get(w) || 0) + 1);
    }
  }

  // top holds [word, count] pairs, best first; "better" means a
  // higher count, or the same count and a lexicographically
  // smaller word (plain string compare is byte order for a-z).
  const top = [];
  for (const [word, count] of counts) {
    if (top.length === 10) {
      const last = top[9];
      if (count < last[1] || (count === last[1] && word > last[0])) continue;
    }
    let i = top.length;
    while (i > 0) {
      const prev = top[i - 1];
      if (prev[1] > count || (prev[1] === count && prev[0] < word)) break;
      i--;
    }
    top.splice(i, 0, [word, count]);
    if (top.length > 10) top.length = 10;
  }

  const out = top.map(([word, count]) => word + ' ' + count).join('\n');
  writeFileSync(join(outDir, name.slice(0, -3) + '.out'), out ? out + '\n' : '');
}
