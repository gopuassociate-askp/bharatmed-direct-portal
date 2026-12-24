// Real hospital directory (data.gov.in + NHA PM-JAY empanelled list + OpenStreetMap), served as static files from /hdata.
import { foldName } from "./nameMatch";
export interface Doctor { name: string; dept: string; qual?: string; book?: string }
export interface DoctorList { ids: string[]; name: string; city: string; state: string; phone: string; book: string; source: string; note: string; doctors: Doctor[] }
let doctorsPromise: Promise<{ checked: string; hospitals: DoctorList[] }> | null = null;
export function loadDoctors() {
  doctorsPromise ??= fetch(`${import.meta.env.BASE_URL}doctors.json`).then((res) => {
    if (!res.ok) throw new Error("Could not load doctors");
    return res.json();
  });
  doctorsPromise.catch(() => { doctorsPromise = null; });
  return doctorsPromise;
}

export interface Row { dtext: string[]; dnames: string; docs: number; id: string; name: string; state: string; slug: string; district: string; pin: string; type: string; system: string; text: string; ayushman: boolean; cashless: boolean; cghs: boolean; depts: string[] }
export interface Detail {
  id: string; name: string; state: string; district?: string; pin?: string; address?: string; type?: string; care?: string; system?: string;
  phone?: string; mobile?: string; emergency?: string; ambulance?: string; bloodbank?: string; tollfree?: string; helpline?: string;
  email?: string; website?: string; ayushman?: boolean; ayushmanPhone?: string; cashless?: string[]; cghs?: { nabh?: string; officer?: string; officerPhone?: string; list?: string }; schemes?: string[]; ppn?: boolean; aka?: string[]; rohini?: string; departments?: string[]; source?: string; specialties?: string; facilities?: string; beds?: string; established?: string;
}
export interface Index { departments: string[]; pmjaySnapshot: string; states: { name: string; slug: string; count: number }[]; rows: Row[]; byId: Map<string, Row> }

// Corrections made by hand, kept here so that they survive a rebuild of the source data.
const HIDE = new Set(["ow804204808", "aHOSP29P211456"]); // "#salesforceSSE" and a test entry
const FIX: Record<string, Partial<{ name: string; type: string; system: string; address: string; depts: string[] }>> = {
  on7113000469: { name: "Government Autonomous Ayurved College and Hospital, Jabalpur", type: "Government", system: "Ayurveda", address: "Geeta Dham Road, Gwarighat, Jabalpur 482008" },
};
const DEPT_FIX: [RegExp, string, string[]][] = [[/^Bombay Hospital and Research Cent(er|re)$/i, "Jabalpur", ["ENT"]]]; // departments to remove: owner says it has no ENT
const deptFix = (name: string, district?: string) => DEPT_FIX.find(([re, d]) => re.test(name) && d === district)?.[2];

// Hospitals missing from the source data, added by hand from an official list.
const NCH = "National Commission for Homoeopathy, list of colleges (nch.org.in)";
const EXTRA: Detail[] = [
  { id: "x-jbp-anushree-homoeo", name: "Anushree Homoeopathic Medical College and Hospital, Jabalpur", state: "Madhya Pradesh", district: "Jabalpur", pin: "482002", address: "112, near Samdariya Green City, Kashodhan Nagar, Madhotal, Jabalpur 482002", type: "Private", system: "Homeopathy", source: NCH },
  { id: "x-jbp-mg-homoeo", name: "Mahatma Gandhi Homoeopathic Medical College and Hospital, Jabalpur", state: "Madhya Pradesh", district: "Jabalpur", pin: "482001", address: "Neemkheda, Gour Tiraha, Mandla Road, opposite Marble Rock School, Jabalpur 482001", phone: "0761-4218091", website: "https://mghmcjabalpur.org", type: "Private", system: "Homeopathy", source: NCH },
];

async function get(path: string) {
  const res = await fetch(`${import.meta.env.BASE_URL}hdata/${path}`);
  if (!res.ok) throw new Error(`Could not load ${path}`);
  return res.json();
}

export const indexListeners = new Set<() => void>();
function enrich(rows: Row[], doc: Awaited<ReturnType<typeof loadDoctors>>) {
  const docs = new Map(doc.hospitals.flatMap((h) => h.ids.map((id) => [id, h.doctors.length] as const)));
  const dnames = new Map(doc.hospitals.flatMap((h) => h.ids.map((id) => [id, h.doctors.map((d) => foldName(d.name.replace(/^dr\.?\s*/i, ""))).join("|")] as const)));
  const dtext = new Map(doc.hospitals.flatMap((h) => h.ids.map((id) => [id, h.doctors.map((d) => `${d.name} ${d.dept}`).join(" ").toLowerCase().split(/[^a-z]+/).filter(Boolean)] as const)));
  for (const r of rows) { r.docs = docs.get(r.id) ?? 0; r.dnames = dnames.get(r.id) ?? ""; r.dtext = dtext.get(r.id) ?? []; }
}
let indexPromise: Promise<Index> | null = null;
export function loadIndex(): Promise<Index> {
  // The hospital register opens first. The doctor lists are read afterwards, in the background, and added to the rows when they arrive.
  indexPromise ??= get("index.json").then((raw: any) => {
    const rows: Row[] = raw.rows.filter((r: any[]) => !HIDE.has(r[0])).map((r0: any[]) => {
      const fx = FIX[r0[0]], r = [...r0];
      if (fx) { r[1] = fx.name ?? r[1]; r[5] = fx.type ?? r[5]; r[6] = fx.system ?? r[6]; }
      const s = raw.states[r[2]];
      return { dtext: [], dnames: "", docs: 0, id: r[0], name: r[1], state: s.name, slug: s.slug, district: r[3], pin: r[4], type: r[5], system: r[6],
               ayushman: !!r[8], cashless: !!r[10], cghs: !!r[11], depts: (r[9] as number[]).map((i) => raw.departments[i]).filter((d: string) => !deptFix(r[1], r[3])?.includes(d)),
               text: [r[1], s.name, r[3], r[4], r[6], r[7]].join(" ").toLowerCase() };
    });
    for (const x of EXTRA) {
      const s = raw.states.find((v: { name: string }) => v.name === x.state);
      rows.push({ dtext: [], dnames: "", docs: 0, id: x.id, name: x.name, state: x.state, slug: s.slug, district: x.district!, pin: x.pin!, type: x.type!, system: x.system!, ayushman: false, cashless: false, cghs: false, depts: [], text: [x.name, x.state, x.district, x.pin, x.system].join(" ").toLowerCase() });
    }
    rows.sort((a, b) => a.name.localeCompare(b.name));
    setTimeout(() => loadDoctors().then((doc) => { enrich(rows, doc); indexListeners.forEach((f) => f()); }).catch(() => {}), 300);
    return { departments: raw.departments, pmjaySnapshot: raw.pmjaySnapshot, states: raw.states, rows, byId: new Map(rows.map((x) => [x.id, x])) };
  });
  indexPromise.catch(() => { indexPromise = null; });
  return indexPromise;
}

// ---- Small files, so the start, state and city screens open at once without the big hospital register.
const BASE = import.meta.env.BASE_URL;
const getJson = async (path: string) => { const res = await fetch(BASE + path); if (!res.ok) throw new Error(path); return res.json(); };
export interface DocIndex { checked: string; cities: Record<string, { file: string; state: string; hospitals: number; doctors: number }>; states: Record<string, { name: string; hospitals: number; doctors: number }> }
export interface CityHospital extends DoctorList { g?: number }
export interface StateSummary { states: { name: string; slug: string; count: number }[] }
const memo = <T,>(f: (k: string) => Promise<T>) => { const m = new Map<string, Promise<T>>(); return (k: string) => { if (!m.has(k)) { const p = f(k); p.catch(() => m.delete(k)); m.set(k, p); } return m.get(k)!; }; };
export const loadDoctorIndex = (): Promise<DocIndex> => memo<DocIndex>(() => getJson("doctors/index.json"))("x");
export const loadCityDoctors = memo<{ checked: string; hospitals: CityHospital[] }>((file) => getJson(`doctors/${file}.json`));
export const loadStateSummary = (): Promise<StateSummary> => memo<StateSummary>(() => getJson("hdata/summary.json"))("x");
export const loadDistricts = memo<[string, number, number][]>((slug) => getJson(`hdata/districts/${slug}.json`));
export const loadDistrictHospitals = memo<[string, string, string, string, number][]>((k) => getJson(`hdata/d/${k}.json`));
export const loadPin3 = (): Promise<Record<string, [string, string]>> => memo<Record<string, [string, string]>>(() => getJson("hdata/pin3.json"))("x");
export const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
export const normPlace = (s: string) => s.toLowerCase().replace(/\(.*?\)/g, "").replace(/\b(district|city|division|urban|rural)\b/g, "").replace(/[^a-z]/g, "");
/** The city that has doctor lists and belongs to this place (a district, a city, or a PIN's district). */
export function doctorCityFor(di: DocIndex, state: string, place: string) {
  const n = normPlace(place), st = slugify(state), entries = Object.entries(di.cities).filter(([, v]) => !state || slugify(v.state) === st);
  const hit = entries.find(([c]) => normPlace(c) === n) || entries.find(([c]) => n.length >= 4 && normPlace(c).length >= 4 && (n.includes(normPlace(c)) || normPlace(c).includes(n)))
    || entries.find(([c]) => normPlace(c) === normPlace(state)); // Delhi, Chandigarh, Puducherry: the state is the city
  return hit ? { name: hit[0], ...hit[1] } : null;
}

const stateCache = new Map<string, Promise<Detail[]>>();
export async function loadHospital(id: string): Promise<Detail | null> {
  const row = (await loadIndex()).byId.get(id);
  if (!row) return null;
  const extra = EXTRA.find((x) => x.id === id);
  if (extra) return extra;
  if (!stateCache.has(row.slug)) stateCache.set(row.slug, get(`states/${row.slug}.json`));
  const found = (await stateCache.get(row.slug)!).find((h) => h.id === id);
  if (!found) return null;
  const { depts: _d, ...fx } = FIX[id] ?? {};
  const fixed = deptFix(row.name, row.district);
  return { ...found, ...fx, ...(fixed ? { departments: ((found as any).departments ?? []).filter((d: string) => !fixed.includes(d)) } : {}) };
}

const FERTILITY = ["ivf", "iui", "infertility", "fertility"];
const SAME_WORDS: Record<string, string[]> = { ivf: FERTILITY, iui: FERTILITY, infertility: FERTILITY, ayurveda: ["ayurved"], ayurvedic: ["ayurved"], ayurvedik: ["ayurved"], homeopathy: ["homeo", "homoeo"], homeopathic: ["homeo", "homoeo"] };

/** Specialities the official department list does not record. They are found by hospital name and by the doctor lists we have. */
export const MORE_DEPTS: Record<string, string[]> = {
  "Kidney (Nephrology) & Dialysis": ["kidney", "nephro", "dialysis"], "Stomach & Liver (Gastro)": ["gastro", "liver", "hepat", "digestive"], "Chest & Lungs": ["chest", "pulmo", "lung", "respirat"],
  "Brain & Nerves (Neurology)": ["neuro"], "Skin": ["skin", "dermat"], "Diabetes & Thyroid": ["diabet", "endocrin", "thyroid"], "Joints & Arthritis (Rheumatology)": ["rheumat", "arthritis"],
  "IVF & Fertility": FERTILITY, "Physiotherapy & Rehab": ["physio", "rehab"], "Blood disorders": ["haemato", "hemato", "thalass"], "Vascular surgery": ["vascular"],
  "Ayurveda": ["ayurved"], "Homeopathy": ["homeo", "homoeo"], "Unani": ["unani"], "Naturopathy & Yoga": ["naturopath", "yoga"],
};
export const matchesMore = (r: Row, key: string) => MORE_DEPTS[key].some((v) => r.text.includes(v) || r.name.toLowerCase().includes(v) || r.dtext.some((d) => d.startsWith(v)));

export function search(ix: Index, f: { q?: string; state?: string; district?: string; type?: string; dept?: string; ayushman?: boolean; cashless?: boolean; cghs?: boolean }): Row[] {
  // People type "Infinity Hospital" for "Infinity Heart Institute", so generic words are ignored when there is a more telling one.
  const typed = (f.q || "").toLowerCase().split(/[\s,.&-]+/).filter(Boolean);
  const telling = typed.filter((w) => !/^(hospitals?|hosp|the|and|in|of|dr|pvt|ltd|centre|center)$/.test(w));
  const words = telling.length ? telling : typed;
  const rows = ix.rows.filter((r) => (!f.state || r.state === f.state) && (!f.district || r.district === f.district) &&
    (!f.type || r.type === f.type) && (!f.dept || (MORE_DEPTS[f.dept] ? matchesMore(r, f.dept) : r.depts.includes(f.dept))) && (!f.ayushman || r.ayushman) && (!f.cashless || r.cashless) && (!f.cghs || r.cghs) && words.every((w) => (SAME_WORDS[w] ?? [w]).some((v) => r.text.includes(v) || r.dtext.some((d) => d.startsWith(v))) || (w.length >= 4 && r.dnames.includes(foldName(w)))));
  if (!typed.length) return rows;
  // Best match first: the words in the hospital's own name, then hospitals we know more about.
  const phrase = typed.join(" ");
  const score = (r: Row) => {
    const name = r.name.toLowerCase().replace(/[\s,.&-]+/g, " ").trim();
    const parts = name.split(" ");
    let s = name === phrase ? 2000 : name.startsWith(phrase) ? 1000 : name.includes(phrase) ? 500 : 0;
    for (const w of words) s += parts.includes(w) ? 120 : parts.some((p) => p.startsWith(w)) ? 90 : name.includes(w) ? 40 : 0;
    return s + (r.docs ? 400 : 0) + (r.cghs ? 60 : 0) + (r.cashless ? 40 : 0) + (r.ayushman ? 30 : 0) + Math.min(r.depts.length, 10) * 3;
  };
  return rows.map((r) => [score(r), r] as const).sort((a, b) => b[0] - a[0]).map((x) => x[1]);
}

export function nearPin(ix: Index, pin: string) {
  for (const [n, scope] of [[6, "same PIN code"], [3, "same postal sorting district"], [2, "same postal region"]] as const) {
    const rows = ix.rows.filter((r) => r.pin && r.pin.startsWith(pin.slice(0, n)));
    if (rows.length) return { rows, scope };
  }
  return { rows: [] as Row[], scope: "no match" };
}

export async function realChat(message: string): Promise<string> {
  const ix = await loadIndex();
  const t = message.toLowerCase();
  let rows: Row[], title: string, intro = "";
  const pin = t.match(/\b([1-9]\d{5})\b/);
  let has: (name: string) => boolean, state: string | undefined, district: string | undefined;
  if (pin) {
    const n = nearPin(ix, pin[1]);
    rows = n.rows; title = `Hospitals for PIN ${pin[1]} (${n.scope})`;
  } else {
    has = (name: string) => name.length > 2 && new RegExp(`\\b${name.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`).test(t);
    state = ix.states.find((s) => has(s.name))?.name;
    district = [...new Set(ix.rows.map((r) => r.district))].sort((a, b) => b.length - a.length).find(has);
    const type = /\b(govt|government)\b/.test(t) ? "Government" : /\bprivate\b/.test(t) ? "Private" : "";
    const { findProblem, hospitalsFor } = await import("./problems");
    const problem = findProblem(message);
    if (problem) {
      const r = hospitalsFor(ix, problem, state, district);
      const list = r.special.length ? r.special : r.general;
      const link = `/find?problem=${problem.id}${state ? `&state=${encodeURIComponent(state)}` : ""}${district ? `&district=${encodeURIComponent(district)}` : ""}`;
      const out = [`### ${problem.label}`, ...(problem.urgent ? [`**${problem.urgent}**`, ""] : []),
        `The doctor to look for: **${problem.doctor}**. This is not a diagnosis.`, ""];
      if (!state && !district) out.push("Tell me your city too, for example *" + message.trim().slice(0, 40) + " in Jabalpur*, or choose your place:");
      else if (!list.length) out.push(`I found nothing recorded for this in ${district || state}. Try a nearby big city.`);
      else {
        out.push(r.special.length ? `${r.special.length} hospitals in ${district || state} match:` : `${r.general.length} hospitals in ${district || state} have ${problem.general.join(" or ")}. Call and ask for the specialist:`, "");
        for (const h of list.slice(0, 10)) out.push(`- [${h.name.replace(/[\[\]|]/g, " ")}](/hospitals/${h.id})${h.ayushman ? " (Ayushman listed)" : ""}`);
      }
      out.push("", `[See all choices and compare them](${link})`);
      return out.join("\n");
    }
    const deptWords: [RegExp, string][] = [[/\burolog/, "Urology"], [/\b(eye|ophthal)/, "Eye (Ophthalmology)"], [/\bent\b/, "ENT"], [/\b(dental|dentist)/, "Dental & Oral surgery"],
      [/\b(ortho|bone)/, "Orthopaedics"], [/\b(heart|cardi)/, "Cardiology"], [/\b(cancer|onco)/, "Cancer care"], [/\b(child|paediat|pediat)/, "Paediatrics"],
      [/\bneuro/, "Neurosurgery"], [/\b(maternity|gyna?ec)/, "Obstetrics & Gynaecology"], [/\b(mental|psychiatr)/, "Mental health"]];
    const dept = deptWords.find(([re]) => re.test(t))?.[1];
    const topics = ["ayurved", "homeo", "kidney"].filter((w) => new RegExp(`\\b${w}`).test(t));
    if (!state && !district && !topics.length && !dept) return "Please tell me a **district, state, PIN code** or type of hospital. For example: *eye hospitals in Jabalpur*.";
    rows = search(ix, { state, district, type, dept }).filter((r) => topics.every((w) => r.text.includes(w)));
    title = `Hospitals: ${[dept, ...topics, district || state || "All India", type].filter(Boolean).join(", ")}`;
  }
  if (!rows.length) return `### ${title}\n\nNo hospitals in our directory matched this.`;
  const cell = (s: string) => s.replace(/[|\[\]]/g, " ") || "not listed";
  const out = [`### ${title}`, `${rows.length} found${rows.length > 15 ? ", first 15 shown" : ""}. Sources: data.gov.in, the NHA Ayushman Bharat hospital list and OpenStreetMap.`, "",
               "| Hospital | District | PIN |", "| --- | --- | --- |"];
  for (const r of rows.slice(0, 15)) out.push(`| [${cell(r.name)}](/hospitals/${r.id}) | ${cell(r.district)} | ${cell(r.pin)} |`);
  return out.join("\n");
}
