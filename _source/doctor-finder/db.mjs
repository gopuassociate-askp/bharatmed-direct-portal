// Puts every search result file into the doctor database and sorts new entries automatically. Safe to run again: nothing is duplicated, and entries already rejected or hidden stay that way.
// approved = matched to one of our hospitals; held = hospital name is ambiguous; unlisted = hospital is not in our list yet.
import fs from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
const dir = process.env.DF_DIR || '/work';
const db = new DatabaseSync(`${dir}/doctors.db`);
db.exec(`CREATE TABLE IF NOT EXISTS sitting (
  id INTEGER PRIMARY KEY, city TEXT NOT NULL, name TEXT NOT NULL, place_key TEXT NOT NULL,
  doctor TEXT NOT NULL, place TEXT NOT NULL, hospital_id TEXT, match TEXT NOT NULL,
  speciality TEXT NOT NULL DEFAULT '', qualification TEXT NOT NULL DEFAULT '', timing TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending', first_seen TEXT NOT NULL, last_seen TEXT NOT NULL,
  UNIQUE(city, name, place_key));
CREATE TABLE IF NOT EXISTS source (
  sitting_id INTEGER NOT NULL REFERENCES sitting(id), site TEXT NOT NULL, link TEXT NOT NULL, UNIQUE(sitting_id, link));`);
const norm = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const up = db.prepare(`INSERT INTO sitting (city,name,place_key,doctor,place,hospital_id,match,speciality,qualification,timing,first_seen,last_seen)
  VALUES ('Bhopal',?,?,?,?,?,?,?,?,?,?,?)
  ON CONFLICT(city,name,place_key) DO UPDATE SET
   first_seen = min(first_seen, excluded.first_seen), last_seen = max(last_seen, excluded.last_seen),
   speciality = iif(speciality = '', excluded.speciality, speciality),
   qualification = iif(qualification = '', excluded.qualification, qualification),
   timing = iif(timing = '', excluded.timing, timing)
  RETURNING id`);
const src = db.prepare('INSERT OR IGNORE INTO source VALUES (?,?,?)');
let files = 0;
for (const f of fs.readdirSync(dir).filter(f => /^reverse-results.*\.json$/.test(f)).sort()) {
  let rows; try { rows = JSON.parse(fs.readFileSync(`${dir}/${f}`)); } catch { console.log(`  skipped ${f} (could not read)`); continue; }
  const day = fs.statSync(`${dir}/${f}`).mtime.toISOString().slice(0, 10);
  db.exec('BEGIN');
  for (const r of rows) {
    const { id } = up.get(r.name, r.hospitalId || 'x:' + norm(r.place), r.doctor, r.place, r.hospitalId || null, r.status,
      String(r.speciality || ''), String(r.qualification || ''), String(r.timing || ''), day, day);
    r.links.forEach(l => { let site = ''; try { site = new URL(l).hostname.replace(/^www\./, ''); } catch {} src.run(id, site, l); });
  }
  db.exec('COMMIT'); files++;
}
db.exec(`UPDATE sitting SET status = CASE match WHEN 'ours' THEN 'approved' WHEN 'unsure' THEN 'held' ELSE 'unlisted' END WHERE status = 'pending'`);
fs.mkdirSync(`${dir}/backups`, { recursive: true });
const b = `${dir}/backups/doctors-${new Date().toISOString().slice(0, 10)}.db`;
fs.rmSync(b, { force: true });
db.exec(`VACUUM INTO '${b.replace(/'/g, "''")}'`);
for (const old of fs.readdirSync(`${dir}/backups`).filter(f => /^doctors-.*\.db$/.test(f)).sort().slice(0, -30)) fs.rmSync(`${dir}/backups/${old}`);
const n = q => db.prepare(q).get().n;
console.log(`\n======== YOUR DOCTOR DATABASE ========`);
console.log(`Result files read: ${files}`);
console.log(`Doctor names saved: ${n('SELECT count(DISTINCT name) n FROM sitting')}`);
console.log(`Matched to our hospitals: ${n("SELECT count(DISTINCT name) n FROM sitting WHERE match='ours'")} doctors in ${n("SELECT count(DISTINCT hospital_id) n FROM sitting WHERE match='ours'")} hospitals`);
const c = s => n(`SELECT count(*) n FROM sitting WHERE status='${s}'`);
const two = n("SELECT count(*) n FROM sitting s WHERE status='approved' AND (SELECT count(DISTINCT site) FROM source WHERE sitting_id = s.id) > 1");
console.log(`Approved automatically: ${c('approved')} entries`);
console.log(`   seen on two or more websites (Confirmed): ${two}`);
console.log(`   seen on one website (Please call to confirm): ${c('approved') - two}`);
console.log(`Kept aside, hospital name not clear: ${c('held')}`);
console.log(`Kept aside, hospital not in our list yet: ${c('unlisted')}`);
console.log(`Waiting for your approval: ${c('pending')}`);
console.log(`Backup made: yes`);
