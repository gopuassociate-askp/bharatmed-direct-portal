// Automatic checker for /api/found-doctors/contribute. Runs on the owner's server (not Vercel).
// Usage: const {check}=require('./contribute-check'); const r=check(body); r = {ok, message, doctors:[{name,dept}], hold:[reasons]}
// No keys, no network, no secrets. The server may add a web check (fetch body.source and confirm each name appears) before publishing.
const BAD = /(cure|guarantee|100%|best doctor|top doctor|discount|offer)/i;
const PHONE = /(\+?\d[\d\s-]{8,})/;
function check(b = {}) {
  const hold = [];
  const s = (x, n) => String(x || '').trim().slice(0, n);
  if (b.consent !== true) return { ok: false, message: 'Please tick the agreement box so we can use what you send.' };
  const hospital = s(b.hospital, 160), city = s(b.city, 80), country = s(b.country, 80);
  if (!hospital || !city || !country) return { ok: false, message: 'Please fill hospital, city and country.' };
  if (BAD.test(hospital) || BAD.test(b.doctors || '')) return { ok: false, message: 'Please remove words that promise results or offers, then send again.' };
  let source = '';
  try { const u = new URL(s(b.source, 300)); if (u.protocol === 'https:' || u.protocol === 'http:') source = u.href; } catch (e) {}
  if (!source) hold.push('no source page: names held until a public page matches');
  const doctors = [];
  for (const line of String(b.doctors || '').split(/\r?\n/).slice(0, 60)) {
    const t = line.trim(); if (!t) continue;
    if (PHONE.test(t) || /@/.test(t)) { hold.push('line with phone or email removed'); continue; }
    const [n, ...d] = t.split(/\s[-–—:]\s|,/);
    const name = n.replace(/\s+/g, ' ').trim();
    if (name.split(' ').length < 2 || name.length > 80) { hold.push('name too short: ' + name); continue; }
    doctors.push({ name: /^dr\.?\s/i.test(name) ? name : 'Dr. ' + name, dept: d.join(' ').trim().slice(0, 60) });
  }
  const phone = PHONE.test(s(b.phone, 20)) ? s(b.phone, 20) : '';
  return { ok: true, message: 'Thank you. We will check this against public pages before it is shown.', hospital, city, state: s(b.state, 80), country, source, phone, role: s(b.role, 40), doctors, hold, publish: hold.length === 0 && !!source && doctors.length > 0 };
}
module.exports = { check };
if (require.main === module) {
  console.log(JSON.stringify(check({ consent: true, hospital: 'Test Hospital', city: 'Jabalpur', country: 'India', source: 'https://example.org/doctors', doctors: 'Dr. A Sharma - Urology\nB Jain, ENT\nC 98765 43210\nX', phone: '0761 1234567' }), null, 1));
  console.log(JSON.stringify(check({ consent: false })));
  console.log(JSON.stringify(check({ consent: true, hospital: 'Cure Centre', city: 'x', country: 'India' })));
}
