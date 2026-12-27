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
