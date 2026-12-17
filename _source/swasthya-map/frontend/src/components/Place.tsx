import { useState } from "react";
import { useNavigate } from "react-router-dom";
import type { Index } from "../lib/realData";

export function allPlaces(ix: Index) {
  const seen = new Map<string, { state: string; district: string }>();
  for (const r of ix.rows) if (r.district) seen.set(r.district + "|" + r.state, { state: r.state, district: r.district });
  return [...seen.values()].sort((a, b) => a.district.localeCompare(b.district));
}
const clean = (s: string) => s.toLowerCase().replace(/\b(district|division|tahsil|tehsil|city)\b/g, "").replace(/[^a-z]/g, "");

/** Type a city, get its state and district selected. */
export function CityBox({ ix, onPick }: { ix: Index; onPick: (p: { state: string; district: string }) => void }) {
  const places = allPlaces(ix);
  return (
    <label className="block text-sm font-semibold text-slate-700">
      City or district
      <input list="place-list" data-testid="city-box" placeholder="Type your city, e.g. Jabalpur" className="mt-1 w-full border bg-white rounded-xl px-4 py-3 text-sm font-normal text-slate-900"
        onChange={(e) => {
          const v = e.target.value.trim().toLowerCase();
          const exact = places.filter((p) => `${p.district}, ${p.state}`.toLowerCase() === v);
          const byName = places.filter((p) => p.district.toLowerCase() === v);
          const hit = exact[0] || (byName.length === 1 ? byName[0] : null);
          if (hit) { e.target.value = ""; e.target.blur(); onPick(hit); }
        }} />
      <datalist id="place-list">{places.map((p) => <option key={p.district + p.state} value={`${p.district}, ${p.state}`} />)}</datalist>
    </label>
  );
}

/** Optional: asks the phone for its location and selects the matching district. */
export function LocateButton({ ix, onPick }: { ix: Index; onPick?: (p: { state: string; district: string }) => void }) {
  const nav = useNavigate();
  const [msg, setMsg] = useState("");
  const locate = () => {
    if (!navigator.geolocation) return setMsg("This phone cannot share its location. Please type your city.");
    setMsg("Finding your place…");
    navigator.geolocation.getCurrentPosition(async (pos) => {
      try {
        const res = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${pos.coords.latitude.toFixed(2)}&longitude=${pos.coords.longitude.toFixed(2)}&localityLanguage=en`);
        if (!res.ok) throw new Error();
        const d = await res.json();
        const names = [...(d.localityInfo?.administrative ?? []).map((a: { name: string }) => a.name), d.city, d.locality].filter(Boolean).map(clean);
        const places = allPlaces(ix).filter((p) => !d.principalSubdivision || clean(p.state) === clean(d.principalSubdivision));
        const hit = places.find((p) => names.includes(clean(p.district)));
        if (!hit) return setMsg("We could not match your place. Please type your city.");
        try { sessionStorage.setItem("place", JSON.stringify(hit)); } catch { /* private mode */ }
        setMsg(`You are in ${hit.district}. For a patient in another city, just choose that city.`);
        if (onPick) onPick(hit); else nav(`/hospitals?${new URLSearchParams(hit)}`);
      } catch { setMsg("We could not find your place just now. Please type your city."); }
    }, () => setMsg("Location is off or not allowed. No problem, please type your city."), { timeout: 10000, maximumAge: 600000 });
  };
  return (
    <div className="space-y-1">
      <button type="button" data-testid="locate" onClick={locate} className="inline-flex items-center gap-2 rounded-xl bg-white border-2 border-teal-600 text-teal-800 px-4 py-2.5 text-sm font-semibold">📍 Use my location</button>
      {msg && <p role="status" data-testid="locate-msg" className="text-xs rounded-lg bg-teal-50 text-teal-900 p-2">{msg}</p>}
    </div>
  );
}
