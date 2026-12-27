"""Private post-generation changes for the Journal only."""
import re
from datetime import date as calendar_date
from urllib.parse import urlsplit

import visitor

LANGUAGES = {'fr': 'Français', 'nl': 'Nederlands', 'en': 'English', 'de': 'Deutsch'}
SWITCH = {
    'fr': 'Langue de l’article', 'nl': 'Taal van het artikel',
    'en': 'Article language', 'de': 'Sprache des Artikels',
}
SHOPS = {
    'fr': 'Points de vente', 'nl': 'Waar te koop',
    'en': 'Where to buy', 'de': 'Verkaufsstellen',
}
MENU_ESCAPE = visitor.read('journal-menu.js')
VISIT = {
    'fr': 'Préparer une visite de la brasserie à Durbuy',
    'nl': 'Plan een bezoek aan de brouwerij in Durbuy',
    'en': 'Plan a visit to the brewery in Durbuy',
    'de': 'Einen Besuch der Brauerei in Durbuy planen',
}
DATE = re.compile(r'-(\d{4}-\d{2}-\d{2})/$')
STORY = re.compile(r'<article class="journal-article"[^>]*>.*?</article>', re.S)


def _dated(block, date):
    return re.sub(r'(<p class="article-date">)([^<]+)(</p>)',
                  rf'\1<time datetime="{date}">\2</time>\3', block, count=1)


def _excerpt(match):
    # Keep source credits as links. The index warning follows the entire feed.
    story = match[0]
    title = re.search(r'<h2 class="article-title"><a href="\./([^"]+)">.*?</a></h2>', story, re.S)
    if not title:
        return story
    # New translations can have arbitrary slugs, and the generator permits
    # a missing lede. Keep the localized date and working title link in both cases.
    lede = re.search(r'<p class="article-lede">.*?</p>', story, re.S)
    end = lede.end() if lede else title.end()
    head = story[:end]
    date = _anchor_date(title[1])
    if date:
        head = _dated(head.replace('>', f' id="note-{date}">', 1), date)
    sources = re.findall(r'<p class="article-source">.*?</p>', story[end:], re.S)
    return head + ''.join('\n          ' + p for p in sources) + '\n        </article>'


def _anchor_date(route):
    suffix = DATE.search(route)
    if suffix:
        try:
            return calendar_date.fromisoformat(suffix[1]).isoformat()
        except ValueError:
            pass
    return None


def _switcher(s, l, path):
    # Use the generated alternates, including on neutral pages without an entry panel.
    routes = {lang: urlsplit(href).path for lang, href in re.findall(
        r'<link rel="alternate" hreflang="([a-z]{2})(?:-BE)?" href="([^"]+)"', s)}
    if routes.get(l) != path or set(routes) != set(LANGUAGES):
        raise ValueError(f'Incomplete Journal alternates on {path}')
    links = []
    for lang, name in LANGUAGES.items():
        current = ' aria-current="page"' if lang == l else ''
        links.append(f'<a href="{routes[lang]}" lang="{lang}" hreflang="{lang}"'
                     f' aria-label="{name}"{current}>{lang.upper()}</a>')
    return f'<nav class="story-languages" aria-label="{SWITCH[l]}">' + ''.join(links) + '</nav>'


def apply(s: str, l: str, path: str) -> str:
    if l not in visitor.home or path not in visitor.scope or '<!-- ux-journal -->' in s:
        return s
    index = visitor.home[l] + 'journal/'
    shops = f'<a href="{visitor.home[l]}#points-de-vente">{SHOPS[l]}</a>'
    if path == index:
        # Both menus follow the homepage ordering. Keep the existing script block
        # and leave the entry check intact. Articles have no disclosure menu.
        s, count = re.subn(r'<a href="[^"]+" data-i18n="nav\.bieres">[^<]+</a>',
                           lambda m: m[0] + '\n      ' + shops, s)
        if count != 2 or s.count('<details class="mobile-nav">') != 1:
            raise ValueError(f'Unexpected Journal navigation on {path}')
        s = visitor.once(s, '</script></body>', MENU_ESCAPE + '</script></body>')
        s = STORY.sub(_excerpt, s)
        # Keep the launch story factual on the index, with its full text on the article page.
        summary = {
            'fr': 'Comment les nouvelles étiquettes ont pris forme et ce qui a changé à la brasserie.',
            'nl': 'Hoe de nieuwe etiketten tot stand kwamen en wat er in de brouwerij veranderde.',
            'en': 'How the new labels came together and what changed at the brewery.',
            'de': 'Wie die neuen Etiketten entstanden und was sich in der Brauerei geändert hat.',
        }
        def editorial(m):
            if 'id="note-2026-07-30"' not in m[0]:
                return m[0]
            return re.sub(r'<p class="article-lede">.*?</p>', '<p class="article-lede">'+summary[l]+'</p>', m[0], count=1, flags=re.S)
        s = STORY.sub(editorial, s)
    elif path.startswith(index) and re.fullmatch(r'[\w-]+/', path[len(index):]):
        date = _anchor_date(path)
        switcher = _switcher(s, l, path)
        s = visitor.once(s, '<nav class="article-nav"', '<div class="story-tools"><nav class="article-nav"')
        s = visitor.once(s, '</nav>\n    <article>', '  ' + shops + '\n    </nav>' + switcher + '</div>\n    <article id="article">')
        if date:
            s = visitor.once(s, 'href="../"', f'href="../#note-{date}"')
            s = _dated(s, date)
        s = re.sub(r'(<p class="article-visit"><a href="[^"]+">)[^<]+', rf'\1{VISIT[l]}', s)
    else:
        return s
    return visitor.once(s, '</head>', '<!-- ux-journal --><style>' + visitor.read('ux_journal.css') + '</style></head>')
