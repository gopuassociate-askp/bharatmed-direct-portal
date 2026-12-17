// Pages backed by the real government hospital directory (GitHub Pages build).
import { useDeferredValue, useEffect, useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { useCompareIds } from "../lib/compare";
import { PROBLEMS } from "../lib/problems";
import { CityBox, LocateButton } from "../components/Place";
import { MORE_DEPTS } from "../lib/realData";
import { loadDoctors, loadHospital, loadIndex, nearPin, search, type Detail, type Doctor, type Index, type Row } from "../lib/realData";
import { wordMatches } from "../lib/nameMatch";

const useIndex = () => useQuery({ queryKey: ["real-index"], queryFn: loadIndex, staleTime: Infinity });
export const Loading = ({ error }: { error: boolean }) => (
  <p className="max-w-7xl mx-auto px-4 py-10 text-slate-500">{error ? "Could not load the hospital directory. Check your internet connection and refresh." : "Loading hospital directory..."}</p>
);
const box = "border rounded-lg px-3 py-2 text-sm bg-white text-slate-900";

// Hospitals matching what is being typed, shown under a search box.
export function Suggest({ q }: { q: string }) {
  const { data: ix } = useIndex();
  const text = useDeferredValue(q.trim());
  const rows = useMemo(() => (ix && text.length >= 3 ? search(ix, { q: text }) : []), [ix, text]);
  if (!rows.length) return null;
  return (
    <div data-testid="suggestions" className="bg-white text-slate-900 border border-slate-200 rounded-xl shadow-lg divide-y divide-slate-100 text-left max-w-2xl">
      {rows.slice(0, 8).map((r) => (
        <Link key={r.id} to={`/hospitals/${r.id}`} className="block px-4 py-2.5 hover:bg-teal-50">
          <span className="block text-sm font-semibold">{r.name}</span>
          <span className="block text-xs text-slate-500">{[r.district, r.state].filter(Boolean).join(", ")}{r.docs > 0 && ` · ${r.docs} doctors listed`}</span>
        </Link>
      ))}
      <Link to={`/hospitals?q=${encodeURIComponent(text)}`} className="block px-4 py-2.5 text-sm font-semibold text-teal-700">See all {rows.length.toLocaleString("en-IN")} hospitals for "{text}" →</Link>
    </div>
  );
}

const DEPT_WORDS: Record<string, RegExp> = {
  "Cancer care": /onco|cancer/i, "Cardiology": /cardio|heart/i, "Dental & Oral surgery": /dent|oral/i, "ENT": /\bENT\b|otolaryng|ear,? nose/i, "Eye (Ophthalmology)": /ophthal|\beye/i,
  "General Medicine": /general medicine|physician|internal med/i, "General Surgery": /general surg|laparoscop/i, "Heart surgery": /cardiac surg|cardiothoracic|CTVS/i, "Neurosurgery": /neurosurg|neuro surg/i,
  "Obstetrics & Gynaecology": /obstet|gyna?e/i, "Orthopaedics": /ortho/i, "Paediatrics": /pa?ediatric/i, "Urology": /\burolog/i, "Mental health": /psychiatr/i, "Plastic surgery & Burns": /plastic|burn/i,
};
function DeptDoctors({ id }: { id: string }) {
  const [sp] = useSearchParams();
  const { data } = useQuery({ queryKey: ["named-doctors"], queryFn: loadDoctors, staleTime: Infinity });
  const dept = sp.get("dept") || PROBLEMS.find((p) => p.id === sp.get("problem"))?.dept || "";
  const re = DEPT_WORDS[dept] ?? (MORE_DEPTS[dept] && new RegExp(MORE_DEPTS[dept].join("|"), "i"));
  if (!re || !data) return null;
  const docs = data.hospitals.filter((h) => h.ids.includes(id)).flatMap((h) => h.doctors).filter((d) => re.test(d.dept));
  if (!docs.length) return <p className="text-xs text-slate-500">{dept}: doctor's name not added yet. Call the hospital to confirm.</p>;
  return <div data-testid="dept-doctors" className="text-xs bg-emerald-50 text-emerald-900 rounded-lg p-2"><b>{dept} doctors here:</b> {docs.slice(0, 5).map((d) => d.name).join(", ")}</div>;
}

export function Card({ r }: { r: Row }) {
  const { ids, toggle } = useCompareIds();
  const on = ids.includes(r.id);
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between gap-4">
      <div className="space-y-2">
        <div className="flex flex-wrap gap-1.5 empty:hidden">
          {r.type && <span className={`inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full ${r.type === "Government" ? "bg-emerald-100 text-emerald-900" : "bg-indigo-100 text-indigo-900"}`}>{r.type}</span>}
          {r.cashless && <span title="Was on at least one insurer's cashless hospital list. Confirm with your insurer." className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-900">Insurance cashless</span>}
          {r.cghs && <span title="On a CGHS empanelled list. Open the hospital to see which." className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-violet-100 text-violet-900">CGHS</span>}
          {r.docs > 0 && <span className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-700 text-white">{r.docs} doctors listed</span>}
          {r.ayushman && <span title="On the Ayushman Bharat list. Confirm on 14555 before admission." className="inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900">Ayushman listed</span>}
        </div>
        <Link to={`/hospitals/${r.id}`} className="block font-bold text-slate-900 hover:text-teal-700 leading-snug">{r.name}</Link>
        <p className="text-xs text-slate-500">{[r.district, r.state].filter(Boolean).join(", ")}{r.pin && ` — ${r.pin}`}</p>
        {r.depts.length > 0 && <p className="text-[11px] text-slate-600">{r.depts.slice(0, 4).join(" · ")}{r.depts.length > 4 && ` · +${r.depts.length - 4} more`}</p>}
        {r.system && <p className="text-[11px] text-slate-600">{r.system}</p>}
        <DeptDoctors id={r.id} />
      </div>
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <Link to={`/hospitals/${r.id}`} className="text-xs font-semibold text-teal-700 hover:underline">View details →</Link>
        <button data-testid="compare-hospital-btn" onClick={() => toggle(r.id)} className={`text-xs px-3 py-1.5 rounded-lg font-semibold border ${on ? "bg-teal-600 text-white border-teal-600" : "border-slate-300 text-slate-700 hover:bg-slate-50"}`}>
          {on ? "Added to Compare" : "+ Compare"}
        </button>
      </div>
    </div>
  );
}

function GuideBanner() {
  const [ready, setReady] = useState(false);
  useEffect(() => { fetch("/api/guide").then((r) => r.json()).then((d) => setReady(!!d.ready)).catch(() => {}); }, []);
  if (!ready) return null;
  return (
    <a href="/guide" data-testid="guide-link" className="flex items-center gap-3 rounded-2xl bg-white text-slate-900 p-4 shadow">
      <span className="text-3xl" aria-hidden>📄</span>
      <span className="min-w-0 flex-1"><b className="block">Where should I go?</b><span className="text-sm text-slate-600">Upload your report or write your problem. We tell you which doctor, how soon and where. Free.</span></span>
      <span aria-hidden>→</span>
    </a>
  );
}

export function RealHomePage() {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [pin, setPin] = useState("");
  const [problem, setProblem] = useState("");
  const [bs, setBs] = useState(""), [bd, setBd] = useState("");
  const { data: ix } = useIndex();
  return (
    <div>
      <section className="bg-gradient-to-br from-[#7c2d12] via-[#9a3412] to-[#c2410c] text-teal-50 py-14 px-4">
        <div className="max-w-5xl mx-auto space-y-6">
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">Find the right hospital and doctor</h1>
          <GuideBanner />
          <Link to="/urgent" data-testid="urgent-card" className="flex items-center gap-3 rounded-2xl bg-red-700 border-2 border-red-300 p-4 text-left text-white">
            <span className="text-2xl" aria-hidden="true">🩸</span>
            <span><b className="block">Blood and critical care</b><span className="text-sm text-red-100">Blood banks, donors, urgent medicines, oxygen and equipment in your city.</span></span>
          </Link>
          <a href="/join" data-testid="join-card" className="flex items-center gap-3 rounded-2xl bg-white border-2 border-teal-600 p-4 text-left text-slate-900">
            <span className="text-2xl" aria-hidden="true">🩺</span>
            <span><b className="block">Are you a doctor or a hospital?</b><span className="text-sm text-slate-600">Add your name, departments, days and timings yourself. Free.</span></span>
          </a>
          <p className="text-teal-100">Tell us your problem. {ix ? ix.rows.length.toLocaleString("en-IN") : "1 lakh+"} hospitals across India.</p>
          <form className="bg-white rounded-2xl p-2 flex gap-2" onSubmit={async (e) => {
            e.preventDefault();
            const ready = await fetch("/api/guide").then((r) => r.json()).then((d) => !!d.ready).catch(() => false);
            if (ready) {
              // Kept in the tab, not the address, because it is health information.
              try { sessionStorage.setItem("guide-text", problem); location.href = "/guide"; return; } catch { /* storage blocked */ }
            }
            nav(`/find?q=${encodeURIComponent(problem)}`);
          }}>
            <input aria-label="Your problem" value={problem} onChange={(e) => setProblem(e.target.value)} placeholder="What is your problem? e.g. pain in stomach" className="min-w-0 flex-1 px-3 py-3 text-slate-900 text-base outline-none" />
            <button className="px-5 rounded-xl bg-teal-600 text-white font-semibold text-sm">Find a doctor</button>
          </form>
          <Suggest q={problem} />
          <p className="text-xs text-teal-200">Or search by hospital name or PIN code:</p>
          <div className="grid sm:grid-cols-3 gap-3 bg-white/10 p-3 rounded-2xl">
            <form className="sm:col-span-2 flex bg-white rounded-xl overflow-hidden" onSubmit={(e) => {
              e.preventDefault();
              const t = q.trim().toLowerCase();
              const hits = ix && t.length >= 3 ? ix.states.flatMap((s) => districts(ix, s.name).filter((d) => d.toLowerCase() === t).map((d) => ({ state: s.name, district: d }))) : [];
              nav(hits.length === 1 ? `/hospitals?${new URLSearchParams(hits[0])}` : `/hospitals?q=${encodeURIComponent(q)}`);
            }}>
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Hospital name, district, e.g. eye Jabalpur" className="min-w-0 flex-1 px-4 py-3 text-slate-900 text-sm outline-none" />
              <button className="px-5 bg-teal-600 text-white font-semibold text-sm">Search</button>
            </form>
            <form className="flex bg-white rounded-xl overflow-hidden" onSubmit={(e) => { e.preventDefault(); if (pin.length === 6) nav(`/pincode?pin=${pin}`); }}>
              <input value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit PIN" className="min-w-0 flex-1 px-4 py-3 text-slate-900 text-sm outline-none" />
              <button className="px-4 bg-slate-900 text-white font-semibold text-sm">PIN</button>
            </form>
          </div>
          <Suggest q={q} />
          <div data-testid="home-tiles" className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2">
            {([["/hospitals", "🏥", "Hospitals", "Search by city"], ["/doctors", "🩺", "Doctors", "Names and booking"], ["/free-care", "🤝", "Free treatment", "Trust and government"], ["/cost-finder", "₹", "Treatment cost", "Check the rate"], ["/ivf", "👶", "IVF and IUI", "Prices, free centre"], ["/compare", "⚖️", "Compare", "Up to 4 hospitals"]] as const).map(([to, icon, title, sub]) => (
              <Link key={to} to={to} className="rounded-2xl bg-white/10 hover:bg-white/20 p-4">
                <div className="text-2xl" aria-hidden>{icon}</div>
                <div className="font-semibold text-white mt-1">{title}</div>
                <div className="text-xs text-teal-200">{sub}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
      <section className="max-w-7xl mx-auto px-4 py-10 space-y-5">
        <h2 className="text-2xl font-bold">Browse by state</h2>
        {ix && <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-3">
          <div className="grid sm:grid-cols-3 gap-3">
            <select aria-label="Choose state" value={bs} onChange={(e) => { setBs(e.target.value); setBd(""); }} className={box}>
              <option value="">Choose a state</option>
              {ix.states.map((s) => <option key={s.slug}>{s.name}</option>)}
            </select>
            <select aria-label="Choose city" value={bd} disabled={!bs} onChange={(e) => setBd(e.target.value)} className={box}>
              <option value="">{bs ? "Choose your city / district" : "Choose a state first"}</option>
              {bs && districts(ix, bs).map((d) => <option key={d}>{d}</option>)}
            </select>
            <button disabled={!bs} onClick={() => nav(`/hospitals?${new URLSearchParams(bd ? { state: bs, district: bd } : { state: bs })}`)} className="rounded-xl bg-teal-600 disabled:opacity-40 text-white font-semibold text-sm py-3">Search</button>
          </div>
          <LocateButton ix={ix} />
        </div>}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
          {ix?.states.map((s) => (
            <button key={s.slug} onClick={(e) => { setBs(s.name); setBd(""); e.currentTarget.closest("section")?.scrollIntoView({ behavior: "smooth" }); }} className="text-left bg-white border border-slate-200 rounded-xl p-3 hover:border-teal-500">
              <div className="font-semibold text-sm">{s.name}</div>
              <div className="text-xs text-teal-700">{s.count.toLocaleString("en-IN")} {s.count === 1 ? "hospital" : "hospitals"}</div>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}

export function districts(ix: Index, state: string) {
  return [...new Set(ix.rows.filter((r) => r.state === state && r.district).map((r) => r.district))].sort();
}

export function RealHospitalsPage() {
  const [sp, setSp] = useSearchParams();
  const [limit, setLimit] = useState(30);
  const { data: ix, isError } = useIndex();
  if (!ix) return <Loading error={isError} />;
  const f = { q: sp.get("q") || sp.get("specialty") || "", state: sp.get("state") || "", district: sp.get("district") || "", type: sp.get("type") || "", dept: sp.get("dept") || "", ayushman: sp.get("ayushman") === "1", cashless: sp.get("cashless") === "1", cghs: sp.get("cghs") === "1" };
  const rows = search(ix, f);
  // Someone who types a district name should not have to choose its state as well.
  const pickDistrict = (val: string) => {
    const t = val.trim().toLowerCase();
    if (t.length < 3) return null;
    const found = ix.states.flatMap((s) => districts(ix, s.name).filter((d) => d.toLowerCase() === t).map((d) => ({ state: s.name, district: d })));
    return found.length === 1 ? found[0] : null;
  };
  const update = (key: string, val: string) => {
    const next = new URLSearchParams(sp);
    if (key === "q") next.delete("specialty");
    if (val) next.set(key, val); else next.delete(key);
    if (key === "state") next.delete("district");
    const hit = key === "q" && !f.state ? pickDistrict(val) : null;
    if (hit) { next.delete("q"); next.set("state", hit.state); next.set("district", hit.district); }
    setSp(next, { replace: true });
    setLimit(30);
  };
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-bold">Hospital Directory</h1>
        <p data-testid="result-count" className="text-sm font-semibold text-teal-800">{rows.length.toLocaleString("en-IN")} hospitals found</p>
      </div>
      {/\b(ivf|iui|infertility|fertility)\b/i.test(f.q) && <Link to="/ivf" data-testid="ivf-hint" className="block text-sm bg-teal-50 border border-teal-200 text-teal-900 rounded-xl p-4"><strong>Looking for IVF or IUI?</strong> See fertility centres with published prices, and where it is free →</Link>}
      <div className="grid sm:grid-cols-3 gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <input value={f.q} onChange={(e) => update("q", e.target.value)} placeholder="Type a city or any part of the name" className={box} />
        <select aria-label="State" value={f.state} onChange={(e) => update("state", e.target.value)} className={box}>
          <option value="">All states</option>
          {ix.states.map((s) => <option key={s.slug}>{s.name}</option>)}
        </select>
        <select aria-label="District" value={f.district} disabled={!f.state} onChange={(e) => update("district", e.target.value)} className={box}>
          <option value="">{f.state ? "All districts" : "Choose a state first"}</option>
          {f.state && districts(ix, f.state).map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>
      <details data-testid="more-filters" className="bg-white border border-slate-200 rounded-xl">
        <summary className="cursor-pointer px-4 py-3 text-sm font-semibold text-teal-800">More filters: department, government or private, cashless, CGHS, Ayushman{[f.type, f.dept, f.cashless, f.cghs, f.ayushman].filter(Boolean).length ? ` (${[f.type, f.dept, f.cashless, f.cghs, f.ayushman].filter(Boolean).length} on)` : ""}</summary>
      <div className="flex flex-wrap items-center gap-3 px-4 pb-4">
        <select aria-label="Type" value={f.type} onChange={(e) => update("type", e.target.value)} className={box}>
          <option value="">Government and private</option>
          <option>Government</option>
          <option>Private</option>
        </select>
        <select aria-label="Department" value={f.dept} onChange={(e) => update("dept", e.target.value)} className={box}>
          <option value="">All departments</option>
          {ix.departments.map((d) => <option key={d}>{d}</option>)}
        </select>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" data-testid="cashless-filter" checked={f.cashless} onChange={(e) => update("cashless", e.target.checked ? "1" : "")} /> Only hospitals on an insurance cashless list</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.cghs} onChange={(e) => update("cghs", e.target.checked ? "1" : "")} /> Only CGHS empanelled hospitals (Delhi NCR, Mumbai, Nagpur and Jabalpur lists)</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={f.ayushman} onChange={(e) => update("ayushman", e.target.checked ? "1" : "")} /> Only hospitals on the Ayushman Bharat list</label>
      </div>
      </details>
      {rows.length === 0 && (
        <div data-testid="no-results" className="bg-white border border-slate-200 rounded-xl p-6 text-center space-y-3">
          <p className="font-semibold">We could not find a hospital for this search.</p>
          <p className="text-sm text-slate-600">Check the spelling, try a shorter word, or clear the filters.</p>
          <div className="flex flex-wrap justify-center gap-2">
            <button onClick={() => setSp({}, { replace: true })} className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold">Clear and search again</button>
            <Link to="/find" className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-semibold">Search by your problem</Link>
          </div>
        </div>
      )}
      {f.dept && <p className="text-xs text-slate-500">Department information is available only for some hospitals, so a good hospital can be missing from this list. Call the hospital to confirm the doctor is there.</p>}
      {f.type && <p className="text-xs text-slate-500">Most entries in the source do not say whether the hospital is government or private, so this filter shows only the ones that do.</p>}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {rows.slice(0, limit).map((r) => <Card key={r.id} r={r} />)}
      </div>
      {rows.length > limit && (
        <div className="text-center"><button onClick={() => setLimit(limit + 30)} className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Show more</button></div>
      )}
    </div>
  );
}

const FIELDS: [keyof Detail, string][] = [
  ["ayushmanPhone", "Phone (Ayushman list)"], ["address", "Address"], ["district", "District"], ["state", "State"], ["pin", "PIN code"],
  ["care", "Kind of facility"], ["system", "System of medicine"], ["phone", "Telephone"], ["mobile", "Mobile"],
  ["emergency", "Emergency number"], ["ambulance", "Ambulance"], ["bloodbank", "Blood bank"], ["tollfree", "Toll free"], ["helpline", "Helpline"],
  ["email", "Email"], ["specialties", "Specialties"], ["facilities", "Facilities"], ["beds", "Beds"], ["established", "Established"],
];

function DoctorRows({ list, hospital, book }: { list: (Doctor & { hospital?: string; hid?: string; book?: string })[]; hospital?: boolean; book?: string }) {
  return (
    <ul className="divide-y divide-slate-100 border border-slate-200 rounded-xl bg-white">
      {list.map((d, i) => (
        <li key={`${d.name}${d.dept}${i}`} data-testid="doctor-row" className="p-3 flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="font-semibold text-sm">{d.name}</div>
            <div className="text-xs text-teal-800">{d.dept}</div>
            {d.qual && <div className="text-xs text-slate-500">{d.qual}</div>}
            {hospital && d.hid && <Link to={`/hospitals/${d.hid}`} className="text-xs text-slate-600 underline">{d.hospital}</Link>}
          </div>
          {(d.book || book) && <a href={d.book || book} target="_blank" rel="noreferrer" className="shrink-0 px-3 py-2 rounded-lg text-xs font-semibold border border-teal-700 text-teal-800">Book on hospital's website</a>}
        </li>
      ))}
    </ul>
  );
}

const SYNONYMS: [RegExp, string][] = [[/\b(ivf|iui|icsi|infertility|fertility)\b/g, "gynaecology"], [/\b(heart)\b/g, "cardio"], [/\b(kidney)\b/g, "nephro"], [/\b(bone|joint|knee)\b/g, "ortho"], [/\b(stomach|pet|liver)\b/g, "gastro"], [/\b(skin)\b/g, "dermato"], [/\b(gyne?ac?|gyne|gynae|gynec)\w*/g, "gynaec"]];
function matchDoctors<T extends Doctor & { hospital?: string }>(list: T[], q: string) {
  let t = q.toLowerCase();
  for (const [re, to] of SYNONYMS) t = t.replace(re, to);
  const words = t.split(/[\s,.&-]+/).filter((w) => w && !/^(dr|doctors?|in|at|of|hospital)$/.test(w));
  return list.filter((d) => {
    const tokens = `${d.name} ${d.dept} ${d.qual || ""} ${d.hospital || ""}`.toLowerCase().split(/[^a-z0-9]+/);
    return words.every((w) => wordMatches(w, tokens, d.name));
  });
}

// Broad specialties for browsing a hospital's doctors. A doctor shows under every specialty their department names.
const SPECIALTIES: [string, RegExp][] = [
  ["Heart (Cardiology)", /cardi|heart/i], ["Kidney (Nephrology)", /nephro|kidney|dialysis/i], ["Urology", /\burolog|\buro\b|\buro-|androlog/i],
  ["Cancer (Oncology)", /onco|cancer|tumou?r/i], ["Brain, Nerves & Spine (Neurology)", /neuro|brain|spine|stroke/i],
  ["Bones & Joints (Orthopaedics)", /ortho(?!dont)|joint|\bbones?\b(?! marrow)|arthroplast|arthroscop|sports|knee|\bhip\b/i],
  ["Children (Paediatrics)", /pa?ediatric|child|neonat|newborn/i], ["Women (Gynaecology & Pregnancy)", /obstet|gyn|pregnan|infertil|\bivf\b|reproduct|fetal/i],
  ["Stomach & Liver (Gastro)", /gastro|hepat|liver|endoscop|digest|\bhpb\b|colorect|proctol/i], ["Chest & Lungs (Pulmonology)", /pulmo|chest|lung|respirat|\btb\b|tubercul/i],
  ["Diabetes & Hormones (Endocrinology)", /endocrin|diabet|thyroid/i], ["Skin (Dermatology)", /dermat|skin|cosmetol|venereol/i], ["Eye (Ophthalmology)", /ophthal|\beye/i],
  ["Ear, Nose & Throat (ENT)", /\bent\b|otolaryng|otorhino|\bear\b|throat|head (and|&) neck|audiolog/i],
  ["Teeth (Dental)", /dental|dentist|\boral|maxillofac|orthodont|endodont|periodont|prosthodont/i], ["Mind (Psychiatry)", /psych|mental/i],
  ["Blood (Haematology)", /haemat|hemat|blood/i], ["Joints & Arthritis (Rheumatology)", /rheumat/i], ["Plastic surgery & Burns", /plastic|burn|reconstruct/i],
  ["Blood vessels (Vascular)", /\bvascular|endovascular/i], ["General & Laparoscopic Surgery", /general surg|general,? lap|laparoscop|bariatric|minimal access|^surgery|general and lap/i],
  ["General Medicine", /internal med|general med|physician|^medicine/i], ["Infections (Infectious Diseases)", /infect/i],
  ["ICU & Emergency", /critical|intensiv|\bicu\b|emergenc|casualty/i], ["Anaesthesia", /an(a)?esth/i], ["Scans (Radiology)", /radiol|imaging|sonolog|nuclear/i],
  ["Lab (Pathology)", /patholog|microbio|biochem|\blab/i], ["Physiotherapy & Rehab", /physio|rehab|physical med/i], ["Pain & Palliative care", /\bpain|palliat/i],
  ["Diet & Nutrition", /nutri|diet/i], ["Transplant", /transplant/i], ["Foot care", /podiat|foot/i],
];
const NOT_GIVEN = "Department not given";
function specialtiesOf(dept: string): string[] {
  const s = SPECIALTIES.filter(([, re]) => re.test(dept)).map(([n]) => n);
  if (s.length) return s;
  return [!dept.trim() || /consultant|not stated|not given/i.test(dept) ? NOT_GIVEN : dept.split(/[(,;]/)[0].trim()];
}

function HospitalDoctors({ id }: { id: string }) {
  const [q, setQ] = useState("");
  const [spec, setSpec] = useState("");
  const found = useFound(id);
  const { data } = useQuery({ queryKey: ["doctors"], queryFn: loadDoctors, staleTime: Infinity });
  const g = data?.hospitals.find((x) => x.ids.includes(id));
  const groups = useMemo(() => {
    const m = new Map<string, number>();
    for (const d of g?.doctors ?? []) for (const s of specialtiesOf(d.dept)) m.set(s, (m.get(s) ?? 0) + 1);
    return [...m].sort((a, b) => (a[0] === NOT_GIVEN ? 1 : b[0] === NOT_GIVEN ? -1 : a[0].localeCompare(b[0])));
  }, [g]);
  const rows = g ? matchDoctors(spec ? g.doctors.filter((d) => specialtiesOf(d.dept).includes(spec)) : g.doctors, q) : [];
  const chip = (on: boolean) => `text-xs font-semibold px-2.5 py-1 rounded-full border ${on ? "bg-teal-700 text-white border-teal-700" : "bg-white text-teal-900 border-teal-200"}`;
  return (
    <section data-testid="hospital-doctors" className="space-y-3">
      <h2 className="font-bold">Doctors{g && ` (${g.doctors.length})`}</h2>
      {g ? (
        <>
          <p className="text-sm text-slate-600">From the hospital's own website, checked on {data!.checked}. {g.note} Call <a className="text-teal-700 underline font-semibold" href={`tel:${g.phone.replace(/[^\d+]/g, "")}`}>{g.phone}</a> to confirm the doctor's day and time before you go.</p>
          {groups.length > 1 && (
            <div className="space-y-1.5">
              <p className="text-sm font-semibold">Browse by specialty</p>
              <div data-testid="specialty-chips" role="group" aria-label="Browse doctors by specialty" className="flex flex-wrap gap-2">
                <button type="button" aria-pressed={!spec} onClick={() => setSpec("")} className={chip(!spec)}>All ({g.doctors.length})</button>
                {groups.map(([s, n]) => <button type="button" key={s} aria-pressed={spec === s} onClick={() => setSpec(spec === s ? "" : s)} className={chip(spec === s)}>{s} ({n})</button>)}
              </div>
            </div>
          )}
          {g.doctors.length > 6 && <input aria-label="Search this hospital's doctors" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search doctor or department, e.g. heart" className={`${box} w-full`} />}
          {rows.length ? <DoctorRows list={rows} book={g.book} /> : <p className="text-sm text-slate-500">No doctor here matches that.</p>}
          <p className="text-xs text-slate-500"><a href={g.source} target="_blank" rel="noreferrer" className="underline">Source: the hospital's doctor page</a> · <a href="https://www.nmc.org.in/information-desk/indian-medical-register/" target="_blank" rel="noreferrer" className="underline">Check a doctor's registration (NMC)</a></p>
        </>
      ) : (
        found.length ? <p className="text-sm text-slate-500">See “Doctors at this hospital” above.</p> :
        <p className="text-sm text-slate-500">We have not added this hospital's doctors yet. We are adding them hospital by hospital, starting with Jabalpur. <Link to="/doctors" className="text-teal-700 underline font-semibold">See the doctors added so far</Link></p>
      )}
    </section>
  );
}

function NamedDoctors({ state, district }: { state: string; district: string }) {
  const { data: ix } = useIndex();
  const [q, setQ] = useState("");
  const [limit, setLimit] = useState(30);
  const { data } = useQuery({ queryKey: ["doctors"], queryFn: loadDoctors, staleTime: Infinity });
  if (!data || !ix) return null;
  const here = data.hospitals.filter((h) => !state || h.ids.some((id) => { const r = ix.byId.get(id); return r?.state === state && (!district || r.district === district); }));
  if (!here.length) return <p data-testid="no-named-doctors" className="text-sm text-slate-600 bg-white border border-slate-200 rounded-xl p-4 max-w-3xl">We have not added doctors' names in {district || state} yet. The hospitals there are listed here. Please call the hospital for the doctor's name and timing.</p>;
  const all = here.flatMap((h) => h.doctors.map((d) => ({ ...d, book: d.book || h.book, hospital: h.name, hid: h.ids[0] })));
  const rows = matchDoctors(all, q);
  return (
    <section className="space-y-3 max-w-3xl">
      <h2 className="text-2xl font-bold">Search a doctor</h2>
      <p className="text-sm text-slate-600">{all.length} doctors from {here.length} {here.length === 1 ? "hospital" : "hospitals"} in {[...new Set(here.map((h) => h.city))].join(" and ")}, taken from the hospitals' own websites on {data.checked}. More hospitals and cities are being added.</p>
      <input aria-label="Search doctors" value={q} onChange={(e) => { setQ(e.target.value); setLimit(30); }} placeholder="Name, department or hospital, e.g. urology, heart, Shalby" className={`${box} w-full py-3`} />
      <p data-testid="named-doctor-count" className="text-sm font-semibold text-teal-800">{rows.length} {rows.length === 1 ? "doctor" : "doctors"}</p>
      {rows.length > 0 && <DoctorRows list={rows.slice(0, limit)} hospital />}
      {rows.length > limit && <div className="text-center"><button onClick={() => setLimit(limit + 30)} className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Show more doctors</button></div>}
    </section>
  );
}

function RealDetail({ id }: { id: string }) {
  const { data: h, isError, isPending } = useQuery({ queryKey: ["real-hospital", id], queryFn: () => loadHospital(id), staleTime: Infinity });
  const { data: named } = useQuery({ queryKey: ["doctors"], queryFn: loadDoctors, staleTime: Infinity });
  const hasDoctors = !!named?.hospitals.some((x) => x.ids.includes(id));
  if (isError || isPending) return <Loading error={isError} />;
  if (!h) return <p className="max-w-5xl mx-auto p-8 text-slate-500">Hospital not found. <Link to="/hospitals" className="text-teal-700 underline">Back to the directory</Link></p>;
  const map = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent([h.name, h.address, h.district, h.state, h.pin].filter(Boolean).join(", "))}`;
  const link = "px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center gap-1";
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div>
          {h.type && <span className="text-xs font-bold uppercase tracking-wider text-teal-700">{h.type}</span>}
          <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{h.name}</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <a href={map} target="_blank" rel="noreferrer" className={`${link} bg-teal-700 text-white`}>Directions, reviews & rating on Google Maps <ExternalLink className="w-3.5 h-3.5" /></a>
          {h.website && <a href={h.website} target="_blank" rel="noreferrer" className={`${link} border border-slate-300`}>Website or source listing <ExternalLink className="w-3.5 h-3.5" /></a>}
          {h.type === "Government" && <a href="https://ors.gov.in" target="_blank" rel="noreferrer" className={`${link} border border-slate-300`}>Online OPD booking (ORS) <ExternalLink className="w-3.5 h-3.5" /></a>}
        </div>
        {h.id.startsWith("o") && <p data-testid="osm-note" className="text-sm bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-3"><strong>Added from OpenStreetMap, a map made by volunteers.</strong> It is not on a government list we hold and we have not verified it. Check that the hospital is open before you go. {h.id[1] && <a className="underline font-semibold" target="_blank" rel="noreferrer" href={`https://www.openstreetmap.org/${{ n: "node", w: "way", r: "relation" }[h.id[1] as "n" | "w" | "r"]}/${h.id.slice(2)}`}>See it on the map</a>}</p>}
        <ContactCard h={h} />
        <FoundDoctors id={h.id} />
        <UploadBoard key={h.id} h={h} />
        <p className="text-sm">Are you a doctor here, or from this hospital? <a data-testid="join-from-hospital" className="text-teal-700 underline font-semibold" href={`/join?${new URLSearchParams({ place: h.name, city: h.district || "", state: h.state })}`}>Add your details, free</a></p>
        {h.cghs && <div data-testid="cghs-note" className="text-sm bg-violet-50 border border-violet-200 text-violet-900 rounded-lg p-3 space-y-1"><p><strong>CGHS empanelled hospital ({h.cghs.list || "Delhi NCR list, adopted June 2026"}).</strong>{h.cghs.nabh ? ` ${h.cghs.nabh}, as listed.` : ""}</p>{(h.cghs.officer || h.cghs.officerPhone) && <p>CGHS nodal officer: {h.cghs.officer} {h.cghs.officerPhone && <a className="underline font-semibold" href={`tel:${h.cghs.officerPhone}`}>{h.cghs.officerPhone}</a>}</p>}<p className="text-xs">{h.cghs.list ? "Details are as of the date of the list." : "Read from a scanned government list, so a digit may be wrong."} Empanelment changes; confirm on cghs.mohfw.gov.in.</p></div>}
        {h.schemes?.map((t) => <p key={t} data-testid="scheme-note" className="text-sm bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-lg p-3"><strong>{t}.</strong> Check with the hospital that you are covered and that the recognition has been renewed.</p>)}
        {h.cashless && <p data-testid="cashless-note" className="text-sm bg-sky-50 border border-sky-200 text-sky-900 rounded-lg p-3"><strong>Was on the cashless hospital list of: {h.cashless.join("; ")}.</strong> Lists change, so confirm with your insurer before admission.{h.ppn ? " Marked as a PPN hospital (agreed package rates) in the Oriental Insurance list of July 2023: ask the hospital for the PPN rate for your treatment." : ""}{h.rohini ? ` ROHINI ID: ${h.rohini}` : ""}</p>}
        {h.aka?.length ? <p data-testid="aka" className="text-xs text-slate-500">Also listed as: {h.aka.join("; ")}</p> : null}
        {h.ayushman && <p data-testid="ayushman-note" className="text-sm bg-amber-50 border border-amber-200 text-amber-900 rounded-lg p-3"><strong>On the Ayushman Bharat (PM-JAY) hospital list.</strong> Listings change, so confirm on the free helpline <a className="underline font-semibold" href="tel:14555">14555</a> before admission.</p>}
        <section className="space-y-2">
          <h2 className="font-bold">Departments</h2>
          {h.departments?.length ? (
            <>
              <div data-testid="departments" className="flex flex-wrap gap-2">{h.departments.map((d) => <span key={d} className="text-xs font-semibold px-2.5 py-1 rounded-full bg-teal-50 text-teal-900 border border-teal-200">{d}</span>)}</div>
              <p className="text-xs text-slate-500">Worked out from the hospital's Ayushman registration and its name. It may be incomplete or include services that are not available every day. Call to confirm.</p>
            </>
          ) : <p className="text-sm text-slate-500">The official lists do not give the departments of this hospital.</p>}
          {hasDoctors && <p data-testid="see-specialties" className="text-sm text-teal-800 font-semibold">To find a doctor, browse the doctors by specialty below.</p>}
        </section>
        <HospitalDoctors id={h.id} />
        <dl className="divide-y text-sm">
          {FIELDS.filter(([k]) => h[k]).map(([k, label]) => (
            <div key={k} className="grid sm:grid-cols-4 gap-1 py-2.5"><dt className="text-slate-500">{label}</dt><dd className="sm:col-span-3 break-words">{String(h[k])}</dd></div>
          ))}
        </dl>
        {!(h.phone || h.ayushmanPhone || h.mobile || h.helpline || h.tollfree) && <p className="text-sm text-slate-500">No phone number is listed for this hospital in the official lists.</p>}
        <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">Sources: {[h.id.startsWith("h") && "National Hospital Directory (data.gov.in)", h.ayushman && "National Health Authority PM-JAY hospital list", h.cghs && (h.cghs.list ? `CGHS empanelled list (${h.cghs.list})` : "CGHS Delhi NCR empanelled list (Lok Sabha order MAR-540/2026)"), ...(h.schemes ?? []), h.cashless && `insurer network lists (${h.cashless.join("; ")})`, h.source].filter(Boolean).join(" and ")}. Some entries are old, so please confirm before you travel. In an emergency call 112 or 108.</p>
      </div>
    </div>
  );
}

export function RealHospitalDetailPage() {
  const { id = "" } = useParams();
  return <RealDetail id={id} />;
}

export function RealDoctorsPage() {
  const [sp, setSp] = useSearchParams();
  const [limit, setLimit] = useState(30);
  const { data: ix, isError } = useIndex();
  if (!ix) return <Loading error={isError} />;
  const f = { state: sp.get("state") || "", district: sp.get("district") || "", dept: sp.get("dept") || "" };
  const ready = !!f.state;
  // Hospitals that name the department in their own name come first, then those with fewer departments (more focused).
  const key = f.dept.split(/[ (]/)[0].slice(0, 5).toLowerCase();
  const rank = (r: Row) => (r.name.toLowerCase().includes(key) ? 0 : 100) + r.depts.length;
  const rows = ready ? search(ix, f).sort((a, b) => (b.docs ? 1 : 0) - (a.docs ? 1 : 0) || rank(a) - rank(b)) : [];
  const update = (k: string, val: string) => {
    const next = new URLSearchParams(sp);
    if (val) next.set(k, val); else next.delete(k);
    if (k === "state") next.delete("district");
    setSp(next, { replace: true });
    setLimit(30);
  };
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Find a doctor</h1>
      </div>
      {!f.state && <NamedDoctors state="" district="" />}
      <div className="space-y-2">
        <h2 className="text-2xl font-bold">{f.state ? `Hospitals in ${f.district || f.state}` : "Or find hospitals by department, anywhere in India"}</h2>
        <p className="text-sm text-slate-600 max-w-2xl">Choose what you need and where. You will see the hospitals that have that department. For hospitals whose doctors we have not added yet, call the hospital for the doctor's name and timing.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3 items-end">
        <CityBox ix={ix} onPick={(p) => { setSp(f.dept ? { ...p, dept: f.dept } : p, { replace: true }); setLimit(30); }} />
        <LocateButton ix={ix} onPick={(p) => { setSp(f.dept ? { ...p, dept: f.dept } : p, { replace: true }); setLimit(30); }} />
      </div>
      <div className="grid sm:grid-cols-3 gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <select aria-label="Department" value={f.dept} onChange={(e) => update("dept", e.target.value)} className={box}>
          <option value="">All departments</option>
          {ix.departments.map((d) => <option key={d}>{d}</option>)}
          <optgroup label="More specialities">{Object.keys(MORE_DEPTS).map((d) => <option key={d}>{d}</option>)}</optgroup>
        </select>
        <select aria-label="State" value={f.state} onChange={(e) => update("state", e.target.value)} className={box}>
          <option value="">Choose a state</option>
          {ix.states.map((s) => <option key={s.slug}>{s.name}</option>)}
        </select>
        <select aria-label="District" value={f.district} disabled={!f.state} onChange={(e) => update("district", e.target.value)} className={box}>
          <option value="">{f.state ? "All districts" : "Choose a state first"}</option>
          {f.state && districts(ix, f.state).map((d) => <option key={d}>{d}</option>)}
        </select>
      </div>
      {f.state && <NamedDoctors state={f.state} district={f.district} />}
      {!ready ? <p className="text-sm text-slate-500">For example: Urology, Madhya Pradesh, Jabalpur.</p> : (
        <>
          <p data-testid="doctor-count" className="text-sm font-semibold text-teal-800">{rows.length.toLocaleString("en-IN")} {rows.length === 1 ? "hospital" : "hospitals"} {f.dept && `with ${f.dept} `}in {f.district || f.state}</p>
          {!rows.length && <p className="text-sm text-slate-500">None found in the official lists. Try all districts of the state. A hospital can still have this department without it being recorded here.</p>}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{rows.slice(0, limit).map((r) => <Card key={r.id} r={r} />)}</div>
          {rows.length > limit && <div className="text-center"><button onClick={() => setLimit(limit + 30)} className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Show more</button></div>}
        </>
      )}
    </div>
  );
}

async function postOffice(pin: string): Promise<string> {
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: AbortSignal.timeout(12000) });
    const po = (await res.json())[0]?.PostOffice?.[0];
    return po ? `${po.District}, ${po.State}` : "";
  } catch {
    return "";
  }
}

export function RealPincodePage() {
  const [sp, setSp] = useSearchParams();
  const pin = sp.get("pin") || "482003";
  const [input, setInput] = useState(pin);
  const { data: ix, isError } = useIndex();
  const valid = /^[1-9]\d{5}$/.test(pin);
  const { data: place } = useQuery({ queryKey: ["post-office", pin], queryFn: () => postOffice(pin), enabled: valid });
  if (!ix) return <Loading error={isError} />;
  const near = valid ? nearPin(ix, pin) : null;
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold">Hospitals by PIN code</h1>
      <form className="flex gap-2 max-w-md" onSubmit={(e) => { e.preventDefault(); setSp({ pin: input }); }}>
        <input value={input} onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit PIN code" className="min-w-0 flex-1 border bg-white rounded-xl px-4 py-2.5 text-sm" />
        <button data-testid="pincode-lookup-btn" className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Lookup</button>
      </form>
      {!near ? <p className="text-rose-600 text-sm">Enter a valid 6-digit Indian PIN code (cannot start with 0).</p> : (
        <div className="space-y-3">
          <h2 className="text-xl font-bold">PIN {pin}{place && ` — ${place}`}</h2>
          <p data-testid="pin-count" className="text-sm text-slate-600">{near.rows.length ? `${near.rows.length.toLocaleString("en-IN")} hospitals (${near.scope})${near.rows.length > 60 ? ", first 60 shown" : ""}` : "No hospitals in the directory near this PIN code."}</p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{near.rows.slice(0, 60).map((r) => <Card key={r.id} r={r} />)}</div>
        </div>
      )}
    </div>
  );
}

// Doctors from our server: found by search and cross-checked, or read from an uploaded photo of the hospital's board.
type Found = { name: string; speciality: string; qualification: string; timing: string; days?: string; confirmed?: boolean; from?: "team" | "visitor"; date?: string };
const fetchFound = (file: string) => async (): Promise<Record<string, Found[]>> => {
  const res = await fetch(`/api/found-doctors/${file}.json`, { signal: AbortSignal.timeout(10000) });
  if (!res.ok) throw new Error(String(res.status));
  return res.json();
};
function useFound(id: string): Found[] {
  const opts = (file: string) => ({ queryKey: ["found-doctors", file], queryFn: fetchFound(file), staleTime: 600000, retry: false });
  const { data: searched } = useQuery(opts("bhopal"));
  const { data: photos } = useQuery(opts("photos"));
  return useMemo(() => {
    const key = (n: string) => n.toLowerCase().replace(/[^a-z]+/g, "");
    const out = new Map<string, Found>();
    const a = searched?.[id], b = photos?.[id];
    for (const d of Array.isArray(a) ? a : []) out.set(key(d.name), d);
    for (const d of Array.isArray(b) ? b : []) {
      const old = out.get(key(d.name));
      out.set(key(d.name), { ...d, speciality: d.speciality || old?.speciality || "", qualification: d.qualification || old?.qualification || "", confirmed: old?.confirmed });
    }
    return [...out.values()];
  }, [searched, photos, id]);
}
const badge = (d: Found) =>
  d.from === "team" ? ["Added by our team", "bg-emerald-100 text-emerald-800"]
  : d.from ? [`From a visitor's photo (${d.date}). Please call to confirm`, "bg-sky-100 text-sky-900"]
  : d.confirmed ? ["Confirmed on more than one website", "bg-emerald-100 text-emerald-800"]
  : ["Please call to confirm", "bg-amber-100 text-amber-900"];
function FoundDoctors({ id }: { id: string }) {
  const list = useFound(id);
  if (!list.length) return null;
  return (
    <div data-testid="found-doctors" className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 text-sm">
      <h3 className="font-bold text-base">Doctors at this hospital</h3>
      <ul className="divide-y divide-slate-100">
        {list.map((d, i) => (
          <li key={i} className="py-2 space-y-1">
            <p className="font-semibold">Dr. {d.name}</p>
            {(d.speciality || d.qualification) && <p className="text-slate-600">{[d.speciality, d.qualification].filter(Boolean).join(" · ")}</p>}
            {d.days && <p className="text-slate-600">Days: {d.days}</p>}
            {d.timing && <p className="text-slate-600">Timing: {d.timing}</p>}
            <span className={`inline-block text-xs font-semibold px-2 py-0.5 rounded-full ${badge(d)[1]}`}>{badge(d)[0]}</span>
          </li>
        ))}
      </ul>
      <p className="text-xs text-slate-500">Collected from public websites and from photos of hospital boards, and checked automatically. It can be out of date, so call the hospital before you go.</p>
    </div>
  );
}

// Makes a phone photo small enough to send quickly. This also drops the location data stored in the photo.
async function shrink(file: File): Promise<string> {
  const bmp = await createImageBitmap(file);
  const k = Math.min(1, 1800 / Math.max(bmp.width, bmp.height));
  const c = document.createElement("canvas");
  c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
  c.getContext("2d")!.drawImage(bmp, 0, 0, c.width, c.height);
  return c.toDataURL("image/jpeg", 0.82).split(",")[1];
}
function UploadBoard({ h }: { h: Detail }) {
  const client = useQueryClient();
  const [lines, setLines] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [password, setPassword] = useState(() => { try { return localStorage.getItem("owner-password") || ""; } catch { return ""; } });
  const send = async (files: File[]) => {
    setBusy(true);
    setLines([]);
    for (const [i, f] of files.entries()) {
      const head = files.length > 1 ? `Photo ${i + 1}: ` : "";
      let msg: string;
      try {
        const res = await fetch("/api/found-doctors/upload", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ id: h.id, name: h.name, address: [h.address, h.district, h.state].filter(Boolean).join(", "), image: await shrink(f), password: password || undefined }),
        });
        msg = (await res.json()).message || "Could not send. Please try again.";
        if (res.ok && password) try { localStorage.setItem("owner-password", password); } catch { /* private mode */ }
      } catch {
        msg = "Could not send this photo. Check your internet and try again.";
      }
      setLines((l) => [...l, head + msg]);
    }
    setBusy(false);
    client.invalidateQueries({ queryKey: ["found-doctors", "photos"] });
  };
  return (
    <div data-testid="upload-board" className="bg-sky-50 border border-sky-200 rounded-xl p-4 space-y-3 text-sm text-sky-950">
      <p><strong>Help other patients.</strong> Are you at this hospital? Take a photo of the board with the doctors' names, days and timings. We read it and add the doctors here.</p>
      <label className={`inline-flex items-center px-3 py-2 rounded-lg font-semibold text-white ${busy ? "bg-slate-400" : "bg-sky-700 cursor-pointer"}`}>
        {busy ? "Checking your photo..." : "📷 Upload the doctors' board"}
        <input type="file" accept="image/*" multiple className="hidden" disabled={busy} onChange={(e) => { const f = [...(e.target.files || [])]; e.target.value = ""; if (f.length) void send(f); }} />
      </label>
      {lines.map((t, i) => <p key={i} data-testid="upload-message" className="font-semibold">{t}</p>)}
      <p className="text-xs">Only the board, please. No patients, reports or prescriptions. The photo itself is not saved.</p>
      <details className="text-xs">
        <summary className="cursor-pointer">Website team</summary>
        <label className="block pt-2 space-y-1"><span>Owner password</span>
          <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); if (!e.target.value) try { localStorage.removeItem("owner-password"); } catch { /* private mode */ } }} className={`${box} w-full`} />
        </label>
      </details>
    </div>
  );
}

function ContactCard({ h }: { h: Detail }) {
  const place = [h.address, h.district && !h.address?.toLowerCase().includes(h.district.toLowerCase()) ? h.district : "", !h.address?.toLowerCase().includes(h.state.toLowerCase()) ? h.state : "", h.pin && !h.address?.replace(/\s/g, "").includes(h.pin) ? h.pin : ""].filter(Boolean).join(", ");
  const phone = h.phone || h.mobile || h.ayushmanPhone || h.helpline || h.tollfree;
  const dial = phone?.split(/[,/;]/)[0].replace(/[^\d+]/g, "");
  const btn = "inline-flex items-center px-3 py-2 rounded-lg text-sm font-semibold border border-teal-700 text-teal-800 bg-white";
  const govt = h.type === "Government";
  return (
    <div data-testid="contact-card" className="bg-teal-50 border border-teal-200 rounded-xl p-4 space-y-3 text-sm">
      <dl className="space-y-1">
        <div><dt className="inline font-semibold">Full address: </dt><dd className="inline">{place}</dd></div>
        <div><dt className="inline font-semibold">Phone: </dt><dd className="inline">{phone || "not in our sources yet"}</dd></div>
        <div><dt className="inline font-semibold">Email: </dt><dd className="inline break-all">{h.email || "not in our sources yet"}</dd></div>
      </dl>
      <div className="flex flex-wrap gap-2">
        {dial && dial.length >= 6 && <a className={btn} href={`tel:${dial}`}>Call</a>}
        {h.email && <a className={btn} href={`mailto:${h.email.split(/[,; ]/)[0]}`}>Email</a>}
        <a className={btn} target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${h.name}, ${place}`)}`}>Directions</a>
        <a data-testid="see-doctors" className={`${btn} !bg-teal-700 !text-white`} target="_blank" rel="noreferrer" href={`https://www.google.com/search?q=${encodeURIComponent([h.name, h.district, h.state, "doctors list"].filter(Boolean).join(" "))}`}>🩺 See doctors here</a>
        {govt && <a className={btn} target="_blank" rel="noreferrer" href="https://ors.gov.in">Government OPD booking (ORS)</a>}
        {h.website && <a className={btn} target="_blank" rel="noreferrer" href={h.website}>Website / appointment</a>}
      </div>
      <p className="text-xs text-slate-600">“See doctors here” opens a Google search for this hospital's doctors. Call the hospital to confirm the doctor and timing.</p>
      {govt && <p className="text-xs text-slate-600">ORS covers only the government hospitals that have joined it.</p>}
    </div>
  );
}
