"""Public search and share metadata for the visitor renderer. No network or file I/O."""
import html
import json
import re

ESTATE = 'https://brasseriechateaudurbuy.be/src/assets/hero-chateau-1280w.jpg'
RAIN = 'https://brasseriechateaudurbuy.be/src/assets/journal-rain-blonde-moody-1280w.webp'
COPY = {
    'fr': {
        'visit_path': '/visiter-la-brasserie/',
        'home': 'Au cœur de Durbuy, la Brasserie du Château de Durbuy brasse ses bières dans l’enceinte du château. Visites guidées sur rendez-vous.',
        'visit': 'Visite guidée de la brasserie à Durbuy sur rendez-vous. Durée de 1 h 30 à 2 h. Tarif de 25 € par personne dès 2 ans, minimum 250 € par visite.',
        'journal': 'Le carnet de la Brasserie du Château de Durbuy retrace l’histoire brassicole de la ville et la vie du domaine au fil des saisons.',
        'launch': 'Le 30 juillet 2026, la brasserie a présenté quatre étiquettes au Château de Durbuy. Le brasseur explique ce qui change et ce qui reste.',
        'launch_title': 'Quatre étiquettes au Château de Durbuy',
        'alt': 'Le domaine du Château de Durbuy au bord de l’Ourthe.',
    },
    'nl': {
        'visit_path': '/nl/brouwerij-bezoeken/',
        'home': 'In het hart van Durbuy brouwt Brasserie du Château de Durbuy haar bier binnen de kasteelmuren. Rondleidingen zijn mogelijk op afspraak.',
        'visit': 'Rondleiding in de brouwerij in Durbuy op afspraak. Het bezoek duurt 1,5 tot 2 uur en kost € 25 per persoon vanaf 2 jaar, met een minimum van € 250 per bezoek.',
        'journal': 'Het journaal van Brasserie du Château de Durbuy vertelt over de brouwgeschiedenis van Durbuy en de seizoenen op het kasteeldomein.',
        'launch': 'Op 30 juli 2026 stelde de brouwerij vier etiketten voor in het Château de Durbuy. De brouwer legt uit wat er verandert en wat hetzelfde blijft.',
        'launch_title': 'Vier etiketten in het Château de Durbuy',
        'alt': 'Het domein van Château de Durbuy aan de Ourthe.',
    },
    'en': {
        'visit_path': '/en/visit-the-brewery/',
        'home': 'Brasserie du Château de Durbuy brews its beer within the château walls in the heart of Durbuy. Guided tours are available by appointment.',
        'visit': 'Guided brewery tours in Durbuy are by appointment. A tour lasts 1½–2 hours and costs €25 per person aged 2 or over, with a minimum of €250 per visit.',
        'journal': 'The journal of Brasserie du Château de Durbuy traces the town’s brewing history and the changing seasons on the château estate.',
        'launch': 'The brewery presented four labels at the Château de Durbuy on 30 July 2026. The brewer explains what changed and what stayed the same.',
        'launch_title': 'Four labels at the Château de Durbuy',
        'alt': 'The Château de Durbuy estate beside the Ourthe.',
    },
    'de': {
        'visit_path': '/de/brauerei-besuchen/',
        'home': 'Im Herzen von Durbuy braut die Brasserie du Château de Durbuy ihr Bier innerhalb der Schlossmauern. Führungen sind nach Vereinbarung möglich.',
        'visit': 'Brauereiführung in Durbuy nach Vereinbarung. Die Führung dauert 1,5 bis 2 Stunden und kostet 25 € pro Person ab 2 Jahren, mindestens 250 € pro Besuch.',
        'journal': 'Das Journal der Brasserie du Château de Durbuy erzählt von der Braugeschichte der Stadt und den Jahreszeiten auf dem Schlossgelände.',
        'launch': 'Am 30. Juli 2026 stellte die Brauerei im Château de Durbuy vier Etiketten vor. Der Brauer erklärt, was sich geändert hat und was geblieben ist.',
        'launch_title': 'Vier Etiketten im Château de Durbuy',
        'alt': 'Das Anwesen des Château de Durbuy an der Ourthe.',
    },
}


def neutral_share(s, l, path):
    """Update preview data only. Call after applying visitor prices to the source HTML."""
    copy = COPY[l]
    home = '/' if l == 'fr' else f'/{l}/'
    journal = home + 'journal/'
    kind = {home: 'home', copy['visit_path']: 'visit', journal: 'journal'}.get(path)
    if path.startswith(journal) and path.endswith('2026-07-30/'):
        kind = 'launch'
    elif path.startswith(journal) and path.endswith('2026-08-18/'):
        kind = 'rain'
    if kind is None:
        return s

    head, sep, body = s.partition('</head>')
    if not sep:
        raise ValueError(f'{path} missing head boundary')

    def replace_one(pattern, replace):
        nonlocal head
        head, count = re.subn(pattern, replace, head)
        if count != 1:
            raise ValueError(f'{path} expected one match for {pattern}, found {count}')

    def meta(key, value):
        attr = 'property' if key.startswith('og:') else 'name'
        replace_one(f'(<meta {attr}="{re.escape(key)}" content=")[^"]*(" */>)',
                    lambda m: m[1] + html.escape(value) + m[2])

    if kind != 'rain':
        description = copy[kind]
        meta('description', description)
        meta('og:description', description)
        # Visit templates provide only twitter:card and inherit the OG fields.
        if kind != 'visit' or 'name="twitter:description"' in head:
            meta('twitter:description', description)
    if kind in ('home', 'launch'):
        title = 'Brasserie du Château de Durbuy' if kind == 'home' else copy['launch_title']
        for field in ('og:title', 'twitter:title'):
            meta(field, title)
    if kind in ('launch', 'rain'):
        for field in ('og:image:alt', 'twitter:image:alt'):
            meta(field, copy['alt'])
    # Keep the FAQ graph and original formatting. The Journal index embeds the rain image too.
    def graph(m):
        data = m[0]
        if kind in ('rain', 'journal'):
            data = data.replace(RAIN, ESTATE)
        if kind != 'rain':
            data = re.sub(r'("description"\s*:\s*)"(?:[^"\\]|\\.)*"',
                          lambda part: part[1] + json.dumps(copy[kind], ensure_ascii=False), data)
        return data

    head = re.sub(r'<script type="application/ld[+]json">.*?</script>', graph, head, flags=re.S)
    if kind == 'rain':
        for field in ('og:image', 'twitter:image'):
            meta(field, ESTATE)
        # Intrinsic size of the existing hero-chateau-1280w.jpg.
        for axis, value in (('height', '851'), ('width', '1280')):
            field = 'og:image:' + axis
            if f'property="{field}"' in head:
                meta(field, value)
            else:
                replace_one(r'<meta property="og:image" content="[^"]+" */>',
                            lambda m: m[0] + f'\n  <meta property="{field}" content="{value}" />')
    return head + sep + body
