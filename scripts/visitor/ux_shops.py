"""Localized wayfinding for existing V4.4 routes. No external resources loaded."""
from visitor import home, visits, languages, info, once, read, scope
from urllib.parse import urlencode
import re, json, html

def apply(s,l,path):
    i=languages.index(l)
    def t(*a):return a[i]
    visit=visits[i]
    if scope.get(path)=='promotional':
        # The neutral contact route is accessible even when declining entry.
        neutral=t('Contact sans entrer','Contact zonder de site te openen','Contact without entering','Kontakt ohne Altersbestätigung')
        s=once(s,'<noscript><p>',f'<a class="neutral-link" href="{info(l,0)}#enquiry-title">{neutral}</a><noscript><p>')
        s=once(s,'</head>','<style>#age-entry .neutral-link{display:inline-flex;align-items:center;min-height:44px;font-size:.94rem;color:inherit;text-underline-offset:.2em}</style></head>')
    if path in (home[l],visit,home[l]+'journal/'):
        s=once(s,'</head>','<style>#review-content > .safety{background:#ded3bf;color:#514433;border-block:1px solid #baab94;text-wrap:balance}</style></head>')
    if path==home[l]+'journal/':
        s=s.replace('href="'+home[l]+'#visite"', 'href="'+visit+'"')
    if path not in [home[l],visit]:return s
    def directions(name,addr):
        label=t('Itinéraire','Route','Directions','Anfahrt')
        dest='https://www.google.com/maps/dir/?'+urlencode({'api':1,'destination':addr+', Belgium'})
        return f'<a class="inline-link directions" href="{html.escape(dest)}" aria-label="{label} · {name}" target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>'
    def shop(m):
        name=m['name']
        addr=m['addr']
        href=m['href']
        text=t('Site','Website','Website','Website')
        link='' if name=='La Librairie' else f'<a class="inline-link" aria-label="{text} · {name}" {href}>{text} <span aria-hidden="true">↗</span></a>'
        actions='<span class="shop-links">'+directions(name,addr.replace('<br>',', '))+link+'</span>'
        if path==visit:return f'<address><strong>{name}</strong><br>{addr}{actions}</address>'
        area=t('Vieux Durbuy','Oude stad','Old Town','Altstadt') if 'Barvaux' not in addr else 'Barvaux'
        return f'<h3>{name} <span class="shop-area">— {area}</span></h3><address>{addr}{actions}</address>'
    home_pattern=r'<h3>(?P<name>[^<]+)</h3>\s*<address[^>]*><a class="inline-link" (?P<href>[^>]+)>(?P<addr>.*?)</a></address>'
    visit_pattern=r'<address><a class="inline-link" (?P<href>[^>]+)>(?P<name>[^<]+)</a><br>(?P<addr>.*?)</address>'
    s,n=re.subn(visit_pattern if path==visit else home_pattern,shop,s)
    assert n==(3 if path==visit else 4) and 'lesvillasdedurbuy' not in s,(path,n)
    s=once(s,'</head>','<style>'+read('ux_shops.css')+'</style></head>')
    if path==visit:return s
    # Retire the duplicate visit dialog. Legacy deep links are forwarded
    # only after the age screen unlocks, respecting localized destinations.
    def swap(start,stop,content=''):
        nonlocal s
        a=s.index(start)
        s=s[:a]+content+s[s.index(stop,a):]
    swap('  <!-- Contact modal -->','<div class="legal-end">','  <span id="contactModal" hidden></span>\n')
    swap('    /* ------------------------ Contact modal','    .contact-form {')
    swap('      // ------------------------ Contact modal','      // ------------------------ Order request',"""
      function openVisitRequest() {
        if (!document.body.hasAttribute('data-check') && location.hash === '#contactModal') {
          location.replace('"""+visit+"""#request');
        }
      }
      window.addEventListener('hashchange', openVisitRequest);
      document.addEventListener('review-entered', openVisitRequest);
      document.addEventListener('review-locked', () => { if (menuOpen) setOpen(false); });

""")
    s=s.replace('href="#visite"',f'href="{visit}"')
    s=re.sub(r"^ +'form\.teaser\.href': .*$",'',s,flags=re.M)
    s=re.sub(r'<a class="text-cta visit-cta" href="#contactModal".*?</a>','',s)
    # No stale dictionary overwrites for server-rendered, locale-specific text.
    def label(key,value):
        nonlocal s
        pattern=r' data-i18n="'+re.escape(key)+r'">[^<]*<'
        s,n=re.subn(pattern,lambda m:'>'+value+'<',s)
        assert n,key
    shopLabel=t('Points de vente','Waar te koop','Where to buy','Verkaufsstellen')
    label('nav.points',shopLabel)
    label('points.heading',t('Où acheter nos bières','Waar koopt u onze bieren?','Where to buy our beers','Wo Sie unsere Biere finden'))
    # Only the homepage includes Barvaux. Keep the existing stock advice and
    # localized Journal destination when replacing the generic introduction.
    lead=t('Trois boutiques du Vieux Durbuy et une à Barvaux vendent nos bières.',
           'U vindt onze bieren in drie winkels in de oude stad van Durbuy en in één winkel in Barvaux.',
           'Three shops in Durbuy’s Old Town and one in Barvaux sell our beers.',
           'Drei Geschäfte in der Altstadt von Durbuy und eines in Barvaux führen unsere Biere.')
    article=t('Une bière d’ici','Een bier van hier','A Beer from Here','Ein Bier von hier')
    intro=re.search(r' data-i18n="points\.lead">[^<]*(<a class="inline-link" href="[^"]+">)[^<]*</a>\.</p>',s)
    assert intro and s.count('class="shop-area">— Barvaux</span>')==1,path
    s=once(s,intro[0],'>'+lead+'</p>')
    journal=t('Carnet','Journaal','Journal','Notizen')
    reading=f'<p class="shop-reading">{journal} · {intro[1]}{article}</a></p>'
    enquiry='<div class="order-request" id="enquiry">'
    s=once(s,enquiry,reading+'\n          '+enquiry)
    s=re.sub(r"^ +'points\.lead': .*$",'',s,flags=re.M)
    if l in ('en','nl'):
        label('lieu.heading','The Estate' if l=='en' else 'Het domein')
        if l=='nl':label('nav.domaine','Domein')
    label('footer.label.domaine',t('Adresse postale','Postadres','Postal address','Postanschrift'))
    s=once(s,"Rue du Comte Théodule d'Ursel,&nbsp;2<br>6940 Durbuy<br>", "Rue du Comte Théodule d’Ursel&nbsp;2<br>6940&nbsp;Durbuy<br>")
    privacy=f'<a href="{info(l,1)}">'
    section=s.index('<div class="footer-info" id="contact"')
    first=s.index(privacy,section)
    last=s.index('</a>',first)+4
    s=s[:first]+'<p>'+s[first:last]+'</p>'+s[last:]
    beer=t('Bières et professionnels','Bier en zakelijke vragen','Beer and trade enquiries','Bier und Handel')
    tour=t('Visites sur rendez-vous','Bezoek op afspraak','Visits by appointment','Besuche nach Vereinbarung')
    label('points.request.cta',beer)
    label('footer.request',beer)
    s=once(s,'href="#enquiry">'+beer+'</a></p>',f'href="#enquiry">{beer}</a></p><p><a href="{visit}#request">{tour}</a></p>')
    details=t('Préparer la visite','Plan uw bezoek','Plan a visit','Besuch planen')
    answer=t('Oui, uniquement sur rendez-vous confirmé par e-mail. La visite guidée privée de la brasserie avec dégustation dure 1 h 30 à 2 h et vous est entièrement réservée. Comptez 250 € au total pour 1 à 10 visiteurs payants, puis 25 € par visiteur payant supplémentaire. La visite est payante dès 2 ans et gratuite avant 2 ans. TVA comprise.',
             'Ja, alleen op afspraak na bevestiging per e-mail. De privérondleiding door de brouwerij met proeverij duurt 1½ tot 2 uur en is uitsluitend voor uw gezelschap. U betaalt in totaal € 250 voor 1 tot 10 betalende bezoekers. Per extra betalende bezoeker komt er € 25 bij. Bezoekers vanaf 2 jaar betalen mee. Kinderen onder de 2 jaar mogen gratis mee. Btw inbegrepen.',
             'Yes, by appointment only, confirmed by email. The private guided brewery tour and tasting are just for your party and last 1½–2 hours. You pay €250 in total for 1–10 paying visitors. Each additional paying visitor costs €25. Everyone aged 2 or over counts towards the price. Children under 2 go free. VAT included.',
             'Ja, nur mit einem per E-Mail bestätigten Termin. Die private Brauereiführung mit Verkostung dauert 1½ bis 2 Stunden und ist nur für Sie und Ihre Begleitung reserviert. Der Gesamtpreis für 1 bis 10 zahlende Gäste beträgt 250 €. Für jeden weiteren zahlenden Gast kommen 25 € hinzu. Gäste ab 2 Jahren zahlen, Kinder unter 2 Jahren sind kostenlos dabei. Alle Preise inklusive MwSt.')
    postal=t('La brasserie se trouve sur le domaine privé du château de Durbuy. Notre adresse postale est le 2, rue du Comte Théodule d’Ursel, 6940 Durbuy, Belgique. Pour votre visite, rendez-vous au lieu indiqué dans notre e-mail de confirmation.',
             'De brouwerij ligt op het privédomein van het kasteel van Durbuy. Ons postadres is Rue du Comte Théodule d’Ursel 2, 6940 Durbuy, België. In de bevestigingsmail leest u waar we precies afspreken.',
             'The brewery is on the private grounds of Durbuy Castle. Our postal address is Rue du Comte Théodule d’Ursel 2, 6940 Durbuy, Belgium. For your visit, use the meeting point in your confirmation email.',
             'Die Brauerei liegt auf dem privaten Schlossgelände in Durbuy. Unsere Postanschrift lautet Rue du Comte Théodule d’Ursel 2, 6940 Durbuy, Belgien. Den genauen Treffpunkt für Ihren Besuch finden Sie in unserer Bestätigungs-E-Mail.')
    access=t('Non. Les visites se font uniquement sur rendez-vous. Attendez notre e-mail de confirmation avant de venir. Pour acheter nos bières, adressez-vous aux boutiques locales.',
             'Nee. U kunt de brouwerij alleen op afspraak bezoeken. Wacht voor vertrek op onze bevestiging per e-mail. Onze bieren koopt u in de plaatselijke winkels.',
             'No. Visits are by appointment only. Please wait for our confirmation email before travelling. To buy our beers, visit one of the local shops.',
             'Nein. Besuche sind nur nach Vereinbarung möglich. Bitte warten Sie vor der Anreise auf unsere Bestätigung per E-Mail. Unsere Biere erhalten Sie in den Geschäften vor Ort.')
    advice=re.search(r'<p class="stock-advice" data-i18n="points.stock">([^<]+)</p>',s)
    assert advice,path
    history=t('Philippe Marckloff brassait à Durbuy vers 1560. Nous ignorons quelles recettes il utilisait. Notre bière porte son nom en hommage à ce brasseur de Durbuy.',
              'Philippe Marckloff brouwde rond 1560 bier in Durbuy. We kennen zijn recepten niet. Met de naam Marckloff eren we deze lokale brouwer.',
              'Philippe Marckloff brewed beer in Durbuy around 1560. We named a beer after him. His recipes are unknown.',
              'Philippe Marckloff braute um 1560 in Durbuy Bier. Seine Rezepte sind unbekannt. Mit dem Namen Marckloff erinnern wir an diesen Brauer aus Durbuy.')
    copy={'a1':postal, 'a2':answer, 'a3':access, 'a5':history, 'a6':lead+' '+html.unescape(advice[1])}
    if l=='nl':
        copy.update(q2='Kunt u de brouwerij bezoeken?', q6='Waar vindt u de bieren?')
    # Each locale has its own URL. Keep the validator's data-i18n markers,
    # but retire superseded keys so setLang cannot restore older text.
    routes={'a2':(visit,details), 'a3':('#points-de-vente',shopLabel), 'a6':('#points-de-vente',shopLabel)}
    for key,value in copy.items():
        tag='p' if key.startswith('a') else 'summary'
        start=f'<{tag} data-i18n="faq.{key}">'
        end=f'</{tag}>'
        old=re.search(re.escape(start)+r'[^<]*'+end,s)
        assert old,(path,key)
        block=start+html.escape(value,quote=False)+end
        if key in routes:
            href,title=routes[key]
            block+=f'<a class="faq-route" href="{href}">{title} <span aria-hidden="true">→</span></a>'
        s=once(s,old[0],block)
        s=re.sub(r"^ +'faq\."+key+r"': .*\n",'',s,flags=re.M)
    # Language generation precedes this component. Use the same values for
    # the final localized FAQ and the brewery's public access property.
    def faq(m):
        data=json.loads(m[2])
        if data.get('@type')=='FAQPage':
            for key,value in copy.items():
                item=data['mainEntity'][int(key[1:])-1]
                if key.startswith('a'):item['acceptedAnswer']['text']=value
                else:item['name']=value
        elif 'Brewery' in data.get('@type',[]):
            data['additionalProperty'][0]['value']=answer
        else:return m[0]
        return m[1]+json.dumps(data,ensure_ascii=False,indent=2)+m[3]
    s=re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)',faq,s,flags=re.S)
    return s
