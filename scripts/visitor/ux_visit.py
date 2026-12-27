"""V4.4 visit summary and enquiry layout, after visitor.transform."""
import re
from urllib.parse import quote, unquote

from visitor import esc, home, languages, once, read, terms, visits


COPY = {
    'fr': dict(
        when='Sur rendez-vous · 1 h 30 à 2 h',
        intro='Au cœur de Durbuy, le domaine privé du château ouvre rarement ses grilles. La brasserie se visite sur rendez-vous.',
        tour='Votre guide vous présente les cuves et les étapes du brassage.',
        private='Le château est privé et ne se visite pas.',
        exclusive='Une fois la visite confirmée, le guide et le créneau vous sont réservés en exclusivité, même si vous venez seul.',
        minimum='250 € minimum par visite',
        rate='25 € par personne dès 2 ans, TVA comprise. Gratuit avant 2 ans.',
        examples='Pour 2 participants payants, 250 € au total. Pour 12, 300 €.',
        guides='En français, néerlandais ou anglais, selon la disponibilité du guide.',
        access='Le parcours n’est pas accessible en fauteuil roulant. Il n’y a pas de toilettes sur place.',
        plan='Détails et demande de visite',
        request='Proposer une date',
        mail='Préparer un e-mail',
        details='Et ensuite\u202f?',
        offer='Si le créneau et un guide sont disponibles, nous vous envoyons une offre par e-mail avec le montant total et la date et l’heure limites de paiement (heure de Bruxelles).',
        payment='Votre réservation est définitive dès réception du virement intégral dans ce délai. Attendez notre e-mail de confirmation avant de venir.',
        included='Visite guidée avec dégustation incluse.',
        example='Par exemple, la visite coûte 250 € au total pour 2 participants payants et 300 € pour 12.',
    ),
    'nl': dict(
        when='Op afspraak · 1,5 tot 2 uur',
        intro='Het privédomein van het kasteel in hartje Durbuy opent zelden zijn poorten voor het publiek. U kunt de brouwerij op afspraak bezoeken.',
        tour='Uw gids toont de brouwketels en legt uit hoe we bier brouwen.',
        private='Het kasteel is privé en niet toegankelijk voor bezoekers.',
        exclusive='Na bevestiging reserveren we de gids en het tijdstip uitsluitend voor u, ook als u alleen komt.',
        minimum='Minimaal € 250 per bezoek',
        rate='€ 25 per persoon vanaf 2 jaar, inclusief btw. Kinderen jonger dan 2 jaar gaan gratis mee.',
        examples='Voor 2 betalende bezoekers betaalt u samen € 250. Voor 12 is dat € 300.',
        guides='In het Nederlands, Frans of Engels, afhankelijk van de beschikbaarheid van de gids.',
        access='De route is niet rolstoeltoegankelijk. Er zijn geen toiletten ter plaatse.',
        plan='Details en bezoekaanvraag',
        request='Een datum voorstellen',
        mail='Een e-mail opstellen',
        details='Na uw aanvraag',
        offer='Als het tijdstip en een gids beschikbaar zijn, mailen we u een aanbod met het totaalbedrag en de uiterste betaaldatum en -tijd (Brusselse tijd).',
        payment='Uw boeking is definitief zodra we het volledige bedrag op tijd per overschrijving ontvangen. Wacht voor vertrek op onze bevestiging per e-mail.',
        included='Rondleiding met proeverij inbegrepen.',
        example='Voor 2 betalende bezoekers betaalt u bijvoorbeeld € 250 in totaal, voor 12 is dat € 300.',
    ),
    'en': dict(
        when='By appointment · 1½–2 hours',
        intro='In the heart of Durbuy, the private château estate rarely opens its gates. Guided visits to the brewery are by appointment.',
        tour='Your guide will show you the brewing vessels and explain how we brew our beer.',
        private='The château is private and closed to visitors.',
        exclusive='Once we confirm your visit, the guide and time are reserved just for you, even if you come on your own.',
        minimum='€250 minimum per visit',
        rate='€25 per person aged 2 or over, including VAT. Children under 2 visit free.',
        examples='For 2 paying visitors, the total is €250. For 12, it’s €300.',
        guides='Tours in French, Dutch or English, subject to guide availability.',
        access='The route is not wheelchair accessible. There are no toilets on site.',
        plan='Visit details and enquiries',
        request='Request a date',
        mail='Draft an email',
        details='What happens next?',
        offer='If the time slot and a guide are available, we’ll email you an offer with the total price and payment deadline in Brussels time.',
        payment='Your booking is binding once we receive the full bank transfer by that deadline. Please wait for our confirmation email before travelling.',
        included='The guided tour includes a tasting.',
        example='For example, the total is €250 for 2 paying guests and €300 for 12.',
    ),
    'de': dict(
        when='Nach Vereinbarung · 1,5 bis 2 Stunden',
        intro='Mitten in Durbuy öffnet das private Schlossgelände nur selten seine Tore. Führungen durch die Brauerei finden nach Vereinbarung statt.',
        tour='Ihr Guide zeigt Ihnen die Braukessel und erklärt, wie wir Bier brauen.',
        private='Das Schloss ist privat und kann nicht besichtigt werden.',
        exclusive='Nach der Bestätigung sind der Guide und der Termin ausschließlich für Sie reserviert, auch wenn Sie allein kommen.',
        minimum='Mindestens 250 € pro Besuch',
        rate='25 € pro Person ab 2 Jahren inkl. MwSt. Unter 2 Jahren kostenlos.',
        examples='Für 2 zahlende Gäste sind es insgesamt 250 €, für 12 sind es 300 €.',
        guides='Auf Französisch, Niederländisch oder Englisch, je nach Verfügbarkeit der Guides.',
        access='Der Rundgang ist nicht mit dem Rollstuhl möglich. Vor Ort gibt es keine Toiletten.',
        plan='Besuchsdetails und Anfrage',
        request='Termin anfragen',
        mail='E-Mail entwerfen',
        details='Nach Ihrer Anfrage',
        offer='Sind der Termin und ein Guide verfügbar, erhalten Sie per E-Mail ein Angebot mit dem Gesamtpreis und der genauen Zahlungsfrist (Brüsseler Zeit).',
        payment='Ihre Buchung ist verbindlich, sobald der volle Betrag fristgerecht per Überweisung bei uns eingeht. Bitte warten Sie vor der Anreise auf unsere Bestätigung per E-Mail.',
        included='Die Führung umfasst eine Verkostung.',
        example='Für 2 zahlende Gäste kostet die Führung zum Beispiel insgesamt 250 €, für 12 sind es 300 €.',
    ),
}


MAIL = {
    'fr': dict(
        summary='Modèle à copier dans votre messagerie',
        subject='Objet', label='Message à copier', separator=' :',
        hint='Indiquez les effectifs sans liste de noms ni données médicales.',
        greeting='Bonjour,', closing='Merci,',
        fields=('Nom de la personne qui organise la visite', 'Date souhaitée',
                'Autre date possible (facultative)', 'Nombre total de participants',
                'Participants payants (2 ans et plus)', 'Enfants de moins de 2 ans (entrée gratuite)',
                'Langue souhaitée pour la visite (français, néerlandais ou anglais)'),
    ),
    'nl': dict(
        summary='Voorbeeld voor uw webmail',
        subject='Onderwerp', label='Bericht om te kopiëren',
        hint='Vermeld alleen aantallen, zonder namenlijst of medische gegevens.',
        greeting='Beste,', closing='Met vriendelijke groet,',
        fields=('Naam van de organisator', 'Voorkeursdatum',
                'Alternatieve datum (optioneel)', 'Totaal aantal deelnemers',
                'Betalende deelnemers (vanaf 2 jaar)', 'Kinderen jonger dan 2 jaar (gratis)',
                'Gewenste taal van de rondleiding (Nederlands, Frans of Engels)'),
    ),
    'en': dict(
        summary='Using webmail? Copy the template',
        subject='Subject', label='Message to copy',
        hint='Use counts only for guests. Leave out guest names and medical information.',
        greeting='Hello,', closing='Thank you,',
        fields=('Organiser’s name', 'Preferred date',
                'Alternative date (optional)', 'Total number of visitors',
                'Paying visitors aged 2 or over', 'Children under 2 (free)',
                'Preferred tour language (French, Dutch or English)'),
    ),
    'de': dict(
        summary='E-Mail-Vorlage zum Kopieren',
        subject='Betreff', label='Nachricht zum Kopieren',
        hint='Bitte geben Sie nur die Anzahl der Gäste an, keine Namensliste oder medizinischen Angaben.',
        greeting='Guten Tag,', closing='Mit freundlichen Grüßen',
        fields=('Name der organisierenden Person', 'Wunschtermin',
                'Alternativtermin (optional)', 'Gesamtzahl der Gäste',
                'Davon zahlende Gäste ab 2 Jahren', 'Davon Kinder unter 2 Jahren (kostenlos)',
                'Gewünschte Führungssprache (Französisch, Niederländisch oder Englisch)'),
    ),
}


def _mail_template(tail, draft):
    # Keep the existing address and subject. Both routes use the same plain text.
    match = re.search(r'<a class="mail"[^>]*href="mailto:[^"?]+\?subject=([^"&]+)&amp;body=([^"&]+)"', tail)
    if not match:
        raise ValueError('Expected a visit email with a subject and body')
    subject = unquote(match[1])
    fields = [field + draft.get('separator', ':') for field in draft['fields']]
    body = '\n'.join([draft['greeting'], '', *fields, '', draft['closing']])
    encoded = quote(body.replace('\n', '\r\n'), safe='')
    tail = tail[:match.start(2)] + encoded + tail[match.end(2):]
    return tail.rstrip() + f"""
          <details class="mail-template">
            <summary>{esc(draft['summary'])}</summary>
            <p>{esc(draft['subject'])} · <span>{esc(subject)}</span></p>
            <p id="template-hint">{esc(draft['hint'])}</p>
            <label for="template-body">{esc(draft['label'])}</label>
            <textarea id="template-body" readonly rows="11" aria-describedby="template-hint">{esc(body)}</textarea>
          </details>
        """


def _summary(s, copy, route):
    start = s.index('<div class="visite-copy">', s.index('<section id="visite"'))
    end = s.index('</section>', start)
    title = re.search(r'<h2>.*?</h2>', s[start:end], re.S).group()
    # Keep the legacy focus-return target, but no dialog trigger. New copy is
    # local to the route so setLang cannot restore the old invitation.
    block = f"""<div class="visite-copy">
        <p class="kicker">{copy['when']}</p>
        {title}
        <p>{copy['tour']} {copy['exclusive']}</p>
        <div class="tour-price">
          <p>{copy['minimum']}</p>
          <p>{copy['rate']}</p>
          <p>{copy['examples']}</p>
        </div>
        <p>{copy['guides']}</p>
        <a class="visit-plan visit-cta" href="{route}">{copy['plan']} <span aria-hidden="true">→</span></a>
        <p class="tour-access">{copy['private']} {copy['access']}</p>
      </div>
    """
    return s[:start] + block + s[end:]


def _destination(s, copy, questions, draft):
    # Describe the guided visit here. Tasting specifics stay under inclusions.
    first=s.index('<p>',s.index('</h1>'))
    s=s[:first]+'<p>'+copy['intro']+s[s.index('</p>',first):]
    marker = '<p class="terms">'
    s = once(s, marker, f"<p>{copy['exclusive']}</p>\n          " + marker)
    actions = '<div class="actions">'
    s = once(s, actions, f"<p>{copy['guides']}</p>\n          " + actions)
    start = s.index('<section id="included">')
    stop = s.index('</section>', start)
    s = s[:stop] + f"<p>{copy['private']}</p>\n        " + s[stop:]
    action = s.index('<a class="hero-action" href="#request">')
    s = s[:s.index('>', action)+1] + copy['request'] + s[s.index('</a>', action):]

    # Keep the full offer and acceptance clauses in the linked V4.4 terms.
    # Preserve the enquiry, privacy and terms links and address fallback.
    start = s.index('<section id="request"')
    end = s.index('</section>', start)
    request = s[start:end]
    _, _, ask, _, _, access = re.findall(r'<p>.*?</p>', request, re.S)
    assert ask == '<p>' + esc(questions) + '</p>'
    tail = request[request.index('<div class="collection">'):]
    label = tail.index('>', tail.index('<a class="mail"')) + 1
    tail = tail[:label] + copy['mail'] + tail[tail.index('</a>', label):]
    tail = _mail_template(tail, draft)
    opening = request[:request.index('<p>')]
    compact = f"""{opening}{ask}
          <p class="tour-quote">{copy['included']} {copy['minimum']} · {copy['rate']}</p>
          <p>{copy['example']}</p>
          {access}
          {tail}</section>
        <section class="tour-details">
          <h2>{copy['details']}</h2>
          <p>{copy['offer']}</p>
          <p>{copy['payment']}</p>
        """
    pair = s.rindex('<div class="pair">', 0, start)
    return s[:pair] + once(s[pair:start], 'class="pair"', 'class="pair tour-request"') + compact + s[end:]


def apply(s, l, path):
    if l not in home:
        return s
    route = visits[languages.index(l)]
    if path not in (home[l], route):
        return s
    copy = {key: esc(value) for key, value in COPY[l].items()}
    if path == home[l]:
        s = _summary(s, copy, route)
    else:
        s = _destination(s, copy, terms[l]['sections']['request'][1], MAIL[l])
    return once(s, '</head>', '<style>' + read('ux_visit.css') + '</style></head>')
