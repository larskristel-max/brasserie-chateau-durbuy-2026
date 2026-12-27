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
        'lieu.kicker': 'Vieux Durbuy',
        'lieu.p2': 'Depuis les rives de l’Ourthe, on aperçoit les tours du château. [La brasserie] se fait plus discrète, derrière les murs de pierre du domaine.',
        'lieu.p3': 'La famille d’Ursel veille sur le domaine depuis 1628.',
        'brasserie.kicker': 'Du grain à la bière',
        'brasserie.p1': 'Les jours de brassage, une odeur de céréales chaudes emplit la brasserie, à l’intérieur des remparts du château. Nous mélangeons le malt concassé à l’eau chaude, puis nous filtrons le mélange pour en recueillir le jus sucré, le moût.',
        'brasserie.p2': 'Nous faisons bouillir le moût avec le houblon. Après refroidissement, nous ajoutons la levure qui transforme le moût en bière. De la Bohemian Pilsner à l’Amber Ale, nous suivons la température de chaque brassin tout au long de la fermentation.',
        'brasserie.line': 'Vers 1560, [Philippe Marckloff] brassait à Durbuy. Ses recettes restent inconnues.',
        'bieres.lead': 'Nos quatre bières en bouteilles de 33 cl.',
        'beer.blonde.notes': 'Une blonde belge brassée avec des malts d’orge et de blé.',
        'beer.bohemian.notes': 'Une pils de fermentation basse, nette et sèche.',
        'beer.amber.notes': 'Une ambrée maltée. C’est la même bière que la Marckloff, sous une autre étiquette.',
        'beer.ipa.notes': 'Au fil des brassins, les houblons changent et les arômes de notre IPA évoluent.',
        'bieres.shops': 'Où acheter nos bières',
        'bieres.launch': 'L’histoire des quatre étiquettes',
        'carnet.lead': 'Des mots que l’on imprime sur une étiquette au choix du houblon, trois récits de la brasserie.',
        'carnet.item1.title': 'Quatre étiquettes, une nouvelle bière',
        'carnet.item1.lede': 'Des quatre bières présentées au château le 30 juillet, seule la Blonde du Château était nouvelle.',
    },
    'nl': {
        'hero.subtitle': 'Binnen de kasteelmuren brouwen we vier bieren in kleine hoeveelheden.',
        'hero.beers': 'Onze bieren',
        'hero.shops': 'Verkooppunten',
        'hero.visits': 'Bezoek de brouwerij',
        'lieu.kicker': 'De oude stad',
        'lieu.p2': 'Vanaf de oever van de Ourthe ziet u de kasteeltorens van Durbuy. [De brouwerij] ligt vlak bij het kasteel, binnen de stenen muren van het domein.',
        'lieu.p3': 'De familie d’Ursel draagt sinds 1628 zorg voor het domein.',
        'brasserie.kicker': 'Van graan tot bier',
        'brasserie.p1': 'Op een brouwdag ruikt het in de brouwerij binnen de kasteelmuren naar warme mout. We mengen geschrote mout met warm water en filteren het beslag. Zo krijgen we een zoete vloeistof, het wort.',
        'brasserie.p2': 'We koken het wort met hop. Na het koelen voegen we gist toe, die van het wort bier maakt. Van onze Bohemian Pilsner tot onze Amber Ale volgen we tijdens de gisting de temperatuur van elk brouwsel.',
        'brasserie.line': 'Rond 1560 brouwde [Philippe Marckloff] bier in Durbuy. Zijn recepten zijn onbekend.',
        'bieres.lead': 'Onze vier bieren in flessen van 33 cl.',
        'beer.blonde.notes': 'Een Belgisch blond bier met gerste- en tarwemout.',
        'beer.bohemian.notes': 'Een ondergistende pils met een frisse, droge afdronk.',
        'beer.amber.notes': 'Een moutig amberbier. Hetzelfde bier als Marckloff, met een ander etiket.',
        'beer.ipa.notes': 'De hopsoorten wisselen per brouwsel en geven onze IPA telkens een eigen aroma.',
        'bieres.shops': 'Waar koopt u onze bieren?',
        'bieres.launch': 'Het verhaal achter de vier etiketten',
        'carnet.lead': 'Drie verhalen uit de brouwerij, van de woorden op het etiket tot de keuze van de hop.',
        'carnet.item1.title': 'Vier etiketten, één nieuw bier',
        'carnet.item1.lede': 'Van de vier bieren die we op 30 juli in het kasteel voorstelden, was alleen Blonde du Château nieuw.',
    },
    'en': {
        'hero.subtitle': 'We brew four beers in small batches within the château walls.',
        'hero.beers': 'Our beers',
        'hero.shops': 'Where to buy',
        'hero.visits': 'Visit the brewery',
        'lieu.kicker': 'Durbuy Old Town',
        'lieu.p2': 'The towers of Château de Durbuy rise above the Ourthe. [The brewery] stands close to the château, inside the stone walls of the estate.',
        'lieu.p3': 'The d’Ursel family has cared for the estate since 1628.',
        'brasserie.kicker': 'From grain to beer',
        'brasserie.p1': 'On a brew day, the smell of warm malt fills our brewery inside the château walls. We mix crushed malt with hot water, then separate the grain from the sweet liquid we call wort.',
        'brasserie.p2': 'We boil the wort with hops, then cool it and add yeast. As the yeast turns the wort into beer, we track the temperature of each batch, from our Bohemian Pilsner to our Amber Ale.',
        'brasserie.line': '[Philippe Marckloff] brewed in Durbuy around 1560. His recipes are unknown.',
        'bieres.lead': 'Our four beers come in 330 ml bottles.',
        'beer.blonde.notes': 'A Belgian blonde ale brewed with barley and wheat malts.',
        'beer.bohemian.notes': 'A crisp, bottom-fermented pilsner with a dry finish.',
        'beer.amber.notes': 'A malty amber ale. It’s the same beer as Marckloff, with a different label.',
        'beer.ipa.notes': 'The hops change from brew to brew, giving each batch of our IPA its own aroma.',
        'bieres.shops': 'Where to buy our beers',
        'bieres.launch': 'The story behind the four labels',
        'carnet.lead': 'Three stories from the brewery, from the words on a label to the choice of hops.',
        'carnet.item1.title': 'Four labels, one new beer',
        'carnet.item1.lede': 'Of the four beers we presented at the château on 30 July, only Blonde du Château was new.',
    },
    'de': {
        'hero.subtitle': 'Innerhalb der Schlossmauern brauen wir vier Biere in kleinen Mengen.',
        'hero.beers': 'Unsere Biere',
        'hero.shops': 'Verkaufsstellen',
        'hero.visits': 'Brauerei besichtigen',
        'lieu.kicker': 'Altstadt von Durbuy',
        'lieu.p2': 'Über der Ourthe erheben sich die Türme des Schlosses von Durbuy. [Die Brauerei] liegt gleich neben dem Schloss, innerhalb der alten Steinmauern.',
        'lieu.p3': 'Seit 1628 kümmert sich die Familie d’Ursel um das Anwesen.',
        'brasserie.kicker': 'Vom Korn zum Bier',
        'brasserie.p1': 'Am Brautag duftet es in unserer Brauerei hinter den Schlossmauern nach warmem Malz. Wir mischen geschrotetes Malz mit heißem Wasser. Dann trennen wir die süße Flüssigkeit, die Würze, von den festen Bestandteilen.',
        'brasserie.p2': 'Wir kochen die Würze mit Hopfen, kühlen sie ab und geben Hefe hinzu. Nun beginnt die Gärung. Ob Bohemian Pilsner oder Amber Ale, wir überwachen die Temperatur jedes Suds, bis die Gärung abgeschlossen ist.',
        'brasserie.line': 'Um 1560 braute [Philippe Marckloff] in Durbuy Bier. Seine Rezepte sind unbekannt.',
        'bieres.lead': 'Unsere vier Biere in 0,33-Liter-Flaschen.',
        'beer.blonde.notes': 'Ein belgisches Blondbier aus Gersten- und Weizenmalz.',
        'beer.bohemian.notes': 'Ein untergäriges Pils mit einem klaren, trockenen Abgang.',
        'beer.amber.notes': 'Ein malzbetontes Amber Ale. Es ist dasselbe Bier wie Marckloff, mit einem anderen Etikett.',
        'beer.ipa.notes': 'Die Hopfensorten wechseln von Sud zu Sud und verleihen unserem IPA jedes Mal ein eigenes Aroma.',
        'bieres.shops': 'Wo es unsere Biere gibt',
        'bieres.launch': 'Die Geschichte der vier Etiketten',
        'carnet.lead': 'Drei Geschichten aus der Brauerei, vom Text auf dem Etikett bis zur Auswahl des Hopfens.',
        'carnet.item1.title': 'Vier Etiketten, ein neues Bier',
        'carnet.item1.lede': 'Von den vier Bieren, die wir am 30. Juli im Schloss vorstellten, war nur das Blonde du Château neu.',
    },
}


# The homepage is a selection, while the Journal index is chronological.
SELECTION = {
    'fr': 'Sélection du carnet',
    'nl': 'Een keuze uit het journaal',
    'en': 'Selected journal entries',
    'de': 'Auswahl aus dem Journal',
}

# Preserve the existing two Journal destinations in both HTML and setLang.
# The 18 May and 3 June notes describe fermentation checks, numbered batches and hops.
STORY_DATES = {'lieu.p2': '2026-05-18', 'brasserie.line': '2026-05-19'}


def rendered_copy(lang):
    prefix = visitor.home[lang] + 'journal/'
    for key, text in COPY[lang].items():
        value = html.escape(text, quote=False)
        if key in STORY_DATES:
            date = STORY_DATES[key]
            route, = (r for r in visitor.scope if r.startswith(prefix) and r.endswith(date + '/'))
            href = route[1:] if lang == 'fr' else route
            value = replace_one(value, r'\[([^\]]+)\]',
                                lambda m: f'<a class="inline-link" href="{html.escape(href)}">{m[1]}</a>')
        yield key, value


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
    # Keep two estate paragraphs, with a separate historical note.
    s = replace_one(s, r'\n +<p data-i18n="lieu\.p1">.*?</p>', '')
    s = replace_one(s, r'<p class="beer-teaser-note".*?</p>',
                    '<a class="brewery-primary" href="#points-de-vente"><span data-i18n="bieres.shops"></span><span aria-hidden="true">↓</span></a>')
    s = replace_one(s, r'\n +<p class="transition" data-i18n="bieres.transition">.*?</p>', '')

    # setLang runs on load. Keep the existing translation object and the static
    # fallback in sync without adding script, handlers or persistent state.
    s = replace_one(s, r'(<div class="carnet-list"(?: role="group")? aria-label=")[^"]*',
                    lambda m: m[1] + html.escape(SELECTION[l]))
    for key, text in rendered_copy(l):
        # Replace the whole paragraph, including old inline links and superscripts.
        content = r'.*?(?=</p>)' if key in ('lieu.p2', 'brasserie.p2') else r'[^<]*'
        s = replace_one(s, r'(data-i18n="' + re.escape(key) + r'">)' + content,
                        lambda m: m[1] + text)

    def localize(m):
        section = replace_one(m[0], r"\n          'lieu\.p1': [^\n]*,", '')
        for key, text in rendered_copy(m[1]):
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
