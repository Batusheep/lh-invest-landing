import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = fileURLToPath(new URL('../', import.meta.url));
const home = readFileSync(path.join(root, 'index.html'), 'utf8');
const extract = (tag) => {
  const match = home.match(new RegExp('<' + tag + ' class="site-' + tag + '\\b[\\s\\S]*?</' + tag + '>'));
  if (!match) throw new Error('Missing shared ' + tag);
  return match[0].replace(/href="#([^"]+)"/g, 'href="./index.html#$1"');
};
const header = extract('header');
const footer = extract('footer');

for (const name of readdirSync(root).filter(name => name.endsWith('.html') && name !== 'index.html')) {
  const file = path.join(root, name);
  let html = readFileSync(file, 'utf8');
  if (!/<header\b[\s\S]*?<\/header>/.test(html) || !/<footer\b[\s\S]*?<\/footer>/.test(html)) throw new Error('Missing page shell: ' + name);
  html = html.replace(/<header\b[\s\S]*?<\/header>/, () => header)
    .replace(/<footer\b[\s\S]*?<\/footer>/, () => footer);
  for (const [needle, markup] of [
    ['./styles/buttons.css', '<link rel="stylesheet" href="./styles/buttons.css">'],
    ['./styles/footer.css', '<link rel="stylesheet" href="./styles/footer.css">'],
    ['./scripts/main.js', '<script defer src="./scripts/main.js"></script>'],
    ['../trophy-motion/trophy-source.js', '<script defer src="../trophy-motion/trophy-source.js"></script>'],
    ['./scripts/footer-trophy.js', '<script defer src="./scripts/footer-trophy.js"></script>'],
    ['./scripts/footer-contact-icons.js', '<script defer src="./scripts/footer-contact-icons.js"></script>'],
    ['./scripts/typography.js', '<script defer src="./scripts/typography.js"></script>']
  ]) {
    if (!html.includes(needle)) html = html.replace('</head>', '  ' + markup + '\n</head>');
  }
  if (!html.includes('class="skip-link"')) html = html.replace(/(<body\b[^>]*>)/, '$1\n  <a class="skip-link" href="#main">К содержанию</a>');
  writeFileSync(file, html);
  console.log('Synced ' + name);
}
