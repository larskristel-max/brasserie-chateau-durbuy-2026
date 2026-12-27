"""Private post-generation changes to the four localized homepages."""
import html
import json
import re

import visitor


COPY = {
    'fr': {
        'hero.subtitle': 'Dans l’enceinte du château, nous brassons quatre bières en petites séries.',
        'hero.beers': 'Nos bières',
        'hero.shops': 'Points de vente',
        'hero.visits': 'Visiter la brasserie',
        'bieres.lead': 'Quatre bières brassées en petites séries.',
        'beer.blonde.notes': 'Une blonde claire qui accompagne bien un repas.',
        'beer.bohemian.notes': 'Une pils de fermentation basse, nette et sèche.',
        'beer.amber.notes': 'Une ambrée maltée. C’est la même bière que la Marckloff, sous une autre étiquette.',
        'beer.ipa.notes': 'Une IPA aromatique, autrefois appelée Sorachi Ace.',
        'bieres.shops': 'Où acheter nos bières',
        'bieres.launch': 'L’histoire des quatre étiquettes',
        'carnet.item1.title': 'Quatre étiquettes, une nouvelle bière',
        'carnet.item1.lede': 'Comment les nouvelles étiquettes ont pris forme et ce qui a changé à la brasserie.',
    },
    'nl': {
        'hero.subtitle': 'Binnen de kasteelmuren brouwen we vier bieren in kleine hoeveelheden.',
        'hero.beers': 'Onze bieren',
        'hero.shops': 'Verkooppunten',
        'hero.visits': 'Bezoek de brouwerij',
        'bieres.lead': 'Vier bieren, gebrouwen in kleine hoeveelheden.',
        'beer.blonde.notes': 'Een helder blond bier dat goed bij de maaltijd past.',
        'beer.bohemian.notes': 'Een ondergistende pils met een frisse, droge afdronk.',
        'beer.amber.notes': 'Een moutig amberbier. Hetzelfde bier als Marckloff, met een ander etiket.',
        'beer.ipa.notes': 'Een aromatische IPA die vroeger Sorachi Ace heette.',
        'bieres.shops': 'Waar koopt u onze bieren?',
        'bieres.launch': 'Het verhaal achter de vier etiketten',
        'carnet.item1.title': 'Vier etiketten, één nieuw bier',
        'carnet.item1.lede': 'Hoe de nieuwe etiketten tot stand kwamen en wat er in de brouwerij veranderde.',
    },
    'en': {
        'hero.subtitle': 'We brew four beers in small batches within the château walls.',
        'hero.beers': 'Our beers',
        'hero.shops': 'Where to buy',
        'hero.visits': 'Visit the brewery',
        'brasserie.line': 'We brew at the pace of the estate.',
        'bieres.lead': 'Four beers brewed in small batches.',
        'beer.blonde.notes': 'A pale blonde ale that pairs well with food.',
        'beer.bohemian.notes': 'A crisp, bottom-fermented pilsner with a dry finish.',
        'beer.amber.notes': 'A malty amber ale. It’s the same beer as Marckloff, with a different label.',
        'beer.ipa.notes': 'An aromatic IPA formerly known as Sorachi Ace.',
        'bieres.shops': 'Where to buy our beers',
        'bieres.launch': 'The story behind the four labels',
        'carnet.item1.title': 'Four labels, one new beer',
        'carnet.item1.lede': 'How the new labels came together and what changed at the brewery.',
    },
    'de': {
        'hero.subtitle': 'Innerhalb der Schlossmauern brauen wir vier Biere in kleinen Mengen.',
        'hero.beers': 'Unsere Biere',
        'hero.shops': 'Verkaufsstellen',
        'hero.visits': 'Brauerei besichtigen',
        'bieres.lead': 'Vier Biere, in kleinen Mengen gebraut.',
        'beer.blonde.notes': 'Ein helles, klares Bier, das gut zum Essen passt.',
        'beer.bohemian.notes': 'Ein untergäriges Pils mit einem klaren, trockenen Abgang.',
        'beer.amber.notes': 'Ein malzbetontes Amber Ale. Es ist dasselbe Bier wie Marckloff, mit einem anderen Etikett.',
        'beer.ipa.notes': 'Ein aromatisches IPA, früher unter dem Namen Sorachi Ace bekannt.',
        'bieres.shops': 'Wo es unsere Biere gibt',
        'bieres.launch': 'Die Geschichte der vier Etiketten',
        'carnet.item1.title': 'Vier Etiketten, ein neues Bier',
        'carnet.item1.lede': 'Wie die neuen Etiketten entstanden und was sich in der Brauerei geändert hat.',
    },
}


def replace_one(s, pattern, replacement):
    result, count = re.subn(pattern, replacement, s)
    if count != 1:
        raise ValueError(f'Expected one homepage match for {pattern}, got {count}')
    return result


def preloads(match):
    # Mirror the ordered WebP sources. At high DPR the phone source still wins.
    prefix = match[1]
    choices = (
        ('(max-width: 720px)', 720),
        ('(width > 720px) and (width < 1281px) and (resolution < 1.5dppx)', 1280),
        ('(min-width: 1281px), (width > 720px) and (min-resolution: 1.5dppx)', 2560),
    )
    return '\n  '.join(
        f'<link rel="preload" as="image" type="image/webp" fetchpriority="high" '
        f'media="{media}" href="{prefix}{width}w.webp" />'
        for media, width in choices
    )


def apply(s, l, path):
    if path not in visitor.home.values() or '<div class="brewery-actions">' in s:
        return s
    if visitor.home[l] != path:
        raise ValueError(f'Unexpected homepage language {l} for {path}')
    s = replace_one(s, r'<link rel="preload" as="image" href="([^"]*hero-chateau-)1280w\.webp"[^>]*>', preloads)
    s = replace_one(s, r'<span class="hero-rule".*?</span>', '''<div class="brewery-actions">
          <a class="brewery-primary" href="#visite"><span data-i18n="hero.visits"></span><span aria-hidden="true">→</span></a>
          <div class="brewery-links">
            <a href="#bieres" data-i18n="hero.beers"></a>
            <a href="#points-de-vente" data-i18n="hero.shops"></a>
          </div>
        </div>''')
    s = replace_one(s, r'\n +<a href="#domaine" class="scroll-cue".*?</a>', '')
    # The estate kicker already makes this point. Keep the linked text below it.
    s = replace_one(s, r'\n +<p data-i18n="lieu\.p1">.*?</p>', '')
    s = replace_one(s, r'<p class="beer-teaser-note".*?</p>',
                    '<a class="brewery-primary" href="#points-de-vente"><span data-i18n="bieres.shops"></span><span aria-hidden="true">↓</span></a>')
    s = replace_one(s, r'\n +<p class="transition" data-i18n="bieres.transition">.*?</p>', '')

    # setLang runs on load. Keep the existing translation object and the static
    # fallback in sync without adding script, handlers or persistent state.
    for key, text in COPY[l].items():
        s = replace_one(s, r'(data-i18n="' + re.escape(key) + r'">)[^<]*',
                        lambda m: m[1] + html.escape(text, quote=False))

    def localize(m):
        section = replace_one(m[0], r"\n          'lieu\.p1': [^\n]*,", '')
        for key, text in COPY[m[1]].items():
            line = f"          '{key}': {json.dumps(text, ensure_ascii=False)},"
            if key in ('hero.beers', 'hero.shops', 'hero.visits', 'bieres.shops'):
                section += '\n' + line
            else:
                section = replace_one(section, r"          '" + re.escape(key) + r"': [^\n]*,", lambda _: line)
        return section

    s, count = re.subn(r"(?m)^        (fr|nl|en|de): \{\n[\s\S]*?^          'carnet\.item1\.lede': [^\n]*,", localize, s)
    if count != 4:
        raise ValueError('Missing homepage translation block')
    css = visitor.read('ux_home.css') + '\n#bieres .chapter{font-size:.875rem;color:var(--copper-ink)}'
    return visitor.once(s, '</head>', '<style>' + css + '</style></head>')
