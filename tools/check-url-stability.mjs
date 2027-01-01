import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

// Compare the freshly built website with the built site from the preceding
// published revision. Existing public URLs are a compatibility contract.
const [beforeRoot, afterRoot] = process.argv.slice(2).map(p => p && path.resolve(p));
if (!beforeRoot || !afterRoot) {
  console.error("Usage: node tools/check-url-stability.mjs <before-site-dist> <after-site-dist>");
  process.exit(2);
}
for (const dir of [beforeRoot, afterRoot]) {
  assert.ok(fs.existsSync(dir) && fs.statSync(dir).isDirectory(), "Missing built site: " + dir);
}

function listHtml(dir, relative = "") {
  const paths = [];
  for (const entry of fs.readdirSync(path.join(dir, relative), { withFileTypes: true })) {
    const next = path.posix.join(relative, entry.name);
    if (entry.isDirectory()) paths.push(...listHtml(dir, next));
    else if (entry.isFile() && entry.name.endsWith(".html")) paths.push(next);
  }
  return paths;
}
const read = (root, rel) => fs.readFileSync(path.join(root, rel), "utf8");
const canon = html => {
  const tags = html.match(/<link\b[^>]*>/gi) || [];
  const tag = tags.find(t => /\brel\s*=\s*["']canonical["']/i.test(t));
  return tag?.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1] || null;
};
const indexable = html => !/<meta\s+[^>]*name\s*=\s*["']robots["'][^>]*content\s*=\s*["'][^"']*\bnoindex\b/i.test(html)
  && !/<meta\s+[^>]*content\s*=\s*["'][^"']*\bnoindex\b[^"']*["'][^>]*name\s*=\s*["']robots["']/i.test(html);
const sitemapLocs = root => new Set([...read(root, "sitemap.xml").matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(m => m[1].replaceAll("&amp;", "&")));

// Owner approved on 2026-12-31 (the day this page was first published): one page moved into
// «اطلس ایران». The old address must stay and forward to the new, indexable page.
// Owner approved on 2027-01-01 (the day these pages were first published): living people join the atlas.
const moved = {"protest/baharestan/index.html":"iran/baharestan/index.html","videos/motaharnia/index.html":"iran/motaharnia/index.html","videos/zeidabadi/index.html":"iran/zeidabadi/index.html","videos/nasiri/index.html":"iran/nasiri/index.html","videos/mesdaghi/index.html":"iran/mesdaghi/index.html","videos/sabouri/index.html":"iran/sabouri/index.html"};
const movedOk = rel => {
  const to = moved[rel];
  if (!to || !newPaths.has(to) || !newPaths.has(rel)) return false;
  const url = "https://nimania.net/" + to.replace(/index\.html$/, ""), old = read(afterRoot, rel), page = read(afterRoot, to);
  return canon(old) === url && old.includes('content="0;url=' + new URL(url).pathname + '"') && canon(page) === url && indexable(page) && newLocs.has(url);
};
const oldPaths = listHtml(beforeRoot);
const newPaths = new Set(listHtml(afterRoot));
const oldLocs = sitemapLocs(beforeRoot);
const newLocs = sitemapLocs(afterRoot);
const problems = [];
// Owner explicitly requested withdrawal of the photography gallery on 2026-12-27.
// This narrow exception requires a preserved legacy route, an explicit status marker,
// noindex, and the known résumé destination; all other URL policies remain enforced.
const retiredPhoto = (rel,html) => rel.startsWith("photography/") && html.includes('<meta name="gallery-status" content="temporarily-withdrawn">') && !indexable(html) && canon(html)==="https://nimania.net/nima/" && html.includes('content="0;url=/nima/#photography"');
for (const rel of oldPaths) {
  if (!newPaths.has(rel)) {
    problems.push("Removed or moved public page: /" + rel.replace(/index\.html$/, ""));
    continue;
  }
  const previous = read(beforeRoot, rel);
  const current = read(afterRoot, rel);
  if(retiredPhoto(rel,current) || movedOk(rel))continue;
  const oldCanonical = canon(previous), newCanonical = canon(current);
  if (oldCanonical && oldCanonical !== newCanonical)
    problems.push("Changed canonical: /" + rel + " [" + oldCanonical + " => " + newCanonical + "]");
  if (indexable(previous) && !indexable(current))
    problems.push("New noindex on existing page: /" + rel);
}
for (const url of oldLocs) if (!newLocs.has(url)){
  const parsed=new URL(url);
  const rel=parsed.pathname.slice(1).replace(/\/$/,"/index.html");
  if(parsed.origin==="https://nimania.net" && newPaths.has(rel) && (retiredPhoto(rel,read(afterRoot,rel)) || movedOk(rel)))continue;
  problems.push("Removed indexed sitemap URL: " + url);
}

const beforeRobots = read(beforeRoot, "robots.txt");
const afterRobots = read(afterRoot, "robots.txt");
if (beforeRobots !== afterRobots) {
  problems.push("robots.txt changed: review blocked paths and sitemap location before publishing");
}
if (problems.length) {
  console.error("URL STABILITY POLICY VIOLATION (" + problems.length + "):\n" + problems.map(p => "  - " + p).join("\n"));
  console.error("Preserve existing URLs and indexing; obtain explicit owner approval for any migration.");
  process.exit(1);
}
console.log("URL stability check passed: " + oldPaths.length + " existing HTML paths and " + oldLocs.size + " sitemap URLs preserved.");
// Pull requests of the data assistant (branch dot/…) also pass the data gate.
if ((process.env.GITHUB_HEAD_REF || "").startsWith("dot/")) (await import("./check-dot-data.mjs")).runDot(path.dirname(beforeRoot), path.dirname(afterRoot));
