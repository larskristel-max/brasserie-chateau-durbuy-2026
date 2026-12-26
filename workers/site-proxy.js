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
  '/src/assets/visit.css',
  '/robots.txt', '/llms.txt', '/sitemap.xml', '/data/beers.json',
  ...['', '/nl', '/en', '/de'].map(prefix => `${prefix}/journal/published-articles-2026-05-27.json`),
  '/src/assets/favicon.ico', '/src/assets/favicon-16.png', '/src/assets/favicon-32.png',
  '/src/assets/apple-touch-icon.png', '/src/assets/logo-crest.png',
  ...['amber', 'blonde', 'bohemian', 'ipa'].map(beer => `/src/assets/beer-label-${beer}.png`),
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

// Fixed against the reviewed static templates, never derived from a response.
// Review template changes before updating hashes. Only the public HTML
// documents receive the Cloudflare Web Analytics allowances. The edge
// appends a version segment to the beacon URL after the Worker responds.
const BEACON = 'https://static.cloudflareinsights.com/beacon.min.js';
const ENQUIRY = 'https://brasserie-reservations.brasseurduchateau.workers.dev/api/order-request';
const LOCKED = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'";
function publicPolicy(path, status) {
  const page = path.replace(/index\.html$/, '');
  if (status !== 200 || !PUBLIC_PAGES.has(page)) return LOCKED;
  const route = page.replace(/^\/(nl|en|de)\//, '/');
  const connect = ['https://' + CANONICAL_HOST + '/cdn-cgi/rum'];
  let script, style;
  if (route === '/') {
    script = '4Jhym9Dh8DCVhmuUjeS6b23BMoVVdufdhIAYhq/X2SY=';
    style = page === '/' ? 'JBbZH/BLmLkWpMUyFkuaDn8fH4z00S3EkJxkS4nKZA4='
      : 'uqfxtALSq8rS1V6FTVTzCT4jlqoLUyCjfV/r59q32FQ=';
    connect.push(ENQUIRY);
  } else if (route === '/journal/') {
    style = 'qz2Hpk3j0s8aZ44sNuhy8QMFDvtOZUiv/e9rmNjp+Bc=';
  } else if (route.startsWith('/journal/')) {
    style = 'AXiJbjfoBNRssA7x96X3rA8O0gpas2D89IRVWSLwHVQ=';
  } else if (route === '/fiche-officielle/') {
    style = '6/sdeEaY930bkN/wACg2RHTCDseGjGpz7BkoLyKlaAk=';
  }
  const hash = digest => "'sha256-" + digest + "'";
  // The enquiry uses fetch. Native form submissions must never put the
  // guest's details into a URL if the page script fails to run.
  return [
    LOCKED, 'script-src ' + (script ? hash(script) + ' ' : '') + BEACON + ' ' + BEACON + '/',
    'style-src ' + (style ? hash(style) : ["/visiter-la-brasserie/","/nl/brouwerij-bezoeken/","/en/visit-the-brewery/","/de/brauerei-besuchen/"].includes(page) ? 'https://brasseriechateaudurbuy.be/src/assets/visit.css' : "'none'"),
    "script-src-attr 'none'", "style-src-attr 'none'",
    "img-src 'self'", "font-src 'self'", 'connect-src ' + connect.join(' '),
    "frame-src 'none'", "object-src 'none'", "worker-src 'none'",
  ].join('; ');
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
