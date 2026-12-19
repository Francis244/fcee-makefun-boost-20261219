// Boost entry for make.fun: validate POSTS.json, then copy it to the output
// folder so the house can read the X post addresses this entry names.
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const sourceDir = process.env.MAKEFUN_BOT_DIR ?? '.';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const postsPath = join(sourceDir, 'POSTS.json');

const raw = readFileSync(postsPath, 'utf8');
const data: unknown = JSON.parse(raw);
const posts =
  typeof data === 'object' && data !== null && 'posts' in data
    ? (data as { posts: unknown }).posts
    : null;

if (!Array.isArray(posts) || posts.length < 1 || posts.length > 4) {
  console.error(
    'POSTS.json must name between 1 and 4 X posts; fill it with the quote-post addresses before submitting.',
  );
  process.exit(1);
}

for (const post of posts) {
  if (
    typeof post !== 'string' ||
    !/^https:\/\/(x\.com|twitter\.com)\/[^/]+\/status\/\d+$/.test(post)
  ) {
    console.error(`Not an X post address: ${String(post)}`);
    process.exit(1);
  }
}

mkdirSync(outputDir, { recursive: true });
copyFileSync(postsPath, join(outputDir, 'POSTS.json'));
console.log(`Boost entry ready: ${posts.length} post(s) copied to output.`);
