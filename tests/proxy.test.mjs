import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { runInNewContext } from 'node:vm';
import proxy, { publicReleasePaths } from '../workers/site-proxy.js';
import pages from '../workers/public-paths.json' with { type: 'json' };

const host = 'brasseriechateaudurbuy.be';
const visits = ['/visiter-la-brasserie/', '/nl/brouwerij-bezoeken/', '/en/visit-the-brewery/', '/de/brauerei-besuchen/'];
const locked = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
const scope = JSON.parse(readFileSync(new URL('../scripts/visitor/promotion.json', import.meta.url)));
const enquiry = 'https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request';
const sha = 'a1'.repeat(20);
const env = { PUBLIC_RELEASE_SHA: sha };
const origin = `https://raw.githubusercontent.com/larskristel-max/brasserie-chateau-durbuy-2026/${sha}/`;

function stub(t, handler = () => new Response('fixture')) {
  return t.mock.method(globalThis, 'fetch', handler).mock;
}

// Every request, including rejected requests and redirects, passes these checks.
async function request(path, status, { method = 'GET', config = env, scheme = 'https', www = false } = {}) {
  const url = `${scheme}://${www ? 'www.' : ''}${host}${path}`;
  const response = await proxy.fetch(new Request(url, {
    method,
    headers: { Cookie: 'sample=private', Authorization: 'Bearer fixture' },
  }), config);
  assert.equal(response.status, status, url);
  const h = response.headers;
  const policy = h.get('content-security-policy');
  const page = new URL(url).pathname.replace(/index\.html$/, '');
  if (status === 200 && pages.includes(page)) {
    assert.ok(policy.startsWith(locked + '; '));
    assert.match(policy, /script-src-attr 'none'; style-src-attr 'none'/);
  } else {
    assert.equal(policy, locked);
  }
  assert.equal(h.get('content-security-policy-report-only'), null);
  assert.doesNotMatch(policy, /report-uri|report-to|unsafe-inline|unsafe-eval/);
  assert.equal(h.get('x-frame-options'), 'DENY');
  assert.equal(h.get('x-content-type-options'), 'nosniff');
  assert.equal(h.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.match(h.get('permissions-policy'), /camera=\(\), microphone=\(\), geolocation=\(\)/);
  assert.equal(h.get('strict-transport-security'), scheme === 'https' ? 'max-age=604800' : null);
  for (const name of ['access-control-allow-origin', 'set-cookie', 'report-to', 'reporting-endpoints']) {
    assert.equal(h.get(name), null);
  }
  if (status >= 400) assert.equal(h.get('cache-control'), 'no-store');
  if (method === 'HEAD') assert.equal(response.body, null);
  return response;
}

test('enforced policy matches reviewed local documents independently of upstream bytes', async t => {
  stub(t, () => new Response('<script>unreviewed()</script>'));
  const hash = code => "'sha256-" + createHash('sha256').update(code).digest('base64') + "'";
  for (const page of pages) {
    const home = /^\/(?:(?:nl|en|de)\/)?$/.test(page);
    const visit = visits.includes(page);
    const contact = ["/mentions-legales/", "/nl/wettelijke-informatie/", "/en/legal/", "/de/impressum/"].includes(page);
    const html = readFileSync(new URL('..' + page + 'index.html', import.meta.url), 'utf8');
    const scripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
      .filter(([, attrs]) => attrs !== ' type="application/ld+json"');
    const styles = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)];
    const links = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)];
    assert.equal(scripts.length, home ? 2 : contact || scope[page] === 'promotional' ? 1 : 0, page);
    assert.equal(styles.length, visit || (!scope[page] && !contact) ? 1 : 2, page);
    assert.deepEqual(links.map(match => match[1]), visit ? ['/src/assets/visit.css'] : [], page);
    const expected = [
      locked,
      'script-src ' + (scripts.map(match => hash(match[2])).join(' ') || "'none'"),
      'style-src ' + styles.map(match => hash(match[1])).join(' ') + (visit ? ' https://' + host + '/src/assets/visit.css' : ''),
      "script-src-attr 'none'", "style-src-attr 'none'", "img-src 'self'", "font-src 'self'",
      'connect-src ' + (home || contact ? enquiry : "'none'"),
      "frame-src 'none'", "object-src 'none'", "worker-src 'none'",
    ].join('; ');
    for (const path of [page, page + 'index.html']) {
      const response = await request(path, 200);
      assert.equal(response.headers.get('content-security-policy'), expected, path);
    }
  }
});

test('published pages and static files use exactly the shared release manifest', async t => {
  const fetch = stub(t);
  const files = publicReleasePaths();
  assert.equal(new Set(pages).size, 61);
  assert.equal(files.length, 124);
  for (const beer of ['blonde', 'amber', 'bohemian', 'ipa']) {
    for (const size of [112,192,288]) assert(files.includes(`src/assets/beer-label-${beer}-${size}w.webp`));
  }
  for (const visit of visits) assert.ok(pages.includes(visit));
  assert.ok(files.includes('src/assets/visit.css'));
  assert.equal(new Set(files).size, files.length);
  for (const page of pages) {
    const file = `${page.slice(1)}index.html`;
    assert.ok(files.includes(file));
    const response = await request(page, 200);
    assert.equal(fetch.calls.at(-1).arguments[0], origin + file);
    assert.match(response.headers.get('content-type'), /^text\/html/);
  }
  for (const prefix of ['', 'de/', 'nl/', 'en/']) {
    assert.ok(files.includes(prefix + 'journal/published-articles-2026-05-27.json'));
  }
  for (const file of ['robots.txt', 'llms.txt', 'sitemap.xml', 'data/beers.json',
    ...['amber', 'blonde', 'bohemian', 'ipa'].map(beer => 'src/assets/beer-label-' + beer + '.png'),
    'src/assets/fonts/open-sans.ttf', 'src/assets/fonts/OFL.txt', 'src/assets/fonts/inter-latin-normal.woff2', 'src/assets/hero-chateau-1280w.webp',
    'src/assets/journal-rain-blonde-moody-720w.webp']) assert.ok(files.includes(file));
  for (const file of files) {
    const response = await request('/' + file, 200);
    assert.equal(fetch.calls.at(-1).arguments[0], origin + file);
    assert.match(response.headers.get('content-type'), /^(text|application|image|font)\//);
    if (file.endsWith('.css')) assert.equal(response.headers.get('content-type'), 'text/css; charset=utf-8');
    if (file.endsWith('.ttf')) assert.equal(response.headers.get('content-type'), 'font/ttf');
    if (file.endsWith('.woff2')) assert.equal(response.headers.get('content-type'), 'font/woff2');
  }
});

test('legacy Journal redirects, canonical host and slashes retain queries without fetching', async t => {
  const fetch = stub(t);
  const files = new Set(publicReleasePaths());
  const redirects = publicReleasePaths({ includeRedirects: true }).filter(file => !files.has(file));
  assert.equal(redirects.length, 53);
  assert.equal(new Set(redirects).size, redirects.length);
  for (const target of pages.filter(page => /^\/(en|nl|de)\/journal\/[a-z0-9-]+\/$/.test(page))) {
    const response = await request(target.slice(3) + '?legacy=1', 301);
    assert.equal(response.headers.get('location'), `https://${host}${target}?legacy=1`);
  }
  for (const stub of redirects) {
    const path = '/' + stub.slice(0, -'index.html'.length);
    const response = await request(path, 301);
    const target = new URL(response.headers.get('location'));
    assert.equal(target.origin, `https://${host}`);
    assert.ok(pages.includes(target.pathname));
  }
  for (const [path, destination, opts] of [
    ['/nl', '/nl/', { scheme: 'http' }],
    ['/de/journal/', '/de/journal/', { www: true }],
    ['/en/journal', '/en/journal/', { method: 'HEAD' }],
    ['/journal/hops-and-us-2026-06-03', '/en/journal/hops-and-us-2026-06-03/'],
    ['/de/journal/le-houblon-et-nous-2026-06-03/index.html', '/de/journal/der-hopfen-und-wir-2026-06-03/'],
  ]) {
    const response = await request(path + '?lang=test', 301, opts);
    assert.equal(response.headers.get('location'), `https://${host}${destination}?lang=test`);
  }
  assert.equal(fetch.callCount(), 0);
});

test('old bookmarks clear only the former session and point to the fixed editor without fetching', async t => {
  const fetch = stub(t);
  const editor = 'https://editor.brasseriechateaudurbuy.be/';
  for (const hostName of [host, 'www.' + host]) {
    for (const path of ['/admin', '/admin/', '/admin/index.html']) {
      const url = 'https://' + hostName + path + '?next=untrusted#private';
      const res = await proxy.fetch(new Request(url), env);
      assert.equal(res.status, 200);
      const html = await res.text();
      assert.doesNotMatch(html, /untrusted|#private|password|<form|@/i);
      assert.ok(html.includes('href="' + editor + '"'));
      const script = html.match(/<script>([^<]+)<\/script>/)[1];
      const hash = createHash('sha256').update(script).digest('base64');
      const csp = res.headers.get('Content-Security-Policy');
      assert.ok(csp.includes("script-src 'sha256-" + hash + "'"));
      assert.match(csp, /default-src 'none'.*frame-ancestors 'none'.*form-action 'none'/);
      assert.equal(res.headers.get('referrer-policy'), 'no-referrer');
      assert.match(res.headers.get('cache-control'), /no-store/);
      assert.match(res.headers.get('x-robots-tag'), /noindex/);
      for (const fail of [true,false]) {
        const keys = [], targets = [];
        runInNewContext(script, {
          localStorage:{removeItem(k){keys.push(k); if (fail) throw Error('unavailable');}},
          location:{replace(v){targets.push(v);}},
        });
        assert.deepEqual(keys, ['brewery-journal-session']);
        assert.deepEqual(targets, [editor]);
      }
      const head = await proxy.fetch(new Request(url, {method:'HEAD'}), env);
      assert.equal(head.status,200);
      assert.equal(head.body,null);
    }
  }
  await request('/admin/', 405, {method:'POST'});
  const toSecure = await request('/admin/?discard', 302, {scheme:'http'});
  assert.equal(toSecure.headers.get('location'), 'https://' + host + '/admin/');
  assert.equal(fetch.callCount(),0);
});

test('unknown paths, editor, drafts, private files and other methods never reach origin', async t => {
  const fetch = stub(t);
  for (const path of ['/admin/articles', '/admin/index.js', '/api/login', '/en/admin/', '/content/journal/articles.json',
    '/journal/unpublished-2026-12-01/', '/data/private.json', '/src/assets/private.webp', '/src/assets/other.css', '/en/visiter-la-brasserie/',
    '/src/assets/journal/draft.webp', '/workers/site-proxy.js', '/.github/workflows/deploy.yml',
    '/scripts/generate-journal-pages.js', '/.env', '/staff/', '/booking/', '/en//journal/', '/journal%2F', '/%']) {
    await request(path, 404);
  }
  await request('/admin/private/', 404, { method: 'HEAD', www: true });
  const denied = await request('/', 405, { method: 'POST' });
  assert.equal(denied.headers.get('allow'), 'GET, HEAD');
  assert.equal(fetch.callCount(), 0);
});

test('release must be configured with a full commit SHA', async t => {
  const fetch = stub(t);
  for (const value of [undefined, '', 'main', 'a1a1', '0'.repeat(40), sha + '/', [sha]]) {
    await request('/', 503, { config: { PUBLIC_RELEASE_SHA: value } });
  }
  assert.equal(fetch.callCount(), 0);
});

test('origin receives only pinned URL and proxy headers, HEAD has no body', async t => {
  const fetch = stub(t, () => new Response('fixture', { headers: {
    'Set-Cookie': 'example=test', 'Report-To': 'fixture', 'Content-Type': 'text/html',
  } }));
  for (const method of ['GET', 'HEAD']) {
    const response = await request('/data/beers.json?sample=private', 200, { method });
    assert.match(response.headers.get('cache-control'), /^public,/);
    assert.match(response.headers.get('content-type'), /^application\/json/);
    assert.equal(await response.text(), method === 'HEAD' ? '' : 'fixture');
    const [url, options] = fetch.calls.at(-1).arguments;
    assert.equal(url, origin + 'data/beers.json');
    assert.equal(options.method, method);
    assert.equal(options.redirect, 'manual');
    assert.deepEqual([...new Headers(options.headers).keys()], ['user-agent']);
  }
});

test('origin errors, redirects and exceptions return generic errors', async t => {
  let upstream;
  stub(t, () => {
    if (!upstream) throw new Error('private');
    return new Response('private', { status: upstream, headers: { Location: 'https://example.invalid/' } });
  });
  for (upstream of [404, 301, 403, 500, null]) {
    const response = await request('/', upstream === 404 ? 404 : 502);
    assert.doesNotMatch(await response.text(), /private/);
    assert.equal(response.headers.get('location'), null);
  }
  await request('/', 502, { method: 'HEAD' });
});
