// Baut aus data/, src/ und assets/ eine einzige, eigenständige HTML-Datei: dist/index.html.
// Mit PAGES=1 (im GitHub-Pages-Workflow) kommen App-Manifest, Icons und absolute Vorschau-Links dazu.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const out = join(root, 'dist');
const rd = (p) => readFileSync(join(root, p), 'utf8');
const b64 = (p) => readFileSync(join(root, p)).toString('base64');
const font = (f) => `data:font/woff2;base64,${b64('assets/fonts/' + f)}`;
const svgUri = (p) => 'data:image/svg+xml;base64,' + Buffer.from(rd(p)).toString('base64');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

const skills = JSON.parse(rd('data/skills.json'));
const routes = JSON.parse(rd('data/routes.json'));
const pkg = JSON.parse(rd('package.json'));
const m = (process.env.REPO_URL || (pkg.repository && pkg.repository.url) || '').match(/^https:\/\/github\.com\/([\w.-]+)\/([\w.-]+)$/);
const repoUrl = m ? `https://github.com/${m[1]}/${m[2]}` : null;
const pages = process.env.PAGES === '1';
const siteUrl = m ? `https://${m[1].toLowerCase()}.github.io/${m[2]}/` : null;
const data = JSON.stringify({ ...skills, ...routes, repoUrl }).replace(/</g, '\\u003c').replace(/[\u2028\u2029]/g, ' ');

const css = rd('src/style.css')
  .replace('{{F_BRICO}}', font('bricolage-grotesque-latin-wght-normal.woff2'))
  .replace('{{F_MONO500}}', font('ibm-plex-mono-latin-500-normal.woff2'));
const js = rd('src/app.js').replace(/<\/script/gi, '<\\/script');
let extra = '';
if (pages) {
  extra += '<link rel="manifest" href="manifest.webmanifest">';
  if (siteUrl) extra += `\n<meta property="og:url" content="${esc(siteUrl)}">\n<link rel="canonical" href="${esc(siteUrl)}">`;
}
const html = rd('src/index.html')
  .replace('{{FAVICON}}', svgUri('assets/favicon.svg'))
  .replace('{{LOGO}}', svgUri('assets/logo.svg'))
  .replace('{{TOUCH}}', 'data:image/png;base64,' + b64('assets/brand/icon-180.png'))
  .replace('{{OGIMG}}', esc(siteUrl && pages ? siteUrl + 'og.png' : 'og.png'))
  .replace('{{HEADEXTRA}}', () => extra)
  .replace('{{CSS}}', () => css)
  .replace('{{DATA}}', () => data)
  .replace('{{JS}}', () => js);

mkdirSync(out, { recursive: true });
writeFileSync(join(out, 'index.html'), html);
writeFileSync(join(out, '.nojekyll'), '');
const copy = (from, to) => existsSync(join(root, from)) && copyFileSync(join(root, from), join(out, to));
copy('assets/og.png', 'og.png');
if (pages) {
  copy('assets/brand/icon-192.png', 'icon-192.png');
  copy('assets/brand/icon-512.png', 'icon-512.png');
  copy('assets/brand/icon-maskable-512.png', 'icon-maskable-512.png');
  copy('assets/favicon.svg', 'favicon.svg');
  writeFileSync(join(out, 'manifest.webmanifest'), JSON.stringify({
    name: 'Claski', short_name: 'Claski', lang: 'de',
    description: 'Claude-Skills, Plugins, Mods und Themes im Überblick',
    start_url: './', scope: './', display: 'standalone',
    background_color: '#F5F1E6', theme_color: '#F5F1E6',
    icons: [
      { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
    ]
  }, null, 2));
}
console.log(`Gebaut: ${(html.length / 1024).toFixed(0)} KB, ${skills.skills.length} Einträge, ${routes.routen.length} Routen${pages ? ' (Pages)' : ''}`);
