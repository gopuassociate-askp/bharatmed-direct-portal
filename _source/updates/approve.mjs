// Usage: node approve.mjs <id> "<one plain sentence for patients>" "<reviewer name>"
// Moves a reviewed draft into india/updates.json, which is the only file the website shows.
import fs from 'node:fs';
const [id, text, reviewer] = process.argv.slice(2);
if (!id || !text || !reviewer) { console.error('Need id, sentence and reviewer name'); process.exit(1); }
const d = new URL('.', import.meta.url).pathname, pub = d + '../../india/updates.json';
const pend = JSON.parse(fs.readFileSync(d + 'pending.json')), i = pend.findIndex(x => x.id === id);
if (i < 0) { console.error('No such draft'); process.exit(1); }
const it = pend[i], j = JSON.parse(fs.readFileSync(pub));
j.items.unshift({ id, date: it.date, source: it.source, kind: it.kind || 'drug', title: it.title || it.ingredient, text, link: it.link, evidence: it.evidence || 'Regulator approval', reference: it.reference || it.source, doctorNote: it.doctorNote || '', audience: ['public', 'doctors'], reviewedBy: reviewer, reviewedOn: new Date().toISOString().slice(0, 10) });
j.updated = new Date().toISOString().slice(0, 10);
fs.writeFileSync(pub, JSON.stringify(j, null, 1)); pend.splice(i, 1); fs.writeFileSync(d + 'pending.json', JSON.stringify(pend, null, 1));
console.log('Published', id);
