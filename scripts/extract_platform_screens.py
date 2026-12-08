"""Extract only approved screens and their original styling from the standalone archive."""
from pathlib import Path
import base64
import gzip
import json
import re

ROOT = Path(__file__).resolve().parents[1]
source = (ROOT / 'shared/references/box-prototype.html').read_text(encoding='utf-8-sig')
output = ROOT / 'shared/platform-screens/source'
output.mkdir(exist_ok=True)


def unpack(name):
    encoded = re.search(r'id="' + re.escape(name) + r'">(.*?)</script>', source, re.S)[1]
    return gzip.decompress(base64.b64decode(encoded)).decode('utf-8')


metadata = json.JSONDecoder().raw_decode(source.split('const P = ', 1)[1])[0]
base = next(p for p in metadata['presets'] if p['id'] == 'base')
(output / 'fonts.css').write_text(unpack('css-fonts'), encoding='utf-8')
(output / 'site.css').write_text(unpack('css-site'), encoding='utf-8')
(output / 'panel.css').write_text(unpack('css-panel'), encoding='utf-8')
for flow, screen_id in [('onboarding', 'onb-mp-kind'), ('investor', 'inv-catalog'),
                        ('investor', 'inv-ledger'), ('investor', 'inv-documents'),
                        ('panel', 'op-audit')]:
    screen = next(s for s in json.loads(unpack('data-' + flow)) if s['id'] == screen_id)
    html = screen['html']
    html = re.sub(r'<script\b[^>]*>.*?</script>', '', html, flags=re.S)
    stylesheet = 'panel.css' if flow == 'panel' else 'site.css'
    styles = '<link rel="stylesheet" href="fonts.css"><link rel="stylesheet" href="' + stylesheet + '">'
    styles += '<style>' + base['panelCss' if flow == 'panel' else 'siteCss'] + '</style>'
    html = html.replace('</head>', styles + '</head>')
    (output / (screen_id + '.html')).write_text('<!doctype html>' + html, encoding='utf-8')
    print(screen_id, 'extracted')
