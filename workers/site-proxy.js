import pagePaths from './public-paths.json' with { type: 'json' };

const GITHUB_RAW_BASE =
  'https://raw.githubusercontent.com/larskristel-max/brasserie-chateau-durbuy-2026';
const CANONICAL_HOST = 'brasseriechateaudurbuy.be';
// This fixed bookmark is separate from the public artifact. Never forward a
// query, fragment, referrer, cookie or the retired admin page to the editor.
const BOOKMARKS = new Set(['/admin', '/admin/', '/admin/index.html']);
const BOOKMARK_SCRIPT = `try { localStorage.removeItem("brewery-journal-session"); } catch {}
location.replace("https://editor.brasseriechateaudurbuy.be/");`;
const BOOKMARK_HASH = "'sha256-LHqeZP95hWs+tqQ759PAgPcYTveuZz5mGVzBOdO/3ew='";
function editorBookmark() {
  return new Response(`<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Carnet du brasseur</title><script>${BOOKMARK_SCRIPT}</script>
<a href="https://editor.brasseriechateaudurbuy.be/" rel="noreferrer">Ouvrir le carnet privé du brasseur</a></html>`, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow, noarchive',
      'Content-Security-Policy': `default-src 'none'; script-src ${BOOKMARK_HASH}; frame-ancestors 'none'; base-uri 'none'; form-action 'none'`,
      'Referrer-Policy': 'no-referrer',
    },
  });
}
export const LEGACY_REDIRECTS = {
  "/journal/not-everything-fits-on-a-warning-2026-07-02/": "/en/journal/not-everything-fits-on-a-warning-2026-07-02/",
  "/journal/chateau-beers-launched-2026-07-30/": "/en/journal/chateau-beers-launched-2026-07-30/",
  "/journal/marckloff-and-us-2026-05-19/": "/en/journal/marckloff-and-us-2026-05-19/",
  "/journal/hops-and-us-2026-06-03/": "/en/journal/hops-and-us-2026-06-03/",
  "/journal/a-beer-from-here-2026-05-17/": "/en/journal/a-beer-from-here-2026-05-17/",
  "/nl/journal/lancement-gamme-chateau-durbuy-2026-07-30/": "/nl/journal/lancering-bieren-chateau-durbuy-2026-07-30/",
  "/en/journal/lancement-gamme-chateau-durbuy-2026-07-30/": "/en/journal/chateau-beers-launched-2026-07-30/",
  "/de/journal/lancement-gamme-chateau-durbuy-2026-07-30/": "/de/journal/biere-des-schlosses-lanciert-2026-07-30/",
  "/journal/niet-alles-past-op-een-waarschuwing-2026-07-02/": "/nl/journal/niet-alles-past-op-een-waarschuwing-2026-07-02/",
  "/nl/journal/tout-ne-tient-pas-dans-un-avertissement-2026-07-02/": "/nl/journal/niet-alles-past-op-een-waarschuwing-2026-07-02/",
  "/en/journal/niet-alles-past-op-een-waarschuwing-2026-07-02/": "/en/journal/not-everything-fits-on-a-warning-2026-07-02/",
  "/en/journal/tout-ne-tient-pas-dans-un-avertissement-2026-07-02/": "/en/journal/not-everything-fits-on-a-warning-2026-07-02/",
  "/de/journal/niet-alles-past-op-een-waarschuwing-2026-07-02/": "/de/journal/nicht-alles-passt-in-einen-warnhinweis-2026-07-02/",
  "/de/journal/tout-ne-tient-pas-dans-un-avertissement-2026-07-02/": "/de/journal/nicht-alles-passt-in-einen-warnhinweis-2026-07-02/",
  "/nl/journal/le-houblon-et-nous-2026-06-03/": "/nl/journal/hop-en-wij-2026-06-03/",
  "/en/journal/le-houblon-et-nous-2026-06-03/": "/en/journal/hops-and-us-2026-06-03/",
  "/de/journal/le-houblon-et-nous-2026-06-03/": "/de/journal/der-hopfen-und-wir-2026-06-03/",
  "/nl/journal/quand-le-grain-manque-2026-05-26/": "/nl/journal/wanneer-graan-schaars-wordt-2026-05-26/",
  "/en/journal/quand-le-grain-manque-2026-05-26/": "/en/journal/when-grain-is-scarce-2026-05-26/",
  "/de/journal/quand-le-grain-manque-2026-05-26/": "/de/journal/wenn-das-getreide-knapp-wird-2026-05-26/",
  "/nl/journal/avant-letiquette-finale-2026-05-20/": "/nl/journal/nog-voor-het-definitieve-etiket-2026-05-20/",
  "/en/journal/avant-letiquette-finale-2026-05-20/": "/en/journal/before-the-label-is-final-2026-05-20/",
  "/de/journal/avant-letiquette-finale-2026-05-20/": "/de/journal/bevor-das-etikett-endgueltig-ist-2026-05-20/",
  "/nl/journal/une-biere-dici-2026-05-17/": "/nl/journal/een-bier-van-hier-2026-05-17/",
  "/en/journal/une-biere-dici-2026-05-17/": "/en/journal/a-beer-from-here-2026-05-17/",
  "/de/journal/une-biere-dici-2026-05-17/": "/de/journal/ein-bier-von-hier-2026-05-17/",
  "/nl/journal/les-anciennes-ecuries-2026-05-18/": "/nl/journal/de-voormalige-stallen-2026-05-18/",
  "/en/journal/les-anciennes-ecuries-2026-05-18/": "/en/journal/the-former-stables-2026-05-18/",
  "/journal/the-former-stables-2026-05-18/": "/en/journal/the-former-stables-2026-05-18/",
  "/de/journal/les-anciennes-ecuries-2026-05-18/": "/de/journal/die-frueheren-stallungen-2026-05-18/",
  "/nl/journal/marckloff-et-nous-2026-05-19/": "/nl/journal/marckloff-en-wij-2026-05-19/",
  "/en/journal/marckloff-et-nous-2026-05-19/": "/en/journal/marckloff-and-us-2026-05-19/",
  "/de/journal/marckloff-et-nous-2026-05-19/": "/de/journal/marckloff-und-wir-2026-05-19/",
  "/journal/het-regent-weer-2026-08-18/": "/nl/journal/het-regent-weer-2026-08-18/",
  "/journal/lancering-bieren-chateau-durbuy-2026-07-30/": "/nl/journal/lancering-bieren-chateau-durbuy-2026-07-30/",
  "/journal/hop-en-wij-2026-06-03/": "/nl/journal/hop-en-wij-2026-06-03/",
  "/journal/wanneer-graan-schaars-wordt-2026-05-26/": "/nl/journal/wanneer-graan-schaars-wordt-2026-05-26/",
  "/journal/nog-voor-het-definitieve-etiket-2026-05-20/": "/nl/journal/nog-voor-het-definitieve-etiket-2026-05-20/",
  "/journal/marckloff-en-wij-2026-05-19/": "/nl/journal/marckloff-en-wij-2026-05-19/",
  "/journal/de-voormalige-stallen-2026-05-18/": "/nl/journal/de-voormalige-stallen-2026-05-18/",
  "/journal/een-bier-van-hier-2026-05-17/": "/nl/journal/een-bier-van-hier-2026-05-17/",
  "/journal/its-raining-again-2026-08-18/": "/en/journal/its-raining-again-2026-08-18/",
  "/journal/when-grain-is-scarce-2026-05-26/": "/en/journal/when-grain-is-scarce-2026-05-26/",
  "/journal/before-the-label-is-final-2026-05-20/": "/en/journal/before-the-label-is-final-2026-05-20/",
  "/journal/es-regnet-wieder-2026-08-18/": "/de/journal/es-regnet-wieder-2026-08-18/",
  "/journal/biere-des-schlosses-lanciert-2026-07-30/": "/de/journal/biere-des-schlosses-lanciert-2026-07-30/",
  "/journal/nicht-alles-passt-in-einen-warnhinweis-2026-07-02/": "/de/journal/nicht-alles-passt-in-einen-warnhinweis-2026-07-02/",
  "/journal/der-hopfen-und-wir-2026-06-03/": "/de/journal/der-hopfen-und-wir-2026-06-03/",
  "/journal/wenn-das-getreide-knapp-wird-2026-05-26/": "/de/journal/wenn-das-getreide-knapp-wird-2026-05-26/",
  "/journal/bevor-das-etikett-endgueltig-ist-2026-05-20/": "/de/journal/bevor-das-etikett-endgueltig-ist-2026-05-20/",
  "/journal/marckloff-und-wir-2026-05-19/": "/de/journal/marckloff-und-wir-2026-05-19/",
  "/journal/die-frueheren-stallungen-2026-05-18/": "/de/journal/die-frueheren-stallungen-2026-05-18/",
  "/journal/ein-bier-von-hier-2026-05-17/": "/de/journal/ein-bier-von-hier-2026-05-17/"
};

// Keep the allowlist aligned with the reviewed public artifact. Never fall
// through to the raw tree for guessed files, editor data or new page families.
const PUBLIC_PAGES = new Set(pagePaths);
const PUBLIC_FILES = new Set([
  '/src/assets/fonts/open-sans.ttf',
  '/src/assets/fonts/OFL.txt',
  '/src/assets/visit.css',
  '/robots.txt', '/llms.txt', '/sitemap.xml', '/data/beers.json',
  ...['', '/nl', '/en', '/de'].map(prefix => `${prefix}/journal/published-articles-2026-05-27.json`),
  '/src/assets/favicon.ico', '/src/assets/favicon-16.png', '/src/assets/favicon-32.png',
  '/src/assets/apple-touch-icon.png', '/src/assets/logo-crest.png',
  ...['amber', 'blonde', 'bohemian', 'ipa'].flatMap(beer =>
    ['', '-112w', '-192w', '-288w'].map(size =>
      `/src/assets/beer-label-${beer}${size}${size ? '.webp' : '.png'}`)),
  '/src/assets/fonts/cormorant-garamond-latin-normal.woff2',
  '/src/assets/fonts/cormorant-garamond-latin-italic.woff2',
  '/src/assets/fonts/inter-latin-normal.woff2',
  '/src/assets/journal-rain-blonde-moody-720w.webp',
  '/src/assets/journal-rain-blonde-moody-1280w.webp',
]);
for (const [image, widths] of Object.entries({
  'hero-chateau': [720, 1280, 2560],
  'lieu-domaine': [720, 1024],
  'brasserie-production': [720, 1920],
  'bieres-bouteilles': [720, 1280],
  'visite-gate': [720, 1024],
  'jardins-visites': [720, 1024],
})) {
  for (const width of widths) {
    PUBLIC_FILES.add(`/src/assets/${image}-${width}w.webp`);
    PUBLIC_FILES.add(`/src/assets/${image}-${width}w.jpg`);
  }
}

const CONTENT_TYPES = {
  css: 'text/css; charset=utf-8',
  html: 'text/html; charset=utf-8',
  ico: 'image/x-icon',
  jpg: 'image/jpeg',
  json: 'application/json; charset=utf-8',
  png: 'image/png',
  txt: 'text/plain; charset=utf-8',
  webp: 'image/webp',
  ttf: 'font/ttf',
  woff2: 'font/woff2',
  xml: 'application/xml; charset=utf-8',
};

// Pages needs static redirect stubs. The Worker issues those redirects itself.
export function publicReleasePaths({ includeRedirects = false } = {}) {
  const pages = [...PUBLIC_PAGES];
  if (includeRedirects) pages.push(...Object.keys(LEGACY_REDIRECTS));
  return [...PUBLIC_FILES, ...pages.map(path => `${path}index.html`)].map(path => path.slice(1));
}

function errorResponse(status, message, headers = {}) {
  return new Response(message, { status, headers: { ...headers, 'Cache-Control': 'no-store' } });
}

async function serve(request, url, env) {
  if (!['GET', 'HEAD'].includes(request.method)) {
    return errorResponse(405, 'Method not allowed', { Allow: 'GET, HEAD' });
  }

  const path = url.pathname;
  if (BOOKMARKS.has(path)) {
    if (![CANONICAL_HOST, 'www.' + CANONICAL_HOST].includes(url.host)) return errorResponse(404, 'Not found');
    if (url.protocol !== 'https:') return Response.redirect('https://' + CANONICAL_HOST + '/admin/', 302);
    return editorBookmark();
  }
  let asset = path;
  let canonicalPath = path;
  if (!PUBLIC_FILES.has(path)) {
    const page = path.endsWith('/index.html') ? path.slice(0, -'index.html'.length) : path;
    const directory = page.endsWith('/') ? page : `${page}/`;
    const target = LEGACY_REDIRECTS[directory] || directory;
    if (!PUBLIC_PAGES.has(target)) return errorResponse(404, 'Not found');
    asset = `${target}index.html`;
    if (path !== asset) canonicalPath = target;
  }
  if (url.protocol !== 'https:' || url.host !== CANONICAL_HOST || canonicalPath !== path) {
    return Response.redirect(`https://${CANONICAL_HOST}${canonicalPath}${url.search}`, 301);
  }

  // Set only to a reviewed, public, static release commit. No branch fallback.
  const sha = env?.PUBLIC_RELEASE_SHA;
  if (typeof sha !== 'string' || !/^[0-9a-f]{40}$/.test(sha) || /^0+$/.test(sha)) {
    return errorResponse(503, 'Site unavailable');
  }

  let upstream;
  try {
    upstream = await fetch(`${GITHUB_RAW_BASE}/${sha}${asset}`, {
      method: request.method,
      redirect: 'manual',
      headers: { 'User-Agent': 'brasserie-chateau-durbuy-site-proxy' },
      cf: { cacheEverything: true, cacheTtlByStatus: { '200': 300, '300-599': -1 } },
    });
  } catch {
    return errorResponse(502, 'Site unavailable');
  }
  if (upstream.status === 404) return errorResponse(404, 'Not found');
  if (upstream.status !== 200) return errorResponse(502, 'Site unavailable');

  return new Response(upstream.body, {
    headers: {
      'Cache-Control': 'public, max-age=120, s-maxage=300',
      'Content-Type': CONTENT_TYPES[asset.split('.').pop()],
    },
  });
}

// Allow only hashes from the reviewed build, independent of upstream bytes.
const LOCKED = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
const FIXED_POLICIES = [
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'none'; style-src 'sha256-cu/Ws4RAENRg4y8ZC0wuedB94tsZzS6HtfBPbka1E+g='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-O3MXSqr/LAOG3UNNTZG2W/3arb4pl5rLwU9uPnaNZP0='; style-src 'sha256-+8J+qzxyhz+rDhCfdb8sEDToasxzG/bIltn+UFO7k0c=' https://brasseriechateaudurbuy.be/src/assets/visit.css; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-WjWnUEJZTWJxiWRUvN6LOq9GAe79CPkriUAm7C043/w='; style-src 'sha256-a+bsY2QfVNGHoUUyJ9Cf0ajz//3mPBRONRabjbUYQjw=' 'sha256-3SN/tgTDAC0FlCyV5cyJn3Sekv1S3KY15MDZLR/e55k='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-OQzR/Vm/a1QAltPSX7Sp5INVoslBRNeXaMecj+BbLrg=' 'sha256-O3MXSqr/LAOG3UNNTZG2W/3arb4pl5rLwU9uPnaNZP0='; style-src 'sha256-nIbJpu5w4jW2rUDXQnEmvml0r7kxRHZEUwE50vqltNA=' 'sha256-ueH1TwgfiJFr2JpE32Wh3nbJgeNA4LiJU5en5Ro48CY='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'none'; style-src 'sha256-AXiJbjfoBNRssA7x96X3rA8O0gpas2D89IRVWSLwHVQ=' 'sha256-7z0SwjOHjh8F+hDMoHVBUyvXDTM7zdDXvRzDdLcVDOU='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-O3MXSqr/LAOG3UNNTZG2W/3arb4pl5rLwU9uPnaNZP0='; style-src 'sha256-AXiJbjfoBNRssA7x96X3rA8O0gpas2D89IRVWSLwHVQ=' 'sha256-7hNys0v7o1PbwkVhCkYXyutAHps2TUGzp0MCpucd8gE='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-Q/OmTPuy9EXSbWkiLWwjIpPCtB8D5JEyPC9tynTRxx8='; style-src 'sha256-qz2Hpk3j0s8aZ44sNuhy8QMFDvtOZUiv/e9rmNjp+Bc=' 'sha256-rivvh9yVJZJm+xqupAw3x1U7hkqMhW5Hm6a3P2F/mlE='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-hHxbis58MdG+XWmTwlWeEfhp0icgusg1aniwr1C5elI=' 'sha256-O3MXSqr/LAOG3UNNTZG2W/3arb4pl5rLwU9uPnaNZP0='; style-src 'sha256-nIbJpu5w4jW2rUDXQnEmvml0r7kxRHZEUwE50vqltNA=' 'sha256-ueH1TwgfiJFr2JpE32Wh3nbJgeNA4LiJU5en5Ro48CY='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-5IfcMs/FBNrAevpkvwJVmZ8TpMvDWU5nArV+ZYLlc2s='; style-src 'sha256-a+bsY2QfVNGHoUUyJ9Cf0ajz//3mPBRONRabjbUYQjw=' 'sha256-3SN/tgTDAC0FlCyV5cyJn3Sekv1S3KY15MDZLR/e55k='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'none'; style-src 'sha256-6/sdeEaY930bkN/wACg2RHTCDseGjGpz7BkoLyKlaAk=' 'sha256-lcO9nKJYsZyc1rw85139yF15Ot/DCDRgmmfhMckOeSU='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src 'none'; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-P8pGYASi7sK2Jrbpdan+BfDliuMwCr3r9kzYXkDElzY=' 'sha256-O3MXSqr/LAOG3UNNTZG2W/3arb4pl5rLwU9uPnaNZP0='; style-src 'sha256-QAS3Xj/bILfzgbrjPR6djUhN7+8gN3xRJMNFriKIkS4=' 'sha256-ueH1TwgfiJFr2JpE32Wh3nbJgeNA4LiJU5en5Ro48CY='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-PLJ2h9AOlJs/zjQRWjChND6n5qQtM/vde2ppkGTRP9o='; style-src 'sha256-a+bsY2QfVNGHoUUyJ9Cf0ajz//3mPBRONRabjbUYQjw=' 'sha256-3SN/tgTDAC0FlCyV5cyJn3Sekv1S3KY15MDZLR/e55k='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-q9WS7nov2aPmXk0YVaKUzho05q5y0vshxEpJFaKDLt8=' 'sha256-O3MXSqr/LAOG3UNNTZG2W/3arb4pl5rLwU9uPnaNZP0='; style-src 'sha256-nIbJpu5w4jW2rUDXQnEmvml0r7kxRHZEUwE50vqltNA=' 'sha256-ueH1TwgfiJFr2JpE32Wh3nbJgeNA4LiJU5en5Ro48CY='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request; frame-src 'none'; object-src 'none'; worker-src 'none'",
  "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; script-src 'sha256-x31bWiB7Q/uw1wMWgHqPxIjA5XeGn8lTHYyiRUbK0B8='; style-src 'sha256-a+bsY2QfVNGHoUUyJ9Cf0ajz//3mPBRONRabjbUYQjw=' 'sha256-3SN/tgTDAC0FlCyV5cyJn3Sekv1S3KY15MDZLR/e55k='; script-src-attr 'none'; style-src-attr 'none'; img-src 'self'; font-src 'self'; connect-src https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request; frame-src 'none'; object-src 'none'; worker-src 'none'"
];
const INDEX = {
  "/conditions-visites/": 0,
  "/confidentialite/": 0,
  "/de/besuchsbedingungen/": 0,
  "/de/brauerei-besuchen/": 1,
  "/de/datenschutz/": 0,
  "/de/impressum/": 2,
  "/de/": 3,
  "/de/journal/bevor-das-etikett-endgueltig-ist-2026-05-20/": 4,
  "/de/journal/biere-des-schlosses-lanciert-2026-07-30/": 5,
  "/de/journal/der-hopfen-und-wir-2026-06-03/": 4,
  "/de/journal/die-frueheren-stallungen-2026-05-18/": 4,
  "/de/journal/ein-bier-von-hier-2026-05-17/": 5,
  "/de/journal/es-regnet-wieder-2026-08-18/": 5,
  "/de/journal/": 6,
  "/de/journal/marckloff-und-wir-2026-05-19/": 4,
  "/de/journal/nicht-alles-passt-in-einen-warnhinweis-2026-07-02/": 5,
  "/de/journal/wenn-das-getreide-knapp-wird-2026-05-26/": 4,
  "/en/": 7,
  "/en/journal/a-beer-from-here-2026-05-17/": 5,
  "/en/journal/before-the-label-is-final-2026-05-20/": 4,
  "/en/journal/chateau-beers-launched-2026-07-30/": 5,
  "/en/journal/hops-and-us-2026-06-03/": 4,
  "/en/journal/": 6,
  "/en/journal/its-raining-again-2026-08-18/": 5,
  "/en/journal/marckloff-and-us-2026-05-19/": 4,
  "/en/journal/not-everything-fits-on-a-warning-2026-07-02/": 5,
  "/en/journal/the-former-stables-2026-05-18/": 4,
  "/en/journal/when-grain-is-scarce-2026-05-26/": 4,
  "/en/legal/": 8,
  "/en/privacy/": 0,
  "/en/visit-terms/": 0,
  "/en/visit-the-brewery/": 1,
  "/fiche-officielle/": 9,
  "/": 10,
  "/journal/avant-letiquette-finale-2026-05-20/": 4,
  "/journal/il-pleut-de-nouveau-2026-08-18/": 5,
  "/journal/": 6,
  "/journal/lancement-gamme-chateau-durbuy-2026-07-30/": 5,
  "/journal/le-houblon-et-nous-2026-06-03/": 4,
  "/journal/les-anciennes-ecuries-2026-05-18/": 4,
  "/journal/marckloff-et-nous-2026-05-19/": 4,
  "/journal/quand-le-grain-manque-2026-05-26/": 4,
  "/journal/tout-ne-tient-pas-dans-un-avertissement-2026-07-02/": 5,
  "/journal/une-biere-dici-2026-05-17/": 5,
  "/mentions-legales/": 11,
  "/nl/bezoekvoorwaarden/": 0,
  "/nl/brouwerij-bezoeken/": 1,
  "/nl/": 12,
  "/nl/journal/de-voormalige-stallen-2026-05-18/": 4,
  "/nl/journal/een-bier-van-hier-2026-05-17/": 5,
  "/nl/journal/het-regent-weer-2026-08-18/": 5,
  "/nl/journal/hop-en-wij-2026-06-03/": 4,
  "/nl/journal/": 6,
  "/nl/journal/lancering-bieren-chateau-durbuy-2026-07-30/": 5,
  "/nl/journal/marckloff-en-wij-2026-05-19/": 4,
  "/nl/journal/niet-alles-past-op-een-waarschuwing-2026-07-02/": 5,
  "/nl/journal/nog-voor-het-definitieve-etiket-2026-05-20/": 4,
  "/nl/journal/wanneer-graan-schaars-wordt-2026-05-26/": 4,
  "/nl/privacy/": 0,
  "/nl/wettelijke-informatie/": 13,
  "/visiter-la-brasserie/": 1
};
function publicPolicy(path, status) {
  const page = path.replace(/index[.]html$/, '');
  if (status !== 200 || !PUBLIC_PAGES.has(page)) return LOCKED;
  return FIXED_POLICIES[INDEX[page]] || LOCKED;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const secure = url.protocol === 'https:';
    const response = await serve(request, url, env);
    // Redirect headers can be immutable. Apply the same policy to every status.
    const headers = new Headers(response.headers);
    const bookmark = BOOKMARKS.has(url.pathname) && response.status === 200;
    if (!bookmark) headers.set('Content-Security-Policy', publicPolicy(url.pathname, response.status));
    headers.set('X-Frame-Options', 'DENY');
    headers.set('X-Content-Type-Options', 'nosniff');
    if (!bookmark) headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
    headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(), usb=()');
    // Seven days per public hostname. No preload or inherited subdomain policy.
    if (secure && [CANONICAL_HOST, 'www.' + CANONICAL_HOST].includes(url.host)) {
      headers.set('Strict-Transport-Security', 'max-age=604800');
    }
    return new Response(request.method === 'HEAD' ? null : response.body, {
      status: response.status, headers,
    });
  },
};
