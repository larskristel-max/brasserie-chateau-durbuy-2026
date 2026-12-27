"""Shared visitor page generation for the isolated review and offline candidate."""
from pathlib import Path
import re, json, html
from share import neutral_share
here=Path(__file__).resolve().parent
read=lambda f:(here/f).read_text()
load=lambda f:json.loads(read(f+'.json'))
notices,terms,alc,scope=map(load,('notices','terms','alcohol','promotion'))
languages=['fr','nl','en','de']
visits=['/visiter-la-brasserie/','/nl/brouwerij-bezoeken/','/en/visit-the-brewery/','/de/brauerei-besuchen/']
home=dict(zip(languages,['/','/nl/','/en/','/de/']))
slug=dict(zip(languages,[['mentions-legales','confidentialite','conditions-visites'],['wettelijke-informatie','privacy','bezoekvoorwaarden'],['legal','privacy','visit-terms'],['impressum','datenschutz','besuchsbedingungen']]))
labels=dict(zip(languages,[
 ['Conditions de visite','facultatif','Projet privé · Identité, coordonnées et pratiques à vérifier avant publication.','Pour entrer, activez JavaScript.','À vérifier avant publication · Le texte proposé et le message de la convention diffèrent.'],
 ['Bezoekvoorwaarden','optioneel','Privéontwerp · Identiteit, contactgegevens en werkwijze nog te controleren.','Schakel JavaScript in om verder te gaan.','Te controleren · De voorgestelde tekst verschilt van de waarschuwing in het convenant.'],
 ['Visit terms','optional','Private draft · Operator, contact details and practices require verification before publication.','Enable JavaScript to enter.','Editorial review · The proposed wording differs from the industry warning.'],
 ['Besuchsbedingungen','optional','Privater Entwurf · Betreiber, Kontaktdaten und Abläufe vor Veröffentlichung prüfen.','Aktivieren Sie JavaScript, um fortzufahren.','Redaktionelle Prüfung · Der vorgeschlagene Wortlaut weicht vom Warnhinweis der Vereinbarung ab.']]))
def info(l,k):return home[l]+slug[l][k]+'/'
def esc(s):return html.escape(s,quote=False)
def link(l,k):
 return '<a href="'+info(l,k)+'">'+esc([notices[l]['legalTitle'],notices[l]['privacyTitle'],labels[l][0]][k])+'</a>'
def links(l,keys=(0,1,2)):return '<div class="info-links">'+''.join(link(l,k) for k in keys)+'</div>'
def langbar(l,route):
 return '<div class="locales">'+''.join(('<span aria-current="page">'+j.upper()+'</span>') if j==l else '<a lang="'+j+'" hreflang="'+j+'" href="'+route(j)+'">'+j.upper()+'</a>' for j in languages)+'</div>'
def end(l):return '<div class="legal-end"><div class="entity">La Brasserie du Château de Durbuy SRL · 0553.910.976</div>'+links(l)+'</div>'
def warn(l):return '<div class="safety" lang="'+l+'">'+esc(alc[l]['warning'])+'</div>'
def entry(l,path):
 a=alc[l]
 def alt(j):
  if path in visits:return visits[languages.index(j)]
  if path in home.values():return home[j]
  if path.endswith('/journal/'):return home[j]+'journal/'
  return next(x for x in scope if x.startswith(home[j]+'journal/') and x.endswith(path[-11:]))
 return f'''<div id="age-entry" role="dialog" aria-modal="true" tabindex="-1" aria-labelledby="age-title" aria-describedby="age-note"><div class="entry-wrap">
 {langbar(l,alt)}
 <img src="/src/assets/logo-crest.png" alt="" width="68" height="68">
 <p class="estate-name">Brasserie du Château de Durbuy</p>
 <h2 class="entry-title" id="age-title">{esc(a['title'])}</h2>
 <p class="entry-note" id="age-note">{esc(a['notice'])}</p>
 <div class="choices"><button type="button" id="age-enter" hidden>{esc(a['enter'])}</button>
 <a href="{info(l,0)}">{esc(a['exit'])}</a></div>
 <noscript><p>{labels[l][3]}</p></noscript>
 {links(l,(0,1))}</div>{warn(l)}</div>'''
def neutral_enquiry(l, source, private):
 # Use the same locale's already isolated preview or reviewed candidate.
 # Only the enquiry fields, validation, transport and order vocabulary are copied.
 if not source or f'<html lang="{l}"' not in source:
  raise ValueError('Missing localised enquiry source')
 def between(start,stop):
  if source.count(start)!=1: raise ValueError('Ambiguous enquiry fragment: '+start)
  left=source.index(start)
  return source[left:source.index(stop,left)]
 form=between('<form class="contact-form" id="orderRequestForm"','</form>')+'</form>'
 if private:
  assert 'method="dialog"' in form and 'id="previewDraft"' in form and 'id="orderDraft"' not in form
 else:
  assert 'method="post"' in form and 'id="orderDraft"' in form and 'id="previewDraft"' not in form
 assert collection(l) in form
 form=once(form,'class="info-links"','class="neutral-privacy"')
 form=once(form,'id="orderRequestForm"','id="orderRequestForm" aria-labelledby="enquiry-title"')
 script=between("      const orderPanel = document.getElementById('orderRequestPanel');",'      function setOrderOpen(')
 script+=between("      orderType.addEventListener('change', updateOrderVat);",'      // ------------------------ Language switcher')
 dictionary=source.split('      const translations = {',1)[1]
 language=dictionary.split('        '+l+': {',1)[1].split('\n        }',1)[0]
 entries=[line for line in language.splitlines() if line.startswith("          'order.")]
 vocabulary='\n'.join(entries)
 for key in re.findall(r"dict\['(order[.][^']+)'\]",script):
  assert "'"+key+"':" in vocabulary, key
 assert ('fetch(' in script)==(not private)
 assert ('window.location.assign(' in script)==(not private)
 assert '</script' not in (vocabulary+script).lower()
 title=['Formulaire de contact','Contactformulier','Contact form','Kontaktformular'][languages.index(l)]
 panel=f'''<div id="orderRequestPanel" hidden><h3 id="enquiry-title">{title}</h3>{form}</div>'''
 js=f'''<script>(() => {{
      const translations = {{ {l}: {{
{vocabulary}
      }} }};
{script}
      orderPanel.hidden = false;
    }})();</script>'''
 return panel,js

def neutral_style():
 return '''<style>
#orderRequestPanel{margin-block:1.75rem .4rem}
#enquiry-title{font:500 1.5rem/1.3 EstateTitle,Georgia,serif;margin:0 0 1rem}
#orderRequestPanel :is(form,.form-row,.form-actions,.form-row-split){display:grid;min-width:0;gap:1rem}
#orderRequestPanel .form-row{gap:.3rem}
#orderRequestPanel [hidden],#orderRequestPanel .form-honeypot{display:none}
#orderRequestPanel :is(input,textarea,select,button){min-height:44px;min-width:0;width:100%;padding:.55rem .7rem;border:1px solid #806d59;border-radius:3px;background:#fffaf0;color:#211912;font:inherit}
#orderRequestPanel textarea{min-height:8rem;resize:vertical}
#orderRequestPanel select{
 -webkit-appearance:none;appearance:none;min-height:max(44px,2.9em);padding-right:2.4em;
 background-image:linear-gradient(45deg,transparent 50%,currentColor 50%),linear-gradient(135deg,currentColor 50%,transparent 50%);
 background-size:.4em .4em;background-position:right 1.25em center,right .85em center;background-repeat:no-repeat;
}
@media(forced-colors:active){#orderRequestPanel select{appearance:auto;background-image:none}}
#orderRequestPanel .form-hint{margin:0;color:#57493e;font-size:.93rem}
#orderRequestPanel .collection{margin:0;max-width:none;padding-top:.8rem}
#orderRequestPanel .form-status{margin:0}
#orderRequestPanel .form-status:empty{margin-top:-1rem}
#orderRequestPanel .form-status[data-state=error]{color:#802812}
#orderRequestPanel button{cursor:pointer;width:fit-content;max-width:100%;padding-inline:1.3rem}
#orderRequestPanel button[type=submit]{background:#4b301d;color:#fffaf0;border-color:#4b301d}
#orderRequestPanel button[type=submit]:hover{background:#694324}
#orderRequestPanel button:disabled{cursor:wait}
#orderRequestPanel :focus-visible{outline:3px solid #754517;outline-offset:3px}
@media(min-width:42rem){#orderRequestPanel .form-row-split{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style>'''

def document(l,k,private=True,enquiry_home=None):
 n=notices[l];title=[n['legalTitle'],n['privacyTitle'],terms[l]['title']][k]
 contract=terms[l]
 sections=[n['legal'],n['privacy'],list(contract['sections'].values())][k]
 rows=script=''
 if k==2:
  rows='<p><small>'+esc(contract['version']+' · '+contract['date'])+'</small></p>'
  rows+=''.join('<p>'+esc(text)+'</p>' for text in contract['intro'])
 for index,(heading,*paras) in enumerate(sections):
  anchor=''
  if k==2:
   key=list(contract['sections'])[index]
   anchor=f' id="{key}"'
  body=''.join('<p>'+re.sub('⟦[^⟧]*⟧',lambda m:'<mark>'+m[0]+'</mark>',esc(p))+'</p>' for p in paras)
  if k==2 and key=='changes':
   price=esc(contract['sections']['price'][0])
   # Keep the short linked heading together. The normal overflow rule can
   # still wrap it when the whole phrase exceeds the available width.
   body=once(body,price,'<a class="inline-contact" href="#price">'+price.replace(' ','\u00a0')+'</a>')
  if not private:
   email='info@brasseriechateaudurbuy.be'
   body=body.replace(email,'<a class="inline-contact" href="mailto:'+email+'">'+email+'</a>')
  if k==0 and index==1:
   panel,script=neutral_enquiry(l,enquiry_home,private)
   body+=panel
  rows+='<section'+anchor+'><h2>'+esc(heading)+'</h2>'+body+'</section>'
 banner=f'<p class="draft">{labels[l][2]}</p>' if private else ''
 base='https://brasseriechateaudurbuy.be'
 head='<link rel="canonical" href="'+base+info(l,k)+'" />'
 head+=''.join('<link rel="alternate" hreflang="'+(j if j=='en' else j+'-BE')+'" href="'+base+info(j,k)+'" />' for j in languages)
 head+='<link rel="alternate" hreflang="x-default" href="'+base+info('fr',k)+'" />'
 description=contract['intro'][0] if k==2 else sections[0][1].split(' · ')[0]
 head+='<meta name="description" content="'+html.escape(description,quote=True)+'" />'
 return f'''<!doctype html><html lang="{l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>{esc(title if private else title.split(" · ")[0])} · Brasserie du Château de Durbuy</title>{head}{neutral_style() if k==0 else ""}</head>
 <body class="information"><div class="info-shell"><header class="info-top">
 <a class="estate-name" href="{home[l]}"><img src="/src/assets/logo-crest.png" width="48" height="48" alt="">Brasserie du Château de Durbuy</a>
 {langbar(l,lambda j:info(j,k))}</header>
 <main><h1>{esc(title.split(" · ")[0])}</h1>{banner}{rows}</main>
 {links(l,[i for i in range(3) if i!=k])}</div>{script}</body></html>'''
def collection(l,visit=False):
 return '<div class="collection">'+esc(notices[l]['mailShort' if visit else 'short'])+links(l,(1,2) if visit else (1,))+'</div>'
def once(s,old,new):
 assert s.count(old)==1,old
 return s.replace(old,new)
def replace_paragraph(s,section,index,text):
 start=s.index('<section id="'+section+'"')
 stop=s.index('</section>',start)
 para=list(re.finditer(r'<p>.*?</p>',s[start:stop]))[index]
 return s[:start+para.start()]+'<p>'+esc(text)+'</p>'+s[start+para.end():]

def transform(s,l,path):
 if path in home.values() or path in visits or path=='/fiche-officielle/':
  for old,new in load('price-copy').items():s=s.replace(old,new)
  # Mail drafts used both encoded and literal parentheses in the original site.
  s=re.sub(r'%20(?:%28|[(])(?:10%20minimum|(?:minstens|minimaal|minimum|mindestens)%2010)(?:%29|[)])','',s)
  for old,new in [('visite%20de%20groupe','visite'),('groepsbezoek','bezoek'),('Group%20visit','Visit'),('Gruppenbesuch','Besuch')]:
   s=s.replace(old,new)
 if path in home.values():
  s=re.sub(r"^ *const STORAGE_KEY = 'brasserie-lang';|^ *try \{ localStorage.setItem.*$", '',s,flags=re.M)
  for group in ('beer-labels','carnet-list','sales-points'):
   s=once(s,'<div class="'+group+'" aria-label=', '<div class="'+group+'" role="group" aria-label=')
  s=re.sub(r'<p data-i18n="footer.fine">.*?</p>', '',s)
  for key in ['phone','vat']:
   s=re.sub(r'(<label for="order(?:Phone|Vat)" data-i18n="order\.'+key+r'">)([^<]*)</label>',lambda m:m[1]+m[2]+' ('+labels[l][1]+')</label>',s)
   suffix=iter(labels[j][1] for j in languages)
   s=re.sub(r"('order\."+key+r"': ')([^']*)'",lambda m:m[1]+m[2]+' ('+next(suffix)+")'",s)
  s=once(s,'<div class="form-actions">',collection(l)+'<div class="form-actions">')
  s=once(s,'<p class="visit-email">',collection(l,True)+'<p class="visit-email">')
  s=once(s,'<noscript><p><a href="mailto:', '<noscript>'+collection(l)+'<p><a href="mailto:')
  s=once(s,'<p><a href="#enquiry" data-i18n="footer.request">',link(l,1)+'<p><a href="#enquiry" data-i18n="footer.request">')
  s=once(s,'body > section, body > footer','body > section, body > footer, body > .legal-end, body > .safety')
  s=s.replace("body > ", "#review-content > ")
  s=once(s,'.contact-modal:target:not([data-open])','body:not([data-check]) .contact-modal:target:not([data-open])')
  s=once(s,"function syncContactHash() {","function syncContactHash() { if (document.body.hasAttribute('data-check')) return;")
  s=once(s,"if (window.location.hash === '#contactModal') {\n            history.", "if (!document.body.hasAttribute('data-check') && window.location.hash === '#contactModal') {\n            history.")
  s=once(s,"+ '#visite');", "+ '#visite'); document.dispatchEvent(new Event('review-nav'));")
  s=once(s,"window.addEventListener('hashchange', syncContactHash);", """window.addEventListener('hashchange', syncContactHash);
      document.addEventListener('review-entered', syncContactHash);
      document.addEventListener('review-locked', function () {
        if (menuOpen) setOpen(false);
        if (modalOpen) setModalOpen(false);
      });""")
  s=once(s,'if (open) orderType.focus();',"""if (open) {
          orderType.focus({ preventScroll: true });
          orderType.scrollIntoView({ block: 'center', behavior: 'instant' });
        }""")
  s=once(s,'if (!orderPanel.hidden) field.focus();',"""if (!orderPanel.hidden) {
            field.focus({ preventScroll: true });
            field.scrollIntoView({ block: 'center', behavior: 'instant' });
          }""")
  # The original script snapshots the body when the parser reaches it.
  s=once(s,'  <script>\n',end(l)+warn(l)+'\n  <script>\n')
 elif path in visits:
  sections=terms[l]['sections']
  s=replace_paragraph(s,'included',1,sections['children'][2])
  s=replace_paragraph(s,'facilities',1,sections['access'][3]+' '+sections['children'][1])
  rates={'fr':'25 € par personne dès 2 ans, TVA comprise','nl':'€ 25 per persoon vanaf 2 jaar, incl. btw','en':'€25 per person aged 2 or over, incl. VAT','de':'25 € pro Person ab 2 Jahren inkl. MwSt.'}
  s,count=re.subn(r'(<p class="terms"><span>[^<]+</span> <span>[^<]+</span> <span>)[^<]+',lambda m:m[1]+esc(rates[l]),s)
  assert count==1
  s=replace_paragraph(s,'request',0,sections['price'][1])
  charges={
   'en':'There are no extra charges for the tour.',
   'fr':'Aucun supplément ne s’ajoute au prix de la visite guidée.',
   'nl':'Voor de rondleiding zijn er geen extra kosten.',
   'de':'Für die Führung fallen keine weiteren Kosten an.',
  }
  s=replace_paragraph(s,'request',1,sections['price'][2]+' '+charges[l])
  acceptance={
   'fr':'Pour accepter notre offre et ses conditions, payez à l’avance par virement bancaire ou autorisez un tiers à le faire pour vous.',
   'nl':'U aanvaardt ons aanbod en de voorwaarden door vooraf per overschrijving te betalen of iemand anders te machtigen om dat voor u te doen.',
   'en':'To accept our offer and its terms, pay in advance by bank transfer or authorise someone to pay on your behalf.',
   'de':'Sie nehmen unser Angebot und die Bedingungen an, indem Sie vorab per Überweisung zahlen oder jemanden dazu ermächtigen, für Sie zu zahlen.',
  }
  s=replace_paragraph(s,'request',2,sections['request'][1])
  payment={
   'fr':'Votre réservation devient définitive dès réception du montant total dans le délai indiqué. Attendez la confirmation par e-mail avant de venir.',
   'nl':'Uw reservering is definitief zodra het volledige bedrag op tijd op onze rekening staat. Wacht op de bevestiging per e-mail voor u vertrekt.',
   'en':'Your booking becomes binding when we receive full payment by the deadline. Please wait for our confirmation email before travelling.',
   'de':'Ihre Buchung ist verbindlich, sobald der vollständige Betrag fristgerecht auf unserem Konto eingegangen ist. Bitte warten Sie vor der Abfahrt auf unsere Bestätigung per E-Mail.',
  }
  request='<p>'+esc(sections['request'][1])+'</p>'
  s=once(s,request,request+'\n          <p>'+esc(sections['request'][2])+'</p>\n          <p>'+esc(acceptance[l]+' '+payment[l])+'</p>')
  s=replace_paragraph(s,'arrival',0,load('arrival')[l])
  s=once(s,'<a class="mail"',collection(l,True)+'<a class="mail"')
  s=re.sub(r'(<footer>.*?</a>)<p>[^<]+</p>',r'\1',s)
 elif path=='/fiche-officielle/':
  s=once(s,'info@brasseriechateaudurbuy.be</a></li>','info@brasseriechateaudurbuy.be</a> · '+link(l,1)+'</li>')
 # Keep the footer warning and put a full-width band at the end of the
 # relevant offer too. No fixed layer over links, zoomed text or controls.
 if path in home.values():
  for section in ('bieres','visite'):
   after=s.index('</section>',s.index('<section id="'+section+'"'))+len('</section>')
   s=s[:after]+warn(l)+s[after:]
 elif path in visits:
  s=once(s,'<div class="frame sections">',warn(l)+'<div class="frame sections">')
 elif path.endswith('/journal/'):
  # Each promoted article carries its own lower warning within the feed.
  def promoted_article(m):
   article=m[0]
   slug=re.search(r'<h2 class="article-title"><a href="\./([^"]+/)"',article)
   if not slug:raise ValueError('Unclassified journal article')
   if scope.get(path+slug[1])=='promotional':return article+warn(l)
   return article
  s=re.sub(r'<article class="journal-article".*?</article>',promoted_article,s,flags=re.S)
 extra='' if path in home.values() else end(l)
 if scope[path]=='promotional':
  s=once(s,'<body>','<body data-check>'+entry(l,path)+'<div id="review-content" inert>')
  if path not in home.values():extra+=warn(l)
  extra+='</div><script>'+read('entry.js')+'</script>'
 return neutral_share(once(s,'</body>',extra+'</body>'),l,path)

