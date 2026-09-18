import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = path.resolve('src');
const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(js|jsx)$/.test(entry.name)) files.push(full);
  }
}
walk(root);

const missing = [];
const importPattern = /(?:import|export)\s+(?:[^'\"]+?\s+from\s+)?['\"](\.[^'\"]+)['\"]/g;
for (const file of files) {
  const source = fs.readFileSync(file, 'utf8');
  for (const match of source.matchAll(importPattern)) {
    const base = path.resolve(path.dirname(file), match[1]);
    const candidates = [base, `${base}.js`, `${base}.jsx`, path.join(base, 'index.js'), path.join(base, 'index.jsx')];
    if (!candidates.some((candidate) => fs.existsSync(candidate))) {
      missing.push(`${path.relative(process.cwd(), file)} -> ${match[1]}`);
    }
  }
}

if (missing.length) {
  console.error('Missing relative imports:');
  for (const item of missing) console.error(`- ${item}`);
  process.exit(1);
}
console.log(`Import check passed for ${files.length} source files.`);
