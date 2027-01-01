// Finds the main appointment or reception number for hospitals that have none yet. One search per hospital.
// Own site only (the hospital's known website, a government or college site, or a site whose address carries the hospital's name). Writes a PRIVATE file; changes nothing on the website.
import fs from 'fs';
const E = process.env, IN = E.JOB_IN || '/data/doctors.json', OUT = E.JOB_OUT || '/out/hospital-phones.json', LIMIT = +(E.JOB_N || 1000);
const SERPER = E.SERPER_URL || 'https://google.serper.dev/search';
const words = s => String(s || '').toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const NOT_OWN = /(^|\.)(practo|justdial|lybrate|sulekha|credihealth|docprime|1mg|medifee|drlogy|healthgrades|zocdoc|vitals|facebook|instagram|linkedin|twitter|x|youtube|quora|wikipedia|pinterest|indiamart|yellowpages|asklaila|hexahealth|swasthiq|treatmentpossible|secondmedic|delhihospitalguide|idbf|lookup|mapquest|tripadvisor|wikimapia|nhp|mohfw)\./i;
const GENERIC = new Set('hospital hospitals medical college institute research centre center government general district memorial sciences health healthcare care clinic super speciality specialty multi city civil sub road nagar and the of for trust charitable mission university teaching attached associated'.split(' '));
const NUM = /(?:\+?91[\s-]?)?(?:0\d{2,4}[\s-]?\d{6,8}|[6-9]\d{4}[\s-]?\d{5})/g;
const all = JSON.parse(fs.readFileSync(IN, 'utf8')).hospitals;
const todo = all.filter(h => !h.phone).slice(0, LIMIT);
const results = []; let calls = 0;
for (const h of todo) {
  const name = h.name, city = h.city || '';
  let organic = [], err = '';
  try { calls++;
    const r = await fetch(SERPER, { method: 'POST', signal: AbortSignal.timeout(15000), headers: { 'X-API-KEY': E.SERPER_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ q: `${name} ${city} appointment contact phone number`, num: 10 }) });
    if (!r.ok) throw new Error('Serper ' + r.status);
    organic = ((await r.json()).organic || []).slice(0, 8);
  } catch (e) { err = e.message; }
  const tokens = words(name).split(' ').filter(w => w.length > 3 && !GENERIC.has(w)).slice(0, 3);
  let sh = ''; try { sh = new URL(h.book || '').hostname.replace(/^www\./, ''); } catch {}
  let out = { found: false };
  for (const x of organic) {
    let host = ''; try { host = new URL(x.link).hostname.replace(/^www\./, ''); } catch { continue; }
    if (NOT_OWN.test(host + '.') || /\.pdf($|\?)/i.test(String(x.link))) continue;
    const gov = /(^|\.)(gov\.in|nic\.in|ac\.in|edu\.in)$/i.test(host);
    const own = sh ? (host === sh || host.endsWith('.' + sh)) : tokens.some(t => host.replace(/[^a-z0-9]/g, '').includes(t));
    if (!(gov || own)) continue;
    const text = `${x.title || ''} | ${x.snippet || ''}`, wt = words(text);
    if (!tokens.length || !tokens.some(t => wt.includes(t))) continue;
    const nums = [...new Set((text.match(NUM) || []).map(n => { let d = n.replace(/\D/g, ''); if (d.startsWith('91') && d.length >= 12) d = d.slice(2); return d; }))];
    if (nums.length !== 1 || (gov && !own && !nums[0].startsWith('0'))) continue;
    out = { found: true, phone: nums[0], source: String(x.link).slice(0, 300), date: new Date().toISOString().slice(0, 10) }; break;
  }
  results.push({ ids: h.ids, name, city, err, ...out });
  await new Promise(r => setTimeout(r, 1200));
}
const cnt = {}; results.forEach(r => { if (r.found) cnt[r.phone] = (cnt[r.phone] || 0) + 1 });
results.forEach(r => { if (r.found && cnt[r.phone] > 1) { r.found = false; r.shared = true } });
fs.writeFileSync(OUT, JSON.stringify(results, null, 1));
const f = results.filter(r => r.found);
console.log(`Hospitals tried: ${results.length}   searches used: ${calls}   errors: ${results.filter(r => r.err).length}   numbers shared by 2 or more hospitals, dropped: ${results.filter(r => r.shared).length}`);
console.log(`Numbers found: ${f.length} of ${results.length}`);
for (const r of f) console.log(`- ${r.name}, ${r.city}: ${r.phone}  <- ${r.source}`);
console.log('Full result saved privately on the server. Nothing was added to the website.');
