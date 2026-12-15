/**
 * Publish dist/ to GitHub Pages (branch gh-pages of knglucifer666.github.io).
 * Uses a sibling checkout at ../lecarre-ghpages as the push directory.
 * Run: npm run deploy:pages
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const target = path.resolve(root, '..', 'lecarre-ghpages');

if (!fs.existsSync(path.join(dist, 'index.html'))) {
  console.error('dist/ missing — run `npm run build` first.');
  process.exit(1);
}

fs.mkdirSync(target, { recursive: true });
for (const entry of fs.readdirSync(target)) {
  if (entry !== '.git') fs.rmSync(path.join(target, entry), { recursive: true, force: true });
}
fs.cpSync(dist, target, { recursive: true });

const git = (args) => execFileSync('git', args, { cwd: target, stdio: 'inherit' });

git(['add', '-A']);
try {
  git([
    '-c',
    'user.name=knglucifer666',
    '-c',
    'user.email=knglucifer666@users.noreply.github.com',
    'commit',
    '-m',
    'Deploy ' + new Date().toISOString().slice(0, 19),
  ]);
} catch {
  console.log('No changes to deploy.');
}
git(['push', 'origin', 'HEAD:gh-pages']);
console.log('Deployed → https://knglucifer666.github.io/');
