import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { loadIndex } from "../lib/realData";
import { CityBox, LocateButton } from "../components/Place";

const MEDICINES: [string, string][] = [
  ["Human albumin", "liver, kidney, burns, ICU"], ["Anti-rabies vaccine (Rabipur and others)", "after a dog, cat or monkey bite. Free in many government hospitals"],
  ["Rabies immunoglobulin", "for deep or bleeding bites, along with the vaccine"], ["Anti-snake venom", "snake bite. Go to a hospital first, do not go looking for the medicine"],
  ["Tetanus injection", "wounds and injuries"], ["Anti-D injection", "Rh-negative mother, around pregnancy and delivery"],
  ["Insulin", "diabetes. Needs to be kept cold"], ["Hormone medicines", "thyroid, steroids, growth and other hormones"], ["Testosterone", "only on a specialist's prescription"],
  ["Blood pressure injections", "very high BP, given in hospital"], ["Blood thinner injections", "clots, heart attack, after some operations"],
  ["Erythropoietin", "low blood in kidney patients"], ["IV immunoglobulin (IVIG)", "some nerve, blood and immune illnesses"], ["Clotting factor", "haemophilia"],
  ["Cancer medicines", "chemotherapy and targeted medicines"], ["Transplant medicines", "after kidney or liver transplant"],
];
const EQUIPMENT = ["Oxygen cylinder", "Oxygen concentrator", "BiPAP or CPAP machine", "Home ventilator", "Suction machine", "Hospital bed on rent", "Air mattress for bed sores", "Wheelchair", "Patient monitor", "Infusion or syringe pump", "Nebuliser", "Ambulance with oxygen", "ICU ambulance", "Mortuary van or freezer box"];
const map = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
const out = "block rounded-xl bg-white border border-slate-200 p-3 text-sm hover:border-red-400";

export default function UrgentPage() {
  const { data: ix } = useQuery({ queryKey: ["hospital-index"], queryFn: loadIndex, staleTime: Infinity });
  const [place, setPlace] = useState<{ state: string; district: string } | null>(() => { try { const p = JSON.parse(sessionStorage.getItem("place") || "null"); return p?.district ? p : null; } catch { return null; } });
  const at = place ? `${place.district}, ${place.state}` : "me";
  const near = (what: string) => map(place ? `${what} in ${at}` : `${what} near me`);
  const banks = ix && place ? ix.rows.filter((r) => r.state === place.state && r.district === place.district && /blood/i.test(r.name)) : [];
  const ext = { target: "_blank", rel: "noopener noreferrer" };
  return (
    <div className="max-w-3xl mx-auto px-4 py-8 space-y-8">
      <div className="space-y-3">
        <h1 className="text-3xl font-extrabold">Blood and critical care</h1>
        <p className="text-slate-700">Blood, urgent medicines and equipment, in your city. If the patient is in danger, call first:</p>
        <div className="grid grid-cols-2 gap-3">
          <a href="tel:108" className="text-center rounded-xl bg-red-700 text-white font-bold py-3">📞 Ambulance 108</a>
          <a href="tel:112" className="text-center rounded-xl bg-red-700 text-white font-bold py-3">📞 Emergency 112</a>
        </div>
      </div>
      {ix && <section className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-3">
        <h2 className="font-bold">{place ? `Showing for ${place.district}` : "Which city is the patient in?"}</h2>
        <div className="grid sm:grid-cols-2 gap-3 items-end"><CityBox ix={ix} onPick={(p) => { try { sessionStorage.setItem("place", JSON.stringify(p)); } catch { /* private mode */ } setPlace(p); }} /><LocateButton ix={ix} onPick={setPlace} /></div>
      </section>}
      <section className="space-y-3" data-testid="urgent-blood">
        <h2 className="text-2xl font-bold">🩸 I need blood</h2>
        <div className="grid sm:grid-cols-2 gap-2">
          <a className={out} {...ext} href="https://eraktkosh.mohfw.gov.in"><b>e-RaktKosh</b><br />Government of India: blood banks in every district, stock by blood group, donation camps</a>
          <a className={out} {...ext} href={near("blood bank")}><b>Blood banks {place ? `in ${place.district}` : "near me"}</b><br />On the map, with phone numbers and directions</a>
          <a className={out} {...ext} href={near("blood donation centre")}><b>Blood collection centres</b><br />Where a relative or friend can donate</a>
          <a className={out} {...ext} href="https://www.indianredcross.org"><b>Indian Red Cross Society</b><br />Runs blood centres in many cities</a>
          <a className={out} {...ext} href="https://www.friends2support.org"><b>Friends2Support</b><br />Volunteer network to find a donor by blood group and city</a>
          <a className={out} {...ext} href={near("blood donors NGO")}><b>Donor groups and NGOs</b><br />Local groups that send a donor to the hospital</a>
        </div>
        {banks.length > 0 && <div className="space-y-2"><h3 className="font-bold text-sm">Also in our directory, {place!.district}</h3>{banks.map((r) => <Link key={r.id} className={out} to={`/hospitals/${r.id}`}>{r.name}</Link>)}</div>}
        <p className="text-xs rounded-xl bg-amber-50 border border-amber-200 text-amber-900 p-3"><b>Be careful.</b> A real donor does not ask for money, and paying for blood is illegal. Never send an advance to someone who calls saying they have blood or a donor. A blood bank may charge only for processing (up to ₹1,100 government, ₹1,550 private for one unit).</p>
      </section>
      <section className="space-y-3" data-testid="urgent-medicines">
        <h2 className="text-2xl font-bold">💊 Urgent medicines</h2>
        <p className="text-sm text-slate-600">Ask the hospital pharmacy first. Take the doctor's prescription. Tap a medicine to find sellers, then <b>call before you go</b> to ask if they have it.</p>
        <ul className="space-y-2">{MEDICINES.map(([m, why]) => <li key={m}><a className={out} {...ext} href={near(`${m.replace(/ \(.*/, "")} medical store`)}><b>{m}</b><span className="text-slate-600"> · {why}</span></a></li>)}</ul>
        <div className="grid sm:grid-cols-2 gap-2">
          <a className={out} {...ext} href={near("medicine wholesaler")}><b>Medicine wholesalers</b></a>
          <a className={out} {...ext} href={near("24 hours medical store")}><b>24-hour medical stores</b></a>
          <a className={out} {...ext} href={near("Jan Aushadhi Kendra")}><b>Jan Aushadhi Kendra</b><br />Government generic medicine shops, low price</a>
          <a className={out} {...ext} href={near("AMRIT pharmacy")}><b>AMRIT pharmacy</b><br />Government-backed shops for cancer, heart and other costly medicines</a>
        </div>
      </section>
      <section className="space-y-3" data-testid="urgent-equipment">
        <h2 className="text-2xl font-bold">🫁 Critical care equipment</h2>
        <p className="text-sm text-slate-600">To buy or to take on rent. Call first, and get the deposit and daily rent in writing.</p>
        <div className="grid grid-cols-2 gap-2">{EQUIPMENT.map((e) => <a key={e} className={out} {...ext} href={near(e)}>{e}</a>)}</div>
      </section>
      <p className="text-xs text-slate-500">Map results come from Google Maps. We have not checked these sellers or groups, and nobody pays to appear here.</p>
    </div>
  );
}
