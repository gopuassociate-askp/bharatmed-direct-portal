// CGHS (Central Government Health Scheme) empanelled facilities, copied from the official CGHS directory. One state file loads at a time.
import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { doctorCityFor, loadCityDoctors, loadDoctorIndex, normPlace } from "../lib/realData";
import { foldName } from "../lib/nameMatch";

const BASE = import.meta.env.BASE_URL;
const getJson = async (p: string) => { const r = await fetch(`${BASE}cghs/${p}`); if (!r.ok) throw new Error(p); return r.json(); };
type Fac = [string, string, string, number, string, string, string[], string, string, number, number]; // id, name, kind, nabh, address, phone, specialities, from, to, lat, lng
interface Idx { checked: string; source: string; total: number; states: Record<string, { name: string; n: number; districts: Record<string, number> }> }
const KINDS: [string, string][] = [["", "All"], ["hospital", "Hospitals"], ["eye", "Eye"], ["dental", "Dental"], ["diagnostic", "Tests and scans"]];
const KIND_LABEL: Record<string, string> = { hospital: "Hospital", eye: "Eye care", dental: "Dental", diagnostic: "Tests and scans" };
const chip = (on: boolean) => `text-xs font-semibold px-3 py-2 min-h-[40px] rounded-full border ${on ? "bg-teal-700 text-white border-teal-700" : "bg-white text-teal-900 border-teal-200"}`;
const inp = "w-full border bg-white rounded-xl px-4 py-3 text-sm text-slate-900";
const lakh = (n: number) => n.toLocaleString("en-IN");
export const cghsUrl = (state: string, place?: string) => `/cghs?${new URLSearchParams({ state: state.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""), ...(place ? { place } : {}) })}`;

function Row({ f, hot, doc }: { f: Fac; hot: boolean; doc?: { n: number; to: string } }) {
  const [more, setMore] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { if (hot) ref.current?.scrollIntoView({ block: "center" }); }, [hot]);
  const sp = f[6], shown = more ? sp : sp.slice(0, 5);
  return (
    <div ref={ref} data-testid="cghs-row" className={`bg-white rounded-xl p-3 space-y-1 border ${hot ? "border-2 border-teal-600" : "border-slate-200"}`}>
      <div className="font-semibold text-sm text-slate-900">{f[1]}</div>
      <div className="flex flex-wrap gap-1 text-[11px]">
        <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-900">{KIND_LABEL[f[2]]}</span>
        {f[3] ? <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-900">NABH accredited</span> : null}
      </div>
      <div className="text-xs text-slate-600">{f[4]}</div>
      {sp.length > 0 && <div className="text-xs text-slate-700">{shown.join(" · ")}{sp.length > 5 && <button type="button" onClick={() => setMore(!more)} className="ml-2 underline text-teal-700">{more ? "Show less" : `+${sp.length - 5} more`}</button>}</div>}
      {f[8] && <div className="text-[11px] text-slate-500">Empanelment valid until {f[8]}</div>}
      <div className="flex flex-wrap gap-2 pt-1">
        {doc && <Link to={doc.to} data-testid="cghs-docs" className="min-h-[44px] inline-flex items-center px-4 rounded-xl bg-slate-900 text-white text-sm font-semibold">👨‍⚕️ See {doc.n} listed doctors</Link>}
        {f[5].length >= 8 && <a href={`tel:${f[5]}`} className="min-h-[44px] inline-flex items-center px-4 rounded-xl bg-teal-700 text-white text-sm font-semibold">📞 Call {f[5]}</a>}
        {f[9] !== 0 && <a href={`https://www.google.com/maps?q=${f[9]},${f[10]}`} target="_blank" rel="noreferrer" className="min-h-[44px] inline-flex items-center px-4 rounded-xl border border-slate-300 text-sm font-semibold text-slate-800">Open on map</a>}
      </div>
    </div>
  );
}

export function CghsPage() {
  const [sp, setSp] = useSearchParams();
  const state = sp.get("state") ?? "", district = sp.get("district") ?? "", place = sp.get("place") ?? "", hid = sp.get("id") ?? "";
  const [kind, setKind] = useState(""), [nabh, setNabh] = useState(false), [q, setQ] = useState(""), [n, setN] = useState(25), [nm, setNm] = useState("");
  const { data: idx, isError } = useQuery({ queryKey: ["cghs-index"], queryFn: () => getJson("index.json") as Promise<Idx>, staleTime: Infinity });
  const { data: sf, isError: sErr } = useQuery({ queryKey: ["cghs-state", state], queryFn: () => getJson(`${state}.json`) as Promise<Record<string, Fac[]>>, enabled: !!state && !!idx?.states[state], staleTime: Infinity });
  const { data: names } = useQuery({ queryKey: ["cghs-names"], queryFn: () => getJson("names.json") as Promise<[string, string, string, string][]>, enabled: nm.trim().length >= 2, staleTime: Infinity });
  const set = (o: Record<string, string>) => { const x = new URLSearchParams(sp); Object.entries(o).forEach(([k, v]) => (v ? x.set(k, v) : x.delete(k))); setSp(x, { replace: true }); setN(25); };
  const st = idx?.states[state];
  // A place from the city page (for example Nagpur) picks the matching district.
  const dist = useMemo(() => {
    if (!st) return "";
    if (district && st.districts[district]) return district;
    if (!place) return "";
    const p = normPlace(place), names2 = Object.keys(st.districts);
    return names2.find((d) => normPlace(d) === p) || names2.find((d) => p.length >= 4 && normPlace(d).length >= 4 && (normPlace(d).includes(p) || p.includes(normPlace(d)))) || "";
  }, [st, district, place]);
  const list = useMemo(() => {
    if (!sf || !dist) return [];
    const t = q.trim().toLowerCase();
    return (sf[dist] ?? []).filter((f) => (!kind || f[2] === kind) && (!nabh || f[3]) && (!t || f[1].toLowerCase().includes(t) || f[4].toLowerCase().includes(t) || f[6].some((s) => s.toLowerCase().includes(t))));
  }, [sf, dist, kind, nabh, q]);
  const { data: di } = useQuery({ queryKey: ["doc-index"], queryFn: loadDoctorIndex, enabled: !!dist, staleTime: Infinity });
  const dcity = di && st && dist ? doctorCityFor(di, st.name, dist) : null;
  const { data: shard } = useQuery({ queryKey: ["doc-city", dcity?.file], queryFn: () => loadCityDoctors(dcity!.file), enabled: !!dcity, staleTime: Infinity });
  // A CGHS hospital has a doctor list on this site when the names agree (same city, same first part of the name).
  const docOf = useMemo(() => {
    const m = new Map<string, { n: number; to: string }>();
    if (!shard || !dcity || !st) return m;
    const keys = shard.hospitals.filter((h) => h.doctors.length).map((h) => ({ k: foldName(h.name.split(",")[0]), n: h.doctors.length }));
    for (const f of sf?.[dist] ?? []) {
      const k = foldName(f[1].split(",")[0]);
      const hit = k.length >= 6 && keys.find((x) => x.k === k || (Math.min(x.k.length, k.length) >= 10 && (x.k.startsWith(k) || k.startsWith(x.k))));
      if (hit) m.set(f[0], { n: hit.n, to: `/city?${new URLSearchParams({ state: st.name, place: dcity.name })}` });
    }
    return m;
  }, [shard, dcity, st, sf, dist]);
  const found = useMemo(() => {
    const t = nm.trim().toLowerCase();
    return t.length < 2 || !names ? [] : names.filter((x) => x[0].toLowerCase().includes(t)).slice(0, 12);
  }, [names, nm]);
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-5">
      <Link to="/" className="text-sm text-teal-700 underline">← Home</Link>
      <h1 className="text-3xl font-bold">CGHS hospitals</h1>
      <p className="text-sm text-slate-600">Hospitals, eye centres, dental clinics and test centres that the Central Government Health Scheme lists as empanelled. This is for central government employees, pensioners and their families.</p>
      <div className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-sm text-slate-800">
        Copied from the official CGHS directory on {idx?.checked ?? "…"}. Empanelment can change or end, and the rules for a referral and for what is covered are set by CGHS. Please confirm with your CGHS wellness centre or the hospital before you go. In an emergency call 112 or 108.
      </div>
      {isError && <p className="text-rose-600 text-sm">Could not load the list. Check your internet connection and refresh.</p>}
      <div className="space-y-2">
        <label className="font-semibold text-sm" htmlFor="cghs-name">Know the hospital's name? Type it here</label>
        <input id="cghs-name" value={nm} onChange={(e) => setNm(e.target.value)} placeholder="For example: Arihant" className={inp} />
        {nm.trim().length >= 2 && !names && <p className="text-sm text-slate-500">Searching…</p>}
        {nm.trim().length >= 2 && names && found.length === 0 && <p className="text-sm text-slate-600">No CGHS facility with this name. Check the spelling, or choose the state and district below.</p>}
        {found.map((x) => (
          <button key={x[3]} type="button" onClick={() => { setNm(""); const y = new URLSearchParams({ state: x[1], district: x[2], id: x[3] }); setSp(y); }} className="block w-full text-left bg-white border border-slate-200 rounded-xl p-3 min-h-[48px] hover:border-teal-500">
            <div className="font-semibold text-sm">{x[0]}</div>
            <div className="text-xs text-slate-600">{x[2]}, {idx?.states[x[1]]?.name ?? ""}</div>
          </button>
        ))}
      </div>
      <div className="space-y-3">
        <p className="font-semibold text-sm">Or choose where</p>
        <select aria-label="State" value={state} onChange={(e) => set({ state: e.target.value, district: "", place: "", id: "" })} className={inp}>
          <option value="">Choose a state</option>
          {idx && Object.entries(idx.states).map(([s, v]) => <option key={s} value={s}>{v.name} ({lakh(v.n)})</option>)}
        </select>
        {st && (
          <select aria-label="District" value={dist} onChange={(e) => set({ district: e.target.value, place: "", id: "" })} className={inp}>
            <option value="">Choose a district or city</option>
            {Object.entries(st.districts).map(([d, c]) => <option key={d} value={d}>{d} ({c})</option>)}
          </select>
        )}
      </div>
      {st && !dist && place && <p className="text-sm rounded-lg bg-teal-50 text-teal-900 p-2">We did not find CGHS facilities listed under "{place}". Please choose the district above.</p>}
      {sErr && <p className="text-rose-600 text-sm">Could not load this state. Check your internet connection and refresh.</p>}
      {dist && (
        <div className="space-y-3">
          <h2 className="font-bold text-xl">{dist}, {st?.name}</h2>
          <div className="flex flex-wrap gap-2">{KINDS.map(([k, l]) => <button key={k} type="button" className={chip(kind === k)} onClick={() => { setKind(k); setN(25); }}>{l}</button>)}<button type="button" className={chip(nabh)} onClick={() => { setNabh(!nabh); setN(25); }}>NABH accredited only</button></div>
          <input aria-label="Search this list" value={q} onChange={(e) => { setQ(e.target.value); setN(25); }} placeholder="Search by name, area or speciality" className={inp} />
          {!sf && !sErr && <p className="text-sm text-slate-500">Loading…</p>}
          {sf && <p className="text-sm text-slate-600">{lakh(list.length)} {list.length === 1 ? "facility" : "facilities"} shown{list.length < (sf[dist]?.length ?? 0) ? ` of ${lakh(sf[dist].length)}` : ""}. Hospitals come first.</p>}
          {sf && list.length === 0 && <p className="text-sm bg-amber-50 border border-amber-200 rounded-lg p-3">Nothing matches. Try "All" or remove the search words.</p>}
          {list.slice(0, Math.max(n, hid ? list.findIndex((f) => f[0] === hid) + 1 : 0)).map((f) => <Row key={f[0]} f={f} hot={f[0] === hid} doc={docOf.get(f[0])} />)}
          {list.length > n && <button type="button" onClick={() => setN(n + 25)} className="min-h-[44px] px-5 rounded-xl border border-teal-600 text-teal-800 font-semibold text-sm">Show more ({list.length - n})</button>}
        </div>
      )}
      {st && !dist && !place && <p className="text-sm text-slate-600">Choose a district or city to see its list.</p>}
    </div>
  );
}
