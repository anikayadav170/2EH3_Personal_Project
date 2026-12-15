// Compares every locale file with the English one (the source of truth) and
// reports keys that are missing, extra, empty, or that lost a placeholder
// like {{places}} or a tag like <feeling/>.
//
// Run with:  npm run check-locales
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = fileURLToPath(new URL('../src/i18n/locales/', import.meta.url));
const SOURCE = 'en.json';

function flatten(obj, prefix = '') {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    if (Array.isArray(value)) return [[path, value]];
    if (value && typeof value === 'object') return flatten(value, path);
    return [[path, value]];
  });
}

// {{name}} placeholders and <tag/> markers must survive translation.
const tokens = (text) => (typeof text === 'string' ? (text.match(/\{\{\s*\w+\s*\}\}|<\w+\s*\/>/g) ?? []).sort() : []);

const load = (file) => new Map(flatten(JSON.parse(readFileSync(join(dir, file), 'utf8'))));
const source = load(SOURCE);
let problems = 0;

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== SOURCE)) {
  const target = load(file);
  const report = [];

  for (const [key, value] of source) {
    if (!target.has(key)) { report.push(`missing      ${key}`); continue; }
    const translated = target.get(key);
    if (Array.isArray(value) !== Array.isArray(translated)) report.push(`wrong type   ${key}`);
    else if (!Array.isArray(translated) && String(translated).trim() === '') report.push(`empty        ${key}`);
    else if (tokens(value).join() !== tokens(translated).join()) {
      report.push(`placeholders ${key}  (expected ${tokens(value).join(' ') || 'none'})`);
    }
  }
  for (const key of target.keys()) {
    if (!source.has(key)) report.push(`extra        ${key}`);
  }

  if (report.length) {
    problems += report.length;
    console.log(`\n${file}: ${report.length} problem(s)`);
    for (const line of report) console.log(`  ${line}`);
  } else {
    console.log(`${file}: OK (${target.size} keys)`);
  }
}

process.exit(problems ? 1 : 0);
