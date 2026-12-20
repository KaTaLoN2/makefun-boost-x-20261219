// Round of 19 Dec 2026: boosting make.fun's newest posts on X.
// Checks the POSTS.json list, then writes a reproducible summary.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const here = process.env.MAKEFUN_BOT_DIR ?? '.';
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function stop(reason: string): never {
  console.error(reason);
  process.exit(1);
}

let doc: { posts?: unknown };
try {
  doc = JSON.parse(readFileSync(join(here, 'POSTS.json'), 'utf8'));
} catch {
  stop('POSTS.json could not be read as JSON');
}

if (!Array.isArray(doc.posts) || doc.posts.length < 1 || doc.posts.length > 4) {
  stop('POSTS.json must list one to four posts');
}

const shape = /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/([0-9]{10,})$/;
const authors = new Set<string>();
const ids = new Set<string>();
const urls: string[] = [];

for (const entry of doc.posts) {
  if (typeof entry !== 'string') stop('post entries must be strings');
  const url = entry.trim();
  const hit = shape.exec(url);
  if (!hit) stop(`bad post address: ${url}`);
  authors.add(hit[1].toLowerCase());
  if (ids.has(hit[2])) stop(`repeated post: ${url}`);
  ids.add(hit[2]);
  urls.push(url);
}

if (authors.size !== 1) stop('posts must come from one account');
const author = [...authors][0];
if (author === 'makefunai') stop('make.fun cannot enter its own bounty');

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'POSTS.json'), JSON.stringify({ posts: urls }, null, 2) + '\n');
writeFileSync(
  join(outDir, 'summary.json'),
  JSON.stringify({ round: 'boost-x-daily-20261219-2000', author, count: urls.length, posts: urls }, null, 2) + '\n',
);
console.log(`${urls.length} post(s) by @${author} look good for boost-x-daily-20261219-2000`);
