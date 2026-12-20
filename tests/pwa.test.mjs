import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const PUBLIC_DIR = path.join(ROOT, 'public');

function walkFiles(dir, base = dir) {
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full, base));
    } else if (entry.isFile()) {
      results.push(path.relative(base, full).split(path.sep).join('/'));
    }
  }
  return results.sort();
}

function extractPrecacheFiles(swSource) {
  const match = swSource.match(/const\s+PRECACHE_FILES\s*=\s*\[([\s\S]*?)\];/);
  assert.ok(match, 'PRECACHE_FILES array must exist in public/sw.js');
  return [...match[1].matchAll(/'([^']+)'/g)].map((m) => m[1]);
}

test('Service Worker precaches every deployable app file and cleans obsolete caches', () => {
  const swSource = fs.readFileSync(path.join(PUBLIC_DIR, 'sw.js'), 'utf8');
  assert.match(swSource, /const\s+CACHE_VERSION\s*=\s*'math-quest-v\d+'/);
  assert.match(swSource, /addEventListener\('activate'/);
  assert.match(swSource, /caches\.delete/);
  assert.match(swSource, /SKIP_WAITING/);

  const precached = extractPrecacheFiles(swSource);
  assert.ok(precached.includes('./'), 'PRECACHE_FILES must include "./"');

  const precachedNormalized = new Set(
    precached.filter((p) => p !== './').map((p) => p.replace(/^\.\//, ''))
  );

  // Every listed file must exist on disk
  for (const rel of precachedNormalized) {
    assert.ok(
      fs.existsSync(path.join(PUBLIC_DIR, rel)),
      `Precached file missing in public/: ${rel}`
    );
  }

  // Every deployable asset in public/ (except sw.js and 404.html) must be precached
  const publicFiles = walkFiles(PUBLIC_DIR).filter(
    (rel) => rel !== 'sw.js' && rel !== '404.html'
  );
  for (const rel of publicFiles) {
    assert.ok(
      precachedNormalized.has(rel),
      `Public asset is missing from sw.js PRECACHE_FILES: ${rel}`
    );
  }
});

test('manifest.json is valid Spanish PWA config and references existing icons', () => {
  const manifest = JSON.parse(
    fs.readFileSync(path.join(PUBLIC_DIR, 'manifest.json'), 'utf8')
  );
  assert.equal(manifest.lang, 'es');
  assert.equal(manifest.display, 'standalone');
  assert.ok(manifest.description && manifest.description.length > 0);
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);

  for (const icon of manifest.icons) {
    assert.ok(
      fs.existsSync(path.join(PUBLIC_DIR, icon.src)),
      `Manifest icon missing: ${icon.src}`
    );
  }
});

test('firebase.json serves public/ with no-cache PWA headers, security headers, and firestore rules', () => {
  const config = JSON.parse(fs.readFileSync(path.join(ROOT, 'firebase.json'), 'utf8'));
  assert.equal(config.hosting.public, 'public');
  assert.equal(config.firestore.rules, 'firestore.rules');
  assert.equal(config.firestore.indexes, 'firestore.indexes.json');
  assert.ok(fs.existsSync(path.join(ROOT, 'firestore.rules')));
  assert.ok(fs.existsSync(path.join(ROOT, 'firestore.indexes.json')));

  const rules = fs.readFileSync(path.join(ROOT, 'firestore.rules'), 'utf8');
  assert.match(rules, /match \/users\/\{uid\}/);
  assert.match(rules, /match \/sessions\/\{sessionId\}/);
  assert.match(rules, /match \/mistakes\/\{mistakeId\}/);
  assert.match(rules, /parentEmail/);
  assert.match(rules, /allow create, update, delete: if isOwner\(uid\)/);

  assert.ok(Array.isArray(config.hosting.headers));

  const headerFor = (source, key) => {
    const rule = config.hosting.headers.find((r) => r.source === source);
    if (!rule) return null;
    const h = rule.headers.find((item) => item.key.toLowerCase() === key.toLowerCase());
    return h ? h.value : null;
  };

  assert.equal(headerFor('/sw.js', 'Cache-Control'), 'no-cache');
  assert.equal(headerFor('/index.html', 'Cache-Control'), 'no-cache');
  assert.equal(headerFor('/manifest.json', 'Cache-Control'), 'no-cache');
  assert.equal(headerFor('**', 'X-Content-Type-Options'), 'nosniff');
  assert.equal(headerFor('**', 'X-Frame-Options'), 'DENY');
});

test('all DOM IDs referenced in ui.js and app.js exist in public/index.html', () => {
  const html = fs.readFileSync(path.join(PUBLIC_DIR, 'index.html'), 'utf8');
  const htmlIds = new Set([...html.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));

  for (const rel of ['js/ui.js', 'js/app.js']) {
    const src = fs.readFileSync(path.join(PUBLIC_DIR, rel), 'utf8');
    for (const match of src.matchAll(/getElementById\('([^']+)'\)/g)) {
      assert.ok(
        htmlIds.has(match[1]),
        `DOM ID "${match[1]}" referenced in ${rel} does not exist in public/index.html`
      );
    }
  }
});
