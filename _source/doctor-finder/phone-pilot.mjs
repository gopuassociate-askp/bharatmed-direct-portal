// Pilot: looks up practice phone numbers for a small sample of doctors, using the same strict rules as the site.
// Reads the doctor list, picks N doctors (one per hospital, fixed seed), writes a PRIVATE result file. Does not change the website.
import fs from 'fs';
const E = process.env, N = +(E.PILOT_N || 100), IN = E.PILOT_IN || '/data/doctors.json', OUT = E.PILOT_OUT || '/out/phone-pilot.json';
const SERPER = E.SERPER_URL || 'https://google.serper.dev/search';
const words = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const NOT_OWN = /(^|\.)(practo|justdial|lybrate|sulekha|credihealth|docprime|1mg|medifee|drlogy|healthgrades|zocdoc|vitals|facebook|instagram|linkedin|twitter|x|youtube|quora|wikipedia|pinterest|indiamart|yellowpages|asklaila)\./i;
const NUM = /(?:\+?91[\s-]?)?(?:0\d{2,4}[\s-]?\d{6,8}|[6-9]\d{4}[\s-]?\d{5})/g;
let seed = 20270101; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;
const hs = JSON.parse(fs.readFileSync(IN, 'utf8')).hospitals.filter(h => h.doctors && h.doctors.length);
for (let i = hs.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [hs[i], hs[j]] = [hs[j], hs[i]]; }
const sample = hs.slice(0, N).map(h => ({ h, d: h.doctors[Math.floor(rnd() * h.doctors.length)] }));
const results = []; let calls = 0;
for (const { h, d } of sample) {
  const name = String(d.name).replace(/^(dr\.?\s+)+/i, '').trim(), hospital = h.name, city = h.city || '';
  let organic = [], err = '';
  try {
    calls++;
    const r = await fetch(SERPER, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'X-API-KEY': E.SERPER_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ q: `Dr ${name} ${hospital} ${city} appointment phone`, num: 10 }) });
    if (!r.ok) throw new Error('Serper ' + r.status);
    organic = ((await r.json()).organic || []).slice(0, 8);
  } catch (e) { err = e.message; }
  const nameWords = words(name).split(' ').filter(w => w.length > 2);
  const place = words(hospital).split(' ').filter(w => w.length > 3).slice(0, 1).concat(words(city).split(' ').filter(w => w.length > 2).slice(0, 1));
  let out = { found: false };
  for (const x of organic) {
    let host = ''; try { host = new URL(x.link).hostname.replace(/^www\./, ''); } catch { continue; }
    const gov = /(^|\.)(gov\.in|nic\.in|ac\.in|edu\.in)$/i.test(host); let sh = ''; try { sh = new URL(h.book || '').hostname.replace(/^www\./, ''); } catch {}
    if (!(gov || (sh && (host === sh || host.endsWith('.' + sh)))) || /\.pdf($|\?)/i.test(String(x.link))) continue;
    const text = `${x.title || ''} | ${x.snippet || ''}`, wt = words(text);
    if (!nameWords.every(w => wt.includes(w)) || !place.some(w => wt.includes(w))) continue;
    const nums = [...new Set((text.match(NUM) || []).map(n => { let d = n.replace(/\D/g, ''); if (d.startsWith('91') && d.length >= 12) d = d.slice(2); return d; }))];
    if (nums.length !== 1 || (gov && !(sh && (host === sh || host.endsWith('.' + sh))) && !nums[0].startsWith('0'))) continue;
    out = { found: true, phone: nums[0], source: x.link }; break;
  }
  results.push({ name, hospital, city, err, ...out });
  await new Promise(r => setTimeout(r, 1500));
}
fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
const cnt = {}; results.forEach(r => { if (r.found) cnt[r.phone] = (cnt[r.phone] || 0) + 1 }); results.forEach(r => { if (r.found && cnt[r.phone] > 1) { r.found = false; r.shared = true } });
fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
const f = results.filter(r => r.found), e = results.filter(r => r.err);
console.log(`Doctors tried: ${results.length}   searches used: ${calls}   errors: ${e.length}`);
console.log(`Numbers found: ${f.length} of ${results.length}`);
for (const r of f) console.log(`- Dr ${r.name}, ${r.hospital}, ${r.city}: ${r.phone}  <- ${r.source}`);
console.log('Full result saved privately on the server. Nothing was added to the website.');
