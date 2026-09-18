import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';

const root = path.resolve('src/styles');
const files = fs.readdirSync(root).filter((name) => name.endsWith('.css'));
const issues = [];

for (const name of files) {
  const file = path.join(root, name);
  const source = fs.readFileSync(file, 'utf8');
  let depth = 0;
  let inComment = false;

  for (let i = 0; i < source.length; i += 1) {
    const pair = source.slice(i, i + 2);
    if (!inComment && pair === '/*') {
      inComment = true;
      i += 1;
      continue;
    }
    if (inComment && pair === '*/') {
      inComment = false;
      i += 1;
      continue;
    }
    if (inComment) continue;
    if (source[i] === '{') depth += 1;
    if (source[i] === '}') depth -= 1;
    if (depth < 0) {
      issues.push(`${name}: unexpected closing brace`);
      break;
    }
  }

  if (depth !== 0) issues.push(`${name}: unbalanced braces (${depth})`);
}

if (issues.length) {
  console.error('CSS validation failed:');
  issues.forEach((issue) => console.error(`- ${issue}`));
  process.exit(1);
}

console.log(`CSS validation passed for ${files.length} style files.`);
