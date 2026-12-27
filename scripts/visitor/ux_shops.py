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
        return f'<h3>{name}<span class="shop-area">{area}</span></h3><address>{addr}{actions}</address>'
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
    s,n=re.subn(r' data-i18n="points\.lead">[^<]*(<a class="inline-link" href="[^"]+">)[^<]*</a>\.</p>',
                lambda m:'>'+lead+' '+m[1]+article+'</a></p>',s)
    assert n==1 and s.count('class="shop-area">Barvaux</span>')==1,path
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
    answer=t('Oui, sur rendez-vous, seul ou en groupe. La visite guidée avec dégustation dure 1 h 30 à 2 h. Le tarif est de 25 € par personne dès 2 ans, avec un minimum de 250 € par visite, TVA comprise.',
             'Ja, op afspraak, alleen of in groep. De rondleiding met proeverij duurt 1½ tot 2 uur. U betaalt € 25 per persoon vanaf 2 jaar, met een minimum van € 250 per bezoek, inclusief btw.',
             'Yes, by appointment, on your own or with a group. The guided tour and tasting last 1½–2 hours. The price is €25 per person aged 2 or over, with a €250 minimum per visit, including VAT.',
             'Ja, nach Vereinbarung, allein oder in der Gruppe. Die Führung mit Verkostung dauert 1½ bis 2 Stunden. Sie zahlen 25 € pro Person ab 2 Jahren und mindestens 250 € pro Besuch, inklusive MwSt.')
    def faq(m):
        data=json.loads(m[2])
        if data.get('@type')!='FAQPage':return m[0]
        data['mainEntity'][1]['acceptedAnswer']['text']=answer
        if l=='nl':
            data['mainEntity'][1]['name']='Kunt u de brouwerij bezoeken?'
            data['mainEntity'][5]['name']='Waar vindt u de bieren?'
        return m[1]+json.dumps(data,ensure_ascii=False,indent=2)+m[3]
    s=re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)',faq,s,flags=re.S)
    # Localized markup is complete before JavaScript runs.
    s=s.replace("if (dict[key] != null) el.innerHTML", "if (['faq.a2','faq.q2','faq.q6'].includes(key)) return;\n          if (dict[key] != null) el.innerHTML")
    s=re.sub(r'(<p data-i18n="faq.a2">).*?</p>',r'\g<1>'+answer+'</p><a class="faq-route" href="'+visit+'">'+details+' →</a>',s)
    s=re.sub(r'(<p data-i18n="faq.a6">.*?</p>)',r'\g<1><a class="faq-route" href="#points-de-vente">'+shopLabel+' →</a>',s)
    if l=='nl':
        s=s.replace('Kun je de brouwerij bezoeken?', 'Kunt u de brouwerij bezoeken?').replace('Waar vind je de bieren?', 'Waar vindt u de bieren?')
    return s
