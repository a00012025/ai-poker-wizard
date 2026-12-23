import test from 'node:test';
import assert from 'node:assert/strict';
import {bundleSite} from './bundle-site.mjs';
import {library} from './study/catalog.js';

const bundle = await bundleSite();
const {default: site} = await import('data:text/javascript;base64,' + bundle.toString('base64'));
const ORIGIN = 'https://ai-poker-wizard.app';

const req = (url, method = 'GET', headers = {}) =>
  site.fetch(new Request(url.startsWith('http') ? url : ORIGIN + url, {method, headers}));

const meta = (html, name) =>
  html.match(new RegExp(`<meta\\s+name="${name}"\\s+content="([^"]*)"`))?.[1]
  ?? html.match(new RegExp(`<meta\\s+property="${name}"\\s+content="([^"]*)"`))?.[1]
  ?? null;

const canonical = html =>
  html.match(/<link\s+rel="canonical"\s+href="([^"]*)"/)?.[1] ?? null;

const h1Count = html => (html.match(/<h1\b/g) || []).length;

const jsonLdBlocks = html =>
  [...html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(m => JSON.parse(m[1]));

test('robots.txt allows crawling and advertises the sitemap without blocking render assets', async () => {
  const res = await req('/robots.txt');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^text\/plain/);
  const body = await res.text();
  assert.match(body, /^User-agent:\s*\*$/m);
  assert.match(body, /^Allow:\s*\/$/m);
  assert.match(body, new RegExp(`^Sitemap:\\s*${ORIGIN}/sitemap\\.xml$`, 'm'));
  assert.doesNotMatch(body, /^Disallow:\s*\/study\/(?:code|assets)\//m);
});

test('sitemap.xml lists curated HTML pages and every published lesson without duplicates or .md URLs', async () => {
  const res = await req('/sitemap.xml');
  assert.equal(res.status, 200);
  assert.match(res.headers.get('content-type'), /^application\/xml/);
  const xml = await res.text();
  const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
  assert.equal(new Set(locs).size, locs.length);
  const expectedStatic = ['/', '/study', '/support', '/privacy', '/study/index/approach'].map(p => ORIGIN + p);
  for (const url of expectedStatic) assert.ok(locs.includes(url), url);
  for (const {id} of library) assert.ok(locs.includes(`${ORIGIN}/study/lesson/${id}`), id);
  assert.equal(locs.length, expectedStatic.length + library.length);
  assert.ok(locs.every(url => !url.endsWith('.md') && !/\/study\/(?:spot|flop|board|equity)\//.test(url)));
});

test('HTTP and trailing-slash URLs 301 redirect to canonical HTTPS URLs and set HSTS', async () => {
  for (const [from, to] of [
    ['http://ai-poker-wizard.app/', `${ORIGIN}/`],
    ['http://ai-poker-wizard.app/study?x=1', `${ORIGIN}/study?x=1`],
    [`${ORIGIN}/study/`, `${ORIGIN}/study`],
    [`${ORIGIN}/support/?ignored=1`, `${ORIGIN}/support?ignored=1`],
    [`${ORIGIN}/privacy/`, `${ORIGIN}/privacy`],
  ]) {
    const res = await req(from);
    assert.equal(res.status, 301, from);
    assert.equal(res.headers.get('location'), to, from);
  }
  for (const path of ['/', '/study', '/privacy', '/support', '/study/lesson/core-rfi']) {
    const res = await req(path);
    assert.equal(res.status, 200, path);
    assert.match(res.headers.get('strict-transport-security') ?? '', /^max-age=\d+/);
  }
});

test('/study links all published lessons via HTML and keeps exactly one H1', async () => {
  const html = await (await req('/study')).text();
  assert.equal(h1Count(html), 1);
  const policy = html.match(/<details class="policy">([\s\S]*?)<\/details>/)?.[1] ?? '';
  assert.equal((policy.match(/href="https:\/\/ai-poker-wizard\.app\/study\/[^"]*\.md"/g) || []).length, 0);
  for (const {id} of library) {
    assert.ok(policy.includes(`href="${ORIGIN}/study/lesson/${id}"`), id);
  }
  assert.equal(canonical(html), `${ORIGIN}/study`);
  assert.ok(meta(html, 'description')?.includes(String(library.length)));
  const ld = jsonLdBlocks(html);
  assert.ok(ld.some(x => x['@type'] === 'CollectionPage'));
  assert.ok(ld.some(x => x['@type'] === 'BreadcrumbList'));
});

test('lesson HTML has a single H1, unique description, OG tags, Article JSON-LD and no .md body links', async () => {
  const sampleIds = ['core-rfi', 'approach-open-button'];
  const descriptions = new Set();
  for (const id of sampleIds) {
    const html = await (await req(`/study/lesson/${id}`)).text();
    assert.equal(h1Count(html), 1, id);
    const policy = html.match(/<details class="policy">([\s\S]*?)<\/details>/)?.[1] ?? '';
    assert.equal((policy.match(/href="https:\/\/ai-poker-wizard\.app\/study\/[^"]*\.md"/g) || []).length, 0, id);
    assert.equal(canonical(html), `${ORIGIN}/study/lesson/${id}`);
    const desc = meta(html, 'description');
    assert.ok(desc && desc.length >= 20, id);
    descriptions.add(desc);
    assert.equal(meta(html, 'og:type'), 'article');
    assert.equal(meta(html, 'og:url'), `${ORIGIN}/study/lesson/${id}`);
    assert.equal(meta(html, 'og:image'), `${ORIGIN}/conjurer.webp`);
    assert.equal(meta(html, 'twitter:card'), 'summary_large_image');
    const ld = jsonLdBlocks(html);
    assert.ok(ld.some(x => x['@type'] === 'Article' && x.url === `${ORIGIN}/study/lesson/${id}`), id);
    assert.ok(ld.some(x => x['@type'] === 'BreadcrumbList'), id);
    assert.ok(html.includes(`<link rel="alternate" type="text/markdown" href="/study/lesson/${id}.md">`), id);
  }
  assert.equal(descriptions.size, sampleIds.length);
});

test('non-HTML resources send X-Robots-Tag noindex and Markdown responses send canonical Link headers', async () => {
  for (const [path, htmlCanonical] of [
    ['/study.md', `${ORIGIN}/study`],
    ['/study/index/approach.md', `${ORIGIN}/study/index/approach`],
    ['/study/lesson/core-rfi.md', `${ORIGIN}/study/lesson/core-rfi`],
    ['/study/spot/d30-CO-SB-2/66.md', `${ORIGIN}/study/spot/d30-CO-SB-2/66`],
    ['/llms.txt', `${ORIGIN}/study`],
    ['/study/llms.txt', `${ORIGIN}/study`],
  ]) {
    const res = await req(path);
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get('x-robots-tag'), 'noindex', path);
    assert.equal(res.headers.get('link'), `<${htmlCanonical}>; rel="canonical"`, path);
  }
  for (const path of ['/study/search.json', '/study/topics.json']) {
    const res = await req(path);
    assert.equal(res.status, 200, path);
    assert.equal(res.headers.get('x-robots-tag'), 'noindex', path);
  }
});

test('dynamic tool pages emit noindex,follow and page-specific descriptions', async () => {
  const res = await req('/study/spot/d30-CO-SB-2/66');
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.equal(meta(html, 'robots'), 'noindex,follow');
  assert.notEqual(
    meta(html, 'description'),
    '依序學習 MTT 等碼開池、非對稱碼量、ICM、翻牌攻防與轉牌決策，對照 GTO Wizard 的範圍與行動。',
  );
  assert.ok(meta(html, 'description')?.includes('66'));
});

test('static pages expose canonical, description, OG tags, 48x48 favicon and accurate lesson count', async () => {
  const descriptions = new Set();
  for (const path of ['/', '/privacy', '/support']) {
    const html = await (await req(path)).text();
    assert.equal(canonical(html), ORIGIN + path, path);
    const desc = meta(html, 'description');
    assert.ok(desc && desc.length >= 15, path);
    descriptions.add(desc);
    assert.equal(meta(html, 'og:url'), ORIGIN + path, path);
    assert.equal(meta(html, 'og:image'), `${ORIGIN}/conjurer.webp`, path);
    assert.equal(meta(html, 'twitter:card'), 'summary_large_image', path);
    assert.match(html, /<link rel="icon" type="image\/png" sizes="48x48" href="\/favicon-48\.png">/);
    assert.match(html, /<link rel="apple-touch-icon" href="\/logo\.png">/);
    if (path === '/') {
      assert.ok(html.includes(library.length.toLocaleString('en-US')), 'home copy must reflect actual lesson count');
      assert.doesNotMatch(html, /逾 600 篇/);
      assert.ok(jsonLdBlocks(html).some(x => x['@type'] === 'WebSite' && x.url === `${ORIGIN}/`));
    } else {
      assert.doesNotMatch(html, /<script/i, path);
    }
  }
  assert.equal(descriptions.size, 3);
  const icon = await req('/favicon-48.png');
  assert.equal(icon.status, 200);
  assert.equal(icon.headers.get('content-type'), 'image/png');
  const bytes = Buffer.from(await icon.arrayBuffer());
  assert.equal(bytes.readUInt32BE(16), 48);
  assert.equal(bytes.readUInt32BE(20), 48);
  const missing = await req('/nonexistent-seo-check');
  assert.equal(missing.status, 404);
  const missingHtml = await missing.text();
  assert.equal(meta(missingHtml, 'robots'), 'noindex');
  assert.equal(canonical(missingHtml), null);
});
