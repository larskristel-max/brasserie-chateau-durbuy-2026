const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..');
const SITE = 'https://brasseriechateaudurbuy.be';
const BRAND = 'Brasserie du Château de Durbuy';
const FICHE_URL = `${SITE}/fiche-officielle/`;
const PUBLIC_FEED_FILE = 'published-articles-2026-05-27.json';
const FEED_START = '<!-- generated-journal-feed:start -->';
const FEED_END = '<!-- generated-journal-feed:end -->';
const JSONLD_START = '<!-- generated-journal-jsonld:start -->';
const JSONLD_END = '<!-- generated-journal-jsonld:end -->';
const SIGNATURE = `Lars — ${BRAND}`;
const JOURNAL_IMAGE = `${SITE}/src/assets/hero-chateau-1280w.jpg`;
const HOME_LASTMOD = '2026-12-26';
const VISIT_LASTMOD = '2026-12-26';
const STABLES_ARTICLE = 'les-anciennes-ecuries-2026-05-18';
const FICHE_LASTMOD = '2026-08-27';

const LOCALES = {
  fr: {
    prefix: '',
    html: 'fr',
    hreflang: 'fr-BE',
    ogLocale: 'fr_BE',
    title: `Brasserie à Durbuy | Bières du Château et visites`,
    description: `Découvrez la Brasserie du Château de Durbuy, ses bières brassées en petites séries, ses points de vente locaux et les visites de groupe sur demande.`,
    imageAlt: `Le domaine du Château de Durbuy au bord de l'Ourthe.`,
    journalTitle: `Carnet de la ${BRAND}`,
    journalDescription: `Le carnet de la ${BRAND} : récits sur les bières, le brassage à Durbuy, le château et son histoire.`,
    journalChapter: '— Carnet du brasseur —',
    journalHeading: 'Le journal du domaine',
    journalLede: "Notes, observations et fragments d'une saison brassicole. Tenu au domaine.",
    backJournal: 'Retour au carnet',
    home: 'Accueil',
    related: 'Dans le carnet',
    newer: 'Note précédente',
    older: 'Note suivante',
    dateLocale: 'fr-FR',
  },
  nl: {
    prefix: 'nl',
    html: 'nl',
    hreflang: 'nl-BE',
    ogLocale: 'nl_BE',
    title: `Brasserie du Château de Durbuy | Microbrouwerij in Durbuy`,
    description: `Brasserie du Château de Durbuy is een microbrouwerij op het kasteeldomein in Durbuy. Ontdek onze bieren, verkooppunten en groepsbezoeken op afspraak.`,
    imageAlt: `Het domein van Château de Durbuy aan de Ourthe.`,
    journalTitle: `Brouwerijjournaal | ${BRAND}`,
    journalDescription: `Het journaal van ${BRAND}, met verhalen over de bieren, brouwen in Durbuy, het kasteel en zijn geschiedenis.`,
    journalChapter: '— Journaal van het landgoed —',
    journalHeading: 'Journaal van het landgoed',
    journalLede: 'Aantekeningen, waarnemingen en fragmenten uit een brouwseizoen, bijgehouden op het landgoed.',
    backJournal: 'Terug naar het journaal',
    home: 'Startpagina',
    related: 'In het journaal',
    newer: 'Vorige bijdrage',
    older: 'Volgende bijdrage',
    dateLocale: 'nl-BE',
    returnToPage: "Terug naar de pagina",
    feed: "Gepubliceerde artikelen",
    country: "België",
    back: "Terug naar de startpagina",
    articleNav: "Navigatie in het brouwerijjournaal",
    articlePager: "Vorige en volgende artikelen",
    articleRelated: "Gerelateerde artikelen",
    labels: {
      "Brasserie du Château de Durbuy — accueil": "Brasserie du Château de Durbuy — startpagina",
      "Navigation principale": "Hoofdnavigatie",
      "Choix de langue": "Taalkeuze",
      "Navigation mobile": "Mobiele navigatie",
      "Le Château de Durbuy au lever du jour, reflété dans l'Ourthe": "Het kasteel van Durbuy weerspiegeld in de Ourthe bij zonsopgang",
      "Pierres anciennes, pavés et dépendances du domaine du Château de Durbuy au crépuscule": "Oude stenen muren en kasseien op het kasteeldomein in Durbuy bij schemering",
      "Cuves de cuivre et installations de brassage dans la brasserie du domaine, vapeurs en suspension": "Koperen brouwketels en stoom in de brouwerij",
      "Les quatre bières de la Brasserie du Château de Durbuy": "De vier bieren van Brasserie du Château de Durbuy",
      "Étiquette Blonde du Château de la Brasserie du Château de Durbuy": "Etiket van Blonde du Château",
      "Étiquette Bohemian Pilsner de la Brasserie du Château de Durbuy": "Etiket van Bohemian Pilsner",
      "Étiquette Amber Ale de la Brasserie du Château de Durbuy": "Etiket van Amber Ale",
      "Étiquette IPA de la Brasserie du Château de Durbuy": "Etiket van IPA",
      "Dernières notes du carnet": "Recente berichten",
      "Points de vente locaux": "Lokale verkooppunten",
      "Portail du domaine du Château de Durbuy au crépuscule": "Poort van het kasteeldomein in Durbuy bij schemering"
    },
    structured: {
      publicAccessName: 'Publieke toegang',
      breweryLocationName: 'Locatie van de brouwerij',
    },
  },
  en: {
    prefix: 'en',
    html: 'en',
    hreflang: 'en',
    ogLocale: 'en_GB',
    title: `Brasserie du Château de Durbuy | Microbrewery in Durbuy`,
    description: `Brasserie du Château de Durbuy is a microbrewery on the château grounds in Durbuy. Discover our beers, local stockists and group visits by appointment.`,
    imageAlt: `The Château de Durbuy estate beside the Ourthe.`,
    journalTitle: `Durbuy Brewery Journal | ${BRAND}`,
    journalDescription: `The journal of ${BRAND}: stories about its beers, brewing in Durbuy, the château and its brewing history.`,
    journalChapter: '— Estate Journal —',
    journalHeading: 'The Estate Journal',
    journalLede: 'Notes, observations, and fragments from a brewing season, kept at the estate.',
    backJournal: 'Back to the journal',
    home: 'Home',
    related: 'In the journal',
    newer: 'Previous note',
    older: 'Next note',
    dateLocale: 'en-GB',
    returnToPage: "Back to the page",
    feed: "Published articles",
    country: "Belgium",
    back: "Back to the estate",
    articleNav: "Journal navigation",
    articlePager: "Previous and next articles",
    articleRelated: "Related articles",
    labels: {
      "Brasserie du Château de Durbuy — accueil": "Brasserie du Château de Durbuy — home",
      "Navigation principale": "Main navigation",
      "Choix de langue": "Language",
      "Navigation mobile": "Mobile navigation",
      "Le Château de Durbuy au lever du jour, reflété dans l'Ourthe": "Château de Durbuy reflected in the Ourthe at dawn",
      "Pierres anciennes, pavés et dépendances du domaine du Château de Durbuy au crépuscule": "Old stone walls and cobbles on the château grounds in Durbuy at dusk",
      "Cuves de cuivre et installations de brassage dans la brasserie du domaine, vapeurs en suspension": "Steam rising from copper brewing vessels in the brewery",
      "Les quatre bières de la Brasserie du Château de Durbuy": "The four beers of Brasserie du Château de Durbuy",
      "Étiquette Blonde du Château de la Brasserie du Château de Durbuy": "Blonde du Château label",
      "Étiquette Bohemian Pilsner de la Brasserie du Château de Durbuy": "Bohemian Pilsner label",
      "Étiquette Amber Ale de la Brasserie du Château de Durbuy": "Amber Ale label",
      "Étiquette IPA de la Brasserie du Château de Durbuy": "IPA label",
      "Dernières notes du carnet": "Latest journal entries",
      "Points de vente locaux": "Local stockists",
      "Portail du domaine du Château de Durbuy au crépuscule": "Gate on the château grounds in Durbuy at dusk"
    },
    structured: {
      publicAccessName: 'Public access',
      breweryLocationName: 'Brewery location',
    },
  },
  de: {
    prefix: 'de',
    html: 'de',
    hreflang: 'de',
    ogLocale: 'de_DE',
    title: `Brasserie du Château de Durbuy | Mikrobrauerei in Durbuy`,
    description: `Die Brasserie du Château de Durbuy ist eine Mikrobrauerei auf dem Schlossgelände in Durbuy. Entdecken Sie unsere Biere, Verkaufsstellen und Gruppenführungen nach Vereinbarung.`,
    imageAlt: `Das Anwesen des Château de Durbuy an der Ourthe.`,
    journalTitle: `Brauerei-Journal | ${BRAND}`,
    journalDescription: `Das Journal der ${BRAND}: Geschichten über ihre Biere, das Brauen in Durbuy, das Château und seine Braugeschichte.`,
    journalChapter: '— Notizen vom Anwesen —',
    journalHeading: 'Notizen vom Anwesen',
    journalLede: 'Notizen, Beobachtungen und Fragmente einer Brausaison, geführt auf dem Anwesen.',
    backJournal: 'Zurück zu den Notizen',
    home: 'Startseite',
    related: 'In den Notizen',
    newer: 'Vorherige Notiz',
    older: 'Nächste Notiz',
    dateLocale: 'de-DE',
    returnToPage: "Zurück zur Seite",
    feed: "Veröffentlichte Artikel",
    country: "Belgien",
    back: "Zurück zur Startseite",
    articleNav: "Navigation im Brauereijournal",
    articlePager: "Vorheriger und nächster Beitrag",
    articleRelated: "Weitere Beiträge",
    labels: {
      "Brasserie du Château de Durbuy — accueil": "Brasserie du Château de Durbuy — Startseite",
      "Navigation principale": "Hauptnavigation",
      "Choix de langue": "Sprachauswahl",
      "Menu": "Menü",
      "Navigation mobile": "Mobile Navigation",
      "Le Château de Durbuy au lever du jour, reflété dans l'Ourthe": "Schloss Durbuy spiegelt sich bei Sonnenaufgang in der Ourthe",
      "Pierres anciennes, pavés et dépendances du domaine du Château de Durbuy au crépuscule": "Alte Steinmauern und Pflastersteine auf dem Schlossgelände in Durbuy bei Dämmerung",
      "Cuves de cuivre et installations de brassage dans la brasserie du domaine, vapeurs en suspension": "Kupferne Braukessel und Dampf in der Brauerei",
      "Les quatre bières de la Brasserie du Château de Durbuy": "Die vier Biere der Brasserie du Château de Durbuy",
      "Étiquette Blonde du Château de la Brasserie du Château de Durbuy": "Etikett von Blonde du Château",
      "Étiquette Bohemian Pilsner de la Brasserie du Château de Durbuy": "Etikett von Bohemian Pilsner",
      "Étiquette Amber Ale de la Brasserie du Château de Durbuy": "Etikett von Amber Ale",
      "Étiquette IPA de la Brasserie du Château de Durbuy": "Etikett von IPA",
      "Dernières notes du carnet": "Neueste Beiträge",
      "Points de vente locaux": "Verkaufsstellen vor Ort",
      "Portail du domaine du Château de Durbuy au crépuscule": "Tor auf dem Schlossgelände in Durbuy bei Dämmerung"
    },
    structured: {
      publicAccessName: 'Öffentlicher Zugang',
      breweryLocationName: 'Standort der Brauerei',
    },
  },
};

const LANGUAGE_KEYS = Object.keys(LOCALES);
const TRANSLATED_KEYS = LANGUAGE_KEYS.filter((lang) => lang !== 'fr');

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isoDate(value) {
  return String(value || '2026-05-27').slice(0, 10);
}

function absoluteAssetUrl(value) {
  if (!value) return JOURNAL_IMAGE;
  return String(value).startsWith('http')
    ? String(value)
    : `${SITE}${String(value).startsWith('/') ? '' : '/'}${value}`;
}

function localizedArticle(article, lang) {
  const translation = article.translations?.[lang] || {};
  return {
    ...article,
    title: translation.title || article.title,
    lede: translation.lede || article.lede,
    body: translation.body || article.body || [],
    tags: translation.tags || article.tags || [],
    seoTitle: translation.seoTitle || article.seoTitle || '',
    sourceLabel: translation.sourceLabel || article.sourceLabel || article.sourceTitle || 'Lire la source',
    heroImageCaption: translation.heroImageCaption || article.heroImageCaption || '',
    heroImageAlt: translation.heroImageAlt || article.heroImageAlt || translation.title || article.title,
    language: lang,
  };
}

function availableInLanguage(article, lang) {
  return !Array.isArray(article.availableLanguages) || article.availableLanguages.includes(lang);
}

function homeUrl(lang) {
  const prefix = LOCALES[lang].prefix;
  return `${SITE}/${prefix ? `${prefix}/` : ''}`;
}

function journalUrl(lang) {
  const prefix = LOCALES[lang].prefix;
  return `${SITE}/${prefix ? `${prefix}/` : ''}journal/`;
}

function articleUrl(article, lang) {
  const prefix = LOCALES[lang].prefix;
  return `${SITE}/${prefix ? `${prefix}/` : ''}journal/${articleSlug(article, lang)}/`;
}

function articleSlug(article, lang) {
  return article.slugs?.[lang] || article.slug || article.id;
}

function relativeArticleHref(article, lang) {
  return `../${encodeURIComponent(articleSlug(article, lang))}/`;
}

function redirectHtml(targetUrl, title, lang) {
  const locale = LOCALES[lang];
  return `<!DOCTYPE html>
<html lang="${locale.html}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — ${BRAND}</title>
  <link rel="canonical" href="${escapeHtml(targetUrl)}" />
  <meta http-equiv="refresh" content="0; url=${escapeHtml(targetUrl)}" />
  <meta name="robots" content="noindex, follow" />
  <script>window.location.replace(${JSON.stringify(targetUrl)});</script>
</head>
<body>
  <!-- generated-journal-article -->
  <p><a href="${escapeHtml(targetUrl)}">${escapeHtml(locale.backJournal)}</a></p>
</body>
</html>
`;
}

function articlePager(article, allArticles) {
  const index = allArticles.findIndex((candidate) => candidate.id === article.id);
  return {
    newer: index > 0 ? allArticles[index - 1] : null,
    older: index >= 0 && index < allArticles.length - 1 ? allArticles[index + 1] : null,
  };
}

function relatedArticles(article, allArticles) {
  return allArticles
    .filter((candidate) => candidate.id !== article.id)
    .slice(0, 3);
}

function alternateLinks(urlFactory, languages = LANGUAGE_KEYS, defaultLanguage = 'fr') {
  return [
    ...languages.map((lang) => `  <link rel="alternate" hreflang="${LOCALES[lang].hreflang}" href="${urlFactory(lang)}" />`),
    `  <link rel="alternate" hreflang="x-default" href="${urlFactory(defaultLanguage)}" />`,
  ].join('\n');
}

function replaceHeadBasics(html, locale, canonical, alternates) {
  return html
    .replace(/<html lang="[^"]+">/, `<html lang="${locale.html}">`)
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(locale.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(locale.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]+" \/>\s*(?:<link rel="alternate" hreflang="[^"]+" href="[^"]+" \/>\s*)*/, `<link rel="canonical" href="${canonical}" />\n${alternates}\n`)
    .replace(/<meta property="og:locale" content="[^"]+" \/>/, `<meta property="og:locale" content="${locale.ogLocale}" />`)
    .replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(locale.title)}" />`)
    .replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(locale.description)}" />`)
    .replace(/<meta property="og:image:alt" content="[^"]+" \/>/, `<meta property="og:image:alt" content="${escapeHtml(locale.imageAlt)}" />`)
    .replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${canonical}" />`)
    .replace(/<meta name="twitter:title" content="[^"]+" \/>/, `<meta name="twitter:title" content="${escapeHtml(locale.title)}" />`)
    .replace(/<meta name="twitter:description" content="[^"]+" \/>/, `<meta name="twitter:description" content="${escapeHtml(locale.description)}" />`)
    .replace(/<meta name="twitter:image:alt" content="[^"]+" \/>/, `<meta name="twitter:image:alt" content="${escapeHtml(locale.imageAlt)}" />`)
    .replace(/("description":\s*)"[^"]*"/, (_match, prefix) => `${prefix}${JSON.stringify(locale.description)}`);
}

function adjustAssetPaths(html, prefix) {
  return html
    .replace(/(?<!\/)(?:\.\.\/)*src\/assets\//g, `${prefix}src/assets/`)
    .replaceAll(`${SITE}/${prefix}src/assets/`, `${SITE}/src/assets/`);
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function extractHomepageTranslations(html) {
  const match = html.match(/const translations = ([\s\S]*?);\s*const supportedLangs/);
  if (!match) {
    throw new Error('Could not find homepage translations object.');
  }
  const sandbox = {};
  vm.runInNewContext(`translations = ${match[1]};`, sandbox);
  return sandbox.translations || {};
}

function plainText(value) {
  return String(value ?? '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function localizeHomepageStructuredData(html, translations, lang) {
  const dict = translations[lang];
  const locale = LOCALES[lang];
  if (!dict || !locale) return html;

  return html.replace(/<script type="application\/ld\+json">\s*([\s\S]*?)\s*<\/script>/g, (full, json) => {
    let data;
    try {
      data = JSON.parse(json);
    } catch (_error) {
      return full;
    }

    const types = Array.isArray(data['@type']) ? data['@type'] : [data['@type']];
    if (types.includes('Brewery') && Array.isArray(data.additionalProperty) && locale.structured) {
      const access = data.additionalProperty[0];
      const location = data.additionalProperty[1];
      if (access) {
        access.name = locale.structured.publicAccessName;
        access.value = plainText(dict['faq.a2']);
      }
      if (location) {
        location.name = locale.structured.breweryLocationName;
        location.value = plainText(dict['faq.a4']);
      }
    }

    if (data['@type'] === 'FAQPage' && Array.isArray(data.mainEntity)) {
      data.inLanguage = locale.hreflang;
      data.mainEntity.forEach((question, index) => {
        const number = index + 1;
        const localizedQuestion = dict[`faq.q${number}`];
        const localizedAnswer = dict[`faq.a${number}`];
        if (localizedQuestion) question.name = plainText(localizedQuestion);
        if (localizedAnswer && question.acceptedAnswer) {
          question.acceptedAnswer.text = plainText(localizedAnswer);
        }
      });
    }

    const formatted = JSON.stringify(data, null, 2).replace(/\n/g, '\n  ');
    return `<script type="application/ld+json">\n  ${formatted}\n  </script>`;
  });
}

function localizeLabels(html, lang) {
  const { labels } = LOCALES[lang];
  return html
    .replace(/(aria-label|alt)="([^"]+)"/g, (tag, attribute, value) =>
      Object.hasOwn(labels, value) ? `${attribute}="${labels[value]}"` : tag)
    .replace(/data-lang="(fr|nl|en|de)"(?: aria-current="page")?/g,
      (_, code) => `data-lang="${code}"` + (code === lang ? ' aria-current="page"' : ''));
}

function localizeStaticHomeHtml(html, translations, lang, articles) {
  const dict = translations[lang];
  if (!dict) return html;
  let localized = localizeLabels(html, lang)
    .replace('>Retour à la page</a></noscript>', `>${LOCALES[lang].returnToPage}</a></noscript>`);
  for (const [key, value] of Object.entries(dict)) {
    if (key.endsWith('.href')) continue;
    const pattern = new RegExp(`(<([a-z0-9]+)([^>]*\\sdata-i18n="${escapeRegExp(key)}"[^>]*)>)[\\s\\S]*?(<\\/\\2>)`, 'gi');
    localized = localized.replace(pattern, `$1${value}$4`);
  }
  localized = localized.replace(/<a\b(?=[^>]*\sdata-i18n-href="([^"]+)")[^>]*>/g, (tag, key) => {
    if (!dict[key]) return tag;
    return tag.includes(' href="')
      ? tag.replace(/\shref="[^"]*"/, ` href="${escapeHtml(dict[key])}"`)
      : tag.replace('<a', `<a href="${escapeHtml(dict[key])}"`);
  });
  const articlePrefix = lang === 'fr' ? 'journal/' : `/${lang}/journal/`;
  localized = localized.replace(/<a\b(?=[^>]*\sdata-carnet-link="([^"]+)")[^>]*>/g, (tag, id) => {
    const article = articles.find((item) => item.id === id);
    const href = `${articlePrefix}${article ? articleSlug(article, lang) : id}/`;
    return tag.includes(' href="')
      ? tag.replace(/\shref="[^"]*"/, ` href="${href}"`)
      : tag.replace('<a', `<a href="${href}"`);
  });
  return localized;
}

function formatDate(value, lang) {
  return new Intl.DateTimeFormat(LOCALES[lang].dateLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${isoDate(value)}T12:00:00Z`));
}

function articleCardHtml(article, lang) {
  const item = localizedArticle(article, lang);
  const inlineImage = article.heroImage && article.heroImageLayout === 'inline-first'
    ? `<span class="article-inline-image"><picture>${article.heroImageSmall ? `<source media="(max-width: 720px)" srcset="${escapeHtml(article.heroImageSmall)}" />` : ''}<img src="${escapeHtml(article.heroImage)}" alt="${escapeHtml(item.heroImageAlt)}" width="1280" height="1707" loading="lazy" decoding="async" /></picture>${item.heroImageCaption ? `<small>${escapeHtml(item.heroImageCaption)}</small>` : ''}</span>`
    : '';
  const body = item.body
    .filter((paragraph) => paragraph && paragraph.trim())
    .map((paragraph, index) => `            <p>${index === 0 ? inlineImage : ''}${escapeHtml(paragraph)}</p>`)
    .join('\n');
  const sourceBlock = article.sourceUrl
    ? `            <p class="article-source"><a href="${escapeHtml(article.sourceUrl)}" rel="noopener">${escapeHtml(item.sourceLabel)}</a></p>`
    : '';
  const tags = item.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('');
  const imageBlock = article.heroImage && article.heroImageLayout !== 'inline-first'
    ? `          <figure class="article-image">
            <picture>
              ${article.heroImageSmall ? `<source media="(max-width: 720px)" srcset="${escapeHtml(article.heroImageSmall)}" />` : ''}
              <img src="${escapeHtml(article.heroImage)}" alt="${escapeHtml(item.heroImageAlt)}" width="1280" height="1707" loading="lazy" decoding="async" />
            </picture>
            ${item.heroImageCaption ? `<figcaption>${escapeHtml(item.heroImageCaption)}</figcaption>` : ''}
          </figure>`
    : '';
  return `        <article class="journal-article" lang="${lang}">
          <p class="article-date">— ${escapeHtml(formatDate(item.date, lang))} —</p>
          <h2 class="article-title"><a href="./${encodeURIComponent(articleSlug(article, lang))}/">${escapeHtml(item.title)}</a></h2>
          ${item.lede ? `<p class="article-lede">${escapeHtml(item.lede)}</p>` : ''}
${imageBlock}
          <div class="article-body">
${body}
${sourceBlock}
          </div>
          ${tags ? `<p class="article-tags">${tags}</p>` : ''}
          <p class="article-sign">${SIGNATURE}</p>
        </article>`;
}

function journalStructuredData(articles, lang) {
  const locale = LOCALES[lang];
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Blog',
        '@id': `${journalUrl(lang)}#blog`,
        name: locale.journalTitle,
        description: locale.journalDescription,
        url: journalUrl(lang),
        image: JOURNAL_IMAGE,
        inLanguage: locale.hreflang,
        publisher: {
          '@type': 'Organization',
          '@id': `${SITE}/#brasserie`,
          name: BRAND,
          url: SITE,
          logo: { '@type': 'ImageObject', url: `${SITE}/src/assets/logo-crest.png` },
        },
        about: { '@type': 'Brewery', '@id': `${SITE}/#brasserie`, name: BRAND },
        blogPost: articles.map((article) => {
          const item = localizedArticle(article, lang);
          return {
            '@type': 'BlogPosting',
            '@id': `${articleUrl(article, lang)}#article`,
            headline: item.title,
            url: articleUrl(article, lang),
            image: absoluteAssetUrl(article.heroImage),
            datePublished: `${isoDate(article.date)}T12:00:00+02:00`,
            author: { '@type': 'Person', name: 'Lars Kristel' },
          };
        }),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${journalUrl(lang)}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale.home, item: homeUrl(lang) },
          { '@type': 'ListItem', position: 2, name: locale.journalHeading, item: journalUrl(lang) },
        ],
      },
    ],
  };
}

function articleStructuredData(article, lang) {
  const locale = LOCALES[lang];
  const item = localizedArticle(article, lang);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'BlogPosting',
        '@id': `${articleUrl(article, lang)}#article`,
        headline: item.title,
        description: item.lede,
        datePublished: `${isoDate(article.date)}T12:00:00+02:00`,
        dateModified: article.updatedAt || `${isoDate(article.date)}T12:00:00+02:00`,
        inLanguage: locale.hreflang,
        mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl(article, lang) },
        isPartOf: { '@type': 'Blog', '@id': `${journalUrl(lang)}#blog`, name: locale.journalHeading },
        url: articleUrl(article, lang),
        image: absoluteAssetUrl(article.heroImage),
        author: {
          '@type': 'Person',
          name: 'Lars Kristel',
          affiliation: { '@type': 'Organization', '@id': `${SITE}/#brasserie`, name: BRAND },
        },
        publisher: {
          '@type': 'Organization',
          '@id': `${SITE}/#brasserie`,
          name: BRAND,
          url: `${SITE}/`,
          logo: { '@type': 'ImageObject', url: `${SITE}/src/assets/logo-crest.png` },
        },
        about: { '@type': 'Brewery', '@id': `${SITE}/#brasserie`, name: BRAND },
        keywords: item.tags,
        ...(article.sourceUrl ? { citation: article.sourceUrl } : {}),
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${articleUrl(article, lang)}#breadcrumb`,
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: locale.home, item: homeUrl(lang) },
          { '@type': 'ListItem', position: 2, name: locale.journalHeading, item: journalUrl(lang) },
          { '@type': 'ListItem', position: 3, name: item.title, item: articleUrl(article, lang) },
        ],
      },
    ],
  };
}

function articlePagerHtml(article, articles, lang) {
  const locale = LOCALES[lang];
  const pager = articlePager(article, articles);
  const newerLink = pager.newer
    ? `<a href="${relativeArticleHref(pager.newer, lang)}"><small>${escapeHtml(locale.newer)}</small><strong>${escapeHtml(localizedArticle(pager.newer, lang).title)}</strong></a>`
    : '';
  const olderLink = pager.older
    ? `<a href="${relativeArticleHref(pager.older, lang)}"><small>${escapeHtml(locale.older)}</small><strong>${escapeHtml(localizedArticle(pager.older, lang).title)}</strong></a>`
    : '';
  return `<nav class="article-pager" aria-label="${escapeHtml(locale.articlePager)}">
      ${[newerLink, olderLink].filter(Boolean).join('\n      ')}
    </nav>`;
}

function articleRelatedHtml(article, articles, lang) {
  const locale = LOCALES[lang];
  return `<nav class="article-related" aria-label="${escapeHtml(locale.articleRelated)}">
      <p>${escapeHtml(locale.related)}</p>
      ${relatedArticles(article, articles).map((item) => `<a href="${relativeArticleHref(item, lang)}">${escapeHtml(localizedArticle(item, lang).title)}</a>`).join('\n      ')}
    </nav>`;
}

function generateHomePages(articles, source, homepageTranslations) {
  for (const lang of TRANSLATED_KEYS) {
    const locale = LOCALES[lang];
    let html = replaceHeadBasics(source, locale, homeUrl(lang), alternateLinks(homeUrl));
    html = localizeStaticHomeHtml(html, homepageTranslations, lang, articles);
    html = localizeHomepageStructuredData(html, homepageTranslations, lang);
    html = adjustAssetPaths(html, '../');
    fs.mkdirSync(path.join(root, lang), { recursive: true });
    fs.writeFileSync(path.join(root, lang, 'index.html'), html, 'utf8');
  }
}

function generateJournalPages(articles, translations) {
  const source = fs.readFileSync(path.join(root, 'journal', 'index.html'), 'utf8');
  for (const lang of TRANSLATED_KEYS) {
    const locale = LOCALES[lang];
    const languageArticles = articles.filter((article) => availableInLanguage(article, lang));
    let html = replaceHeadBasics(source, {
      ...locale,
      title: locale.journalTitle,
      description: locale.journalDescription,
    }, journalUrl(lang), alternateLinks(journalUrl));

    const feed = `${FEED_START}\n${languageArticles.map((article) => articleCardHtml(article, lang)).join('\n')}\n${FEED_END}`;
    html = html.replace(new RegExp(`${FEED_START}[\\s\\S]*?${FEED_END}`), feed);
    html = html.replace(new RegExp(`${JSONLD_START}[\\s\\S]*?${JSONLD_END}`), `${JSONLD_START}\n  <script type="application/ld+json">${JSON.stringify(journalStructuredData(languageArticles, lang))}</script>\n  ${JSONLD_END}`);
    html = html.replace(/data-i18n="journal\.chapter">[\s\S]*?<\/p>/, `data-i18n="journal.chapter">${escapeHtml(locale.journalChapter)}</p>`);
    html = html.replace(/data-i18n="journal\.title">[\s\S]*?<\/h1>/, `data-i18n="journal.title">${escapeHtml(locale.journalHeading)}</h1>`);
    html = html.replace(/data-i18n="journal\.lede">[\s\S]*?<\/p>/, `data-i18n="journal.lede">${escapeHtml(locale.journalLede)}</p>`);
    html = html
      .replace(/<header class="nav"[\s\S]*?<\/header>/, header => localizeLabels(header, lang)
        .replace(/href="\/(?=[#"]|journal\/" data-i18n)/g, `href="/${lang}/`)
        .replace(/(data-i18n="(nav\.\w+)"[^>]*>)[^<]*/g,
          (_, start, key) => start + escapeHtml(translations[lang][key])))
      .replace('title="Articles publiés —', `title="${locale.feed} —`)
      .replace('6940 Durbuy · Belgique', `6940 Durbuy · ${locale.country}`)
      .replace(/href="\/" data-i18n="footer.home">[^<]*/, `href="/${lang}/" data-i18n="footer.home">${locale.back}`);
    html = adjustAssetPaths(html, '../../');

    const outDir = path.join(root, lang, 'journal');
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
    writeLocalizedJournalFeed(languageArticles, lang);
  }
}

function writeLocalizedJournalFeed(articles, lang) {
  const languageArticles = articles
    .filter((article) => availableInLanguage(article, lang))
    .map((article) => localizedArticle(article, lang));
  const prefix = LOCALES[lang].prefix;
  const outDir = path.join(root, ...(prefix ? [prefix] : []), 'journal');
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(
    path.join(outDir, PUBLIC_FEED_FILE),
    `${JSON.stringify({ articles: languageArticles }, null, 2)}\n`,
    'utf8'
  );
}

function generateLocalizedJournalFeeds(articles) {
  for (const lang of LANGUAGE_KEYS) {
    writeLocalizedJournalFeed(articles, lang);
  }
}

function updateFrenchJournalPage(articles) {
  const sourcePath = path.join(root, 'journal', 'index.html');
  const locale = LOCALES.fr;
  let html = fs.readFileSync(sourcePath, 'utf8');
  html = html
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(locale.journalTitle)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(locale.journalDescription)}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${escapeHtml(locale.journalTitle)}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${escapeHtml(locale.journalDescription)}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${escapeHtml(locale.journalTitle)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${escapeHtml(locale.journalDescription)}" />`)
    .replace(new RegExp(`${JSONLD_START}[\\s\\S]*?${JSONLD_END}`), `${JSONLD_START}\n  <script type="application/ld+json">${JSON.stringify(journalStructuredData(articles, 'fr'))}</script>\n  ${JSONLD_END}`);
  html = html.replace(
    /<link rel="canonical" href="[^"]+" \/>[\s\S]*?(?=  <meta name="theme-color")/,
    `<link rel="canonical" href="${journalUrl('fr')}" />\n${alternateLinks(journalUrl)}\n`
  );
  fs.writeFileSync(sourcePath, html, 'utf8');
}

function linkVisit(html, article, dict) {
  const clean = html.replace(/      <p class="article-visit">.*<\/p>\n/, '');
  if (article.id !== STABLES_ARTICLE) return clean;
  const link = `<a href="${escapeHtml(dict['visite.href'])}">${escapeHtml(dict['visite.plan'])}</a>`;
  return clean.replace('      <p class="article-sign">', `      <p class="article-visit">${link}</p>\n$&`);
}

function generateArticlePages(articles, translations) {
  const fallback = articles.find((candidate) => availableInLanguage(candidate, 'fr') && !candidate.labelGallery);
  for (const article of articles) {
    const sourcePath = path.join(root, 'journal', articleSlug(article, 'fr'), 'index.html');
    const templatePath = fs.existsSync(sourcePath)
      ? sourcePath
      : fallback ? path.join(root, 'journal', articleSlug(fallback, 'fr'), 'index.html') : null;
    if (!templatePath || !fs.existsSync(templatePath)) continue;
    const source = fs.readFileSync(templatePath, 'utf8');
    for (const lang of TRANSLATED_KEYS) {
      if (!availableInLanguage(article, lang)) continue;
      const locale = LOCALES[lang];
      const item = localizedArticle(article, lang);
      const title = item.seoTitle || `${item.title} — ${locale.journalHeading} — ${BRAND}`;
      const articleLanguages = (article.availableLanguages || LANGUAGE_KEYS).filter((code) => LOCALES[code]);
      const defaultLanguage = articleLanguages.includes('fr') ? 'fr' : articleLanguages[0];
      const inlineImage = article.heroImage && article.heroImageLayout === 'inline-first'
        ? `<span class="article-inline-image"><picture>${article.heroImageSmall ? `<source media="(max-width: 720px)" srcset="${escapeHtml(article.heroImageSmall)}" />` : ''}<img src="${escapeHtml(article.heroImage)}" alt="${escapeHtml(item.heroImageAlt)}" width="1280" height="1707" loading="eager" decoding="async" /></picture>${item.heroImageCaption ? `<small>${escapeHtml(item.heroImageCaption)}</small>` : ''}</span>`
        : '';
      const localizedBody = item.body.map((paragraph, index) => `          <p>${index === 0 ? inlineImage : ''}${escapeHtml(paragraph)}</p>`).join('\n');
      const languageArticles = articles.filter(item => availableInLanguage(item, lang));
      let html = source
        .replace(/<nav class="article-nav" aria-label="[^"]+">/, `<nav class="article-nav" aria-label="${locale.articleNav}">`)
        .replace(/<html lang="[^"]+">/, `<html lang="${locale.html}">`)
        .replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtml(title)}</title>`)
        .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${escapeHtml(item.lede || locale.journalDescription)}" />`)
        .replace(
          /<link rel="canonical" href="[^"]+" \/>[\s\S]*?(?=  <meta name="theme-color")/,
          `<link rel="canonical" href="${articleUrl(article, lang)}" />\n${alternateLinks((code) => articleUrl(article, code), articleLanguages, defaultLanguage)}\n`
        )
        .replace(/<meta property="og:locale" content="[^"]+" \/>/, `<meta property="og:locale" content="${locale.ogLocale}" />`)
        .replace(/<meta property="og:title" content="[^"]+" \/>/, `<meta property="og:title" content="${escapeHtml(title)}" />`)
        .replace(/<meta property="og:description" content="[^"]+" \/>/, `<meta property="og:description" content="${escapeHtml(item.lede || locale.journalDescription)}" />`)
        .replace(/<meta property="og:url" content="[^"]+" \/>/, `<meta property="og:url" content="${articleUrl(article, lang)}" />`)
        .replace(/<meta property="og:image" content="[^"]+" \/>/, `<meta property="og:image" content="${escapeHtml(absoluteAssetUrl(article.heroImage))}" />`)
        .replace(/<meta property="og:image:alt" content="[^"]+" \/>/, `<meta property="og:image:alt" content="${escapeHtml(item.heroImageAlt || locale.imageAlt)}" />`)
        .replace(/<meta name="twitter:title" content="[^"]+" \/>/, `<meta name="twitter:title" content="${escapeHtml(title)}" />`)
        .replace(/<meta name="twitter:description" content="[^"]+" \/>/, `<meta name="twitter:description" content="${escapeHtml(item.lede || locale.journalDescription)}" />`)
        .replace(/<meta name="twitter:image" content="[^"]+" \/>/, `<meta name="twitter:image" content="${escapeHtml(absoluteAssetUrl(article.heroImage))}" />`)
        .replace(/<meta name="twitter:image:alt" content="[^"]+" \/>/, `<meta name="twitter:image:alt" content="${escapeHtml(item.heroImageAlt || locale.imageAlt)}" />`)
        .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/, `<script type="application/ld+json">${JSON.stringify(articleStructuredData(article, lang))}</script>`)
        .replace(/<a href="..\/">[\s\S]*?<\/a>/, `<a href="../">${escapeHtml(locale.backJournal)}</a>`)
        .replace(/<a href="..\/..\/">[\s\S]*?<\/a>/, `<a href="../../">${escapeHtml(locale.home)}</a>`)
        .replace(/<p class="article-date">[\s\S]*?<\/p>/, `<p class="article-date">— ${escapeHtml(formatDate(article.date, lang))} —</p>`)
        .replace(/<h1>[\s\S]*?<\/h1>/, `<h1>${escapeHtml(item.title)}</h1>`)
        .replace(/<p class="article-lede">[\s\S]*?<\/p>/, item.lede ? `<p class="article-lede">${escapeHtml(item.lede)}</p>` : '')
        .replace(/\s*<figure class="article-image">[\s\S]*?<\/figure>/, '')
        .replace(/(<p class="article-lede">[\s\S]*?<\/p>|<h1>[\s\S]*?<\/h1>)/, (match) => article.heroImage && article.heroImageLayout !== 'inline-first' ? `${match}\n      <figure class="article-image">\n        <picture>\n          ${article.heroImageSmall ? `<source media="(max-width: 720px)" srcset="${escapeHtml(article.heroImageSmall)}" />` : ''}\n          <img src="${escapeHtml(article.heroImage)}" alt="${escapeHtml(item.heroImageAlt)}" width="1280" height="1707" loading="eager" decoding="async" />\n        </picture>\n        ${item.heroImageCaption ? `<figcaption>${escapeHtml(item.heroImageCaption)}</figcaption>` : ''}\n      </figure>` : match)
        .replace(/<div class="article-body">[\s\S]*?<\/div>/, `<div class="article-body">\n${localizedBody}${article.sourceUrl ? `\n          <p class="article-source"><a href="${escapeHtml(article.sourceUrl)}" rel="noopener">${escapeHtml(item.sourceLabel)}</a></p>` : ''}\n      </div>`)
        .replace(/<p class="article-tags">[\s\S]*?<\/p>/, item.tags.length ? `<p class="article-tags">${item.tags.map((tag) => `<span>${escapeHtml(tag)}</span>`).join('')}</p>` : '')
        .replace(/<nav class="article-pager"[\s\S]*?<\/nav>/, articlePagerHtml(article, languageArticles, lang))
        .replace(/<nav class="article-related"[\s\S]*?<\/nav>/, articleRelatedHtml(article, languageArticles, lang));
      html = linkVisit(html, article, translations[lang]);
      html = adjustAssetPaths(html, '../../../');

      const outDir = path.join(root, lang, 'journal', articleSlug(article, lang));
      fs.mkdirSync(outDir, { recursive: true });
      fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
    }
  }
}

function updateFrenchArticlePages(articles, translations) {
  for (const article of articles) {
    if (!availableInLanguage(article, 'fr')) continue;
    const sourcePath = path.join(root, 'journal', articleSlug(article, 'fr'), 'index.html');
    if (!fs.existsSync(sourcePath)) continue;
    let html = fs.readFileSync(sourcePath, 'utf8');
    if (!html.includes('hreflang="nl-BE"')) {
      html = html.replace(/<link rel="canonical" href="[^"]+" \/>/, `<link rel="canonical" href="${articleUrl(article, 'fr')}" />\n${alternateLinks((lang) => articleUrl(article, lang))}`);
    }
    fs.writeFileSync(sourcePath, linkVisit(html, article, translations.fr), 'utf8');
  }
}

function updateSitemap(articles, translations) {
  const newestJournalDate = articles.reduce((newest, article) => {
    const candidate = isoDate(article.updatedAt || article.date);
    return candidate > newest ? candidate : newest;
  }, VISIT_LASTMOD);
  const urls = [
    ...LANGUAGE_KEYS.map((lang) => ({ loc: homeUrl(lang), priority: lang === 'fr' ? '1.0' : '0.8', changefreq: 'monthly', lastmod: HOME_LASTMOD })),
    { loc: FICHE_URL, priority: '0.8', changefreq: 'monthly', lastmod: FICHE_LASTMOD },
    ...LANGUAGE_KEYS.map((lang) => ({ loc: journalUrl(lang), priority: lang === 'fr' ? '0.6' : '0.5', changefreq: 'weekly', lastmod: newestJournalDate })),
    ...LANGUAGE_KEYS.flatMap((lang) => articles.filter((article) => availableInLanguage(article, lang)).map((article) => ({
      loc: articleUrl(article, lang),
      priority: lang === 'fr' ? '0.5' : '0.4',
      changefreq: 'monthly',
      lastmod: article.id === STABLES_ARTICLE && isoDate(article.updatedAt || article.date) < VISIT_LASTMOD
        ? VISIT_LASTMOD : isoDate(article.updatedAt || article.date),
    }))),
  ];
  const visits = LANGUAGE_KEYS.map(lang =>
    `  <url>\n    <loc>${SITE}${translations[lang]['visite.href']}</loc>\n    <lastmod>${VISIT_LASTMOD}</lastmod>\n  </url>`);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((item) => `  <url>\n    <loc>${item.loc}</loc>\n    <lastmod>${item.lastmod}</lastmod>\n    <changefreq>${item.changefreq}</changefreq>\n    <priority>${item.priority}</priority>\n  </url>`).join('\n')}\n${visits.join('\n')}\n</urlset>\n`;
  fs.writeFileSync(path.join(root, 'sitemap.xml'), xml, 'utf8');
}

const data = JSON.parse(fs.readFileSync(path.join(root, 'content', 'journal', 'articles.json'), 'utf8'));
const articles = (data.articles || [])
  .filter((article) => article.status === 'published')
  .sort((a, b) => (b.date || '').localeCompare(a.date || ''));

const homepagesOnly = process.argv.includes('--homepages-only');
const journalFeedsOnly = process.argv.includes('--journal-feeds-only');
if (journalFeedsOnly) {
  generateLocalizedJournalFeeds(articles);
} else {
  const source = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const translations = extractHomepageTranslations(source);
  generateHomePages(articles, source, translations);
  if (!homepagesOnly) {
    updateFrenchJournalPage(articles.filter((article) => availableInLanguage(article, 'fr')));
    generateJournalPages(articles, translations);
    generateArticlePages(articles, translations);
    updateFrenchArticlePages(articles, translations);
    updateSitemap(articles, translations);
  }
}

console.log(journalFeedsOnly
  ? `Generated localized journal feeds for ${LANGUAGE_KEYS.join(', ')}.`
  : `Generated ${homepagesOnly ? 'homepage' : 'language'} pages for ${TRANSLATED_KEYS.join(', ')}.`);
