// Splits the big data files into small ones, so every screen downloads only what it shows.
//   india/doctors/<city>.json     doctors of one city (with a Government flag per hospital)
//   india/doctors/s-<state>.json  hospital summaries of one state (no doctor names)
//   india/doctors/national.json   large referral centres
//   india/doctors/index.json      cities and states with counts
//   india/hdata/summary.json, india/hdata/districts/<state>.json, india/hdata/pin3.json   small views of the 9 MB hospital register
// Run after any change to india/doctors.json:  node _source/build-shards.js  (a GitHub workflow does this on every push).
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), src = path.join(root, 'india', 'doctors.json'), out = path.join(root, 'india', 'doctors');
const d = JSON.parse(fs.readFileSync(src, 'utf8'));
const slug = c => String(c).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const GOV = /(government|govt|\bgmc\b|\bgmch\b|aiims|all india institute|pgimer|postgraduate institute of medical education|jipmer|nimhans|\besic\b|safdarjung|lady hardinge|ram manohar lohia|\brml\b|maulana azad|lok nayak|kidwai|sanjay gandhi|sree chitra|sctimst|civil hospital|district hospital|sassoon|\bkem\b|king george|\bkgmu\b|\bigims\b|\bpmch\b|\bnmch\b|\brims\b|\bsms hospital|tata memorial|chittaranjan|command hospital|armed forces|ipgmer|\bsskm\b|\bnims\b|osmania|stanley|madras medical college|kilpauk|rajaji|hamidia|\bnscb\b|netaji subhash chandra bose medical|\bmy hospital|maharaja yeshwantrao)/i;
const BIG = /(aiims|all india institute|pgimer|postgraduate institute|jipmer|nimhans|tata memorial|sanjay gandhi|safdarjung|ram manohar lohia|sree chitra|sctimst|kidwai|chittaranjan|christian medical college|armed forces|command hospital|regional cancer|cancer institute|king george|\bkgmu\b|\bigims\b|\bpmch\b|\bnims\b|ipgmer)/i;
// Official register: which hospital ids are "Government", so the flag does not rest on names alone.
let reg = null; const govIds = new Set();
try { reg = JSON.parse(fs.readFileSync(path.join(root, 'india', 'hdata', 'index.json'), 'utf8')); for (const r of reg.rows) if (r[5] === 'Government') govIds.add(r[0]); } catch (e) { console.log('no hdata register: names only'); }
const isGov = h => (GOV.test(h.name) || (h.ids || []).some(i => govIds.has(i))) ? 1 : 0;

const by = {};
for (const h of d.hospitals) (by[h.city] = by[h.city] || []).push(h);
fs.mkdirSync(out, { recursive: true });
for (const f of fs.readdirSync(out)) fs.unlinkSync(path.join(out, f));
const cities = {};
for (const c of Object.keys(by).sort()) {
  const file = slug(c);
  fs.writeFileSync(path.join(out, file + '.json'), JSON.stringify({ checked: d.checked, hospitals: by[c].map(h => ({ ...h, g: isGov(h) })) }));
  cities[c] = { file, state: by[c][0].state || '', hospitals: by[c].length, doctors: by[c].reduce((n, h) => n + h.doctors.length, 0) };
}
const sum = h => { const dp = {}; for (const x of h.doctors) dp[x.dept] = (dp[x.dept] || 0) + 1; return { n: h.name, c: h.city, st: h.state || '', p: h.phone || '', b: h.book || '', s: h.source || '', g: isGov(h), ids: h.ids || [], t: h.doctors.length, d: dp }; };
const byState = {}, national = [];
for (const h of d.hospitals) { const m = sum(h), k = slug(h.state || 'other'); (byState[k] = byState[k] || []).push(m); if (BIG.test(h.name) || h.doctors.length >= 200) national.push(m); }
const states = {};
for (const [k, v] of Object.entries(byState)) { fs.writeFileSync(path.join(out, 's-' + k + '.json'), JSON.stringify({ checked: d.checked, hospitals: v })); states[k] = { name: v[0].st, hospitals: v.length, doctors: v.reduce((n, h) => n + h.t, 0) }; }
fs.writeFileSync(path.join(out, 'national.json'), JSON.stringify({ checked: d.checked, hospitals: national }));
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({ checked: d.checked, cities, states }));

if (reg) { // small views of the hospital register
  const hd = path.join(root, 'india', 'hdata'), dd = path.join(hd, 'districts'); fs.mkdirSync(dd, { recursive: true });
  fs.writeFileSync(path.join(hd, 'summary.json'), JSON.stringify({ states: reg.states }));
  const per = {}, pin3 = {};
  for (const r of reg.rows) {
    const st = reg.states[r[2]]; if (!st) continue;
    if (r[3]) { const m = (per[st.slug] = per[st.slug] || {}); const e = (m[r[3]] = m[r[3]] || [0, 0]); e[0]++; if (r[5] === 'Government') e[1]++; }
    if (r[4] && /^\d{6}$/.test(r[4]) && r[3]) { const k = r[4].slice(0, 3), m = (pin3[k] = pin3[k] || {}), key = st.name + '|' + r[3]; m[key] = (m[key] || 0) + 1; }
  }
  for (const [k, m] of Object.entries(per)) fs.writeFileSync(path.join(dd, k + '.json'), JSON.stringify(Object.entries(m).map(([n, v]) => [n, v[0], v[1]]).sort((a, b) => b[1] - a[1])));
  const dh = {}; // hospitals of one district, government first
  for (const r of reg.rows) { const st = reg.states[r[2]]; if (!st || !r[3]) continue; const k = st.slug + '/' + slug(r[3]); (dh[k] = dh[k] || []).push([r[0], r[1], r[5] || '', r[4] || '', r[8] ? 1 : 0]); }
  const dir = path.join(hd, 'd'); fs.rmSync(dir, { recursive: true, force: true });
  for (const [k, v] of Object.entries(dh)) { const [s, dn] = k.split('/'); fs.mkdirSync(path.join(dir, s), { recursive: true }); v.sort((a, b) => (b[2] === 'Government') - (a[2] === 'Government') || a[1].localeCompare(b[1])); fs.writeFileSync(path.join(dir, s, dn + '.json'), JSON.stringify(v)); }
  const p3 = {}; for (const [k, m] of Object.entries(pin3)) { const best = Object.entries(m).sort((a, b) => b[1] - a[1])[0][0].split('|'); p3[k] = best; }
  fs.writeFileSync(path.join(hd, 'pin3.json'), JSON.stringify(p3));
}
console.log('cities', Object.keys(cities).length, 'hospitals', d.hospitals.length);
