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
// Hospital summaries (no doctor names): one file per state and one national file of large referral centres.
const GOV = /(government|govt|\bgmc\b|\bgmch\b|aiims|all india institute|pgimer|postgraduate institute of medical education|jipmer|nimhans|\besic\b|safdarjung|lady hardinge|ram manohar lohia|\brml\b|maulana azad|lok nayak|kidwai|sanjay gandhi|sree chitra|sctimst|civil hospital|district hospital|sassoon|\bkem\b|king george|\bkgmu\b|\bigims\b|\bpmch\b|\bnmch\b|\brims\b|\bsms hospital|tata memorial|chittaranjan|command hospital|armed forces|ipgmer|\bsskm\b|\bnims\b|osmania|stanley|madras medical college|kilpauk|rajaji|hamidia|\\bnscb\\b|netaji subhash chandra bose medical|\\bmy hospital|maharaja yeshwantrao)/i;
const BIG = /(aiims|all india institute|pgimer|postgraduate institute|jipmer|nimhans|tata memorial|sanjay gandhi|safdarjung|ram manohar lohia|sree chitra|sctimst|kidwai|chittaranjan|christian medical college|armed forces|command hospital|regional cancer|cancer institute|king george|\bkgmu\b|\bigims\b|\bpmch\b|\bnims\b|ipgmer)/i;
const sum = h => { const dp = {}; for (const x of h.doctors) dp[x.dept] = (dp[x.dept] || 0) + 1; return { n: h.name, c: h.city, st: h.state || '', p: h.phone || '', b: h.book || '', s: h.source || '', g: GOV.test(h.name) ? 1 : 0, t: h.doctors.length, d: dp }; };
const byState = {}, national = [];
for (const h of d.hospitals) { const m = sum(h); (byState[slug(h.state || 'other')] = byState[slug(h.state || 'other')] || []).push(m); if (BIG.test(h.name) || h.doctors.length >= 200) national.push(m); }
const states = {};
for (const [k, v] of Object.entries(byState)) { fs.writeFileSync(path.join(out, 's-' + k + '.json'), JSON.stringify({ checked: d.checked, hospitals: v })); states[k] = { name: v[0].st, hospitals: v.length }; }
fs.writeFileSync(path.join(out, 'national.json'), JSON.stringify({ checked: d.checked, hospitals: national }));
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ checked: d.checked, cities, states }));
console.log('cities', Object.keys(cities).length, 'hospitals', d.hospitals.length);
