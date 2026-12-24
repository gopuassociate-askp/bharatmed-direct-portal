// Splits india/doctors.json into one small file per city: india/doctors/<city>.json + india/doctors/index.json.
// Run after any change to india/doctors.json:  node _source/build-shards.js  (a GitHub workflow also does this on every push).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = path.join(root, 'india', 'doctors.json'), out = path.join(root, 'india', 'doctors');
const d = JSON.parse(fs.readFileSync(src, 'utf8'));
const slug = c => String(c).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const by = {};
for (const h of d.hospitals) (by[h.city] = by[h.city] || []).push(h);
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) fs.unlinkSync(path.join(out, f));
const cities = {};
for (const c of Object.keys(by).sort()) {
  const file = slug(c);
  fs.writeFileSync(path.join(out, file + '.json'), JSON.stringify({ checked: d.checked, hospitals: by[c] }));
  cities[c] = { file, state: by[c][0].state || '', hospitals: by[c].length, doctors: by[c].reduce((n, h) => n + h.doctors.length, 0) };
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ checked: d.checked, cities }));
console.log('cities', Object.keys(cities).length, 'hospitals', d.hospitals.length);
