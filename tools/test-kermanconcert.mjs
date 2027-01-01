import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve('site-dist');
const base = path.join(root, 'payamavaran/kermanconcert');
const html = fs.readFileSync(path.join(base, 'index.html'), 'utf8');
const app = fs.readFileSync(path.join(base, 'app.js'), 'utf8');
const worker = fs.readFileSync(path.join(base, 'sw.js'), 'utf8');
const parent = fs.readFileSync(path.join(root, 'payamavaran/index.html'), 'utf8');
const manifest = JSON.parse(fs.readFileSync(path.join(base, 'manifest.webmanifest'), 'utf8'));
assert.match(parent, /href="kermanconcert\/"/);
assert.match(html, /noindex,nofollow,noarchive/);
assert.match(html, /نسخهٔ آزمایشی/);
assert.doesNotMatch(html, /arat-logo|توسعه تجارت اَرَت|kerman-concert\.iran\.chatgpt\.site/);
assert.equal(manifest.start_url, './');
assert.equal(manifest.scope, './');
assert.match(app, /localStorage\.kermanConcertOrders/);
assert.match(app, /localStorage\.kermanConcertFav/);
assert.match(worker, /self\.registration\.scope/);
for (const [, ref] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (ref === '../' || ref.startsWith('#')) continue;
  assert.ok(!/^https?:/.test(ref), 'External dependency: ' + ref);
  const target = ref.startsWith('/') ? path.join(root, ref.slice(1)) : path.join(base, ref);
  assert.ok(fs.existsSync(target), 'Missing asset: ' + ref);
}
for (const file of ['hero.webp','e0.webp','e1.webp','e2.webp','e3.webp','font.woff2','logo.svg','qr.js','icons.js','icon192.png','icon512.png']) {
  assert.ok(fs.existsSync(path.join(base,file)), 'Missing local asset: ' + file);
}
console.log('Kerman Concert: local assets, isolated storage, scoped worker, demo disclosure and parent link passed');
