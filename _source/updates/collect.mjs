// Weekly collector. Reads FDA's public "Novel Drug Approvals" page and writes DRAFT items to pending.json.
// Drafts are never shown on the website. A person (ideally a doctor) approves items by running approve.mjs.
import fs from 'node:fs';
const dir = new URL('.', import.meta.url).pathname;
const year = new Date().getUTCFullYear();
const url = `https://www.fda.gov/drugs/novel-drug-approvals-fda/novel-drug-approvals-${year}`;
const strip = s => s.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
export function parse(html) {
  const out = [];
  for (const tr of html.match(/<tr[\s\S]*?<\/tr>/gi) || []) {
    const c = (tr.match(/<td[\s\S]*?<\/td>/gi) || []).map(strip);
    if (c.length < 5) continue;
    const m = c[3].match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); if (!m) continue;
    out.push({ source: 'FDA (US)', name: c[1], ingredient: c[2], date: `${m[3]}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`, use: c[4].slice(0, 400), link: url });
  }
  return out;
}
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const r = await fetch(url, { headers: { 'User-Agent': 'BharatMedUpdates/1 (health information site)' } });
  if (!r.ok) { console.error('FDA page said', r.status); process.exit(1); }
  const items = parse(await r.text());
  const file = dir + 'pending.json';
  const have = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : [];
  const seen = new Set(have.map(x => x.id));
  let added = 0;
  for (const it of items) { const id = `fda-${it.date}-${it.ingredient}`.toLowerCase().replace(/[^a-z0-9-]+/g, '-'); if (!seen.has(id)) { have.push({ id, ...it, status: 'draft' }); added++; } }
  fs.writeFileSync(file, JSON.stringify(have, null, 1));
  console.log(`${items.length} rows read, ${added} new drafts`);
}
