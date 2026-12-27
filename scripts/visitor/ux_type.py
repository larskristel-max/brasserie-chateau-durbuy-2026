"""Typography for the private visitor preview, after page generation."""
import re, json

from visitor import home, info, languages, once, read, visits


_MENU = {
    "fr": ("Ouvrir le menu", "Fermer le menu"),
    "nl": ("Menu openen", "Menu sluiten"),
    "en": ("Open menu", "Close menu"),
    "de": ("Menü öffnen", "Menü schließen"),
}

# Inline only the components used by this route. Keep page CSS in one file.
_STYLES = dict(re.findall(
    r"/\* @([a-z]+) \*/\n(.*?)(?=/\* @|\Z)", read("ux_type.css"), re.S
))
_MARKER = "<style>/* visitor-typography */"


def _labels(s):
    def variants(match):
        stem = match[1]
        images = [f"{stem}-{w}w.webp {w}w" for w in (112, 192, 288)]
        images.append(stem + ".png 435w")
        return (match[0] + f' srcset="{", ".join(images)}"'
                ' sizes="auto, (max-width: 315px) 9rem, min(22.5vw, 9rem)"')
    s, count = re.subn(r'<img src="([^"]*beer-label-(?:blonde|amber|bohemian|ipa))\.png"', variants, s)
    assert count == 4
    return s


def _menu_button(s, l):
    # The existing handler sets aria-expanded for click, Escape and resize.
    # Give the button its name via the one label exposed in that state.
    open_label, close_label = _MENU[l]
    start = s.index('<button class="menu-toggle" id="menuToggle"')
    end = s.index(">", start)
    tag = re.sub(r' aria-label="[^"]*"', "", s[start:end])
    return (s[:start] + tag + '>' +
            f'<b class="menu-open-label">{open_label}</b>'
            f'<b class="menu-close-label">{close_label}</b>' + s[end + 1:])



def _enquiry(s, l, landing):
    prompt = {
        "fr": "Si vous changez de langue, les données saisies seront perdues. Continuer ?",
        "nl": "Als u van taal wisselt, gaan uw ingevulde gegevens verloren. Doorgaan?",
        "en": "Changing language will clear the details you’ve entered. Continue?",
        "de": "Beim Sprachwechsel gehen Ihre Eingaben verloren. Fortfahren?",
    }
    script = read("enquiry-language.js").replace("__DISCARD_PROMPT__", json.dumps(prompt[l],ensure_ascii=False))
    if landing:
        s=once(s,'<p class="order-request-copy"', '<p id="enquiry-trade" class="order-request-copy"')
        trigger = "orderTrigger.setAttribute('aria-expanded', String(open));"
        s=once(s,trigger,trigger+"\n        orderPanel.dispatchEvent(new Event('enquiry-toggled'));")
        hook="      orderType.addEventListener('change', updateOrderVat);"
    else:
        s=once(s,'<h3 id="enquiry-title">','<h3 id="enquiry-title"><span id="enquiry-trade"></span>')
        hook="      orderPanel.hidden = false;"
    return once(s,hook,hook+"\n"+script)

def apply(s: str, l: str, path: str) -> str:
    """Return a transformed document without writing to the candidate tree."""
    if l not in home or _MARKER in s:
        return s
    if path == home[l]:
        parts = ("entry", "home", "form")
        s = _labels(_menu_button(s, l))
    elif path.startswith(home[l] + "journal/"):
        parts = ("entry",)
    elif path == info(l, 0):
        parts = ("form",)
    elif path == visits[languages.index(l)]:
        parts = ("entry", "visit")
    elif l == "fr" and path == "/fiche-officielle/":
        parts = ("facts",)
    else:
        return s
    if "form" in parts:
        s=_enquiry(s,l,path==home[l])
    css = "\n".join(_STYLES[key].strip() for key in parts)
    return once(s, "</head>", f"{_MARKER}\n{css}\n</style>\n</head>")
