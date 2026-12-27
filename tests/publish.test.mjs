import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { LEGACY_REDIRECTS, publicReleasePaths } from '../workers/site-proxy.js';

const root = resolve(import.meta.dirname, '..');
const workflow = '.github/workflows/validate.yml';
const files = publicReleasePaths();
const pages = files.filter(name => name.endsWith('.html'));
const fullRelease = publicReleasePaths({ includeRedirects: true });
const source = 'content/journal/articles.json';
const site = 'https://brasseriechateaudurbuy.be/';
const article = { id: 'public-story', status: 'published', slugs: { en: 'public-story' } };
const feed = JSON.stringify({ articles: [article] });
const build = 'scripts/build-public.mjs';
const seo = 'scripts/validate-seo.js';

function fixture(t) {
  const cwd = mkdtempSync(join(root, '.test-site-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  function put(name, data) {
    mkdirSync(dirname(join(cwd, name)), { recursive: true });
    writeFileSync(join(cwd, name), data);
  }
  function run(...args) {
    const { status, stderr, stdout } = spawnSync(process.execPath, args, { cwd, encoding: 'utf8' });
    return { status, log: stdout + stderr };
  }
  for (const name of [build, seo, workflow, 'workers/site-proxy.js', 'workers/public-paths.json']) {
    put(name, readFileSync(join(root, name)));
  }
  for (const name of pages.filter(page => /(?:visiter-la-brasserie|brouwerij-bezoeken|visit-the-brewery|brauerei-besuchen)\//.test(page))) {
    put(name, 'fixture visit');
  }
  put(source, feed);
  put('data/beers.json', JSON.stringify({ products: [{}, {}, {}, {}] }));
  put('robots.txt', 'User-agent: *');
  put('llms.txt', '# Brasserie du Château de Durbuy\n' +
    ['', '#faq-title', 'fiche-officielle/', 'journal/', 'data/beers.json', 'sitemap.xml', 'robots.txt']
      .map(path => '[link](' + site + path + ')').join('\n'));
  for (const name of files.filter(path => path.startsWith('src/assets/'))) put(name, 'fixture media');
  for (const name of ['admin/index.html', 'nl/admin/index.html', 'data/drafts.json',
    'journal/stale/index.html', 'en/journal/old.json', 'src/assets/journal/draft.webp',
    'src/assets/notes.txt', 'journal/index.html', 'index.html', 'fiche-officielle/index.html']) {
    put(name, 'fixture input');
  }

  for (const name of ["generate.py", "share.py", "visitor.py", "promotion.json", "arrival.json", "terms.json", "notices.json", "alcohol.json", "entry.js", "price-copy.json", "review.css", "ux_home.css", "ux_home.py", "ux_journal.css", "ux_journal.py", "ux_shops.css", "ux_shops.py", "ux_type.css", "ux_type.py", "enquiry-language.js", "journal-menu.js", "ux_visit.css", "ux_visit.py", "templates/index.html", "templates/journal/index.html", "templates/fiche-officielle/index.html", "templates/visiter-la-brasserie/index.html", "templates/nl/brouwerij-bezoeken/index.html", "templates/en/visit-the-brewery/index.html", "templates/de/brauerei-besuchen/index.html"]) {
    const key = 'scripts/visitor/' + name;
    put(key, readFileSync(join(root, key)));
  }
  // The synthetic generator below already emits all HTML and sitemap entries.
  put('scripts/visitor/generate.py', '# Synthetic pages already rendered');
  // Exercise the real staging logic and SEO validator with deterministic generators.
  const generated = {};
  for (const page of pages) {
    const lang = page.match(/^(en|nl|de)\//)?.[1] || 'fr';
    const canonical = site + page.slice(0, -'index.html'.length);
    generated[page] = '<html lang="' + lang + '"><title>Public</title>' +
      '<meta name="description" content="Example" />' +
      '<link rel="canonical" href="' + canonical + '" /><h1>Public</h1>' + site + 'data/beers.json</html>';
  }
  generated['sitemap.xml'] = pages.map(name =>
    '<loc>' + site + name.slice(0, -'index.html'.length) + '</loc>').join('\n');
  generated['en/journal/other/index.html'] = 'unlisted';
  for (const name of files.filter(path => path.includes('published-articles-'))) generated[name] = feed;
  put('scripts/generate-journal-pages.js', `
    const fs = require('node:fs');
    for (const [name, data] of Object.entries(${JSON.stringify(generated)})) {
      fs.mkdirSync(require('node:path').dirname(name), { recursive: true });
      fs.writeFileSync(name, data);
    }
  `);
  put('scripts/generate-language-pages.js', '// synthetic translations included above');
  return { cwd, put, run };
}

test('new published translations require manifest review and regenerate static indexes and feeds', t => {
  const { cwd, run, put } = fixture(t);
  for (const name of ['scripts/generate-journal-pages.js', 'scripts/generate-language-pages.js',
    'index.html', 'journal/index.html', 'llms.txt']) put(name, readFileSync(join(root, name)));
  put('scripts/visitor/generate.py', readFileSync(join(root, 'scripts/visitor/generate.py')));
  const articles = JSON.parse(readFileSync(join(root, source))).articles;
  const languages = ['fr', 'nl', 'en', 'de'];
  const story = {
    ...article, date: '2099-01-02', title: 'A new story fr', body: ['Example'], lede: 'A story',
    slugs: Object.fromEntries(languages.map(lang => [lang, 'new-story-' + lang])),
    translations: Object.fromEntries(languages.slice(1).map(lang => [lang, { title: 'A new story ' + lang }])),
  };
  put(source, JSON.stringify({ articles: [...articles, story] }));
  const rejected = run(build);
  assert.notEqual(rejected.status, 0);
  assert.match(rejected.log, /Unapproved or duplicate sitemap URL/);
  const routes = languages.map(lang => (lang === 'fr' ? '/' : '/' + lang + '/') + 'journal/');
  const paths = JSON.parse(readFileSync(join(root, 'workers/public-paths.json')));
  put('workers/public-paths.json', JSON.stringify([...paths, ...routes.map((path, i) => path + 'new-story-' + languages[i] + '/')]));
  const result = run(build);
  assert.equal(result.status, 0, result.log);
  const read = name => readFileSync(join(cwd, 'dist', name), 'utf8');
  for (const [i, path] of routes.entries()) {
    const lang = languages[i];
    const title = 'A new story ' + lang;
    const slug = 'new-story-' + lang;
    const index = read(path + 'index.html');
    assert.ok(index.includes(`href="./${slug}/">${title}</a>`));
    assert.deepEqual([...index.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]),
      [readFileSync(join(root, 'scripts/visitor/entry.js'), 'utf8') +
       readFileSync(join(root, 'scripts/visitor/journal-menu.js'), 'utf8')]);
    assert.equal(JSON.parse(read(path + 'published-articles-2026-05-27.json')).articles[0].title, title);
    const html = read(path + slug + '/index.html');
    assert.ok(html.includes('<h1>' + title + '</h1>'));
    assert.doesNotMatch(html, /is-empty|article-visit/);
    assert.ok(read('sitemap.xml').includes(`${site}${path.slice(1)}</loc>\n    <lastmod>2099-01-02</lastmod>`));
  }
});

const yaml = readFileSync(join(root, workflow), 'utf8');
const ruleset = JSON.parse(readFileSync(join(root, 'main.ruleset.json')));
test('active main rules require current trusted CI with no bypass or second approver', () => {
  assert.equal(ruleset.target, 'branch');
  assert.equal(ruleset.enforcement, 'active');
  assert.deepEqual(ruleset.conditions.ref_name, { include: ['refs/heads/main'], exclude: [] });
  assert.deepEqual(ruleset.bypass_actors, []);
  const rule = type => ruleset.rules.find(r => r.type === type);
  assert.ok(rule('deletion') && rule('non_fast_forward'));
  const pr = rule('pull_request').parameters;
  assert.equal(pr.required_approving_review_count, 0);
  assert.equal(pr.require_last_push_approval, false);
  assert.equal(pr.require_code_owner_review, false);
  assert.equal(pr.required_review_thread_resolution, true);
  const ci = rule('required_status_checks').parameters;
  assert.equal(ci.strict_required_status_checks_policy, true);
  assert.deepEqual(ci.required_status_checks, [{ context: 'Validate public site', integration_id: 15368 }]);
});

test('validation runs read-only on PRs and main without publishing', () => {
  assert.match(yaml, /pull_request:\s+branches: \[main\]\s+push:\s+branches: \[main\]/);
  assert.doesNotMatch(yaml, /workflow_dispatch|: write|secrets\.|pull_request_target|upload-pages|deploy-pages|continue-on-error/);
  const validation = yaml;
  assert.match(validation, /permissions: \{\}/);
  assert.match(validation, /name: Validate public site/);
  assert.ok(validation.includes('run: node --test tests/publish.test.mjs tests/proxy.test.mjs'));
  assert.match(validation, /contents: read/);
  assert.ok(validation.includes('ref: ${{ github.sha }}'));
  assert.match(validation, /persist-credentials: false/);
  assert.match(validation, /node scripts\/build-public\.mjs --verify-origin\s+node scripts\/validate-seo\.js --root dist/);
  for (const [, action] of yaml.matchAll(/uses: (\S+)/g)) assert.match(action, /^actions\/[\w-]+@[0-9a-f]{40}$/);
});

test('public artifact contains the four locales, media, SEO, feeds and generated redirect only', t => {
  const { cwd, run, put } = fixture(t);
  const built = run(build);
  assert.equal(built.status, 0, built.log);
  const dist = join(cwd, 'dist');
  const actual = readdirSync(dist, { recursive: true, withFileTypes: true })
    .filter(entry => entry.isFile()).map(entry => join(entry.parentPath, entry.name).slice(dist.length + 1));
  assert.deepEqual(actual.sort(), [...fullRelease].sort());
  for (const [from, to] of Object.entries(LEGACY_REDIRECTS)) {
    const stub = readFileSync(join(dist, from, 'index.html'), 'utf8');
    assert.ok(stub.includes('content="0;url=' + site + to.slice(1) + '"'));
    assert.ok(files.includes(to.slice(1) + 'index.html'));
  }
  assert.equal(actual.filter(name => name.includes('published-articles-')).length, 4);
  assert.equal(actual.filter(name => name.endsWith('.woff2')).length, 3);
  assert.doesNotMatch(actual.join('\n'), /admin|editor|content\/|workers\/|draft|stale|scripts\/|\.github/);
  const validated = run(seo, '--root', 'dist');
  assert.equal(validated.status, 0, validated.log);
  put('dist/data/beers.json', '{"products":[]}');
  assert.match(run(seo, '--root', 'dist').log, /four current public beer products/);
  assert.match(run(build).log, /absent dist/);
});

test('CI compares the pinned origin against generated public bytes before upload', t => {
  const { cwd, run, put } = fixture(t);
  const local = run(build);
  assert.equal(local.status, 0, local.log);
  const dist = join(cwd, 'dist');
  for (const name of files) put(name, readFileSync(join(dist, name)));
  rmSync(dist, { recursive: true });
  const result = run(build, '--verify-origin');
  assert.equal(result.status, 0, result.log);
  rmSync(dist, { recursive: true });
  put('de/journal/index.html', 'stale version');
  const stale = run(build, '--verify-origin');
  assert.notEqual(stale.status, 0);
  assert.match(stale.log, /Regenerate committed public file before release: de\/journal\/index.html/);
  assert.equal(existsSync(dist), false);
});

for (const [description, change, reason] of [
  ['mixed source', ({ put }) => put(source, JSON.stringify({ articles: [article, { status: 'draft' }] })), /unpublished/],
  ['invalid route', ({ put }) => put(source, JSON.stringify({ articles: [{ ...article, slugs: { nl: '../other' } }] })), /route component/],
  ['non-public localized feed', ({ put }) => put('scripts/generate-language-pages.js',
    `require('node:fs').writeFileSync('nl/journal/published-articles-2026-05-27.json', '{"articles":[{"status":"draft"}]}');`), /unpublished/],
  ['unexpected editor route in release manifest', ({ put }) => {
    const paths = JSON.parse(readFileSync(join(root, 'workers/public-paths.json'), 'utf8'));
    put('workers/public-paths.json', JSON.stringify([...paths, '/admin/']));
  }, /Unapproved release path/],
  ['unlisted stylesheet', ({ put }) => put('llms.txt', '/src/assets/unapproved.css'), /Unlisted asset/],
  ['missing Visit font', ({ put }) => put('src/assets/visit.css', "body{src:url('./fonts/missing.woff2')}"), /Unlisted asset/],
  ['missing asset', ({ cwd }) => rmSync(join(cwd, 'src/assets/favicon.ico')), /favicon\.ico/],
  ['review notes attached to a published story', ({ put }) =>
    put(source, JSON.stringify({articles:[{...article,reviewNote:'for staff'}]})), /Unapproved Journal field/],
  ['draft translation on a public story', ({ put }) =>
    put(source, JSON.stringify({articles:[{...article,translations:{nl:{status:'draft'}}}]})), /Unapproved Journal field/],
  ['unlisted media in a public file', ({ put }) => put('llms.txt', '/src/assets/missing.png'), /Unlisted asset/],
  ['linked asset directory', ({ cwd }) => {
    rmSync(join(cwd, 'src/assets/fonts'), { recursive: true });
    symlinkSync('../../admin', join(cwd, 'src/assets/fonts'));
  }, /Linked file or directory/],
  ['unapproved sitemap entry', ({ put }) => put('scripts/generate-language-pages.js',
    `require('node:fs').appendFileSync('sitemap.xml', '<loc>https://brasseriechateaudurbuy.be/admin/</loc>');`), /Unapproved/],
]) {
  test('fails closed on ' + description, t => {
    const site = fixture(t);
    change(site);
    const result = site.run(build);
    assert.notEqual(result.status, 0);
    assert.match(result.log, reason);
    assert.equal(existsSync(join(site.cwd, 'dist')), false);
    assert.ok(!readdirSync(site.cwd).some(name => name.startsWith('.public-build-')));
  });
}
