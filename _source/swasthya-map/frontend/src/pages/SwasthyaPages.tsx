import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useParams, useSearchParams, useNavigate } from "react-router-dom";
import { Star, Send, Trash2, ExternalLink } from "lucide-react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { apiGet, apiPost, apiDelete, formatINR, streamChat, STATIC } from "../lib/api";
import { useCompareIds } from "../lib/compare";

interface Meta {
  states: { state: string; cities: string[] }[];
  specialties: string[];
  super_specialties: string[];
  procedures: { id: string; name: string; category: string; specialty: string; base_price: number }[];
  facilities: string[];
  equipment: string[];
  stats: { hospitals: number; doctors: number; cities: number; states: number; government: number; private: number };
}

interface Hospital {
  id: string; name: string; type: string; city: string; state: string; pincode: string;
  address: string; phone: string; helpdesk: string; emergency: string; website?: string;
  rating: number; reviews_count: number; beds: number; icu_beds: number;
  accreditations: string[]; ayushman: boolean; specialties: string[]; super_specialties: string[];
  facilities: string[]; equipment: string[];
  procedure_rates: { procedure_id: string; procedure: string; category: string; price: number; price_min: number; price_max: number; pmjay_covered: boolean }[];
}

interface Doctor {
  id: string; name: string; hospital_id: string; hospital_name: string; hospital_type: string;
  city: string; state: string; specialty: string; is_super_specialist: boolean;
  qualification: string; experience_years: number; phone: string; opd_timings: string;
  consultation_fee: number; is_government: boolean;
  private_clinic?: { name: string; address: string; phone: string; timings: string } | null;
  rating: number;
}

/* ---------- 1. Home Page ---------- */
export function HomePage() {
  const nav = useNavigate();
  const [q, setQ] = useState("");
  const [pin, setPin] = useState("");
  const { data: meta } = useQuery({ queryKey: ["meta"], queryFn: () => apiGet<Meta>("/meta") });
  const { data: topHospitals } = useQuery({ queryKey: ["top-hospitals"], queryFn: () => apiGet<Hospital[]>("/hospitals?sort=rating") });

  return (
    <div>
      <section className="bg-[#042F2E] text-teal-50 py-14 px-4">
        <div className="max-w-5xl mx-auto space-y-6">
          <p className="text-xs uppercase tracking-[0.2em] text-teal-300 font-semibold">Pan-India Healthcare & Cost Intelligence</p>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-white">
            Compare Hospitals, Treatment Costs & Doctors Across India
          </h1>
          <p className="text-teal-100 max-w-2xl text-base sm:text-lg">
            Search Government AIIMS, Trust & Private hospitals across {meta?.stats.states ?? 30} states, check Ayushman Bharat PM-JAY coverage, and look up any 6-digit PIN code.
          </p>

          <div className="grid sm:grid-cols-3 gap-3 bg-white/10 p-3 rounded-2xl backdrop-blur">
            <div className="sm:col-span-2 flex bg-white rounded-xl overflow-hidden">
              <input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search AIIMS, Knee Replacement, Jabalpur, Robotic Surgery..."
                className="flex-1 px-4 py-3 text-slate-900 text-sm outline-none"
              />
              <button onClick={() => nav(`/hospitals?q=${encodeURIComponent(q)}`)} className="px-5 bg-teal-600 text-white font-semibold text-sm hover:bg-teal-700">
                Search
              </button>
            </div>
            <div className="flex bg-white rounded-xl overflow-hidden">
              <input
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="6-digit PIN (e.g. 482003)"
                className="flex-1 px-4 py-3 text-slate-900 text-sm outline-none"
              />
              <button onClick={() => pin.length === 6 && nav(`/pincode?pin=${pin}`)} className="px-4 bg-slate-900 text-white font-semibold text-sm">
                PIN
              </button>
            </div>
          </div>

          {meta && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              {[
                ["Hospitals", meta.stats.hospitals],
                ["Doctors", meta.stats.doctors],
                ["Cities", meta.stats.cities],
                ["States & UTs", meta.stats.states],
              ].map(([label, val]) => (
                <div key={String(label)} className="bg-teal-950/60 border border-teal-800 rounded-xl p-3">
                  <div className="text-2xl font-bold text-white">{val}</div>
                  <div className="text-xs text-teal-300">{label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 py-10 space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Top Rated Institutions</h2>
          <Link to="/hospitals" className="text-sm font-semibold text-teal-700 hover:underline">View all hospitals →</Link>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(topHospitals || []).slice(0, 6).map((h) => (
            <HospitalCard key={h.id} h={h} />
          ))}
        </div>
      </section>
    </div>
  );
}

function HospitalCard({ h }: { h: Hospital }) {
  const { ids, toggle } = useCompareIds();
  const selected = ids.includes(h.id);
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4">
      <div className="space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
            h.type === "Government" ? "bg-emerald-100 text-emerald-900" : h.type === "Trust" ? "bg-amber-100 text-amber-900" : "bg-indigo-100 text-indigo-900"
          }`}>{h.type}</span>
          <span className="inline-flex items-center gap-1 text-sm font-bold text-amber-600"><Star className="w-4 h-4 fill-amber-400" /> {h.rating}</span>
        </div>
        <Link to={`/hospitals/${h.id}`} className="block font-bold text-lg text-slate-900 hover:text-teal-700 leading-snug">
          {h.name}
        </Link>
        <p className="text-xs text-slate-500">{h.city}, {h.state} — {h.pincode}</p>
        <div className="flex flex-wrap gap-1 pt-1">
          {h.ayushman && <span className="text-[11px] bg-teal-50 text-teal-800 border border-teal-200 px-2 py-0.5 rounded">PM-JAY</span>}
          {h.accreditations.map((a) => <span key={a} className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded">{a}</span>)}
          <span className="text-[11px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded">{h.beds} Beds</span>
        </div>
      </div>

      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <Link to={`/hospitals/${h.id}`} className="text-xs font-semibold text-teal-700 hover:underline">Rates & Doctors →</Link>
        <button
          data-testid="compare-hospital-btn"
          onClick={() => toggle(h.id)}
          className={`text-xs px-3 py-1.5 rounded-lg font-semibold border transition ${
            selected ? "bg-teal-600 text-white border-teal-600" : "border-slate-300 text-slate-700 hover:bg-slate-50"
          }`}
        >
          {selected ? "Added to Compare" : "+ Compare"}
        </button>
      </div>
    </div>
  );
}

/* ---------- 2. Hospitals Directory ---------- */
export function HospitalsPage() {
  const [sp, setSp] = useSearchParams();
  const state = sp.get("state") || "";
  const city = sp.get("city") || "";
  const type = sp.get("type") || "";
  const specialty = sp.get("specialty") || "";
  const q = sp.get("q") || "";

  const { data: meta } = useQuery({ queryKey: ["meta"], queryFn: () => apiGet<Meta>("/meta") });
  const params = new URLSearchParams();
  if (state) params.set("state", state);
  if (city) params.set("city", city);
  if (type) params.set("type", type);
  if (specialty) params.set("specialty", specialty);
  if (q) params.set("q", q);

  const { data: hospitals, isLoading } = useQuery({
    queryKey: ["hospitals", params.toString()],
    queryFn: () => apiGet<Hospital[]>(`/hospitals?${params.toString()}`),
  });

  const citiesForState = meta?.states.find((s) => s.state === state)?.cities || [];
  const update = (key: string, val: string) => {
    const next = new URLSearchParams(sp);
    if (val) next.set(key, val); else next.delete(key);
    if (key === "state") next.delete("city");
    setSp(next);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h1 className="text-3xl font-bold">Hospital Directory</h1>
        <p className="text-sm font-semibold text-teal-800">{hospitals ? `${hospitals.length} hospitals found` : "Loading..."}</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <input value={q} onChange={(e) => update("q", e.target.value)} placeholder="Search name, city, equipment..." className="border rounded-lg px-3 py-2 text-sm" />
        <select value={state} onChange={(e) => update("state", e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">All States</option>
          {meta?.states.map((s) => <option key={s.state} value={s.state}>{s.state}</option>)}
        </select>
        <select value={city} onChange={(e) => update("city", e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">All cities</option>
          {citiesForState.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <select value={type} onChange={(e) => update("type", e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">All Types</option>
          <option value="Government">Government</option>
          <option value="Private">Private</option>
          <option value="Trust">Trust</option>
        </select>
        <select value={specialty} onChange={(e) => update("specialty", e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">All Specialties</option>
          {[...(meta?.super_specialties || []), ...(meta?.specialties || [])].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div>

      {isLoading ? (
        <p className="text-slate-500">Loading hospitals...</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(hospitals || []).map((h) => <HospitalCard key={h.id} h={h} />)}
        </div>
      )}
    </div>
  );
}

/* ---------- 3. Hospital Detail + Booking Panel ---------- */
export function HospitalDetailPage() {
  const { id } = useParams();
  const [tab, setTab] = useState<"rates" | "doctors" | "equipment">("rates");
  const { data: h } = useQuery({ queryKey: ["hospital", id], queryFn: () => apiGet<Hospital & { doctors: Doctor[] }>(`/hospitals/${id}`) });

  if (!h) return <div className="max-w-5xl mx-auto p-8 text-slate-500">Loading hospital profile...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-teal-700">{h.type} • {h.city}, {h.state}</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold mt-1">{h.name}</h1>
            <p className="text-sm text-slate-600 mt-1">{h.address}</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-amber-600">{h.rating} ★</div>
            <div className="text-xs text-slate-500">{h.reviews_count} patient ratings</div>
          </div>
        </div>

        <div className="bg-teal-50/70 border border-teal-200 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm space-y-1">
            <div className="font-semibold text-teal-950">OPD & Appointment Desk: {h.helpdesk} | Emergency: {h.emergency}</div>
            <div className="text-xs text-teal-800">
              {h.type === "Government"
                ? "Central/State Govt OPD appointments can be booked via the official ORS portal or hospital counter."
                : "Book directly via hospital help desk or official portal."}
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            {h.type === "Government" && (
              <a href="https://ors.gov.in" target="_blank" rel="noreferrer" className="px-3 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold inline-flex items-center gap-1">
                Book on ORS.gov.in <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {h.website && (
              <a href={h.website} target="_blank" rel="noreferrer" className="px-3 py-2 rounded-lg bg-white border border-slate-300 text-xs font-semibold inline-flex items-center gap-1">
                Official Website <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {!STATIC && (
              <Link to={`/my-health?hospital=${h.id}`} className="px-3 py-2 rounded-lg bg-slate-900 text-white text-xs font-semibold">
                Track Appointment
              </Link>
            )}
          </div>
        </div>

        <div className="flex gap-2 border-b border-slate-200 pt-2">
          {(["rates", "doctors", "equipment"] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-2 text-sm font-semibold border-b-2 capitalize ${tab === t ? "border-teal-600 text-teal-700" : "border-transparent text-slate-500"}`}>
              {t === "rates" ? `Procedure Rates (${h.procedure_rates.length})` : t === "doctors" ? `Doctors (${h.doctors.length})` : `Equipment & Facilities`}
            </button>
          ))}
        </div>

        {tab === "rates" && (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr><th className="p-3">Procedure</th><th className="p-3">Category</th><th className="p-3">Est. Rate</th><th className="p-3">Range</th><th className="p-3">PM-JAY</th></tr>
              </thead>
              <tbody className="divide-y">
                {h.procedure_rates.map((r) => (
                  <tr key={r.procedure_id}>
                    <td className="p-3 font-medium">{r.procedure}</td>
                    <td className="p-3 text-slate-500">{r.category}</td>
                    <td className="p-3 font-bold text-teal-800">{formatINR(r.price)}</td>
                    <td className="p-3 text-xs text-slate-500">{formatINR(r.price_min)} – {formatINR(r.price_max)}</td>
                    <td className="p-3">{r.pmjay_covered ? <span className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded">Covered</span> : "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "doctors" && (
          <div className="grid sm:grid-cols-2 gap-4">
            {h.doctors.map((d) => (
              <div key={d.id} className="border rounded-xl p-4 space-y-1.5">
                <div className="font-bold text-base">{d.name}</div>
                <div className="text-xs text-teal-700 font-semibold">{d.specialty} • {d.qualification}</div>
                <div className="text-xs text-slate-600">OPD: {d.opd_timings} • Fee: {d.consultation_fee === 0 ? "Free (Govt)" : formatINR(d.consultation_fee)}</div>
                {d.private_clinic && (
                  <div className="mt-2 p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950">
                    <strong>Evening Private Clinic:</strong> {d.private_clinic.name}, {d.private_clinic.address} ({d.private_clinic.timings})
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "equipment" && (
          <div className="grid sm:grid-cols-2 gap-6 text-sm">
            <div>
              <h3 className="font-bold mb-2">Advanced Medical Equipment</h3>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">{h.equipment.map((e) => <li key={e}>{e}</li>)}</ul>
            </div>
            <div>
              <h3 className="font-bold mb-2">Hospital Facilities</h3>
              <ul className="list-disc pl-5 space-y-1 text-slate-700">{h.facilities.map((f) => <li key={f}>{f}</li>)}</ul>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* ---------- 4. Treatments & AYUSH ---------- */
export function TreatmentsPage() {
  const { data: meta } = useQuery({ queryKey: ["meta"], queryFn: () => apiGet<Meta>("/meta") });
  const ayush = ["Ayurveda", "Homeopathy", "Unani", "Siddha", "Yoga & Naturopathy"];

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-3xl font-bold">Treatments, Specialties & AYUSH</h1>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-teal-900">AYUSH Systems of Medicine</h2>
        <div className="flex flex-wrap gap-2">
          {ayush.map((a) => (
            <Link key={a} to={`/hospitals?specialty=${encodeURIComponent(a)}`} className="px-4 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold hover:bg-emerald-100">
              {a} →
            </Link>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-bold text-teal-900">Super Specialties</h2>
        <div className="flex flex-wrap gap-2">
          {(meta?.super_specialties || []).map((s) => (
            <Link key={s} to={`/hospitals?specialty=${encodeURIComponent(s)}`} className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-medium hover:border-teal-500">
              {s}
            </Link>
          ))}
        </div>
      </section>

      <section data-testid="treatments-procedures" className="space-y-3">
        <h2 className="text-xl font-bold text-teal-900">Procedure Rate Directory (Compare Prices)</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {(meta?.procedures || []).map((p) => (
            <Link key={p.id} to={`/cost-finder?procedure=${p.id}`} className="bg-white border border-slate-200 rounded-xl p-4 hover:border-teal-600 transition flex justify-between items-center">
              <div>
                <div className="font-semibold text-sm">{p.name}</div>
                <div className="text-xs text-slate-500">{p.category} • {p.specialty}</div>
              </div>
              <div className="text-sm font-bold text-teal-700">{formatINR(p.base_price)}</div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ---------- 5. Doctors Directory ---------- */
export function DoctorsPage() {
  const [govt, setGovt] = useState<string>("");
  const [q, setQ] = useState("");
  const params = new URLSearchParams();
  if (govt) params.set("government", govt);
  if (q) params.set("q", q);

  const { data: doctors } = useQuery({ queryKey: ["doctors", params.toString()], queryFn: () => apiGet<Doctor[]>(`/doctors?${params.toString()}`) });
  const { data: count } = useQuery({ queryKey: ["doctors-count", params.toString()], queryFn: () => apiGet<{ total: number }>(`/doctors/count?${params.toString()}`) });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-3xl font-bold">Doctors & Government Private Clinics</h1>
        <span data-testid="doctors-count" className="text-sm font-bold text-teal-800">
          {count ? `${count.total} doctors` : "Loading..."}
        </span>
      </div>

      <div className="grid sm:grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search doctor, specialty, hospital, city..." className="border rounded-lg px-3 py-2 text-sm" />
        <select value={govt} onChange={(e) => setGovt(e.target.value)} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">All Doctors (Government & Private)</option>
          <option value="true">Government (with private clinic)</option>
          <option value="false">Private / Trust Hospitals</option>
        </select>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {(doctors || []).map((d) => (
          <div key={d.id} className="bg-white border border-slate-200 rounded-xl p-4 space-y-2">
            <div className="flex justify-between">
              <span className="font-bold">{d.name}</span>
              <span className="text-xs font-semibold text-amber-600">{d.rating}★</span>
            </div>
            <div className="text-xs font-semibold text-teal-700">{d.specialty} • {d.qualification}</div>
            <Link to={`/hospitals/${d.hospital_id}`} className="block text-xs text-slate-600 hover:underline">
              {d.hospital_name} ({d.city}, {d.state})
            </Link>
            <div className="text-xs text-slate-500">OPD: {d.opd_timings}</div>
            {d.private_clinic && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-950">
                <strong>Private Clinic:</strong> {d.private_clinic.name} — {d.private_clinic.address} ({d.private_clinic.timings})
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

/* ---------- 6. Cost Finder ---------- */
export function CostFinderPage() {
  const [sp, setSp] = useSearchParams();
  const proc = sp.get("procedure") || "cabg";
  const state = sp.get("state") || "";
  const { data: meta } = useQuery({ queryKey: ["meta"], queryFn: () => apiGet<Meta>("/meta") });
  const { data: ranking } = useQuery({
    queryKey: ["rankings", proc, state],
    queryFn: () => apiGet<any>(`/rankings?procedure=${proc}${state ? `&state=${encodeURIComponent(state)}` : ""}`),
  });

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold">Most Economical Procedure Cost Finder</h1>
      <div className="grid sm:grid-cols-2 gap-3 bg-white p-4 rounded-xl border border-slate-200">
        <select value={proc} onChange={(e) => setSp({ procedure: e.target.value, ...(state ? { state } : {}) })} className="border rounded-lg px-3 py-2 text-sm">
          {(meta?.procedures || []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
        <select value={state} onChange={(e) => setSp({ procedure: proc, ...(e.target.value ? { state: e.target.value } : {}) })} className="border rounded-lg px-3 py-2 text-sm">
          <option value="">All India</option>
          {(meta?.states || []).map((s) => <option key={s.state} value={s.state}>{s.state}</option>)}
        </select>
      </div>

      {ranking?.cheapest && (
        <div className="grid sm:grid-cols-3 gap-4">
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4">
            <div className="text-xs font-bold uppercase text-emerald-800">Most Economical</div>
            <div className="font-bold text-lg mt-1">{ranking.cheapest.hospital_name}</div>
            <div className="text-xl font-extrabold text-emerald-900">{formatINR(ranking.cheapest.price)}</div>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
            <div className="text-xs font-bold uppercase text-amber-800">Highest Rated</div>
            <div className="font-bold text-lg mt-1">{ranking.best_rated?.hospital_name}</div>
            <div className="text-xl font-extrabold text-amber-900">{ranking.best_rated?.rating} ★ ({formatINR(ranking.best_rated?.price)})</div>
          </div>
          <div className="bg-teal-50 border border-teal-200 rounded-xl p-4">
            <div className="text-xs font-bold uppercase text-teal-800">Best Value Score</div>
            <div className="font-bold text-lg mt-1">{ranking.best_value?.hospital_name}</div>
            <div className="text-xl font-extrabold text-teal-900">{formatINR(ranking.best_value?.price)}</div>
          </div>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-xl overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600">
            <tr><th className="p-3">Rank</th><th className="p-3">Hospital</th><th className="p-3">Type</th><th className="p-3">City / State</th><th className="p-3">Est. Cost</th><th className="p-3">Rating</th><th className="p-3">PM-JAY</th></tr>
          </thead>
          <tbody className="divide-y">
            {(ranking?.rows || []).map((r: any) => (
              <tr key={r.hospital_id}>
                <td className="p-3 font-bold">#{r.rank}</td>
                <td className="p-3 font-semibold"><Link to={`/hospitals/${r.hospital_id}`} className="text-teal-800 hover:underline">{r.hospital_name}</Link></td>
                <td className="p-3">{r.type}</td>
                <td className="p-3">{r.city}, {r.state}</td>
                <td className="p-3 font-bold">{formatINR(r.price)}</td>
                <td className="p-3">{r.rating} ★</td>
                <td className="p-3">{r.pmjay_covered ? "Yes" : "No"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- 7. Hospital Comparison CRM ---------- */
export function ComparePage() {
  const { ids, toggle, clear } = useCompareIds();
  const { data: hospitals } = useQuery({
    queryKey: ["compare", ids.join(",")],
    queryFn: () => (ids.length ? apiGet<Hospital[]>(`/compare?ids=${ids.join(",")}`) : Promise.resolve([])),
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-8 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Hospital Comparison CRM ({ids.length}/4)</h1>
        {ids.length > 0 && <button onClick={clear} className="text-xs px-3 py-1.5 rounded-lg border border-slate-300">Clear All</button>}
      </div>

      {!hospitals?.length ? (
        <div className="bg-white border rounded-xl p-8 text-center space-y-3">
          <p className="text-slate-600">No hospitals selected for comparison yet. Add up to 4 hospitals from the directory.</p>
          <Link to="/hospitals" className="inline-block px-4 py-2 rounded-lg bg-teal-600 text-white text-sm font-semibold">Browse Hospitals</Link>
        </div>
      ) : (
        <div className="bg-white border rounded-xl overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-slate-50 border-b">
              <tr>
                <th className="p-4 w-48">Metric</th>
                {hospitals.map((h) => (
                  <th key={h.id} className="p-4 min-w-[220px]">
                    <div className="font-bold text-base">{h.name}</div>
                    <button onClick={() => toggle(h.id)} className="text-xs text-rose-600 hover:underline mt-1">Remove</button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              <tr><td className="p-4 font-semibold">Type</td>{hospitals.map((h) => <td key={h.id} className="p-4">{h.type}</td>)}</tr>
              <tr><td className="p-4 font-semibold">Location</td>{hospitals.map((h) => <td key={h.id} className="p-4">{h.city}, {h.state}</td>)}</tr>
              <tr><td className="p-4 font-semibold">Rating</td>{hospitals.map((h) => <td key={h.id} className="p-4 font-bold text-amber-600">{h.rating} ★</td>)}</tr>
              <tr><td className="p-4 font-semibold">Beds / ICU</td>{hospitals.map((h) => <td key={h.id} className="p-4">{h.beds} Beds / {h.icu_beds} ICU</td>)}</tr>
              <tr><td className="p-4 font-semibold">Ayushman PM-JAY</td>{hospitals.map((h) => <td key={h.id} className="p-4">{h.ayushman ? "Empanelled" : "No"}</td>)}</tr>
              <tr><td className="p-4 font-semibold">Accreditations</td>{hospitals.map((h) => <td key={h.id} className="p-4">{h.accreditations.join(", ") || "—"}</td>)}</tr>
              <tr><td className="p-4 font-semibold">Key Equipment</td>{hospitals.map((h) => <td key={h.id} className="p-4 text-xs">{h.equipment.slice(0, 5).join(", ")}</td>)}</tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

/* ---------- 8. PIN Code Lookup ---------- */
export function PincodePage() {
  const [sp, setSp] = useSearchParams();
  const [input, setInput] = useState(sp.get("pin") || "482003");
  const pin = sp.get("pin") || "482003";

  const { data, isError } = useQuery({
    queryKey: ["pincode", pin],
    queryFn: () => apiGet<any>(`/pincode/${pin}`),
    enabled: /^[1-9]\d{5}$/.test(pin),
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold">India PIN Code & Postal Healthcare Directory</h1>
      <div className="flex gap-2 max-w-md">
        <input value={input} onChange={(e) => setInput(e.target.value.replace(/\D/g, "").slice(0, 6))} placeholder="6-digit PIN code" className="flex-1 border bg-white rounded-xl px-4 py-2.5 text-sm" />
        <button data-testid="pincode-lookup-btn" onClick={() => setSp({ pin: input })} className="px-5 py-2.5 rounded-xl bg-teal-600 text-white text-sm font-semibold">Lookup</button>
      </div>

      {isError && <p className="text-rose-600 text-sm">Enter a valid 6-digit Indian PIN code (cannot start with 0).</p>}

      {data && (
        <div className="space-y-6">
          <div className="bg-white border rounded-xl p-5">
            <div className="font-bold text-lg">PIN {data.pincode} — {data.district || "District"}, {data.state || "India"}</div>
            <p className="text-xs text-slate-500 mt-1">{data.message}</p>
            {data.post_offices?.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {data.post_offices.slice(0, 8).map((po: any, i: number) => (
                  <span key={i} className="text-xs bg-slate-100 px-2.5 py-1 rounded">{po.name} ({po.branch_type})</span>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h2 className="text-xl font-bold">Nearby Hospitals ({data.nearby_scope || "Directory"})</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {(data.nearby_hospitals || []).map((h: Hospital) => <HospitalCard key={h.id} h={h} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- 9. Swasthya AI Assistant ---------- */
export function AssistantPage() {
  const [sp] = useSearchParams();
  const [input, setInput] = useState(sp.get("q") || "");
  const [messages, setMessages] = useState<{ role: "user" | "assistant"; text: string }[]>([]);
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    setMessages((m) => [...m, { role: "user", text }, { role: "assistant", text: "" }]);
    setInput("");
    setLoading(true);
    setStatus("Analyzing query...");
    try {
      await streamChat(text, setStatus, (delta) =>
        setMessages((m) => {
          const copy = [...m];
          copy[copy.length - 1] = { role: "assistant", text: copy[copy.length - 1].text + delta };
          return copy;
        })
      );
    } catch {
      setMessages((m) => [...m.slice(0, -1), { role: "assistant", text: "Sorry, something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
      setStatus("");
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-4">
      <h1 className="text-3xl font-bold">Swasthya AI Healthcare Navigator</h1>
      {STATIC && <p className="text-sm text-slate-600">Write your problem and your city, in English or Hindi. I will tell you which kind of doctor to look for and show hospitals. I search the hospital lists; I am not a doctor and cannot diagnose.</p>}
      <div className="flex flex-wrap gap-2">
        {(STATIC ? ["Pain in stomach, Jabalpur", "Kidney stone, Bhopal", "घुटने में दर्द", "Hospitals in Jabalpur", "PIN code 482001 hospitals"] : ["Cheapest CABG bypass surgery in Maharashtra", "Best hospitals in Jabalpur", "PIN code 110029 hospitals", "IVF cost in India"]).map((p) => (
          <button key={p} onClick={() => send(p)} className="text-xs px-3 py-1.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 hover:bg-teal-100">
            {p}
          </button>
        ))}
      </div>

      <div className="bg-white border rounded-2xl p-4 min-h-[340px] space-y-4">
        {messages.map((m, i) => (
          <div key={i} className={`p-3 rounded-xl text-sm overflow-x-auto ${m.role === "user" ? "bg-teal-600 text-white ml-auto max-w-lg" : "bg-slate-50 border text-slate-800"}`}>
            {m.role === "user" ? m.text : (
              <div className="space-y-3 [&_h3]:font-bold [&_table]:w-full [&_th]:text-left [&_th]:p-2 [&_td]:p-2 [&_td]:border-t [&_a]:text-teal-700 [&_a]:underline">
                <Markdown remarkPlugins={[remarkGfm]} components={{ a: ({ href, children }) => <Link to={href || "/"}>{children}</Link> }}>
                  {m.text || "..."}
                </Markdown>
              </div>
            )}
          </div>
        ))}
        {status && <div data-testid="assistant-tool-status" className="text-xs text-teal-700 font-semibold">{status}</div>}
      </div>

      <div className="flex gap-2">
        <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === "Enter" && send(input)} placeholder={STATIC ? "e.g. pain in stomach, Jabalpur" : "Ask about treatment costs, hospitals, PIN codes..."} className="flex-1 border bg-white rounded-xl px-4 py-3 text-sm" />
        <button onClick={() => send(input)} className="px-5 py-3 rounded-xl bg-teal-600 text-white font-semibold inline-flex items-center gap-1">
          <Send className="w-4 h-4" /> Send
        </button>
      </div>
    </div>
  );
}

/* ---------- 10. My Health Hub (Records, Analysis & Appointments) ---------- */
export function MyHealthPage() {
  const qc = useQueryClient();
  const [sp] = useSearchParams();
  const [history, setHistory] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [hospId, setHospId] = useState(sp.get("hospital") || "");
  const [apptDate, setApptDate] = useState("");
  const [apptTime, setApptTime] = useState("10:30");
  const [uploadError, setUploadError] = useState("");

  const { data: records } = useQuery({ queryKey: ["records"], queryFn: () => apiGet<any[]>("/health/records") });
  const { data: hospitals } = useQuery({ queryKey: ["hospitals-mini"], queryFn: () => apiGet<Hospital[]>("/hospitals") });
  const { data: appointments } = useQuery({ queryKey: ["appointments"], queryFn: () => apiGet<any[]>("/appointments") });

  const analyzeMut = useMutation({
    mutationFn: () => apiPost<any>("/health/analyze", { record_ids: selectedIds, history }),
  });

  const apptMut = useMutation({
    mutationFn: () => apiPost("/appointments", { hospital_id: hospId, date: apptDate, time: apptTime, purpose: "OPD Consultation" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["appointments"] }),
  });

  const uploadFile = async (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    setUploadError("");
    try {
      const res = await fetch("/api/health/records", { method: "POST", body: fd });
      if (!res.ok) setUploadError((await res.json().catch(() => null))?.detail || "Upload failed");
    } catch {
      setUploadError("Upload failed: cannot reach the server");
    }
    qc.invalidateQueries({ queryKey: ["records"] });
  };

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-3xl font-bold">My Health Hub & Appointment Tracker</h1>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white border rounded-2xl p-5 space-y-4">
          <h2 className="text-xl font-bold">1. Upload Reports & AI Specialist Matching</h2>
          <input type="file" accept=".pdf,.png,.jpg,.jpeg,.txt" onChange={(e) => e.target.files?.[0] && uploadFile(e.target.files[0])} className="text-sm" />
          {uploadError && <p className="text-xs text-rose-600">{uploadError}</p>}
          <div className="space-y-2">
            {(records || []).map((r) => (
              <div key={r.id} className="flex items-center justify-between border rounded-lg p-2.5 text-sm">
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(r.id)}
                    onChange={(e) => setSelectedIds((prev) => e.target.checked ? [...prev, r.id] : prev.filter((x) => x !== r.id))}
                  />
                  <span>{r.original_filename}</span>
                </label>
                <button onClick={() => apiDelete(`/health/records/${r.id}`).then(() => qc.invalidateQueries({ queryKey: ["records"] }))} className="text-rose-600">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
          <textarea value={history} onChange={(e) => setHistory(e.target.value)} rows={3} placeholder="Describe symptoms or medical history (e.g., knee pain, cardiac checkup)..." className="w-full border rounded-xl p-3 text-sm" />
          <button onClick={() => analyzeMut.mutate()} className="px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold">
            Match Specialists & Hospitals
          </button>

          {analyzeMut.data && (
            <div className="p-4 rounded-xl bg-teal-50 border border-teal-200 space-y-2 text-sm">
              <div className="font-bold">Urgency: {analyzeMut.data.urgency.toUpperCase()}</div>
              <p>{analyzeMut.data.summary}</p>
              <div className="font-semibold pt-1">Recommended Hospitals:</div>
              {analyzeMut.data.matched_hospitals.slice(0, 4).map((m: any) => (
                <div key={m.hospital_id}>
                  <Link to={`/hospitals/${m.hospital_id}`} className="text-teal-800 font-semibold hover:underline">{m.name}</Link> ({m.city})
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border rounded-2xl p-5 space-y-4">
          <h2 className="text-xl font-bold">2. Track Hospital Appointments</h2>
          <select value={hospId} onChange={(e) => setHospId(e.target.value)} className="w-full border rounded-lg px-3 py-2 text-sm">
            <option value="">Select Hospital...</option>
            {(hospitals || []).map((h) => <option key={h.id} value={h.id}>{h.name} ({h.city})</option>)}
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input type="date" value={apptDate} onChange={(e) => setApptDate(e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
            <input type="time" value={apptTime} onChange={(e) => setApptTime(e.target.value)} className="border rounded-lg px-3 py-2 text-sm" />
          </div>
          <button onClick={() => hospId && apptDate && apptMut.mutate()} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-sm font-semibold">
            Save Appointment
          </button>

          {apptMut.isError && <p className="text-xs text-rose-600">{String((apptMut.error as any)?.body?.detail || "Could not save the appointment")}</p>}
          <div className="space-y-2 pt-2">
            {(appointments || []).map((a) => (
              <div key={a.id} className="border rounded-xl p-3 text-sm flex justify-between items-center">
                <div>
                  <div className="font-bold">{a.hospital_name}</div>
                  <div className="text-xs text-slate-500">{a.date} at {a.time} IST • Helpdesk: {a.hospital_helpdesk}</div>
                </div>
                <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">{a.status}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------- 11. Donation & Transplant Hub ---------- */
export function DonationPage() {
  const [tab, setTab] = useState<"organ" | "blood">("organ");
  const { data: hospitals } = useQuery({ queryKey: ["hospitals-all"], queryFn: () => apiGet<Hospital[]>("/hospitals") });
  const transplantHospitals = (hospitals || []).filter((h) => h.facilities.includes("Organ Retrieval Centre") || h.super_specialties.includes("Organ Transplant"));

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-6">
      <h1 className="text-3xl font-bold">National Organ, Tissue & Blood Donation Hub</h1>
      <div className="flex gap-2">
        <button onClick={() => setTab("organ")} className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === "organ" ? "bg-teal-600 text-white" : "bg-white border"}`}>Organ Transplant (NOTTO / THOTA)</button>
        <button onClick={() => setTab("blood")} className={`px-4 py-2 rounded-lg text-sm font-semibold ${tab === "blood" ? "bg-teal-600 text-white" : "bg-white border"}`}>Blood Banks & ART Rules</button>
      </div>

      {tab === "organ" ? (
        <div className="space-y-4">
          <div className="bg-white border rounded-xl p-5 text-sm space-y-2">
            <h2 className="font-bold text-lg">THOTA 1994 & NOTTO Guidelines</h2>
            <p>Organ transplantation in India is governed by the Transplantation of Human Organs and Tissues Act (THOTA) and coordinated nationally by <strong>NOTTO</strong> (<a href="https://notto.abdm.gov.in" target="_blank" rel="noreferrer" className="text-teal-700 underline">notto.abdm.gov.in</a>). Commercial dealing in organs is strictly prohibited.</p>
          </div>
          {!STATIC && <><h3 className="font-bold text-lg">Transplant & Retrieval Centres (sample list, verify with NOTTO) ({transplantHospitals.length})</h3>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {transplantHospitals.slice(0, 12).map((h) => <HospitalCard key={h.id} h={h} />)}
          </div></>}
        </div>
      ) : (
        <div className="bg-white border rounded-xl p-5 text-sm space-y-3">
          <h2 className="font-bold text-lg">e-RaktKosh Blood Availability & ART Act 2021</h2>
          <p>Check real-time government and Red Cross blood bank stock across India via <a href="https://eraktkosh.mohfw.gov.in" target="_blank" rel="noreferrer" className="text-teal-700 underline">e-RaktKosh</a>. Gamete (sperm/oocyte) donation and IVF clinics operate under the Assisted Reproductive Technology (Regulation) Act, 2021.</p>
        </div>
      )}
    </div>
  );
}

/* ---------- 12. Medical Research & India vs World Tech ---------- */
export function ResearchPage() {
  const benchmarks = [
    ["Proton Beam Therapy", "Apollo Proton Cancer Centre (Chennai), Tata Memorial ACTREC (Navi Mumbai)", "MD Anderson (USA), Paul Scherrer (Switzerland)"],
    ["Da Vinci Xi Robotic Surgery", "AIIMS New Delhi, Medanta, Apollo, Max, Kokilaben, CMC Vellore", "Johns Hopkins, Mayo Clinic, Cleveland Clinic"],
    ["CyberKnife & Gamma Knife", "NIMHANS, AIIMS, Apollo, HCG, Tata Memorial", "Stanford Health Care, UPMC"],
    ["CAR-T Cell Therapy (NexCAR19)", "Tata Memorial Hospital & IIT Bombay indigenous therapy (fraction of US cost)", "FDA-approved Kymriah / Yescarta (~$400,000+)"],
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 py-8 space-y-8">
      <h1 className="text-3xl font-bold">Clinical Research & India vs. World Medical Technology</h1>

      <div data-testid="research-list" className="grid sm:grid-cols-2 gap-4">
        <div className="bg-white border rounded-xl p-5 space-y-2">
          <div className="text-xs font-bold text-teal-700 uppercase">ICMR & Tata Memorial</div>
          <h2 className="font-bold text-lg">Indigenous CAR-T Cell Therapy (NexCAR19)</h2>
          <p className="text-sm text-slate-600">CDSCO-approved humanized CD19 CAR-T therapy developed in India, reducing B-cell lymphoma/leukemia immunotherapy costs by nearly 90% compared to Western centers.</p>
        </div>
        <div className="bg-white border rounded-xl p-5 space-y-2">
          <div className="text-xs font-bold text-teal-700 uppercase">AIIMS & DBT Genomics</div>
          <h2 className="font-bold text-lg">GenomeIndia & Precision Oncology</h2>
          <p className="text-sm text-slate-600">10,000+ Indian whole-genome reference database enabling targeted pharmacogenomics and rare genetic disorder screening across tertiary institutes.</p>
        </div>
      </div>

      <div className="bg-white border rounded-xl overflow-x-auto">
        <table data-testid="research-tech-table" className="w-full text-sm text-left">
          <thead className="bg-slate-50 text-xs uppercase text-slate-600">
            <tr><th className="p-4">Technology</th><th className="p-4">Availability in India</th><th className="p-4">Global Benchmark</th></tr>
          </thead>
          <tbody className="divide-y">
            {benchmarks.map(([tech, ind, world]) => (
              <tr key={tech}><td className="p-4 font-bold">{tech}</td><td className="p-4">{ind}</td><td className="p-4 text-slate-600">{world}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ---------- 13. Guidelines / Privacy / Terms ---------- */
export function InfoPage({ section }: { section: "guidelines" | "privacy" | "terms" }) {
  const titles = {
    guidelines: "Medical & Emergency Guidelines",
    privacy: "Privacy Policy",
    terms: "Terms of Use",
  };
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 bg-white border rounded-2xl my-8 space-y-4">
      <h1 className="text-2xl font-bold">{titles[section]}</h1>
      <p className="text-sm text-slate-700 leading-relaxed">
        Swasthya Map is an informational healthcare navigation platform. Procedure prices, OPD timings, and doctor schedules are indicative estimates—always verify directly with the hospital help desk. In a medical emergency, call <strong>112</strong> or <strong>108</strong> immediately.
      </p>
      {section === "privacy" && <p className="text-sm text-slate-700 leading-relaxed">If you choose a language other than English, the page is translated by Google Translate, so the text of the page is sent to Google and Google may set cookies. Machine translation can contain mistakes. If you use a WhatsApp button, your message and number go through WhatsApp.</p>}
    </div>
  );
}
