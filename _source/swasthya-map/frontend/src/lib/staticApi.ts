// Browser-only stand-in for the Python API, used by the GitHub Pages build.
import raw from "../data/directory.json";

const db = raw as any;
const H: any[] = db.hospitals;
const D: any[] = db.doctors;
const byRating = (a: any, b: any) => b.rating - a.rating;
const has = (v: string, q: string) => v.toLowerCase().includes(q.toLowerCase());

function hospitals(p: URLSearchParams) {
  const g = (k: string) => p.get(k) || "";
  return H.filter((h) =>
    (!g("state") || h.state === g("state")) && (!g("city") || h.city === g("city")) && (!g("type") || h.type === g("type")) &&
    (!g("specialty") || h.specialties.includes(g("specialty")) || h.super_specialties.includes(g("specialty"))) &&
    (!g("q") || [h.name, h.city, h.state, h.pincode, ...h.specialties, ...h.super_specialties, ...h.equipment,
                 ...h.procedure_rates.map((r: any) => r.procedure)].some((v: string) => has(v, g("q"))))
  ).sort(byRating);
}

function doctors(p: URLSearchParams) {
  const q = p.get("q"), gov = p.get("government");
  return D.filter((d) => (!gov || String(d.is_government) === gov) &&
    (!q || [d.name, d.hospital_name, d.specialty, d.city].some((v: string) => has(v, q)))).sort(byRating);
}

function rows(pid: string, state?: string | null, city?: string | null, type?: string | null) {
  const found = H.filter((h) => (!state || h.state === state) && (!city || h.city === city) && (!type || h.type === type))
    .map((h) => ({ h, r: h.procedure_rates.find((x: any) => x.procedure_id === pid) })).filter((x) => x.r);
  if (!found.length) return [];
  const min = Math.min(...found.map((x) => x.r.price));
  return found.sort((a, b) => a.r.price - b.r.price).map(({ h, r }, i) => ({
    rank: i + 1, hospital_id: h.id, hospital_name: h.name, type: h.type, city: h.city, state: h.state, rating: h.rating,
    price: r.price, price_min: r.price_min, price_max: r.price_max, pmjay_covered: r.pmjay_covered, ayushman: h.ayushman,
    value_score: (h.rating / Math.pow(r.price / min, 0.35)) * 20, phone: h.phone,
  }));
}

async function pincode(pin: string) {
  if (!/^[1-9]\d{5}$/.test(pin)) throw new Error("Invalid PIN");
  let offices: any[] = [], message = "";
  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, { signal: AbortSignal.timeout(12000) });
    const payload = (await res.json())[0];
    message = payload.Message || "";
    offices = (payload.PostOffice || []).map((o: any) => ({ name: o.Name, branch_type: o.BranchType, district: o.District, state: o.State }));
  } catch {
    message = "India Post directory is temporarily unreachable; showing nearby hospitals from our directory.";
  }
  const state = offices[0]?.state ?? null;
  let nearby: any[] = [], scope = "";
  for (const [prefix, label] of [[pin.slice(0, 3), "same postal sorting district"], [pin.slice(0, 2), "same postal region"]]) {
    nearby = H.filter((h) => h.pincode.startsWith(prefix)).sort(byRating).slice(0, 20);
    if (nearby.length) { scope = label; break; }
  }
  if (!nearby.length && state) {
    nearby = H.filter((h) => h.state.toLowerCase() === state.toLowerCase()).sort(byRating).slice(0, 20);
    scope = nearby.length ? `state of ${state}` : "";
  }
  return { pincode: pin, found: !!offices.length, message, district: offices[0]?.district ?? null, state,
           post_offices: offices, nearby_hospitals: nearby, nearby_scope: scope };
}

export async function staticGet(path: string): Promise<unknown> {
  const u = new URL(path, "http://x"), p = u.searchParams, path_ = u.pathname;
  if (path_ === "/meta") return db.meta;
  if (path_ === "/hospitals") return hospitals(p);
  if (path_.startsWith("/hospitals/")) {
    const id = path_.slice("/hospitals/".length), h = H.find((x) => x.id === id);
    if (!h) throw new Error("Hospital not found");
    return { ...h, doctors: D.filter((d) => d.hospital_id === id) };
  }
  if (path_ === "/doctors") return doctors(p);
  if (path_ === "/doctors/count") return { total: doctors(p).length };
  if (path_ === "/compare") return (p.get("ids") || "").split(",").map((id) => H.find((h) => h.id === id)).filter(Boolean);
  if (path_ === "/rankings") {
    const r = rows(p.get("procedure") || "", p.get("state"));
    return { rows: r, cheapest: r[0] ?? null,
      best_rated: [...r].sort((a, b) => b.rating - a.rating || a.price - b.price)[0] ?? null,
      best_value: [...r].sort((a, b) => b.value_score - a.value_score)[0] ?? null };
  }
  if (path_.startsWith("/pincode/")) return pincode(path_.slice("/pincode/".length));
  throw new Error(`Not available in the static site: ${path}`);
}

