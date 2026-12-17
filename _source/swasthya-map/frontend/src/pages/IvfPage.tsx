// IVF and IUI prices as published by each centre, checked by hand. Add a centre only with a source link for its price.
import { useState } from "react";
import { ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { loadIndex, matchesMore } from "../lib/realData";
import { CityBox, LocateButton } from "../components/Place";

function FertilityNearYou() {
  const { data: ix } = useQuery({ queryKey: ["hospital-index"], queryFn: loadIndex, staleTime: Infinity });
  const [place, setPlace] = useState<{ state: string; district: string } | null>(() => { try { const p = JSON.parse(sessionStorage.getItem("place") || "null"); return p?.district ? p : null; } catch { return null; } });
  if (!ix) return null;
  const all = ix.rows.filter((r) => matchesMore(r, "IVF & Fertility"));
  const rows = place ? all.filter((r) => r.state === place.state && r.district === place.district) : [];
  return (
    <section data-testid="fertility-near" className="space-y-4 bg-teal-50 border border-teal-200 rounded-2xl p-5">
      <h2 className="text-2xl font-bold">IVF and fertility centres in {place ? place.district : "your city"}</h2>
      <p className="text-sm">We know of {all.length} across India. Choose your city to see the ones there.</p>
      <div className="grid sm:grid-cols-2 gap-3 items-end"><CityBox ix={ix} onPick={setPlace} /><LocateButton ix={ix} onPick={setPlace} /></div>
      {place && (rows.length ? <ul className="grid sm:grid-cols-2 gap-2">{rows.map((r) => <li key={r.id}><Link className="block bg-white border border-slate-200 rounded-xl p-3 text-sm hover:border-teal-500" to={`/hospitals/${r.id}`}>{r.name}</Link></li>)}</ul> : <p className="text-sm">None with IVF or fertility in the name is in our list for {place.district}. Try the nearest big city.</p>)}
    </section>
  );
}

type Centre = { city: "Jabalpur" | "Pune" | "Gujarat"; name: string; place: string; phone: string; iui: string; ivf: string; icsi: string; notIncluded: string; note?: string; source: string; sourceName: string; low: number };
const NS = "Not published";
const CENTRES: Centre[] = [
  { city: "Jabalpur", name: "SAI Hospital and IVF Center", place: "Kachghar Chowk, Station Road, Jabalpur 482001", phone: "+91 9300100211", iui: "₹15,000 (2 cycles with injection: ₹30,000)", ivf: "₹1,00,000", icsi: "₹1,30,000", notIncluded: "The website does not say what is included. Ask.", source: "https://saiivf.com/about-us/", sourceName: "Centre's website, page dated April 2024", low: 100000 },
  { city: "Jabalpur", name: "Ideal Fertility IVF & Genetic Centre", place: "Deshbandhu Complex, Naudra Bridge, Jabalpur", phone: "+91 7415553333", iui: NS, ivf: "₹1,05,000 per attempt (regular medicines); ₹1,70,000 with recombinant medicines", icsi: "Included in the blastocyst package above; ₹3,50,000 for dual stimulation (low AMH)", notIncluded: "The website does not say what else is extra. Ask.", note: "This price page may be several years old. Confirm the price.", source: "https://www.drbanerji-fertilityclinic.com/fertility_unit_tariff_cost.html", sourceName: "Centre's tariff page", low: 105000 },
  { city: "Pune", name: "Indira IVF, Pune", place: "Pune", phone: "9772310616", iui: "From ₹7,500 (with donor: ₹18,000 to ₹30,000)", ivf: "From ₹1,00,000", icsi: "Advanced IVF / ICSI from ₹1,80,000", notIncluded: "Tests, pharmacy medicines, disposables, freezing and donor charges are extra. Basic IVF includes stimulation injections, scans, consultations, OT and lab.", source: "https://www.indiraivf.com/ivf-cost-in-pune", sourceName: "Centre's website", low: 100000 },
  { city: "Pune", name: "Iswarya IVF & Fertility Centre", place: "New Airport Road, Viman Nagar, Pune 411014", phone: "99627 00000", iui: "₹15,000 to ₹25,000", ivf: "From ₹99,000", icsi: "₹99,000 to ₹2,40,000", notIncluded: "Stimulation medicines may be extra.", source: "https://www.iswaryafertility.com/ivf-cost/pune", sourceName: "Centre's website", low: 99000 },
  { city: "Gujarat", name: "Sneh Hospitals IVF", place: "Om Avenue, Maninagar East, Ahmedabad 380008", phone: "+91 92277 00200", iui: "₹10,000 to ₹15,000, medicines extra", ivf: "₹65,000 to ₹75,000, injections and medicines extra", icsi: "₹90,000 to ₹1,00,000, injections and medicines extra", notIncluded: "Injections and medicines, which are a large part of the bill.", note: "The same page also mentions packages of about ₹90,000 to ₹2.5 lakh. Get the full price in writing.", source: "https://www.snehhospitals.com/services/ivf-cost/", sourceName: "Centre's website", low: 65000 },
  { city: "Gujarat", name: "IKDRC (Gujarat Government institute)", place: "Civil Hospital campus, Asarwa, Ahmedabad", phone: "", iui: NS, ivf: "About ₹1,50,000", icsi: NS, notIncluded: "Ask the institute what is included, and whether patients from outside Gujarat get the same rate.", source: "https://aninews.in/news/national/general-news/gujarats-ikdrc-offers-low-cost-ivf-brings-hope-to-couples20260323195218/", sourceName: "ANI news report, 23 March 2026", low: 150000 },
];
const CITIES = ["All", "Jabalpur", "Pune", "Gujarat"] as const;

export default function IvfPage() {
  const [city, setCity] = useState<(typeof CITIES)[number]>("All");
  const rows = CENTRES.filter((c) => city === "All" || c.city === city);
  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">IVF and IUI: centres and prices</h1>
        <p className="text-sm text-slate-600">Only prices we could find published, with the source. Checked on 16 December 2026. This is not a full list of centres, and no centre has paid to be here.</p>
      </div>
      <div data-testid="free-ivf" className="text-sm bg-teal-50 border border-teal-200 text-teal-900 rounded-xl p-4"><strong>Free IVF and IUI:</strong> Goa Medical College, Bambolim (government) gives IVF and IUI free to eligible couples living in Goa. If you are from another state, check eligibility before you travel. <a className="underline font-semibold" href="https://gmc.goa.gov.in" target="_blank" rel="noreferrer">Hospital website</a></div>
      <p className="text-sm bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4"><strong>Do not compare the first number alone.</strong> One centre's price includes injections and another's does not. Before you travel, ask each centre for a written total for one full cycle, including medicines, injections, tests, freezing and embryo transfer.</p>
      <div className="flex flex-wrap gap-2">
        {CITIES.map((c) => <button key={c} onClick={() => setCity(c)} className={`text-sm px-4 py-2 rounded-full border font-semibold ${city === c ? "bg-teal-600 text-white border-teal-600" : "bg-white border-slate-200 hover:border-teal-500"}`}>{c}</button>)}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {rows.map((c) => (
          <article key={c.name} data-testid="ivf-centre" className="bg-white border border-slate-200 rounded-xl p-5 space-y-3 text-sm">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-700">{c.city}</span>
              <h2 className="font-bold text-base">{c.name}</h2>
              <p className="text-xs text-slate-500">{c.place}</p>
            </div>
            <dl className="space-y-2">
              {([["IUI", c.iui], ["IVF", c.ivf], ["ICSI", c.icsi]] as const).map(([k, v]) => (
                <div key={k} className="bg-teal-50 rounded-lg p-2"><dt className="text-[11px] text-slate-600">{k}</dt><dd className={v === NS ? "text-slate-500" : "font-semibold text-teal-950"}>{v}</dd></div>
              ))}
            </dl>
            <p className="text-xs"><strong>Extra cost:</strong> {c.notIncluded}</p>
            {c.note && <p className="text-xs text-amber-900">{c.note}</p>}
            <div className="flex flex-wrap items-center gap-3">
              {c.phone && <a className="px-3 py-2 rounded-lg text-xs font-semibold bg-teal-700 text-white" href={`tel:${c.phone.replace(/[^\d+]/g, "")}`}>Call {c.phone}</a>}
              <a className="text-xs text-slate-600 underline inline-flex items-center gap-1" href={c.source} target="_blank" rel="noreferrer">{c.sourceName} <ExternalLink className="w-3 h-3" /></a>
            </div>
          </article>
        ))}
      </div>
      <FertilityNearYou />
      <section className="bg-white border border-slate-200 rounded-xl p-5 text-sm space-y-2">
        <h2 className="font-bold">Before you pay</h2>
        <ul className="list-disc pl-5 space-y-1">
          <li>An IVF centre must be registered under the Assisted Reproductive Technology (Regulation) Act, 2021. Ask to see the registration certificate. <a className="text-teal-700 underline" href="https://artsurrogacy.gov.in" target="_blank" rel="noreferrer">National ART and surrogacy portal</a></li>
          <li>One cycle may not succeed. Ask what a second attempt and a frozen embryo transfer will cost.</li>
          <li>Ask for the live birth rate for women of your age at that centre. A "success rate" can mean only a positive pregnancy test.</li>
          <li>Government rate for reference: CGHS has fixed rates for IUI and ICSI. See them on the cost page by searching "insemination" or "ICSI".</li>
        </ul>
      </section>
    </div>
  );
}
