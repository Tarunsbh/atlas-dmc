// Run after `node build.mjs` (without BASE_PATH): node --test tests/site.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';

const pages = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html'));
const html = Object.fromEntries(pages.map((f) => [f, readFileSync(`dist/${f}`, 'utf8')]));
const fileFor = (path) => { const p = `dist${path}`; return existsSync(p) && statSync(p).isFile() ? p : existsSync(`${p.replace(/\/$/, '')}/index.html`) ? `${p.replace(/\/$/, '')}/index.html` : null; };

test('internal links, assets and anchors resolve', () => {
  const bad = [];
  for (const [f, s] of Object.entries(html)) {
    for (const [, url] of s.matchAll(/(?:href|src)="(\/[^"]*|#[^"]+)"/g)) {
      const [pathq, hash] = url.split('#');
      const path = pathq.split('?')[0];
      const target = path ? fileFor(path) : `dist/${f}`;
      if (!target) bad.push(`${f}: ${url}`);
      else if (hash && target.endsWith('.html') && !readFileSync(target, 'utf8').includes(`id="${hash}"`) && !(hash === 'main')) bad.push(`${f}: missing #${url}`);
    }
  }
  assert.deepEqual([...new Set(bad)].slice(0, 20), []);
});

test('each indexable page has one h1, a description and a unique title and canonical', () => {
  const seen = new Map();
  const bad = [];
  for (const [f, s] of Object.entries(html)) {
    if (s.includes('content="noindex"')) continue;
    if ((s.match(/<h1[ >]/g) || []).length !== 1) bad.push(`${f}: h1`);
    if (!/<meta name="description" content="[^"]{20,}/.test(s)) bad.push(`${f}: description`);
    for (const re of [/<title>(.*?)<\/title>/, /rel="canonical" href="([^"]+)"/]) {
      const v = s.match(re)?.[1];
      if (!v) bad.push(`${f}: missing ${re}`); else if (seen.has(v)) bad.push(`${f}: duplicate of ${seen.get(v)}: ${v}`); else seen.set(v, f);
    }
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test('no broken template output, duplicate ids or unverified claims', () => {
  const bad = [];
  for (const [f, s] of Object.entries(html)) {
    const visible = s.replace(/<script[\s\S]*?<\/script>/g, '');
    if (/>\s*undefined|undefined\s*<|\[object Object\]|NaN</.test(visible)) bad.push(`${f}: template output`);
    if (/tarunsbh@|95550|919555009712|globaltdmc|170\+|30K\+|25\+ |New Delhi and Singapore|own premium vehicles|24\/7/i.test(visible)) bad.push(`${f}: unverified claim`);
    const ids = [...visible.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
    const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    if (dup.length) bad.push(`${f}: duplicate id ${[...new Set(dup)].slice(0, 4)}`);
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test('structured data parses', () => {
  for (const s of Object.values(html)) for (const [, j] of s.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(j);
});
