// Start, state and city screens. They read only small files (state list, district counts, one city's doctors), never the 9 MB hospital register.
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { doctorCityFor, loadCityDoctors, loadDistrictHospitals, loadDistricts, loadDoctorIndex, loadPin3, loadStateSummary, normPlace, slugify, type CityHospital } from "../lib/realData";
import { cghsUrl } from "./CghsPage";
import { DoctorRows, matchDoctors, NOT_GIVEN, specialtiesOf } from "./RealPages";

const chip = (on: boolean) => `text-xs font-semibold px-3 py-2 rounded-full border ${on ? "bg-teal-700 text-white border-teal-700" : "bg-white text-teal-900 border-teal-200"}`;
const inp = "w-full border bg-white rounded-xl px-4 py-3 text-sm text-slate-900";
const cityUrl = (state: string, place: string, extra?: Record<string, string>) => `/city?${new URLSearchParams({ state, place, ...extra })}`;
export const useDocIndex = () => useQuery({ queryKey: ["doc-index"], queryFn: loadDoctorIndex, staleTime: Infinity });
export const useStateSummary = () => useQuery({ queryKey: ["state-summary"], queryFn: loadStateSummary, staleTime: Infinity });
const lakh = (n: number) => n.toLocaleString("en-IN");

/** PIN code to place: the post office service first (exact), the PIN's first three digits from our own file if that fails. */
export async function placeOfPin(pin: string): Promise<{ state: string; place: string } | null> {
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: AbortSignal.timeout(4000) });
    const po = (await res.json())[0]?.PostOffice?.[0];
    if (po) return { state: po.State, place: po.District };
  } catch { /* fall through to our own file */ }
  try {
    const hit = (await loadPin3())[pin.slice(0, 3)];
    if (hit) return { state: hit[0], place: hit[1] };
  } catch { /* nothing */ }
  return null;
}

/** The three ways to say where the patient is: location, PIN code, or a state. Used on the home page. */
export function StartHere() {
  const nav = useNavigate();
  const { data: ss } = useStateSummary();
  const { data: di } = useDocIndex();
  const [pin, setPin] = useState(""), [msg, setMsg] = useState(""), [busy, setBusy] = useState(false);
  const go = async (e: React.FormEvent) => {
    e.preventDefault(); if (pin.length !== 6) return setMsg("Please type all 6 digits of the PIN code.");
    setBusy(true); setMsg("Finding your city…");
    const p = await placeOfPin(pin); setBusy(false);
    if (!p) return setMsg("We could not match this PIN code. Please choose your state below.");
    setMsg(""); nav(cityUrl(p.state, p.place, { pin }));
  };
  const locate = () => {
    if (!navigator.geolocation) return setMsg("This phone cannot share its location. Please use the PIN code or choose a state.");
    setMsg("Finding your place…");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.coords.latitude.toFixed(2)}&longitude=${pos.coords.longitude.toFixed(2)}&localityLanguage=en`);
        const d = await res.json();
        const place = d.city || d.locality || (d.localityInfo?.administrative ?? []).slice(-1)[0]?.name;
        if (!d.principalSubdivision || !place) throw new Error();
        nav(cityUrl(d.principalSubdivision, place));
      } catch { setMsg("We could not find your place just now. Please use the PIN code or choose a state."); }
    }, () => setMsg("Location is off or not allowed. No problem, please use the PIN code or choose a state."), { timeout: 10000, maximumAge: 600000 });
  };
  return (
    <section data-testid="start-here" className="bg-white rounded-2xl p-4 sm:p-5 text-slate-900 space-y-4">
      <div>
        <h2 className="text-xl font-bold">Start here: where is the patient?</h2>
        <p className="text-sm text-slate-600">Choose a place. You will see the doctors and hospitals of that city, step by step.</p>
      </div>
      <div className="grid sm:grid-cols-2 gap-3">
        <button type="button" onClick={locate} data-testid="locate" className="min-h-[48px] rounded-xl bg-teal-700 text-white font-semibold px-4 py-3 text-left">📍 Use my location</button>
        <form className="flex gap-2" onSubmit={go}>
          <input aria-label="6-digit PIN code" inputMode="numeric" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="Or type the 6-digit PIN code" className={inp} />
          <button disabled={busy} className="shrink-0 min-h-[48px] px-5 rounded-xl bg-slate-900 text-white font-semibold text-sm">Open</button>
        </form>
      </div>
      {msg && <p role="status" className="text-sm rounded-lg bg-teal-50 text-teal-900 p-2">{msg}</p>}
      <Link to="/cghs" data-testid="cghs-link" className="block min-h-[48px] rounded-xl border-2 border-teal-600 p-3 text-sm"><b>Central government employee or pensioner?</b><br /><span className="text-slate-700">See CGHS hospitals, eye, dental and test centres, or search a hospital by name.</span></Link>
      <div>
        <p className="font-semibold text-sm mb-2">Or choose a state</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
          {ss ? ss.states.map((s) => {
            const d = di?.states[s.slug];
            return (
              <Link key={s.slug} to={`/state/${s.slug}`} className="min-h-[48px] text-left bg-slate-50 border border-slate-200 rounded-xl p-3 hover:border-teal-500">
                <div className="font-semibold text-sm">{s.name}</div>
                <div className="text-xs text-teal-700">{lakh(s.count)} {s.count === 1 ? "hospital" : "hospitals"}</div>
                {d && <div className="text-[11px] text-slate-600">{lakh(d.doctors)} doctors listed</div>}
              </Link>
            );
          }) : <p className="text-sm text-slate-500 col-span-full">Loading states…</p>}
        </div>
      </div>
    </section>
  );
}

/** One state: its cities and districts with the number of hospitals, doctor-list cities first. */
export function StatePage() {
  const { slug = "" } = useParams();
  const { data: ss } = useStateSummary();
  const { data: di } = useDocIndex();
  const { data: dist, isError } = useQuery({ queryKey: ["districts", slug], queryFn: () => loadDistricts(slug), staleTime: Infinity });
  const [q, setQ] = useState(""), [all, setAll] = useState(false);
  const st = ss?.states.find((s) => s.slug === slug);
  const docCities = useMemo(() => Object.entries(di?.cities ?? {}).filter(([, v]) => slugify(v.state) === slug).sort((a, b) => b[1].doctors - a[1].doctors), [di, slug]);
  const rest = useMemo(() => (dist ?? []).filter(([n]) => !docCities.some(([c]) => normPlace(c) === normPlace(n))), [dist, docCities]);
  const t = q.trim().toLowerCase();
  const dc = docCities.filter(([c]) => !t || c.toLowerCase().includes(t)), rr = rest.filter(([n]) => !t || n.toLowerCase().includes(t));
  const shown = all || t ? rr : rr.slice(0, 40);
  const sd = di?.states[slug];
  if (ss && !st) return <p className="max-w-3xl mx-auto px-4 py-10">We do not have this state. <Link to="/" className="underline text-teal-700">Go back</Link></p>;
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-5">
      <Link to="/" className="text-sm text-teal-700 underline">← All states</Link>
      <h1 className="text-3xl font-bold">{st?.name ?? "…"}</h1>
      {st && <p className="text-sm text-slate-600">{lakh(st.count)} hospitals in the directory{sd ? ` · doctor lists for ${docCities.length} ${docCities.length === 1 ? "city" : "cities"} (${lakh(sd.doctors)} doctors)` : " · doctor lists are being added"}.</p>}
      <input aria-label="Find a city or district" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find your city or district" className={inp} />
      {dc.length > 0 && (
        <div className="space-y-2">
          <h2 className="font-bold">Cities with doctor lists</h2>
          {dc.map(([c, v]) => (
            <Link key={c} to={cityUrl(st?.name ?? v.state, c)} className="block bg-white border-2 border-teal-600 rounded-xl p-4 min-h-[56px]">
              <div className="font-bold">{c}</div>
              <div className="text-sm text-teal-800">Doctor lists: {v.hospitals} {v.hospitals === 1 ? "hospital" : "hospitals"} · {lakh(v.doctors)} doctors</div>
              {(() => { const d = dist?.find(([n]) => normPlace(n) === normPlace(c)); return d ? <div className="text-xs text-slate-600">{lakh(d[1])} hospitals in the directory{d[2] ? `, ${lakh(d[2])} government` : ""}</div> : null; })()}
            </Link>
          ))}
        </div>
      )}
      <div className="space-y-2">
        <h2 className="font-bold">{dc.length ? "Other cities and districts (hospital directory)" : "Cities and districts"}</h2>
        {isError && <p className="text-sm text-rose-600">Could not load the list. Check your internet connection and refresh.</p>}
        {!dist && !isError && <p className="text-sm text-slate-500">Loading…</p>}
        <div className="grid sm:grid-cols-2 gap-2">
          {shown.map(([n, count, gov]) => (
            <Link key={n} to={cityUrl(st?.name ?? "", n)} className="bg-white border border-slate-200 rounded-xl p-3 min-h-[56px] hover:border-teal-500">
              <div className="font-semibold text-sm">{n}</div>
              <div className="text-xs text-slate-600">{lakh(count)} {count === 1 ? "hospital" : "hospitals"}{gov ? ` · ${lakh(gov)} government` : ""}</div>
            </Link>
          ))}
        </div>
        {!all && !t && rr.length > 40 && <button type="button" onClick={() => setAll(true)} className="min-h-[44px] px-5 rounded-xl border border-teal-600 text-teal-800 font-semibold text-sm">Show all {rr.length} districts</button>}
      </div>
    </div>
  );
}

/** One city: the doctors, grouped by hospital, with a specialty choice. If the city has no doctor list yet, it says so and shows the way on. */
export function CityPage() {
  const [sp] = useSearchParams();
  return <CityInner key={(sp.get("state") || "") + "|" + (sp.get("place") || "")} />; // a new city starts with no speciality chosen
}
function CityInner() {
  const [sp] = useSearchParams();
  const state = sp.get("state") || "", place = sp.get("place") || "", pin = sp.get("pin") || "";
  const { data: di, isError: diErr } = useDocIndex();
  const city = di ? doctorCityFor(di, state, place) : null;
  const { data: shard, isError } = useQuery({ queryKey: ["city-doc", city?.file], queryFn: () => loadCityDoctors(city!.file), enabled: !!city, staleTime: Infinity });
  const stSlug = slugify(state);
  const { data: dist } = useQuery({ queryKey: ["districts", stSlug], queryFn: () => loadDistricts(stSlug), enabled: !!stSlug, staleTime: Infinity });
  const [spec, setSpec] = useState(""), [q, setQ] = useState(""), [gov, setGov] = useState(false), [open, setOpen] = useState<Set<number>>(new Set()), [limit, setLimit] = useState(6);
  const hospitals = shard?.hospitals ?? [];
  const groups = useMemo(() => {
    const m = new Map<string, number>();
    for (const h of hospitals) for (const d of h.doctors) for (const s of specialtiesOf(d.dept)) m.set(s, (m.get(s) ?? 0) + 1);
    return [...m].filter(([s]) => s !== NOT_GIVEN).sort((a, b) => b[1] - a[1]);
  }, [hospitals]);
  const rows = useMemo(() => hospitals.map((h, i) => ({ h, i, list: matchDoctors(spec ? h.doctors.filter((d) => specialtiesOf(d.dept).includes(spec)) : h.doctors, q) }))
    .filter((x) => x.list.length && (!gov || x.h.g)).sort((a, b) => b.list.length - a.list.length), [hospitals, spec, q, gov]);
  const total = rows.reduce((n, x) => n + x.list.length, 0);
  const dirRow = dist?.find(([n]) => normPlace(n) === normPlace(place));
  const dirName = dirRow ? dirRow[0] : "";
  const { data: dirList } = useQuery({ queryKey: ["dir-list", stSlug, dirName], queryFn: () => loadDistrictHospitals(`${stSlug}/${slugify(dirName)}`), enabled: !!stSlug && !!dirName, staleTime: Infinity });
  const [dirN, setDirN] = useState(12);
  const withList = new Set(hospitals.flatMap((h) => h.ids));
  const others = (dirList ?? []).filter((h) => !withList.has(h[0]) && (!gov || h[2] === "Government"));
  const govTotal = (dirList ?? []).filter((h) => h[2] === "Government").length;
  const dirLink = `/hospitals?${new URLSearchParams({ state, district: dirRow ? dirRow[0] : place })}`;
  const near = di ? Object.entries(di.cities).filter(([, v]) => slugify(v.state) === stSlug).sort((a, b) => b[1].doctors - a[1].doctors).slice(0, 6) : [];
  const dirSection = dirName && (
                <div className="space-y-2 pt-2">
                  <h2 className="font-bold">More hospitals in {place} <span className="text-sm font-normal text-slate-600">(official directory, no doctor list yet · {lakh(others.length)}{gov ? " government" : ""})</span></h2>
                  {!dirList && <p className="text-sm text-slate-500">Loading…</p>}
                  {others.slice(0, dirN).map((h) => (
                    <Link key={h[0]} to={`/hospitals/${h[0]}`} className="block bg-white border border-slate-200 rounded-xl p-3 min-h-[56px] hover:border-teal-500">
                      <div className="font-semibold text-sm">{h[1]}</div>
                      <div className="text-xs text-slate-600">{h[2] || "Type not given"}{h[3] ? ` · PIN ${h[3]}` : ""}{h[4] ? " · Ayushman listed" : ""}</div>
                    </Link>
                  ))}
                  {others.length > dirN && <button type="button" onClick={() => setDirN(dirN + 20)} className="min-h-[44px] px-5 rounded-xl border border-teal-600 text-teal-800 font-semibold text-sm">Show more ({others.length - dirN})</button>}
                </div>
  );
  const phone = (h: CityHospital) => h.phone.replace(/[^\d+]/g, "");
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-5">
      <p className="text-sm"><Link to="/" className="text-teal-700 underline">Home</Link> › {stSlug ? <Link to={`/state/${stSlug}`} className="text-teal-700 underline">{state}</Link> : state} › {place}</p>
      <h1 className="text-3xl font-bold">{city ? city.name : place}{state && <span className="text-slate-500 text-xl font-semibold">, {state}</span>}</h1>
      {pin && <p className="text-xs text-slate-500">Opened from PIN code {pin}.</p>}
      {stSlug && <Link to={cghsUrl(state, place)} className="inline-block text-sm text-teal-700 underline">CGHS hospitals in {place}</Link>}
      {!di && !diErr && <p className="text-slate-500 text-sm">Loading…</p>}
      {diErr && <p className="text-rose-600 text-sm">Could not load. Check your internet connection and refresh.</p>}
      {di && !city && (
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2">
            <p className="font-semibold">We do not have a doctor list for {place} yet.</p>
            <p className="text-sm text-slate-700">{dirRow ? `The hospital directory has ${lakh(dirRow[1])} ${dirRow[1] === 1 ? "hospital" : "hospitals"} here${dirRow[2] ? `, ${lakh(dirRow[2])} of them government` : ""}. ` : ""}The hospitals below are from the official directory, government hospitals first. Call the hospital for the doctor's name and time. Doctor lists are added city by city.</p>
          </div>
          {dirSection}
          {near.length > 0 && <div className="space-y-2"><h2 className="font-bold">Cities in {state} that have doctor lists</h2><div className="grid sm:grid-cols-2 gap-2">{near.map(([c, v]) => <Link key={c} to={cityUrl(state, c)} className="bg-white border-2 border-teal-600 rounded-xl p-3 min-h-[56px]"><b>{c}</b><div className="text-xs text-teal-800">{v.hospitals} hospitals · {lakh(v.doctors)} doctors</div></Link>)}</div></div>}
        </div>
      )}
      {city && (
        <>
          <p className="text-sm text-slate-600">Doctor lists so far: {city.hospitals} {city.hospitals === 1 ? "hospital" : "hospitals"}{dirRow ? ` of the ${lakh(dirRow[1])} in the directory` : ""} · {lakh(city.doctors)} doctors, from each hospital's own website{shard ? `, checked on ${shard.checked}` : ""}. We add more hospitals every night. Call the hospital to confirm the doctor's day and time before you go.</p>
          {isError && <p className="text-rose-600 text-sm">Could not load this city. Check your internet connection and refresh.</p>}
          {!shard && !isError && <p className="text-slate-500 text-sm">Loading doctors…</p>}
          {shard && (
            <>
              <div className="space-y-2">
                <p className="font-semibold text-sm">Step 1: what does the patient need?</p>
                <div role="group" aria-label="Choose a specialty" className="flex flex-wrap gap-2">
                  <button type="button" aria-pressed={!spec} onClick={() => { setSpec(""); setLimit(6); }} className={chip(!spec)}>All</button>
                  {groups.slice(0, 12).map(([s, n]) => <button key={s} type="button" aria-pressed={spec === s} onClick={() => { setSpec(spec === s ? "" : s); setLimit(6); }} className={chip(spec === s)}>{s} ({n})</button>)}
                </div>
                {groups.length > 12 && <select aria-label="More specialties" value={groups.slice(0, 12).some(([s]) => s === spec) ? "" : spec} onChange={(e) => { setSpec(e.target.value); setLimit(6); }} className={inp}><option value="">More specialties…</option>{groups.slice(12).map(([s, n]) => <option key={s} value={s}>{s} ({n})</option>)}</select>}
              </div>
              <div className="grid sm:grid-cols-2 gap-2 items-center">
                <input aria-label="Search a doctor name" value={q} onChange={(e) => { setQ(e.target.value); setLimit(6); }} placeholder="Or search a doctor's name or problem" className={inp} />
                <label className="flex items-center gap-2 text-sm min-h-[44px]"><input type="checkbox" checked={gov} onChange={(e) => { setGov(e.target.checked); setLimit(6); }} className="w-5 h-5" /> Government hospitals only (free or low cost)</label>
              </div>
              <p data-testid="city-count" className="text-sm font-semibold text-teal-800">{lakh(total)} {total === 1 ? "doctor" : "doctors"} in {rows.length} {rows.length === 1 ? "hospital" : "hospitals"}{spec ? ` for ${spec}` : ""}</p>
              {(spec || q || gov) && <p className="text-sm bg-amber-50 border border-amber-200 rounded-lg p-2">Showing only: {[spec, q && `“${q}”`, gov && "government hospitals"].filter(Boolean).join(" · ")}. <button type="button" onClick={() => { setSpec(""); setQ(""); setGov(false); setLimit(6); }} className="underline font-semibold text-teal-800 min-h-[44px]">Show all doctors</button></p>}
              {!rows.length && gov && !spec && !q && <p className="text-sm">None of the {city.hospitals} hospitals with doctor lists in {place} is a government hospital yet. {govTotal ? `The directory lists ${govTotal} government ${govTotal === 1 ? "hospital" : "hospitals"} in ${place}; they are below, without doctor names. ` : ""}We are adding government hospital doctor lists next.</p>}
              {!rows.length && !(gov && !spec && !q) && <p className="text-sm text-slate-500">No doctor matches. Try “Show all doctors”.</p>}
              <div className="space-y-4">
                {rows.slice(0, limit).map(({ h, i, list }) => (
                  <section key={i} className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap gap-1.5">
                        {h.g ? <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900">Government</span> : null}
                        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-teal-700 text-white">{list.length} {list.length === 1 ? "doctor" : "doctors"}{spec || q ? " match" : ""}</span>
                      </div>
                      {h.ids[0] ? <Link to={`/hospitals/${h.ids[0]}`} className="block font-bold leading-snug hover:text-teal-700">{h.name}</Link> : <div className="font-bold leading-snug">{h.name}</div>}
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {phone(h) && <a href={`tel:${phone(h)}`} className="inline-flex items-center min-h-[44px] px-4 rounded-xl border-2 border-teal-700 text-teal-800 font-semibold text-sm">📞 Call {h.phone}</a>}
                      <a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(h.name + " " + h.city)}`} className="inline-flex items-center min-h-[44px] px-4 rounded-xl border border-slate-300 text-sm font-semibold">🗺️ Directions</a>
                    </div>
                    <DoctorRows list={open.has(i) ? list : list.slice(0, 5)} book={h.book} />
                    {list.length > 5 && <button type="button" onClick={() => setOpen((o) => { const n = new Set(o); n.has(i) ? n.delete(i) : n.add(i); return n; })} className="min-h-[44px] px-4 rounded-xl border border-teal-600 text-teal-800 text-sm font-semibold">{open.has(i) ? "Show fewer doctors" : `Show all ${list.length} doctors`}</button>}
                  </section>
                ))}
              </div>
              {rows.length > limit && <button type="button" onClick={() => setLimit(limit + 6)} className="min-h-[48px] px-6 rounded-xl bg-teal-600 text-white font-semibold text-sm">Show more hospitals ({rows.length - limit})</button>}
              {dirSection}
              <p className="text-xs text-slate-500">We do not rate doctors or hospitals. Order is by how many matching doctors a hospital lists. <Link to={dirLink} className="underline text-teal-700">All hospitals in {place}, from the official directory</Link></p>
            </>
          )}
        </>
      )}
    </div>
  );
}
