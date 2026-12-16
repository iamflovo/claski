// Prüft data/skills.json und data/routes.json auf Pflichtfelder, erlaubte Werte und Verweise.
import { readFileSync } from 'node:fs';
const read = (p) => JSON.parse(readFileSync(new URL('../' + p, import.meta.url), 'utf8'));
const schema = read('data/schema.json');
const { skills, passt = [] } = read('data/skills.json');
const { routen } = read('data/routes.json');
const errs = [];
const typeOk = (v, t) => (Array.isArray(t) ? t : [t]).some(x =>
  x === 'null' ? v === null : x === 'array' ? Array.isArray(v) : x === 'object' ? v && typeof v === 'object' && !Array.isArray(v) : typeof v === x);
const ids = new Set();
for (const e of skills) {
  const w = e.id || '(ohne id)';
  if (ids.has(e.id)) errs.push(`${w}: doppelte id`);
  ids.add(e.id);
  for (const k of schema.required) if (!(k in e)) errs.push(`${w}: Feld fehlt: ${k}`);
  for (const [k, def] of Object.entries(schema.properties)) {
    if (!(k in e)) continue;
    const v = e[k];
    if (def.type && !typeOk(v, def.type)) errs.push(`${w}: ${k} hat falschen Typ`);
    if (def.enum && !def.enum.includes(v)) errs.push(`${w}: ${k} ungültig: ${v}`);
    if (def.pattern && typeof v === 'string' && !new RegExp(def.pattern).test(v)) errs.push(`${w}: ${k} passt nicht zum Muster`);
    if (def.maxLength && typeof v === 'string' && v.length > def.maxLength) errs.push(`${w}: ${k} zu lang (${v.length})`);
    if (def.items?.enum && Array.isArray(v)) for (const x of v) if (!def.items.enum.includes(x)) errs.push(`${w}: ${k} enthält ungültigen Wert ${x}`);
  }
  if (!e.repo && !e.url) errs.push(`${w}: weder repo noch url`);
  if (e.status === 'gelesen' && !e.gelesen && !e.hinweise) errs.push(`${w}: Status gelesen ohne Angaben`);
}
for (const x of passt) { if (!x.a || !x.b || !x.grund) errs.push('passt: Eintrag unvollständig'); for (const k of [x.a, x.b]) if (k && !skills.some(e => e.id === k)) errs.push(`passt: unbekannter Skill ${k}`); }
for (const r of routen) for (const s of r.schritte) if (!ids.has(s.skill)) errs.push(`Route ${r.id}: unbekannter Skill ${s.skill}`);
if (errs.length) { console.error(errs.join('\n')); process.exit(1); }
console.log(`OK: ${skills.length} Einträge, ${routen.length} Routen`);
