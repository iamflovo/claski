// Aktualisiert die Sterne in data/skills.json über die GitHub-API.
// Nutzung: node scripts/refresh-stars.mjs [--dry]   (GITHUB_TOKEN empfohlen, sonst 60 Anfragen pro Stunde)
//          --nur-signale berechnet Zuwachs und Signale neu, ohne GitHub abzufragen
// Ändert: stars, stand, wachstum, signale sowie data/verlauf.json. Texte und "gelesen" bleiben unangetastet.
// Signale: neu = in den letzten 14 Tagen aufgenommen; meistgenutzt = Top 10 nach Sternen;
//          aufsteiger = Top 10 nach neuen Sternen pro Woche, ohne die Meistgenutzten; kommend = unter 20.000 Sterne und mindestens 5 % Zuwachs pro Woche
import { readFileSync, writeFileSync } from 'node:fs';
const path = new URL('../data/skills.json', import.meta.url);
const vpath = new URL('../data/verlauf.json', import.meta.url);
const nurSignale = process.argv.includes('--nur-signale');
const dry = process.argv.includes('--dry');
const db = JSON.parse(readFileSync(path, 'utf8'));
const API = process.env.GITHUB_API || 'https://api.github.com';
const headers = { 'User-Agent': 'claski-refresh', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const round = (n) => (n < 1000 ? Math.round(n) / 1000 : Math.round(n / 100) / 10);
let changed = 0, failed = 0;
const notes = [];
for (const e of nurSignale ? [] : db.skills) {
  if (!e.repo) continue;
  try {
    const r = await fetch(`${API}/repos/${e.repo}`, { headers });
    if (r.status === 404) { notes.push(`${e.id}: Repository nicht gefunden (umbenannt oder gelöscht?)`); failed++; continue; }
    if (!r.ok) { notes.push(`${e.id}: HTTP ${r.status}`); failed++; if (r.status === 403 || r.status === 429) break; continue; }
    const j = await r.json();
    if (j.archived) notes.push(`${e.id}: Repository ist archiviert`);
    const s = round(j.stargazers_count);
    if (s !== e.stars) { notes.push(`${e.id}: ${e.stars ?? '?'}k -> ${s}k`); e.stars = s; changed++; }
  } catch (err) { notes.push(`${e.id}: ${err.message}`); failed++; }
}
console.log(notes.join('\n'));
console.log(`${changed} geändert, ${failed} Fehler${dry ? ' (Probelauf, nichts geschrieben)' : ''}`);

if (changed) db.stand = new Date().toISOString().slice(0, 10);
const TAG = 864e5, tage = (a, b) => Math.round((new Date(a) - new Date(b)) / TAG);
let verlauf = {};
try { verlauf = JSON.parse(readFileSync(vpath, 'utf8')); } catch { /* erster Lauf */ }
verlauf[db.stand] = Object.fromEntries(db.skills.filter(e => e.stars != null).map(e => [e.id, e.stars]));
for (const t of Object.keys(verlauf)) if (tage(db.stand, t) > 45) delete verlauf[t];
// Vergleichsstand: möglichst genau eine Woche alt, sonst kein Zuwachs
const basis = Object.keys(verlauf).filter(t => { const n = tage(db.stand, t); return n >= 5 && n <= 10; })
  .sort((a, b) => Math.abs(tage(db.stand, a) - 7) - Math.abs(tage(db.stand, b) - 7))[0];
for (const e of db.skills) {
  const alt = basis ? verlauf[basis][e.id] : undefined;
  const plus = alt == null || e.stars == null ? 0 : (e.stars - alt) * 1000 * 7 / tage(db.stand, basis);
  const wert = e.stars < 1 ? Math.round(plus) : Math.round(plus / 100) * 100;
  e.wachstum = wert > 0 ? { wert, einheit: 'Stars', zeitraum: 'Woche' } : null;
}
const top = (f) => new Set(db.skills.filter(e => e.fokus && f(e) > 0).sort((a, b) => f(b) - f(a)).slice(0, 10).map(e => e.id));
const beliebt = top(e => e.stars ?? 0);
const steigt = top(e => beliebt.has(e.id) ? 0 : e.wachstum?.wert ?? 0);
for (const e of db.skills) {
  const w = e.wachstum?.wert ?? 0, s = [];
  if (e.aufgenommen && tage(db.stand, e.aufgenommen) <= 14) s.push('neu');
  if (steigt.has(e.id)) s.push('aufsteiger');
  if (beliebt.has(e.id)) s.push('meistgenutzt');
  if (e.stars < 20 && w >= 100 && w >= e.stars * 50) s.push('kommend');
  e.signale = s;
}
if (!dry && (changed || nurSignale)) {
  writeFileSync(path, JSON.stringify(db, null, 1) + '\n');
  writeFileSync(vpath, JSON.stringify(verlauf, null, 0).replace(/},/g, '},\n') + '\n');
}
