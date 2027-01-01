#!/usr/bin/env python3
"""Builds the homepage in every language of the app: python3 site/build.py

site/template.html holds the page and site/lang/ its texts. English becomes
/index.html, the others /<code>/index.html. A new language is a file in lang/
with the keys of en.json and a line in LANGUAGES.
"""
import json
import re
from pathlib import Path

SITE = Path(__file__).parent
ROOT = SITE.parent
HOME = 'https://trevy.dev/'

# Code: own name, lang attribute, Open Graph locale. Names and order are those
# of the language list in the app (lib/app/l10n.dart).
LANGUAGES = {
    'id': ('Bahasa Indonesia', 'id', 'id_ID'),
    'cs': ('Čeština', 'cs', 'cs_CZ'),
    'de': ('Deutsch', 'de', 'de_DE'),
    'en': ('English', 'en', 'en_GB'),
    'es': ('Español', 'es', 'es_ES'),
    'fr': ('Français', 'fr', 'fr_FR'),
    'it': ('Italiano', 'it', 'it_IT'),
    'hu': ('Magyar', 'hu', 'hu_HU'),
    'nl': ('Nederlands', 'nl', 'nl_NL'),
    'pl': ('Polski', 'pl', 'pl_PL'),
    'pt': ('Português', 'pt-PT', 'pt_PT'),
    'ro': ('Română', 'ro', 'ro_RO'),
    'sv': ('Svenska', 'sv', 'sv_SE'),
    'tr': ('Türkçe', 'tr', 'tr_TR'),
    'el': ('Ελληνικά', 'el', 'el_GR'),
    'ru': ('Русский', 'ru', 'ru_RU'),
    'uk': ('Українська', 'uk', 'uk_UA'),
    'ar': ('العربية', 'ar', 'ar_AR'),
    'hi': ('हिन्दी', 'hi', 'hi_IN'),
    'zh': ('中文', 'zh-Hans', 'zh_CN'),
    'ja': ('日本語', 'ja', 'ja_JP'),
    'ko': ('한국어', 'ko', 'ko_KR'),
}

# [name: text] in a text becomes a link.
LINKS = {
    'osm': 'https://www.openstreetmap.org/copyright',
    'tiles': 'https://registry.opendata.aws/terrain-tiles/',
    'font': '{{root}}assets/OFL.txt',
}


def path(code):
    return '' if code == 'en' else f'{code}/'


def link(m):
    return f'<a href="{LINKS[m[1]]}">{m[2]}</a>'


def main():
    template = (SITE / 'template.html').read_text('utf-8')
    texts = {c: json.loads((SITE / 'lang' / f'{c}.json').read_text('utf-8')) for c in LANGUAGES}
    for code, text in texts.items():
        if wrong := text.keys() ^ texts['en'].keys():
            raise SystemExit(f'{code}.json: missing or unknown: {", ".join(sorted(wrong))}')
        for key, value in text.items():
            # Texts also stand in attributes; only <br> and <b> are markup.
            if re.search(r'["&]', value) or '<' in re.sub(r'<br>|</?b>', '', value):
                raise SystemExit(f'{code}.json: {key} has a character that HTML needs')

    alternates = '\n'.join(
        f'<link rel="alternate" hreflang="{c}" href="{HOME}{path(c)}">'
        for c in LANGUAGES) + f'\n<link rel="alternate" hreflang="x-default" href="{HOME}">'

    for code, (name, tag, locale) in LANGUAGES.items():
        root = '' if code == 'en' else '../'
        languages = '\n'.join(
            f'          <li><a href="{root + path(c) or "./"}" lang="{t}" hreflang="{c}"'
            + (' aria-current="page"' if c == code else f' data-offer="{texts[c]["offer"]}"')
            + f'>{n}</a></li>' for c, (n, t, _) in LANGUAGES.items())
        values = {
            **{k: re.sub(r'\[(\w+): (.*?)\]', link, v) for k, v in texts[code].items()},
            'built': 'Built by site/build.py from site/template.html. Do not edit here.',
            'tag': tag, 'dir': 'rtl' if code == 'ar' else 'ltr', 'name': name, 'locale': locale,
            'url': HOME + path(code), 'alternates': alternates, 'languages': languages,
        }
        page = re.sub(r'\{\{(\w+)\}\}', lambda m: values.get(m[1], m[0]), template)
        page = page.replace('{{root}}', root)
        out = ROOT / path(code) / 'index.html'
        out.parent.mkdir(exist_ok=True)
        out.write_text(page, 'utf-8')


if __name__ == '__main__':
    main()
