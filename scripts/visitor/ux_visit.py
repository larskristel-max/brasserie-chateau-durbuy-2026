"""V4.4 visit summary and enquiry layout, after visitor.transform."""
import re
from urllib.parse import quote, unquote

from visitor import esc, home, languages, once, read, replace_paragraph, terms, visits


COPY = {
    'fr': dict(
        heading='Visite guidée privée de la brasserie',
        visitTitle='Visite guidée privée de la brasserie à Durbuy',
        when='Sur rendez-vous · 1 h 30 à 2 h',
        intro='Découvrez comment nous brassons nos bières dans l’enceinte du château, au cœur de Durbuy. Dégustation comprise, sur rendez-vous uniquement.',
        brewing='Le domaine privé du château ouvre rarement ses grilles. Nous brassons toujours entre ses murs. Votre guide vous montre les cuves et décrit une journée de brassage. Le choix des bières à déguster dépend de nos stocks.',
        extras='Ni nourriture ni cadeaux ne sont compris.',
        options='Le tarif reste le même si vous ne buvez pas d’alcool. Pour une dégustation sans visite guidée, demandez une offre écrite distincte.',
        arrival='Rendez-vous au lieu indiqué dans notre e-mail de confirmation. Voici notre adresse postale.',
        tour='Votre guide vous présente les cuves et les étapes du brassage. La dégustation est comprise.',
        private='Le château est privé et ne se visite pas.',
        exclusive='Votre guide et votre créneau vous sont exclusivement réservés.',
        minimum='250 € au total pour 1 à 10 participants payants',
        rate='Au-delà de 10, comptez 25 € par personne supplémentaire. Les enfants de moins de 2 ans participent gratuitement. TVA comprise.',
        guides='En français, néerlandais ou anglais, selon la disponibilité du guide.',
        access='Le parcours n’est pas accessible en fauteuil roulant. Il n’y a pas de toilettes sur place.',
        plan='Détails et demande de visite',
        request='Proposer une date',
        mail='Préparer un e-mail',
        details='Et ensuite\u202f?',
        offer='Si le créneau et un guide sont disponibles, nous vous envoyons une offre avec le prix total et la date limite de paiement. Attendez notre e-mail de confirmation avant de venir.',
        deadline='Pour le virement, fiez-vous à la date et à l’heure indiquées dans l’offre (heure de Bruxelles).',
        payment='La réservation devient définitive si nous recevons le virement intégral dans ce délai.',
        included='La visite guidée privée comprend une dégustation.',
    ),
    'nl': dict(
        heading='Privérondleiding in de brouwerij',
        visitTitle='Privérondleiding in de brouwerij in Durbuy',
        when='Op afspraak · 1,5 tot 2 uur',
        intro='Ontdek binnen de kasteelmuren in hartje Durbuy hoe we bier brouwen. De proeverij is inbegrepen. Alleen op afspraak.',
        brewing='De poorten van het privédomein gaan zelden open. Binnen de kasteelmuren brouwen we nog steeds bier. Uw gids toont de brouwketels en beschrijft een brouwdag. Welke bieren u proeft, hangt af van de voorraad.',
        extras='Eten en geschenken zijn niet inbegrepen.',
        options='Wie geen alcohol drinkt, betaalt hetzelfde tarief. Voor een proeverij zonder rondleiding kunt u een apart schriftelijk aanbod vragen.',
        arrival='De exacte afspraakplaats staat in uw bevestigingsmail. Hieronder staat ons postadres.',
        tour='Uw gids laat de brouwketels zien en legt uit hoe we bier brouwen. De proeverij is inbegrepen.',
        private='Het kasteel is privé en niet toegankelijk voor bezoekers.',
        exclusive='De gids en het tijdstip zijn uitsluitend voor u en uw gezelschap gereserveerd.',
        minimum='€ 250 in totaal voor 1 tot 10 betalende bezoekers',
        rate='Vanaf de elfde betalende bezoeker komt er € 25 per persoon bij. Kinderen jonger dan 2 jaar gaan gratis mee. Inclusief btw.',
        guides='In het Nederlands, Frans of Engels, afhankelijk van de beschikbaarheid van de gids.',
        access='De route is niet rolstoeltoegankelijk. Er zijn geen toiletten ter plaatse.',
        plan='Details en bezoekaanvraag',
        request='Een datum voorstellen',
        mail='Een e-mail opstellen',
        details='Na uw aanvraag',
        offer='Zijn het tijdstip en een gids beschikbaar? Dan mailen we u een aanbod met de totaalprijs en de betalingstermijn. Wacht voor vertrek op onze bevestiging per e-mail.',
        deadline='De uiterste betaaldatum en het tijdstip in het aanbod gelden volgens de Brusselse tijd.',
        payment='Uw boeking is definitief zodra we het volledige bedrag op tijd per overschrijving ontvangen.',
        included='De privérondleiding is inclusief proeverij.',
    ),
    'en': dict(
        heading='Private guided brewery tour',
        visitTitle='Private guided brewery tour in Durbuy',
        when='By appointment · 1½–2 hours',
        intro='Step inside the château walls in the heart of Durbuy to see how we brew our beer. A tasting is included. Visits are by appointment only.',
        brewing='The private estate rarely opens its gates. Today, we still brew beer within these walls. Your guide shows you the vessels and walks you through a brew day. The beers you taste depend on what’s in stock.',
        extras='Food and gifts are excluded.',
        options='Non-drinkers pay the same rate. For a tasting without the tour, ask for a separate written offer.',
        arrival='Please go to the meeting point in your booking confirmation email. Our postal address is below.',
        tour='We’ll show you the brewing vessels and how we make our beers. A tasting is included.',
        private='The château is private and closed to visitors.',
        exclusive='Your guide and time slot are reserved just for you and your guests.',
        minimum='€250 total for 1–10 paying visitors',
        rate='Beyond 10, add €25 for each extra visitor aged 2 or over. Children under 2 visit free. VAT included.',
        guides='Tours in French, Dutch or English, subject to guide availability.',
        access='The route is not wheelchair accessible. There are no toilets on site.',
        plan='Visit details and enquiries',
        request='Request a date',
        mail='Draft an email',
        details='What happens next?',
        offer='If the time slot and a guide are available, we’ll email an offer with the total price and payment deadline. Wait for our confirmation email before travelling.',
        deadline='Check the exact date and time in your offer. The deadline is in Brussels time.',
        payment='Your booking is binding once we receive the full bank transfer by that deadline.',
        included='Your private guided tour includes a tasting.',
    ),
    'de': dict(
        heading='Private Brauereiführung',
        visitTitle='Private Brauereiführung in Durbuy',
        when='Nach Vereinbarung · 1,5 bis 2 Stunden',
        intro='Entdecken Sie hinter den Schlossmauern im Herzen von Durbuy, wie wir Bier brauen. Mit Verkostung, nur nach Terminvereinbarung.',
        brewing='Das private Schlossgelände öffnet nur selten seine Tore. Innerhalb der Schlossmauern brauen wir noch heute Bier. Ihr Guide zeigt die Braukessel und erklärt den Ablauf eines Brautags. Welche Biere Sie probieren, hängt vom Vorrat ab.',
        extras='Speisen und Geschenke sind nicht enthalten.',
        options='Wer keinen Alkohol trinkt, zahlt den gleichen Preis. Für eine Verkostung ohne Führung können Sie ein separates schriftliches Angebot anfordern.',
        arrival='Den genauen Treffpunkt finden Sie in Ihrer Bestätigungs-E-Mail. Unten steht unsere Postanschrift.',
        tour='Ihr Guide zeigt Ihnen die Braukessel und erklärt, wie wir Bier brauen. Die Verkostung ist inklusive.',
        private='Das Schloss ist privat und kann nicht besichtigt werden.',
        exclusive='Der Guide und der Termin sind ausschließlich für Sie und Ihre Gruppe reserviert.',
        minimum='250 € insgesamt für 1 bis 10 zahlende Gäste',
        rate='Ab dem 11. zahlenden Gast kommen jeweils 25 € hinzu. Kinder unter 2 Jahren sind kostenlos dabei. Inklusive MwSt.',
        guides='Auf Französisch, Niederländisch oder Englisch, je nach Verfügbarkeit der Guides.',
        access='Der Rundgang ist nicht mit dem Rollstuhl möglich. Vor Ort gibt es keine Toiletten.',
        plan='Besuchsdetails und Anfrage',
        request='Termin anfragen',
        mail='E-Mail entwerfen',
        details='Nach Ihrer Anfrage',
        offer='Sind der Termin und ein Guide verfügbar, erhalten Sie ein Angebot mit Gesamtpreis und Zahlungsfrist. Warten Sie vor der Anreise auf unsere Bestätigung per E-Mail.',
        deadline='Für die Zahlung gelten das Datum und die Uhrzeit im Angebot (Brüsseler Zeit).',
        payment='Ihre Buchung ist verbindlich, sobald der volle Betrag fristgerecht per Überweisung bei uns eingeht.',
        included='Die private Führung umfasst eine Verkostung.',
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
    # Keep the legacy focus-return target, but no dialog trigger. New copy is
    # local to the route so setLang cannot restore the old invitation.
    block = f"""<div class="visite-copy">
        <p class="kicker">{copy['when']}</p>
        <h2>{copy['heading']}</h2>
        <p>{copy['exclusive']} {copy['tour']}</p>
        <div class="tour-price">
          <p>{copy['minimum']}</p>
          <p>{copy['rate']}</p>
        </div>
        <p>{copy['guides']}</p>
        <a class="visit-plan visit-cta" href="{route}">{copy['plan']} <span aria-hidden="true">→</span></a>
        <p class="tour-access">{copy['private']} {copy['access']}</p>
      </div>
    """
    return s[:start] + block + s[end:]


def _destination(s, copy, questions, draft):
    # Keep the estate and the included experience together above the price.
    name = re.search(r'<h1>([^<]+)</h1>',s)[1]
    s = s.replace(name, copy['visitTitle'])
    first=s.index('<p>',s.index('</h1>'))
    s=s[:first]+'<p class="tour-intro">'+copy['intro']+s[s.index('</p>',first):]
    marker = '<p class="terms">'
    duration = re.search(r'<p class="terms"><span>[^<]+</span> <span>([^<]+)</span>',s)[1]
    price = (f"<p>{copy['exclusive']}</p>\n          " + marker +
             f"<span>{copy['minimum']}</span></p>" +
             f"<p>{copy['rate']}</p>")
    s = s[:s.index(marker)] + price + s[s.index('</p>',s.index(marker))+4:]
    actions = '<div class="actions">'
    s = once(s, actions, f"<p>{duration} · {copy['guides']}</p>\n          " + actions)
    s = replace_paragraph(s, 'included', 0, copy['brewing'])
    s = replace_paragraph(s, 'included', 2, copy['extras'] + ' ' + copy['private'])
    s = replace_paragraph(s, 'arrival', 0, copy['arrival'])
    start = s.index('<section id="included">')
    # Close with the exclusions, after tasting-only information.
    last = s.index('<p>' + esc(copy['extras']), start)
    s = s[:last] + f'<p class="tour-options">{copy["options"]}</p>\n          ' + s[last:]
    action = s.index('<a class="hero-action" href="#request">')
    s = s[:s.index('>', action)+1] + copy['request'] + ' <span aria-hidden="true">→</span>' + s[s.index('</a>', action):]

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
          <p class="tour-reply">{copy['offer']}</p>
          <p class="tour-quote">{copy['included']} {copy['minimum']}. {copy['rate']}</p>
          {access}
          {tail}</section>
        <section class="tour-details">
          <h2>{copy['details']}</h2>
          <p>{copy['deadline']}</p>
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
