// Aktualisiert die Sterne in data/skills.json über die GitHub-API.
// Nutzung: node scripts/refresh-stars.mjs [--dry]   (GITHUB_TOKEN empfohlen, sonst 60 Anfragen pro Stunde)
// Ändert NUR: stars, stand. Alles andere (Texte, Signale, "gelesen") bleibt unangetastet.
import { readFileSync, writeFileSync } from 'node:fs';
const path = new URL('../data/skills.json', import.meta.url);
const dry = process.argv.includes('--dry');
const db = JSON.parse(readFileSync(path, 'utf8'));
const API = process.env.GITHUB_API || 'https://api.github.com';
const headers = { 'User-Agent': 'claski-refresh', Accept: 'application/vnd.github+json' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const round = (n) => (n < 1000 ? Math.round(n) / 1000 : Math.round(n / 100) / 10);
let changed = 0, failed = 0;
const notes = [];
for (const e of db.skills) {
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
if (!dry && changed) {
  db.stand = new Date().toISOString().slice(0, 10);
  writeFileSync(path, JSON.stringify(db, null, 1) + '\n');
}
