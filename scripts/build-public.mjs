import { execFileSync } from 'node:child_process';
import { constants, copyFileSync, lstatSync, mkdirSync, mkdtempSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { LEGACY_REDIRECTS, publicReleasePaths } from '../workers/site-proxy.js';

const root = resolve(import.meta.dirname, '..');
const source = 'content/journal/articles.json';
const generators = ['scripts/generate-journal-pages.js', 'scripts/generate-language-pages.js'];
const routes = new Set(publicReleasePaths());
const visitPages = ['visiter-la-brasserie', 'nl/brouwerij-bezoeken', 'en/visit-the-brewery', 'de/brauerei-besuchen']
  .map(dir => dir + '/index.html');
const languages = new Set(['fr', 'nl', 'en', 'de']);
// Generators copy article objects into the public JSON feeds. Never carry
// private editor metadata or unreviewed translation fields through by default.
const translatedFields = new Set(['title','lede','body','heroImageAlt','heroImageCaption','tags','sourceLabel','seoTitle']);
const publicFields = new Set([...translatedFields,'id','date','language','availableLanguages','status','author',
  'heroImage','heroImageSmall','heroImageLayout','createdAt','updatedAt','translations','slugs','labelGallery','sourceUrl','slug']);
function checkFields(article, fields) {
  if (!article || typeof article !== 'object' || Array.isArray(article)) throw new Error('Invalid public article');
  for (const [field, value] of Object.entries(article)) {
    if (!fields.has(field)) throw new Error('Unapproved Journal field');
    if (value == null || ['translations','slugs'].includes(field)) continue;
    if (['body','tags','availableLanguages'].includes(field)) {
      if (!Array.isArray(value) || !value.every(t => typeof t === 'string')) throw new Error('Invalid Journal list');
    } else if (typeof value === 'object') throw new Error('Unexpected nested Journal field');
  }
}
const slug = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

// Reject any mixed source before generation and recheck all four public feeds.
function checkArticles(file, knownIds) {
  const { articles } = JSON.parse(readFileSync(file, 'utf8'));
  if (!Array.isArray(articles)) throw new Error('Invalid Journal source or feed');
  const ids = new Set();
  for (const article of articles) {
    if (article?.status !== 'published') throw new Error('Remove unpublished Journal entries before release');
    checkFields(article, publicFields);
    const translations = article.translations ?? {};
    if (typeof translations !== 'object' || Array.isArray(translations)) throw new Error('Invalid translations');
    for (const [lang, text] of Object.entries(translations)) {
      if (!languages.has(lang)) throw new Error('Invalid translation language');
      checkFields(text, translatedFields);
    }
    const { id, slugs = {}, availableLanguages = [] } = article;
    if (ids.has(id) || (knownIds && !knownIds.has(id))) throw new Error('Unexpected or duplicate Journal id');
    ids.add(id);
    if (!slugs || typeof slugs !== 'object' || Array.isArray(slugs) ||
        !Array.isArray(availableLanguages) || (article.language != null && !languages.has(article.language)) ||
        [...availableLanguages, ...Object.keys(slugs)].some(lang => !languages.has(lang)) ||
        [id, article.slug ?? id, ...Object.values(slugs)].some(value =>
          typeof value !== 'string' || value.length > 200 || !slug.test(value))) {
      throw new Error('Invalid Journal route component');
    }
  }
  return ids;
}

// Reject links in every component. The Pages archive action dereferences links.
function safeFile(from, name) {
  let file = from;
  for (const part of name.split('/')) {
    if (!/^[a-zA-Z0-9_-][a-zA-Z0-9._-]*$/.test(part)) throw new Error('Invalid release path');
    file = join(file, part);
    if (lstatSync(file).isSymbolicLink()) throw new Error('Linked file or directory in release path');
  }
  const stat = lstatSync(file);
  if (!stat.isFile() || !stat.size || stat.nlink !== 1) throw new Error('Expected non-empty regular file: ' + name);
  return file;
}

function copyFile(from, to, name, output = name) {
  const file = safeFile(from, name);
  const target = join(to, output);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(file, target, constants.COPYFILE_EXCL);
}

function assertPublicPath(name) {
  // A mistaken edit to the shared manifest must not admit editor or source files.
  const allowed = [
    /^(?:robots\.txt|llms\.txt|sitemap\.xml|data\/beers\.json|fiche-officielle\/index\.html)$/,
    /^(?:(?:de|en|nl)\/)?(?:journal\/(?:[a-z0-9-]+\/)?)?index\.html$/,
    /^(?:(?:de|en|nl)\/)?journal\/published-articles-2026-05-27\.json$/,
    /^src\/assets\/(?:fonts\/[a-z0-9-]+\.woff2|(?:journal\/)?[a-z0-9-]+\.(?:ico|png|jpg|webp))$/,
  ];
  if (!["mentions-legales/index.html", "confidentialite/index.html", "conditions-visites/index.html", "nl/wettelijke-informatie/index.html", "nl/privacy/index.html", "nl/bezoekvoorwaarden/index.html", "en/legal/index.html", "en/privacy/index.html", "en/visit-terms/index.html", "de/impressum/index.html", "de/datenschutz/index.html", "de/besuchsbedingungen/index.html", "src/assets/fonts/open-sans.ttf", "src/assets/fonts/OFL.txt"].includes(name) && !visitPages.includes(name) && name !== 'src/assets/visit.css' && !allowed.some(pattern => pattern.test(name))) throw new Error('Unapproved release path');
}

function checkSitemap(work) {
  const expected = new Set([...routes].filter(name => name.endsWith('/index.html') || name === 'index.html')
    .map(name => 'https://brasseriechateaudurbuy.be/' + name.slice(0, -'index.html'.length)));
  const xml = readFileSync(join(work, 'sitemap.xml'), 'utf8');
  for (const [, url] of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    if (!expected.delete(url)) throw new Error('Unapproved or duplicate sitemap URL');
  }
  if (expected.size) throw new Error('Sitemap does not cover all approved pages');
}

// Pages needs HTML stubs where the proxy issues 301s. Use an absolute public
// URL so the legacy links also work under the github.io repository prefix.
function redirectStub(out, name) {
  const target = LEGACY_REDIRECTS['/' + name.slice(0, -'index.html'.length)];
  if (!/^\/(?:(?:en|nl|de)\/)?journal\/[a-z0-9-]+\/$/.test(target) ||
      !routes.has(target.slice(1) + 'index.html')) throw new Error('Unapproved redirect target');
  const url = 'https://brasseriechateaudurbuy.be' + target;
  const file = join(out, name);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, `<!doctype html><meta charset="utf-8"><title>Journal</title>
<meta name="robots" content="noindex"><link rel="canonical" href="${url}">
<meta http-equiv="refresh" content="0;url=${url}"><a href="${url}">Journal</a>
`, { flag: 'wx' });
}

function build() {
  const dist = join(root, 'dist');
  if (lstatSync(dist, { throwIfNoEntry: false })) throw new Error('Build requires an absent dist directory');
  const scratch = mkdtempSync(join(root, '.public-build-'));
  const work = join(scratch, 'work');
  const out = join(scratch, 'out');
  try {
    // Rebuild without pre-existing localized pages, stale feeds or old redirects.
    const inputs = ["generate.py", "share.py", "visitor.py", "promotion.json", "arrival.json", "terms.json", "notices.json", "alcohol.json", "entry.js", "price-copy.json", "review.css", "ux_home.css", "ux_home.py", "ux_journal.css", "ux_journal.py", "ux_shops.css", "ux_shops.py", "ux_type.css", "ux_type.py", "enquiry-language.js", "journal-menu.js", "ux_visit.css", "ux_visit.py"];
    for (const name of [source, ...generators, 'data/beers.json', 'llms.txt', 'robots.txt',
      ...inputs.map(name => 'scripts/visitor/' + name)]) copyFile(root, work, name);
    for (const name of ['index.html', 'journal/index.html', 'fiche-officielle/index.html', ...visitPages]) {
      copyFile(root, work, 'scripts/visitor/templates/' + name, name);
    }
    const ids = checkArticles(join(work, source));
    for (const script of generators) {
      execFileSync(process.execPath, [script], { cwd: work, stdio: 'inherit' });
    }
    execFileSync('python3', ['-B', 'scripts/visitor/generate.py'], { cwd: work, stdio: 'inherit' });
    for (const name of publicReleasePaths({ includeRedirects: true })) {
      assertPublicPath(name);
      if (!routes.has(name)) {
        redirectStub(out, name);
        continue;
      }
      copyFile(name.startsWith('src/assets/') ? root : work, out, name);
      if (name.includes('journal/published-articles-')) checkArticles(join(out, name), ids);
    }
    checkSitemap(out);
    // SEO validation checks attributes, but cannot ensure every local image
    // or font is actually included in the release and the proxy allowlist.
    for (const name of routes) {
      if (name.startsWith('src/assets/') && name !== 'src/assets/visit.css') continue;
      const text = readFileSync(join(out, name), 'utf8');
      if (name.endsWith('.css')) {
        for (const [, asset] of text.matchAll(/url\(\s*['"]?([^'"\s)]+)/gi)) {
          const file = new URL(asset, 'https://brasseriechateaudurbuy.be/' + name);
          if (file.origin !== 'https://brasseriechateaudurbuy.be' || !routes.has(file.pathname.slice(1))) {
            throw new Error('Unlisted asset referenced by ' + name);
          }
        }
      }
      for (const [asset] of text.matchAll(/\bsrc\/assets\/[\w./-]+\.(?:webp|png|jpe?g|ico|woff2?|ttf|svg|avif|gif|css)\b/gi)) {
        if (!routes.has(asset)) throw new Error('Unlisted asset referenced by ' + name);
      }
    }
    // The pinned Worker origin reads committed files, not the Pages artifact.
    // It handles redirects itself, so only compare the shared release paths.
    if (process.argv.includes('--verify-origin')) {
      for (const name of routes) {
        if (!readFileSync(safeFile(root, name)).equals(readFileSync(join(out, name)))) {
          throw new Error('Regenerate committed public file before release: ' + name);
        }
      }
    }
    renameSync(out, dist);
  } finally {
    rmSync(scratch, { recursive: true, force: true });
  }
}

build();
