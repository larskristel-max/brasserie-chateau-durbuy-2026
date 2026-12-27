"""Last stage of the offline build, after normal Journal and language generation."""
import re
from pathlib import Path
from visitor import read, home, languages, info, document, scope, transform, once
style='<style>'+read('review.css')+'</style></head>'
def write(route, page):
    path=Path(route[1:])/'index.html'
    path.parent.mkdir(parents=True,exist_ok=True)
    path.write_text(once(page,'</head>',style))
for route in scope:
    raw=(Path(route[1:])/'index.html').read_text()
    lang=re.search('<html lang="(..)"',raw)[1]
    write(route,transform(raw,lang,route))
extra=''
for lang in languages:
    prepared_home=(Path(home[lang][1:])/'index.html').read_text()
    for kind in range(3):
        route=info(lang,kind)
        write(route,document(lang,kind,private=False,enquiry_home=prepared_home))
        extra+='  <url><loc>https://brasseriechateaudurbuy.be'+route+'</loc></url>\n'
sitemap=Path('sitemap.xml')
sitemap.write_text(once(sitemap.read_text(),'</urlset>',extra+'</urlset>'))

# Apply component changes only after the neutral form has been extracted.
import ux_home, ux_visit, ux_journal, ux_type, ux_shops
for route in [*scope, *(info(l,k) for l in languages for k in range(3))]:
    output=Path(route[1:])/'index.html'
    page=output.read_text()
    lang=re.search('<html lang="(..)"',page)[1]
    for component in (ux_home,ux_visit,ux_journal,ux_type,ux_shops):
        page=component.apply(page,lang,route)
    # Keep one shared style block for visitor styles and component overrides.
    # This preserves the per-template CSP block counts and CSS source order.
    base,extra=page.split(style[:-7],1)
    additions,tail=extra.split('</head>',1)
    additions=re.sub(r'<!--.*?-->', '', additions,flags=re.S)
    chunks=re.findall(r'<style(?: id="visitor-typography")?>(.*?)</style>',additions,re.S)
    assert not re.sub(r'<style(?: id="visitor-typography")?>.*?</style>', '', additions,flags=re.S).strip(),(route,additions[:120],additions[-120:])
    combined='\n'.join([read('review.css'),*chunks])
    output.write_text(base+'<style>'+combined+'</style></head>'+tail)
