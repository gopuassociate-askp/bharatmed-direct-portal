import { CityBox, LocateButton } from "../components/Place";
// Problem-first search, comparison, and the information pages of the public (GitHub Pages) site.
import { useState, type ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { useCompareIds } from "../lib/compare";
import { loadHospital, loadIndex, type Detail, type Row } from "../lib/realData";
import { findProblem, hospitalsFor, PROBLEMS } from "../lib/problems";
import { Card, Suggest, districts, Loading } from "./RealPages";

const useIndex = () => useQuery({ queryKey: ["real-index"], queryFn: loadIndex, staleTime: Infinity });
const box = "border rounded-lg px-3 py-2 text-sm bg-white text-slate-900";
const n = (x: number) => x.toLocaleString("en-IN");

function List({ title, rows, testid }: { title: string; rows: Row[]; testid: string }) {
  const [limit, setLimit] = useState(12);
  if (!rows.length) return null;
  return (
    <section className="space-y-3">
      <h3 data-testid={testid} className="font-bold text-lg">{title} ({n(rows.length)})</h3>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">{rows.slice(0, limit).map((r) => <Card key={r.id} r={r} />)}</div>
      {rows.length > limit && <div className="text-center"><button onClick={() => setLimit(limit + 30)} className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Show more</button></div>}
    </section>
  );
}

export function FindPage() {
  const [sp, setSp] = useSearchParams();
  const q = sp.get("q") || "";
  const [text, setText] = useState(q);
  const { data: ix, isError } = useIndex();
  if (!ix) return <Loading error={isError} />;
  const p = PROBLEMS.find((x) => x.id === sp.get("problem")) || findProblem(q);
  const state = sp.get("state") || "", district = sp.get("district") || "";
  const go = (next: Record<string, string>) => setSp(Object.fromEntries(Object.entries(next).filter(([, v]) => v)));
  const all = p ? hospitalsFor(ix, p) : null;
  const here = p && state ? hospitalsFor(ix, p, state, district) : null;
  const byState = all ? ix.states.map((s) => ({ name: s.name, count: (all.special.length ? all.special : all.general).filter((r) => r.state === s.name).length })).filter((s) => s.count).sort((a, b) => b.count - a.count) : [];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-7">
      <section className="space-y-3">
        <h1 className="text-3xl font-bold">1. What is your problem?</h1>
        <form className="flex gap-2 max-w-2xl" onSubmit={(e) => { e.preventDefault(); go({ q: text, state, district }); }}>
          <input aria-label="Your problem" value={text} onChange={(e) => setText(e.target.value)} placeholder="e.g. pain in stomach, pet dard, पेट दर्द" className="min-w-0 flex-1 border bg-white rounded-xl px-4 py-3 text-sm" />
          <button className="px-5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Find</button>
        </form>
        {!p && <Suggest q={text} />}
        {q && !p && <p className="text-sm text-rose-700">I could not match that as a problem. Choose the closest problem below, or see a general physician first.</p>}
        <div className="flex flex-wrap gap-2">
          {PROBLEMS.map((x) => (
            <button key={x.id} onClick={() => { setText(""); go({ problem: x.id, state, district }); }} className={`text-xs px-3 py-1.5 rounded-full border ${p?.id === x.id ? "bg-teal-600 text-white border-teal-600" : "bg-white border-slate-200 hover:border-teal-500"}`}>{x.label}</button>
          ))}
        </div>
      </section>

      {p && all && (
        <>
          {p.urgent && <p data-testid="urgent" role="alert" className="text-sm bg-rose-50 border border-rose-300 text-rose-900 rounded-xl p-4 font-medium">{p.urgent}</p>}
          <section className="bg-teal-50 border border-teal-200 rounded-2xl p-5 space-y-1">
            <p className="text-xs uppercase font-bold tracking-wider text-teal-700">The doctor to look for</p>
            <p data-testid="doctor-type" className="text-2xl font-extrabold text-teal-950">{p.doctor}</p>
            <p className="text-sm text-teal-900">
              {all.special.length > 0 && <>{n(all.special.length)} hospitals across India {p.dept ? "have this department on record" : "name this speciality"}. </>}
              {all.general.length > 0 && <>{n(all.general.length)} more have {p.general.join(" or ")}, where such patients are often seen first. </>}
            </p>
            <p className="text-xs text-teal-800">This helps you find a hospital. It is not a diagnosis. A doctor may send you to a different specialist.</p>
          </section>

          <section className="space-y-3">
            <h2 className="text-2xl font-bold">2. Where do you want treatment?</h2>
            <div className="grid sm:grid-cols-2 gap-3 max-w-2xl items-end">
              <CityBox ix={ix} onPick={(x) => go({ problem: p.id, ...x })} />
              <LocateButton ix={ix} onPick={(x) => go({ problem: p.id, ...x })} />
            </div>
            <div className="grid sm:grid-cols-2 gap-3 max-w-2xl">
              <select aria-label="State" value={state} onChange={(e) => go({ problem: p.id, state: e.target.value })} className={box}>
                <option value="">Choose a state</option>
                {ix.states.map((s) => <option key={s.slug}>{s.name}</option>)}
              </select>
              <select aria-label="District" value={district} disabled={!state} onChange={(e) => go({ problem: p.id, state, district: e.target.value })} className={box}>
                <option value="">{state ? "All districts" : "Choose a state first"}</option>
                {state && districts(ix, state).map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
            {!state && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                {byState.map((s) => (
                  <button key={s.name} onClick={() => go({ problem: p.id, state: s.name })} className="text-left bg-white border border-slate-200 rounded-xl p-3 hover:border-teal-500">
                    <div className="font-semibold text-sm">{s.name}</div>
                    <div className="text-xs text-teal-700">{n(s.count)} {s.count === 1 ? "hospital" : "hospitals"}</div>
                  </button>
                ))}
              </div>
            )}
          </section>

          {here && (
            <div className="space-y-7">
              <div className="space-y-1">
                <h2 className="text-2xl font-bold">3. Your choices in {district || state}</h2>
                <p className="text-sm text-slate-600">Press <strong>+ Compare</strong> on two to four hospitals, then press Compare at the top to see them side by side.</p>
              </div>
              <List key={`s${p.id}${state}${district}`} testid="special-count" title={p.dept ? `Hospitals with ${p.dept}` : "Hospitals that name this speciality"} rows={here.special} />
              <List key={`g${p.id}${state}${district}`} testid="general-count" title={`Hospitals with ${p.general.join(" or ")}: call and ask for the specialist`} rows={here.general} />
              {!here.special.length && !here.general.length && <p className="text-sm text-slate-600">Nothing is recorded for this place. Try all districts of the state, or a nearby big city.</p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}

const ext = (href: string, label: string) => (
  <a href={href} target="_blank" rel="noreferrer" className="text-teal-700 underline inline-flex items-center gap-1">{label} <ExternalLink className="w-3 h-3" /></a>
);
const none = <span className="text-slate-400">not available</span>;
const search_ = (q: string) => `https://www.google.com/search?q=${encodeURIComponent(q)}`;

export function ChooseComparePage() {
  const { ids, toggle, clear } = useCompareIds();
  const [dept, setDept] = useState("");
  const { data: ix } = useIndex();
  const { data: list, isError } = useQuery({
    queryKey: ["real-compare", ids.join(",")],
    queryFn: async () => (await Promise.all(ids.map(loadHospital))).filter((h): h is Detail => !!h),
  });
  if (isError) return <Loading error />;
  const place = (h: Detail) => [h.name, h.district, h.state].filter(Boolean).join(" ");
  const rows: [string, (h: Detail) => ReactNode][] = [
    ...(dept ? [[`Has ${dept}?`, (h: Detail) => h.departments?.includes(dept) ? <strong className="text-emerald-700">✓ Yes, on record</strong> : h.departments?.length ? <span className="text-amber-800">Not on record. Call to ask</span> : <span className="text-slate-500">Departments unknown. Call to ask</span>] as [string, (h: Detail) => ReactNode]] : []),
    ["Departments", (h) => h.departments?.join(", ") || h.specialties || none],
    ["Ayushman card", (h) => h.ayushman ? <span className="text-emerald-700 font-semibold">On the list (confirm on 14555)</span> : "Not found in the list"],
    ["Government or private", (h) => h.type || none],
    ["Phone", (h) => { const t = h.ayushmanPhone || h.phone || h.mobile || h.helpline; return t ? <a className="text-teal-700 underline" href={`tel:${t.split(/[,/;]/)[0].trim()}`}>{t}</a> : none; }],
    ["Emergency number", (h) => h.emergency || none],
    ["Beds", (h) => h.beds || none],
    ["Ratings and patient reviews", (h) => ext(`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(place(h))}`, "See on Google")],
    ["Doctors", (h) => { const c = ix?.byId.get(h.id)?.docs; return c ? <Link to={`/hospitals/${h.id}`} className="text-teal-700 underline font-semibold">{c} doctors listed. See them</Link> : <span className="text-slate-500">Not added yet. Call to ask</span>; }],
    ["NABH status", (h) => h.cghs?.nabh || <span className="text-slate-500">Not in our lists. Ask the hospital for its certificate</span>],
    ["Success rate", () => "Hospitals do not publish this officially. Ask: how many such cases do you do in a year?"],
    ["Cost of treatment", () => <><Link to="/cost-finder" className="text-teal-700 underline">See the government (CGHS) rate</Link><span className="block mt-1">and ask this hospital for a written estimate</span></>],
    ["Address", (h) => [h.address, h.district, h.state, h.pin].filter(Boolean).join(", ") || none],
  ];
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Which hospital should I choose? ({ids.length}/4)</h1>
        {ids.length > 0 && <button onClick={clear} className="text-xs px-3 py-1.5 rounded-lg border border-slate-300">Clear All</button>}
      </div>
      {!list?.length ? (
        <div className="bg-white border rounded-xl p-8 text-center space-y-3">
          <p className="text-slate-600">No hospitals selected yet. Start with your problem, then press + Compare on up to 4 hospitals.</p>
          <Link to="/find" className="inline-block px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-semibold">Find by problem</Link>
        </div>
      ) : (
        <>
          <label className="flex flex-wrap items-center gap-3 text-sm font-semibold">
            What do you need?
            <select aria-label="Department needed" value={dept} onChange={(e) => setDept(e.target.value)} className={box}>
              <option value="">Choose a department</option>
              {ix?.departments.map((d) => <option key={d}>{d}</option>)}
            </select>
          </label>
          <div className="bg-white border rounded-xl overflow-x-auto">
            <table data-testid="compare-table" className="w-full text-sm text-left">
              <thead className="bg-slate-50 border-b"><tr>
                <th className="p-4 w-40"></th>
                {list.map((h) => (
                  <th key={h.id} className="p-4 min-w-[220px] align-top">
                    <Link to={`/hospitals/${h.id}`} className="font-bold hover:text-teal-700">{h.name}</Link>
                    <button onClick={() => toggle(h.id)} className="block text-xs font-normal text-rose-600 hover:underline mt-1">Remove</button>
                  </th>
                ))}
              </tr></thead>
              <tbody className="divide-y">
                {rows.map(([label, cell]) => (
                  <tr key={label}><td className="p-4 font-semibold align-top">{label}</td>
                    {list.map((h) => <td key={h.id} className="p-4 align-top text-xs">{cell(h)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-5 text-sm text-amber-950 space-y-2">
            <h2 className="font-bold">How to decide</h2>
            <ol className="list-decimal pl-5 space-y-1">
              <li>In an emergency, go to the nearest hospital. Compare later.</li>
              <li>Keep only the hospitals that have your department, and call to confirm the specialist is there.</li>
              <li>If you have an Ayushman card, prefer a listed hospital and confirm on 14555.</li>
              <li>Ask how many cases like yours the doctor treats in a year.</li>
              <li>Get a written estimate that includes room, medicines, tests and implants.</li>
              <li>Read the recent one-star reviews as well as the good ones.</li>
            </ol>
          </div>
        </>
      )}
    </div>
  );
}

const Panel = ({ title, children }: { title: string; children: ReactNode }) => (
  <section className="bg-white border border-slate-200 rounded-xl p-5 text-sm space-y-3"><h2 className="font-bold text-lg">{title}</h2>{children}</section>
);

export function DonationInfoPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">
      <h1 className="text-3xl font-bold">Blood and organ donation</h1>
      <Panel title="I need blood">
        <ol className="list-decimal pl-5 space-y-1">
          <li>Ask the treating hospital for the blood group, the component (whole blood, platelets or plasma) and the number of units.</li>
          <li>Check which blood banks near you have it on {ext("https://eraktkosh.mohfw.gov.in", "e-RaktKosh, the government portal")}.</li>
          <li>Call the blood bank before you travel, and take the doctor's requisition form.</li>
        </ol>
      </Panel>
      <Panel title="I want to donate blood">
        <p>In general you must be 18 to 65 years old, weigh at least 45 kg and have haemoglobin of 12.5 or more. A man can usually give again after 3 months and a woman after 4 months. The blood bank doctor decides on the day. Find a camp or blood bank on {ext("https://eraktkosh.mohfw.gov.in", "e-RaktKosh")}.</p>
      </Panel>
      <Panel title="I want to pledge my organs or eyes">
        <ol className="list-decimal pl-5 space-y-1">
          <li>Register free with Aadhaar on {ext("https://notto.abdm.gov.in", "notto.abdm.gov.in")}.</li>
          <li>Tell your family. They are asked for consent at the time of donation.</li>
          <li>Questions: NOTTO's free 24-hour helpline <a className="text-teal-700 underline font-semibold" href="tel:1800114770">1800-11-4770</a>.</li>
        </ol>
      </Panel>
      <Panel title="Someone in my family needs a kidney, liver or heart">
        <p>Only a hospital registered for transplants can do it and put the patient on the waiting list. Ask NOTTO on <a className="text-teal-700 underline font-semibold" href="tel:1800114770">1800-11-4770</a> or see {ext("https://notto.mohfw.gov.in", "notto.mohfw.gov.in")} for the registered centres.</p>
        <p className="text-rose-800">Buying or selling an organ is a crime under the Transplantation of Human Organs and Tissues Act, 1994. Never pay an agent for a donor or for a place on the list.</p>
      </Panel>
    </div>
  );
}

export function ResearchInfoPage() {
  const [q, setQ] = useState("");
  const e = encodeURIComponent(q.trim());
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-5">
      <h1 className="text-3xl font-bold">New treatments and research</h1>
      <Panel title="Is there new treatment or a trial for my illness?">
        <p>Type the name of the illness in English, then choose where to look.</p>
        <input aria-label="Illness" value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="e.g. liver cancer" className={`${box} w-full`} />
        {e ? (
          <ul data-testid="research-links" className="space-y-2">
            <li>{ext(`https://clinicaltrials.gov/search?cond=${e}&country=India&aggFilters=status:rec`, "Clinical trials in India that are taking patients")}</li>
            <li>{ext(`https://pubmed.ncbi.nlm.nih.gov/?term=${e}+treatment+India`, "Published medical studies from or about India (PubMed)")}</li>
            <li>{ext(search_(`${q} new treatment India AIIMS ICMR`), "News on new treatment at AIIMS and ICMR")}</li>
          </ul>
        ) : <p className="text-slate-500">The links will appear here.</p>}
      </Panel>
      <Panel title="Official places to check">
        <ul className="space-y-2">
          <li>{ext("https://ctri.nic.in", "Clinical Trials Registry of India")}: every trial on patients in India must be registered here.</li>
          <li>{ext("https://www.icmr.gov.in", "Indian Council of Medical Research")}: government research and treatment guidelines.</li>
          <li>{ext("https://cdsco.gov.in", "CDSCO")}: whether a medicine or device is approved in India.</li>
        </ul>
      </Panel>
      <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">A trial treatment is not proven and can have risks. Talk to your own doctor before joining one.</p>
    </div>
  );
}

export function TreatmentsInfoPage() {
  const ayush = ["Ayurveda", "Homeopathy", "Unani", "Siddha"];
  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-7">
      <h1 className="text-3xl font-bold">Treatments and AYUSH</h1>
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-teal-900">Start from the problem</h2>
        <div className="flex flex-wrap gap-2">{PROBLEMS.map((p) => <Link key={p.id} to={`/find?problem=${p.id}`} className="text-xs px-3 py-1.5 rounded-full bg-white border border-slate-200 hover:border-teal-500">{p.label}</Link>)}</div>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-bold text-teal-900">AYUSH hospitals</h2>
        <div className="flex flex-wrap gap-2">{ayush.map((a) => <Link key={a} to={`/hospitals?q=${a}`} className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold">{a} →</Link>)}</div>
      </section>
    </div>
  );
}

type Rate = [code: string, name: string, kind: string, x: number[], y: number[], z: number[]];
const X_CITIES = ["Ahmedabad", "Bengaluru", "Chennai", "Delhi", "Hyderabad", "Kolkata", "Mumbai", "Pune"];
const Y_CITIES = ("Agra,Ajmer,Aligarh,Allahabad,Amravati,Amritsar,Asansol,Aurangabad,Bareilly,Belgaum,Bhavnagar,Bhiwandi,Bhopal,Bhubaneswar,Bikaner,Bokaro,Chandigarh,Coimbatore,Cuttack,Dehradun,Dhanbad,Durg-Bhilai,Durgapur,Erode,Faridabad,Firozabad,Ghaziabad,Gorakhpur,Gulbarga,Guntur,Gurgaon,Guwahati,Gwalior,Hubli-Dharwad,Indore,Jabalpur,Jaipur,Jalandhar,Jammu,Jamnagar,Jamshedpur,Jhansi,Jodhpur,Kannur,Kanpur,Kochi,Kolhapur,Kollam,Kota,Kozhikode,Lucknow,Ludhiana,Madurai,Malappuram,Malegaon,Mangalore,Meerut,Moradabad,Mysore,Nagpur,Nanded-Waghala,Nashik,Nellore,Noida,Patna,Puducherry,Raipur,Rajkot,Ranchi,Raurkela,Saharanpur,Salem,Sangli,Siliguri,Solapur,Srinagar,Surat,Thiruvananthapuram,Thrissur,Tiruchirappalli,Tiruppur,Ujjain,Vadodara,Varanasi,Vasai-Virar,Vijayawada,Visakhapatnam,Warangal").split(",");
const OTHER = "Any other city or town", NE = "North-East, J&K or Ladakh (other towns)";
const POPULAR: [string, string][] = [["Doctor's fee (OPD)", "CN001"], ["Normal delivery", "OG002"], ["Caesarean", "OG004"], ["Cataract (phaco)", "OP100"], ["Knee replacement", "OR089"], ["Heart bypass", "CV013"], ["Angioplasty", "CP001"], ["Angiography", "CI016"], ["Appendix", "AG045"], ["Gall bladder (laparoscopic)", "AG094"], ["Hernia", "AG025"], ["Kidney stone (PCNL)", "NU128"], ["Dialysis, one session", "NU122"], ["Uterus removal", "OG026"], ["MRI brain", "RI089"], ["Sonography, abdomen", "RI020"], ["Blood count (CBC)", "LB012"], ["Blood group test", "LB036"], ["Colonoscopy", "MG002"], ["Endoscopy", "MG001"], ["Kidney stone (laser)", "NU163"], ["Kidney stone (ESWL)", "NU155"], ["Piles operation", "GS018"], ["Hip replacement", "OR087"], ["CT scan head", "RI062"], ["ECG", "CI001"], ["Echo (heart)", "RI001"], ["X-ray chest", "RI034"], ["Thyroid test", "LB160"], ["Sugar, 3 months (HbA1c)", "LB122"], ["Liver test (LFT)", "LB124"], ["Kidney test (KFT)", "LB123"], ["Cholesterol (lipid)", "LB125"], ["Mammography", "RI060"]];
// Everyday words, mapped to the wording used in the CGHS list.
const ALIASES: [RegExp, string][] = [
  [/bypass|बाइपास/i, "bypass"], [/motiyabind|cataract|मोतियाबिंद/i, "cataract"], [/pathri|kidney stone|पथरी/i, "nephrolith|ureteroscop|lithotripsy|cystolith|renal calcul"],
  [/dialysis|डायलिसिस/i, "dialysis"], [/ghutn|घुटन/i, "knee"], [/gall ?bladder/i, "cholecystectomy"], [/appendix|अपेंडिक्स/i, "appendic"],
  [/sonography|ultrasound|सोनोग्राफी/i, "usg|ultraso"], [/delivery|डिलीवरी|प्रसव/i, "delivery|caesarean"], [/c[- ]?section|cesarean/i, "caesarean"],
  [/uterus|bachchedani|बच्चेदानी/i, "hysterectomy"], [/hernia|हर्निया/i, "hernia"], [/piles|bawasir|बवासीर/i, "haemorrhoid|hemorrhoid"],
  [/x ?-?ray|एक्सरे/i, "x ray|x-ray"], [/stent|angioplasty/i, "angioplasty"],
];

function PpnPanel() {
  return (
    <Panel title="Insured with New India, National, Oriental or United India?">
      <p>These four government insurers have agreed <strong>fixed package rates</strong> with certain private hospitals, called <strong>PPN hospitals</strong> (the GIPSA scheme). For a listed treatment, the hospital should bill the package rate instead of its open rate.</p>
      <p>The packages cover common operations, for example: angiography and angioplasty, bypass (CABG), cataract, gallbladder, hernia, appendix, kidney stone (PCNL, URS), prostate, dialysis, hip and knee replacement, fractures, hysterectomy, normal delivery and caesarean.</p>
      <ol className="list-decimal pl-5 space-y-1">
        <li>Before admission, ask your insurer or TPA: is this hospital PPN, and is my treatment a PPN package?</li>
        <li>Ask the hospital <strong>in writing</strong> for the PPN rate and for every charge that is outside the package.</li>
        <li>After discharge, compare the final bill with that paper.</li>
      </ol>
      <p className="text-xs text-slate-500">The list of packages changes, and some items are always payable by the patient.</p>
    </Panel>
  );
}

export function CostInfoPage() {
  const [q, setQ] = useState("");
  const [code, setCode] = useState("");
  const [city, setCity] = useState(() => { try { return localStorage.getItem("swasthya_city") || "Jabalpur"; } catch { return "Jabalpur"; } });
  const [limit, setLimit] = useState(30);
  const { data, isError } = useQuery({
    queryKey: ["cghs"], staleTime: Infinity,
    queryFn: async (): Promise<Rate[]> => {
      const res = await fetch(`${import.meta.env.BASE_URL}rates/cghs.json`);
      if (!res.ok) throw new Error("Could not load rates");
      return res.json();
    },
  });
  const tier = X_CITIES.includes(city) ? 3 : Y_CITIES.includes(city) || city === NE ? 4 : 5;
  const pick = (c: string) => { setCity(c); try { localStorage.setItem("swasthya_city", c); } catch { /* storage unavailable */ } };
  let rows: Rate[] = [];
  if (data && code) rows = data.filter((r) => r[0] === code);
  else if (data && q.trim().length >= 2) {
    const alias = ALIASES.find(([re]) => re.test(q));
    const re = alias ? new RegExp(alias[1], "i") : null;
    const words = q.toLowerCase().split(/\s+/).filter(Boolean);
    rows = data.filter((r) => { const t = `${r[0]} ${r[1]} ${r[2]}`.toLowerCase(); return (re && re.test(r[1])) || words.every((w) => t.includes(w)); });
  }
  const rs = (v: number) => `₹${n(v)}`;
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Cost of treatment: government rates</h1>
        <p className="text-sm text-slate-600">Official CGHS rates, in force from 13 October 2025. {data && `${n(data.length)} treatments and tests.`}</p>
      </div>
      <Link to="/ivf" data-testid="ivf-link" className={`block rounded-xl p-4 text-sm font-semibold border ${/ivf|iui|icsi|test ?tube|fertil/i.test(q) ? "bg-teal-700 text-white border-teal-700" : "bg-white text-teal-800 border-slate-200 hover:border-teal-500"}`}>Looking for IVF or IUI? See published prices, and fertility centres in your city →</Link>
      {isError && <p className="text-sm text-rose-700">Could not load the rates. Check your internet connection and refresh.</p>}
      <div className="grid sm:grid-cols-3 gap-3">
        <input aria-label="Treatment or test" value={q} onChange={(e) => { setQ(e.target.value); setCode(""); setLimit(30); }} placeholder="Treatment or test, e.g. knee replacement, pathri" className={`${box} sm:col-span-2`} />
        <select aria-label="City" value={city} onChange={(e) => pick(e.target.value)} className={box}>
          <option>{OTHER}</option>
          <option>{NE}</option>
          <optgroup label="Tier 1 cities">{X_CITIES.map((c) => <option key={c}>{c}</option>)}</optgroup>
          <optgroup label="Tier 2 cities">{Y_CITIES.map((c) => <option key={c}>{c}</option>)}</optgroup>
        </select>
      </div>
      <div className="flex flex-wrap gap-2">
        {POPULAR.map(([label, c]) => (
          <button key={c} onClick={() => { setCode(c); setQ(""); }} className={`text-xs px-3 py-1.5 rounded-full border ${code === c ? "bg-teal-600 text-white border-teal-600" : "bg-white border-slate-200 hover:border-teal-500"}`}>{label}</button>
        ))}
      </div>
      {(code || q.trim().length >= 2) && data && (
        <div className="space-y-3">
          <p data-testid="rate-count" className="text-sm font-semibold text-teal-800">{n(rows.length)} {rows.length === 1 ? "rate" : "rates"} for {city}</p>
          {!rows.length && <p className="text-sm text-slate-600">Nothing found. Try the English medical name, or one word such as "knee" or "MRI".</p>}
          {rows.slice(0, limit).map((r) => (
            <div key={r[0]} data-testid="rate-row" className="bg-white border border-slate-200 rounded-xl p-4 space-y-3">
              <div>
                <div className="font-semibold text-sm">{r[1]}</div>
                <div className="text-xs text-slate-500">{r[2]} · CGHS code {r[0]}</div>
              </div>
              <dl className="grid grid-cols-3 gap-2 text-center">
                {["Hospital without NABH", "NABH hospital", "Super speciality hospital"].map((label, i) => (
                  <div key={label} className="bg-teal-50 rounded-lg p-2"><dt className="text-[11px] text-slate-600">{label}</dt><dd className="font-bold text-teal-900">{rs((r[tier] as number[])[i])}</dd></div>
                ))}
              </dl>
            </div>
          ))}
          {rows.length > limit && <div className="text-center"><button onClick={() => setLimit(limit + 30)} className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Show more</button></div>}
        </div>
      )}
      <Panel title="Read this before you rely on a rate">
        <ul className="list-disc pl-5 space-y-2">
          <li>These are the rates for CGHS beneficiaries (central government employees, pensioners and others covered). <strong>A private patient can be charged more.</strong> Use them to judge whether an estimate is reasonable.</li>
          <li>Rates shown are for a semi-private ward. For admitted treatment the general ward is usually 5% less and a private ward 5% more. Consultations, tests and some procedures are the same in every ward.</li>
          <li>Implants, lenses, stents and some other items can be extra. For cancer surgeries the earlier CGHS rates continue.</li>
          <li>NABH is a quality accreditation. The super speciality rate applies only to the specialities a hospital qualifies for.</li>
          <li>With an Ayushman card, covered treatment at a listed hospital is cashless. These are not the Ayushman rates. Call <a className="text-teal-700 underline font-semibold" href="tel:14555">14555</a>.</li>
        </ul>
        <p className="text-xs text-slate-500">Source: Ministry of Health and Family Welfare, CGHS office memorandum dated 3 October 2025, Annexure I. The list of Tier 2 cities is indicative. Confirm at {ext("https://cghs.mohfw.gov.in", "cghs.mohfw.gov.in")}.</p>
      </Panel>
      <Panel title="Blood: what a blood bank may charge">
        <p>Blood is not for sale in India. A blood bank may charge only for testing and processing, and there is an upper limit, per unit:</p>
        <table className="w-full text-sm"><thead><tr className="text-left"><th className="py-1">One unit (bag)</th><th>Government blood bank</th><th>Private blood bank</th></tr></thead>
          <tbody><tr className="border-t"><td className="py-1">Whole blood</td><td>₹1,100</td><td>₹1,550</td></tr><tr className="border-t"><td className="py-1">Packed red cells</td><td>₹1,100</td><td>₹1,550</td></tr></tbody></table>
        <ul className="list-disc pl-5 space-y-2">
          <li>Plasma and platelets have lower limits. Platelets taken from a single donor by machine cost much more.</li>
          <li><strong>Before a delivery or an operation</strong>, ask the doctor whether blood may be needed, know your blood group, and keep a relative or friend ready to donate.</li>
          <li>Blood is often free in government hospitals for pregnant women, thalassaemia and haemophilia patients and poor patients. Ask.</li>
          <li>Ask for a printed, itemised receipt. Find blood banks and stock at {ext("https://eraktkosh.mohfw.gov.in", "e-RaktKosh (Government of India)")}.</li>
        </ul>
        <p className="text-xs text-slate-500">Source: National Blood Transfusion Council ceilings, and the Drugs Controller General's advisory of December 2023. A state can fix lower rates.</p>
      </Panel>
      <Panel title="Health insurance companies in India">
        <p><strong>Government companies:</strong> New India Assurance, National Insurance, Oriental Insurance, United India Insurance.</p>
        <p><strong>Companies that do only health insurance:</strong> Star Health, Care Health, Niva Bupa, Aditya Birla Health, ManipalCigna, Narayana Health Insurance, Galaxy Health, Prudential HCL Health.</p>
        <p><strong>Private general insurers that also sell health insurance:</strong> Acko, Bajaj General, Cholamandalam MS, Generali Central, Go Digit, HDFC ERGO, ICICI Lombard, IFFCO Tokio, IndusInd (earlier Reliance) General, Liberty, Magma, Navi, Raheja QBE, Royal Sundaram, SBI General, Shriram, Tata AIG, Universal Sompo, Zuno, Zurich Kotak.</p>
        <p>Names change and companies merge. Check that a company is registered at {ext("https://irdai.gov.in", "irdai.gov.in")}. If a claim is wrongly refused, complain free at {ext("https://bimabharosa.irdai.gov.in", "Bima Bharosa")}. We do not sell insurance and no company has paid to be named.</p>
      </Panel>
      <PpnPanel />
    </div>
  );
}

const FREE_PLACES: { name: string; place: string; for: string; cost: string; url: string }[] = [
  { name: "Sadguru Netra Chikitsalaya", place: "Chitrakoot (Satna) and Anandpur (Vidisha), Madhya Pradesh", for: "Eyes, including cataract", cost: "Charitable trust hospital. Free for low-income patients.", url: "https://www.sadgurutrust.org" },
  { name: "Sri Sathya Sai Institute of Higher Medical Sciences", place: "Whitefield, Bengaluru", for: "Heart, brain and other specialities", cost: "Trust hospital with no billing counter. Consultation, tests, operation and medicines are free.", url: "https://whitefield.sssihms.org" },
  { name: "Sri Sathya Sai Institute of Higher Medical Sciences", place: "Prasanthigram, Puttaparthi, Andhra Pradesh", for: "Heart, kidney, eye and other surgery", cost: "Trust hospital. Treatment is free.", url: "https://www.sathyasai.org/saihealth/pnhosp.htm" },
  { name: "Sri Sathya Sai Sanjeevani Hospitals", place: "Several states, including Chhattisgarh (Atal Nagar, Raipur)", for: "Children's heart disease; mother and child care", cost: "Trust hospitals. Totally free.", url: "https://srisathyasaisanjeevani.org" },
  { name: "Tata Memorial Hospital", place: "Mumbai (Tata Memorial Centre has centres in other cities too)", for: "Cancer", cost: "Government-funded. General category patients get free or highly subsidised treatment, or pay nominal charges.", url: "https://tmc.gov.in" },
  { name: "AIIMS", place: "New Delhi, Bhopal and other cities", for: "All major specialities", cost: "Government. Nominal charges. At AIIMS Delhi, tests costing up to ₹300 are free. Charges differ between AIIMS.", url: "https://ors.gov.in" },
  { name: "Christian Medical College (CMC)", place: "Vellore, Tamil Nadu", for: "All major specialities", cost: "Mission hospital. It is not free for everyone, but gives concessional or free care to poor patients. Ask for the social worker.", url: "https://www.cmch-vellore.edu" },
  { name: "Aravind Eye Hospital", place: "Madurai and other cities, mainly Tamil Nadu", for: "Eyes, including cataract", cost: "Charitable. A large share of patients are treated free or at very low cost.", url: "https://aravind.org" },
  { name: "Sankara Eye Hospitals", place: "Coimbatore, Hyderabad, Guntur, Indore, Varanasi and other cities", for: "Eyes, including cataract", cost: "Charitable trust. Free eye surgery for the rural poor; other patients pay.", url: "https://sankaraeye.com" },
  { name: "L V Prasad Eye Institute", place: "Hyderabad, with centres in several states", for: "Eyes", cost: "Not-for-profit. About half or more of its patients are treated free.", url: "https://www.lvpei.org" },
  { name: "Cachar Cancer Hospital and Research Centre", place: "Silchar, Assam", for: "Cancer", cost: "Non-profit hospital. Free or very low-cost treatment for poor patients.", url: "https://cacharcancerhospital.org" },
  { name: "Cancer Institute (WIA)", place: "Adyar, Chennai", for: "Cancer", cost: "Public charitable institute. Free or economical treatment depending on the patient's means.", url: "https://cancerinstitutewia.in" },
  { name: "Regional Cancer Centre", place: "Thiruvananthapuram, Kerala", for: "Cancer", cost: "Government. Free treatment for eligible patients, subsidised for others.", url: "https://www.rcctvm.gov.in" },
  { name: "National Cancer Institute", place: "Jamtha, Nagpur, Maharashtra", for: "Cancer", cost: "Trust hospital built for low-cost treatment. Not free for everyone; ask about charity beds and children's treatment.", url: "https://medicalbuyer.co.in/rss-mobilizes-rs-550-crore-for-cancer-hospital-in-nagpur/" },
  { name: "Kasturba Hospital (MGIMS)", place: "Sevagram, Wardha, Maharashtra (about 75 km from Nagpur)", for: "All major specialities", cost: "About 1,000 beds, built to serve rural patients at low cost. Not free for everyone.", url: "http://www.mgims.ac.in" },
  { name: "Shrimad Rajchandra Hospital", place: "Dharampur, Valsad, Gujarat", for: "General and speciality care", cost: "Charitable. Highly subsidised, and free for patients who cannot afford to pay.", url: "https://en.wikipedia.org/wiki/Shrimad_Rajchandra_Hospital" },
  { name: "Bhagwan Mahaveer Viklang Sahayata Samiti (Jaipur Foot)", place: "Jaipur, with 23 branches in Indian cities", for: "Artificial legs and limbs, calipers, wheelchairs", cost: "Charity. Limbs and assistive devices are given free.", url: "https://www.jaipurfoot.org" },
  { name: "Narayan Seva Sansthan", place: "Udaipur, Rajasthan", for: "Polio and deformity surgery, artificial limbs", cost: "Charity. Free corrective surgery and limbs for patients who cannot afford them.", url: "https://www.narayanseva.org" },
  { name: "KG Hospital", place: "Coimbatore, Tamil Nadu", for: "Dialysis; children's heart surgery", cost: "Trust hospital. It is a paying hospital, with free programmes for poor patients. Ask before you go.", url: "https://kghospital.com" },
  { name: "Goa Medical College: IVF and IUI centre", place: "Bambolim, Goa", for: "IVF, IUI, infertility", cost: "Government. Free IVF and IUI for eligible couples living in Goa. Couples from other states should check eligibility first.", url: "https://gmc.goa.gov.in" },
];

const AIIMS = ["New Delhi", "Bhopal", "Bhubaneswar", "Jodhpur", "Patna", "Raipur", "Rishikesh", "Nagpur", "Mangalagiri (Andhra Pradesh)", "Kalyani (West Bengal)", "Gorakhpur", "Raebareli", "Bathinda", "Bibinagar (Telangana)", "Deoghar", "Bilaspur (Himachal Pradesh)", "Guwahati", "Rajkot", "Vijaypur (Jammu)", "Madurai", "Awantipora (Kashmir)"];

function GovtNearYou() {
  const { data: ix } = useIndex();
  const [place, setPlace] = useState<{ state: string; district: string } | null>(() => { try { const p = JSON.parse(sessionStorage.getItem("place") || "null"); return p?.district ? p : null; } catch { return null; } });
  if (!ix) return null;
  const rows = place ? ix.rows.filter((r) => r.state === place.state && r.district === place.district && r.type !== "Private" && (r.type === "Government" || /medical college|district hospital|civil hospital|\baiims\b|\b(govt|government)\b|\besic?\b/i.test(r.name))) : [];
  const trust = place ? ix.rows.filter((r) => r.state === place.state && r.district === place.district && /trust|charitable|mission|sewa|seva|red cross/i.test(r.name)) : [];
  const rank = (name: string) => (/medical college|aiims/i.test(name) ? 0 : /district|civil/i.test(name) ? 1 : 2);
  const list = (title: string, items: typeof rows) => items.length > 0 && (
    <div className="space-y-2"><h3 className="font-bold">{title} ({items.length})</h3>
      <ul className="grid sm:grid-cols-2 gap-2">{[...items].sort((a, b) => rank(a.name) - rank(b.name)).slice(0, 30).map((r) => <li key={r.id}><Link className="block bg-white border border-slate-200 rounded-xl p-3 text-sm hover:border-teal-500" to={`/hospitals/${r.id}`}>{r.name}</Link></li>)}</ul></div>);
  return (
    <section data-testid="govt-near" className="space-y-4 bg-teal-50 border border-teal-200 rounded-2xl p-5">
      <h2 className="text-2xl font-bold">Government and trust hospitals in {place ? place.district : "your city"}</h2>
      <div className="grid sm:grid-cols-2 gap-3 items-end"><CityBox ix={ix} onPick={setPlace} /><LocateButton ix={ix} onPick={setPlace} /></div>
      {place && list("Government hospitals", rows)}
      {place && list("Trust, mission and charitable hospitals (by name; ask them what is free)", trust)}
      {place && !rows.length && !trust.length && <p className="text-sm">We have none marked for this district yet. Go to the district hospital.</p>}
    </section>
  );
}

export function FreeCarePage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-7">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Free and low-cost treatment</h1>
        <p className="text-sm text-slate-600">Before you borrow money or sell anything for treatment, check these. <strong>In an emergency, go to the nearest hospital first.</strong></p>
      </div>
      <Panel title="Check in this order">
        <ol className="list-decimal pl-5 space-y-2">
          <li><strong>Ayushman card.</strong> If you are eligible, covered treatment at a listed hospital is cashless, including at many private hospitals. Call <a className="text-teal-700 underline font-semibold" href="tel:14555">14555</a>. <Link className="text-teal-700 underline" to="/hospitals?ayushman=1">See listed hospitals</Link></li>
          <li><strong>Your district hospital or government medical college.</strong> Treatment is free or at nominal charges. <Link className="text-teal-700 underline" to="/hospitals?type=Government">See government hospitals</Link></li>
          <li><strong>A trust or charitable hospital</strong> for your illness, from the list below.</li>
          <li><strong>A private hospital</strong>, only after you have seen its rate list and compared it with the <Link className="text-teal-700 underline" to="/cost-finder">government rate</Link>.</li>
        </ol>
      </Panel>
      <GovtNearYou />
      <section className="space-y-3">
        <h2 className="text-2xl font-bold">AIIMS across India</h2>
        <p className="text-sm text-slate-600">Central government hospitals with nominal charges. Some newer ones have only some departments running, so call before you travel. Appointments at many of them: {ext("https://ors.gov.in", "ors.gov.in")}</p>
        <div className="flex flex-wrap gap-2">{AIIMS.map((c) => <Link key={c} data-testid="aiims" to={`/hospitals?q=${encodeURIComponent("aiims " + c.split(" (")[0])}`} className="text-sm px-3 py-2 rounded-xl bg-white border border-slate-200 hover:border-teal-500">AIIMS {c}</Link>)}</div>
      </section>
      <section className="space-y-3">
        <h2 className="text-2xl font-bold">Hospitals known for free or low-cost treatment</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {FREE_PLACES.map((h) => (
            <div key={h.name + h.place} data-testid="free-place" className="bg-white border border-slate-200 rounded-xl p-5 text-sm space-y-2">
              <h3 className="font-bold">{h.name}</h3>
              <p className="text-xs text-slate-500">{h.place}</p>
              <p><strong>For:</strong> {h.for}</p>
              <p>{h.cost}</p>
              <p>{ext(h.url, "Website")}</p>
            </div>
          ))}
        </div>
        <p className="text-xs text-amber-900 bg-amber-50 border border-amber-200 rounded-lg p-3">This is a starting list, checked in December 2026. Waiting times can be long and rules change, so contact the hospital before you travel. No hospital has paid to be listed here. Never pay an agent for admission to a free hospital.</p>
      </section>
      <Panel title="At a private hospital: your rights and what to ask">
        <ul className="list-disc pl-5 space-y-2">
          <li><strong>Ask for the rate list.</strong> In Madhya Pradesh a private nursing home must keep it on the counter and show it to the patient or family on demand (M.P. Upcharyagriha Tatha Rujopchar Sambandhi Sthapanaye Rules, 1997). Where the Clinical Establishments (Central Government) Rules, 2012 apply, Rule 9 requires rates to be displayed in English and the local language.</li>
          <li><strong>Get a written estimate</strong> before admission: package, room, implants, medicines, tests.</li>
          <li><strong>For every costly test, ask the doctor:</strong> what are we looking for, and will the result change the treatment? Carry your recent reports so tests are not repeated.</li>
          <li><strong>For a planned operation, take a second opinion</strong>, preferably at a government hospital.</li>
          <li><strong>Ask for an itemised bill</strong>, even if insurance or the government is paying. Check that each test and medicine on it was really given.</li>
        </ul>
      </Panel>
      <Panel title="If you think you were overcharged">
        <ul className="list-disc pl-5 space-y-2">
          <li>Complain in writing to the hospital, and keep a copy.</li>
          <li>Complain to the Chief Medical and Health Officer (CMHO) of the district, who supervises private hospitals in MP.</li>
          <li>For Ayushman patients, call <a className="text-teal-700 underline font-semibold" href="tel:14555">14555</a>. For CGHS patients, use {ext("https://cghs.mohfw.gov.in", "cghs.mohfw.gov.in")}.</li>
          <li>For a refund or compensation, approach the District Consumer Commission, or first try the National Consumer Helpline on <a className="text-teal-700 underline font-semibold" href="tel:1915">1915</a>.</li>
        </ul>
        <p className="text-xs text-slate-500">General information, not legal or medical advice.</p>
      </Panel>
    </div>
  );
}
