"""Extract readable prototype text without styles, scripts, or embedded assets."""
from html.parser import HTMLParser
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]


class TextExtractor(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.skipped = 0
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in ('script', 'style', 'svg', 'head'):
            self.skipped += 1
        if not self.skipped and tag in ('p', 'div', 'section', 'li', 'br', 'h1', 'h2', 'h3', 'h4', 'button', 'summary', 'label'):
            self.parts.append('\n')

    def handle_endtag(self, tag):
        if tag in ('script', 'style', 'svg', 'head'):
            self.skipped = max(0, self.skipped - 1)
        elif not self.skipped:
            self.parts.append('\n')

    def handle_data(self, data):
        if not self.skipped and data.strip():
            self.parts.append(data)


parser = TextExtractor()
parser.feed((ROOT / 'shared/references/text-prototype.html').read_text(encoding='utf-8-sig'))
lines = [re.sub(r'\s+', ' ', line).strip() for line in ''.join(parser.parts).splitlines()]
text = '\n\n'.join(line for line in lines if line)
(ROOT / 'shared/content/prototype-text.md').write_text('# Текст исходного прототипа\n\n' + text + '\n', encoding='utf-8')
print('Text extracted to shared/content/prototype-text.md')
