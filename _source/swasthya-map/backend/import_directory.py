"""Build the website's hospital data from the data.gov.in National Hospital Directory CSV.

    python import_directory.py hospital_directory.csv [NHA_DATA_DIR pincodes.json]

The optional NHA_DATA_DIR is the data/ folder of the gh-pages branch of
github.com/amithrh/jan-sahayak-data (a copy of the NHA PM-JAY empanelled hospital list);
pincodes.json is data/pincodes.json from that repository's main branch.
A fourth optional argument is health_facilities.geojson from
https://data.humdata.org/dataset/hotosm_ind_health_facilities (OpenStreetMap, ODbL).

Writes frontend/public/hdata/ (copied into docs/ by `npm run build:pages`).
Blank stays blank: nothing is guessed or generated.
"""
import csv
import json
import re
import shutil
import sys
import unicodedata
from difflib import SequenceMatcher, get_close_matches
from collections import Counter, defaultdict
from pathlib import Path

JUNK = {"", "0", "na", "n/a", "null", "nil", "none", "-", "error", "not available", "no website"}
STATE_FIX = {"North Twenty Four Parganas": "West Bengal"}


def clean(value):
    s = re.sub(r"\s+", " ", (value or "").replace("\\n", " ")).strip(" ,;")
    return "" if s.lower() in JUNK else s


def website(value):
    s = clean(value).split(" ")[0].strip(",;")
    if s.lower().startswith("www."):
        s = "http://" + s
    return s if re.match(r"^https?://[^\s/]+\.[^\s]+$", s, re.I) else ""


def category(value):
    v = clean(value).lower()
    return "Government" if "gov" in v or "public" in v else "Private" if "private" in v else ""


# NHA speciality codes. The source has no legend; these were identified by cross-checking the codes
# against hospitals whose own names state the speciality. Codes that could not be identified are not shown.
DEPARTMENTS = {
    "100005": "General Medicine", "100237": "General Surgery", "100241": "Obstetrics & Gynaecology",
    "100245": "Orthopaedics", "100023": "Urology", "100017": "Paediatrics", "100010": "Newborn care (NICU)",
    "100228": "Eye (Ophthalmology)", "100229": "ENT", "100014": "Dental & Oral surgery",
    "100235": "Cardiology", "100236": "Heart surgery", "100244": "Neurosurgery",
    "100008": "Cancer care", "100021": "Cancer care", "100249": "Cancer care",
    "100009": "Mental health", "100019": "Plastic surgery & Burns", "100020": "Trauma & Accident care",
    "100026": "Infectious diseases",
}
# A hospital whose own name or listed specialities state a department is filed under it too.
TEXT_DEPARTMENTS = {
    "Urology": r"\burolog", "Eye (Ophthalmology)": r"\beye\b|\bnetra|ophthalm", "ENT": r"\bent\b",
    "Dental & Oral surgery": r"\bdental", "Orthopaedics": r"\borthop", "Cardiology": r"\bheart\b|\bcardiolog|\bcardiac",
    "Cancer care": r"\bcancer|\boncolog", "Paediatrics": r"\bchildren|p(a)?ediatric", "Mental health": r"psychiatr|\bmental",
    "Neurosurgery": r"\bneurosurg", "Obstetrics & Gynaecology": r"\bmaternity|gyna?ecolog|obstetric",
}
# Small government health centres are registered for almost every package, which does not mean a specialist sits there.
HEALTH_CENTRE = r"\b(u?c\.?h\.?\s?c|u?p\.?h\.?\s?c|primary health|community health|sub[- ]?cent|dispensary|aam aadmi|arogya mandir)\b"
STOP = {"hospital", "hospitals", "pvt", "private", "ltd", "limited", "p", "l", "and", "the", "dr", "a", "unit", "of",
        "research", "centre", "center", "institute", "multispeciality", "multispecialty", "multi", "speciality",
        "specialty", "super", "superspeciality", "superspecialty", "nursing", "home", "llp", "care", "clinic"}


def name_key(name, *places):
    skip = STOP | {w for p in places for w in re.findall(r"[a-z0-9]+", p.lower())}
    return " ".join(sorted(w for w in re.findall(r"[a-z0-9]+", name.lower()) if w not in skip))


def add_pmjay(states, nha_dir, pin_file):
    pins = json.load(open(pin_file, encoding="utf-8"))
    pins = pins.get("pincodes", pins)
    grid = defaultdict(list)
    for pin, v in pins.items():
        grid[int(v[0] * 4), int(v[1] * 4)].append((v[0], v[1], pin))

    def nearest(lat, lon):
        a, b = int(lat * 4), int(lon * 4)
        c = [x for i in (-1, 0, 1) for j in (-1, 0, 1) for x in grid.get((a + i, b + j), [])]
        return min(c, key=lambda x: (x[0] - lat) ** 2 + (x[1] - lon) ** 2)[2] if c else ""

    raw, seen = [], set()
    for f in sorted((Path(nha_dir) / "states").glob("*.json")):
        for x in json.load(open(f, encoding="utf-8")):
            if x[0] not in seen and clean(x[1]):
                seen.add(x[0])
                raw.append(x)
    st_votes, di_votes, row_pin = defaultdict(Counter), defaultdict(Counter), {}
    for x in raw:
        found = [m for m in re.findall(r"(?<!\d)[1-9]\d{5}(?!\d)", x[2] or "") if m in pins]
        pin = found[-1] if found else ""
        place = pin or (nearest(x[5], x[6]) if x[5] is not None and x[6] is not None else "")
        row_pin[x[0]] = pin
        if place:
            st_votes[x[8]][pins[place][3]] += 1
            di_votes[x[8], x[9]][pins[place][2]] += 1
    known = {s.lower().replace("&", "and"): s for s in states}
    state_name = {}
    for code, votes in st_votes.items():
        v = votes.most_common(1)[0][0]
        k = v.lower().replace("&", "and").strip()
        if "delhi" in k:
            state_name[code] = "Delhi"
        elif "dadra" in k or "daman" in k:
            state_name[code] = "Dadra and Nagar Haveli" if "Dadra and Nagar Haveli" in states else v.title()
        else:
            close = get_close_matches(k, list(known), 1, 0.85)
            state_name[code] = known[close[0]] if close else v.title().replace(" And ", " and ")
    print("NHA state codes ->", state_name)
    csv_districts = {s: {h["district"].lower(): h["district"] for h in hs if h.get("district")} for s, hs in states.items()}

    def district_name(sc, dc):
        votes = di_votes.get((sc, dc))
        if not votes:
            return ""
        v = votes.most_common(1)[0][0]
        opts = csv_districts.get(state_name.get(sc), {})
        close = get_close_matches(v.lower(), list(opts), 1, 0.85)
        return opts[close[0]] if close else v.title()

    by_place = defaultdict(list)
    for s, hs in states.items():
        for h in hs:
            k = name_key(h.get("name", ""), h.get("district", ""), s)
            if h.get("pin"):
                by_place[s, "p", h["pin"]].append((k, h))
            if h.get("district"):
                by_place[s, "d", h["district"].lower()].append((k, h))
    matched = added = 0
    new_seen = {}
    for x in raw:
        state = state_name.get(x[8])
        if not state:
            continue
        district, pin = district_name(x[8], x[9]), row_pin[x[0]]
        depts = sorted({DEPARTMENTS[c.strip()] for c in str(x[7] or "").split(",") if c.strip() in DEPARTMENTS})
        typ = {"G": "Government", "P": "Private"}.get(x[4], "")
        phone = clean(str(x[3] or ""))
        name = clean(x[1])
        k = name_key(name, district, state)
        best = None
        if k:
            cands = [(c, 0.9) for c in by_place.get((state, "p", pin), [])] if pin else []
            cands += [(c, 1.0) for c in by_place.get((state, "d", district.lower()), [])]
            for (ck, h), need in cands:
                if h.get("ayushman") or not ck or (h.get("type") and typ and h["type"] != typ):
                    continue
                if ck == k or (need < 1 and SequenceMatcher(None, ck, k).ratio() >= need):
                    best = h
                    break
        twin = new_seen.get((state, k, phone)) if k and phone else None
        if twin is not None:
            twin["departments"] = sorted(set(twin.get("departments", [])) | set(depts))
            continue
        if best is not None:
            h = best
            matched += 1
        else:
            h = {"id": "a" + re.sub(r"[^A-Za-z0-9]", "", x[0]), "name": name, "state": state}
            for key, val in (("district", district), ("pin", pin), ("address", clean(x[2]))):
                if val:
                    h[key] = val
            states.setdefault(state, []).append(h)
            added += 1
            if k and phone:
                new_seen[state, k, phone] = h
        h["ayushman"] = True
        if depts:
            h["departments"] = depts
        if typ and not h.get("type"):
            h["type"] = typ
        if phone:
            h["ayushmanPhone"] = phone
    snapshot = json.load(open(Path(nha_dir) / "meta.json"))["snapshotDate"]
    print(f"PM-JAY: {len(raw)} hospitals (snapshot {snapshot}); {matched} matched to existing entries, {added} added as new")
    return snapshot


def add_extras(states):
    """Hospitals missing from both official lists, added by hand with their source (data/extra_hospitals.json)."""
    extra = json.load(open(Path(__file__).parent / "data" / "extra_hospitals.json", encoding="utf-8"))
    for i, h in enumerate(extra["add"], 1):
        states.setdefault(h["state"], []).append({"id": f"x{i}", **h})
    for u in extra["update"]:
        hits = [h for h in states.get(u["match"]["state"], []) if all(h.get(k) == v for k, v in u["match"].items())]
        for h in hits:
            h.update(u["set"])
        if not hits:
            print("WARNING: no hospital matched", u["match"])


OSM_SKIP = r"\b(vet|veterinary|pashu|animal|pet|pets|pharmacy|medical store|medicals|chemists?|druggists?|sub[- ]?(health )?cent(er|re)|subcent(er|re)|h\.?s\.?c|s\.?c|anganwadi|blood bank|laborator(y|ies)|path lab|diagnostics?)\b"


def add_osm(states, geojson, pin_file):
    """Named hospitals from the OpenStreetMap health facilities export (HDX, hotosm_ind_health_facilities, ODbL),
    added only where no hospital with a matching name is already listed in that district."""
    pins = json.load(open(pin_file, encoding="utf-8"))
    pins = pins.get("pincodes", pins)
    grid = defaultdict(list)
    for v in pins.values():
        grid[int(v[0] * 4), int(v[1] * 4)].append(v)

    def nearest(lat, lon):
        a, b = int(lat * 4), int(lon * 4)
        c = [x for i in (-1, 0, 1) for j in (-1, 0, 1) for x in grid.get((a + i, b + j), [])]
        return min(c, key=lambda x: (x[0] - lat) ** 2 + (x[1] - lon) ** 2) if c else None

    def plain(t):
        t = unicodedata.normalize("NFKD", t or "")
        return "".join(c for c in t if not unicodedata.combining(c))

    def state_key(t):
        return re.sub(r"[^a-z]", "", plain(t).lower().replace("&", "and"))

    known = {state_key(x): x for x in states}

    def state_for(t):
        k = state_key(t)
        if "delhi" in k:
            return known.get("delhi")
        close = get_close_matches(k, list(known), 1, 0.8)
        return known[close[0]] if close else None

    districts = {st: {h["district"].lower(): h["district"] for h in hs if h.get("district")} for st, hs in states.items()}

    def coords(g):
        c = g["coordinates"]
        pts = []
        def walk(x):
            if isinstance(x[0], (int, float)):
                pts.append(x)
            else:
                for y in x:
                    walk(y)
        walk(c)
        return sum(q[1] for q in pts) / len(pts), sum(q[0] for q in pts) / len(pts)

    def keys(name, *places):
        n = plain(name)
        return name_key(n, *places), " ".join(re.findall(r"[a-z0-9]+", n.lower().replace("hospitals", "hospital")))

    listed = defaultdict(list)  # (state, district) -> [(telling words, full name)]
    for st, hs in states.items():
        for h in hs:
            listed[st, h.get("district", "").lower()].append(keys(h.get("name", ""), h.get("district", ""), st))

    def same(a, b):
        if a[1] == b[1]:
            return True
        if not a[0] or not b[0]:
            return False
        if a[0] == b[0]:
            return True
        x, y = set(a[0].split()), set(b[0].split())
        small = min(x, y, key=len)
        if (x <= y or y <= x) and (len(small) >= 2 or len(next(iter(small))) >= 6):
            return True
        return SequenceMatcher(None, a[0], b[0]).ratio() >= 0.86

    feats = json.load(open(geojson, encoding="utf-8"))["features"]
    c = Counter()
    for f in feats:
        p = f["properties"]
        if "hospital" not in (p.get("amenity") or "").split(";") and p.get("healthcare") != "hospital":
            continue
        c["hospital points"] += 1
        name = clean(p.get("name_en") or p.get("name") or "")
        if not re.search(r"[A-Za-z]{3}", plain(name)):
            name = clean(plain(p.get("name_latin") or ""))
        if len(re.findall(r"[A-Za-z]", plain(name))) < 4 or plain(name).lower() in {"hospital", "hospitals", "clinic", "health centre", "government hospital", "govt hospital", "govt. hospital", "private hospital"}:
            c["no usable name"] += 1
            continue
        if re.search(OSM_SKIP, name, re.I):
            c["not a hospital by name"] += 1
            continue
        lat, lon = coords(f["geometry"])
        near = nearest(lat, lon)
        state = state_for(p.get("adm1_name") or "") or (state_for(near[3]) if near else None)
        if not state:
            c["no state"] += 1
            continue
        opts = districts.get(state, {})
        district = ""
        for cand, cut in ((near[2] if near else "", 0.85), (plain(p.get("adm2_name") or ""), 0.85)):
            close = get_close_matches(cand.lower(), list(opts), 1, cut) if cand else []
            if close:
                district = opts[close[0]]
                break
        k = keys(name, district, state)
        near_districts = {district.lower(), ""}
        adm2 = get_close_matches(plain(p.get("adm2_name") or "").lower(), list(opts), 1, 0.85)
        near_districts |= set(adm2)
        if any(same(k, o) for d in near_districts for o in listed.get((state, d), [])):
            c["already listed"] += 1
            continue
        kind, num = p["id"].split("/")
        h = {"id": "o" + kind[0] + num, "name": name, "state": state,
             "source": "OpenStreetMap contributors (openstreetmap.org/" + p["id"] + ", ODbL)"}
        addr = clean(p.get("addr_full") or p.get("addr_city") or "")
        spec = clean((p.get("healthcare_speciality") or "").replace(";", ", ").replace("_", " "))
        op = (p.get("operator_type") or "").lower()
        typ = "Government" if op in {"government", "public"} else "Private" if op == "private" else ""
        for key, val in (("district", district), ("address", addr), ("specialties", spec), ("type", typ)):
            if val:
                h[key] = val
        states[state].append(h)
        listed[state, district.lower()].append(k)
        c["added"] += 1
    print("OpenStreetMap:", dict(c))


INSURER_LISTS = [  # file in data/, id prefix, label shown on the website
    ("cghs_delhi_ncr_hospitals.json", "c", ""),  # CGHS empanelled list: no insurer label
    ("cghs_jabalpur_hospitals.json", "d", ""),
    ("phps_mp_hospitals.json", "m", ""),
    ("cghs_mumbai_hospitals.json", "b", ""),
    ("cghs_nagpur_hospitals.json", "n", ""),
    ("iffco_tokio_hospitals.json", "i", "IFFCO Tokio (March 2022)"),
    ("oriental_hospitals.json", "j", "Oriental Insurance (July 2023)"),
    ("cashless_2025_hospitals.json", "k", "an insurer's list from 2025 (insurer not named)"),
    ("star_health_hospitals.json", "s", "Star Health (December 2020)"),
]


def add_insurer(states, pin_file, file, prefix, label):
    """Hospitals on an insurer's cashless network list."""
    rows = json.load(open(Path(__file__).parent / "data" / file, encoding="utf-8"))
    pins = json.load(open(pin_file, encoding="utf-8"))
    pins = pins.get("pincodes", pins)
    key = lambda t: re.sub(r"[^a-z]", "", t.lower().replace("&", "and"))
    known = {key(x): x for x in states}

    def state_for(t):
        k = key(t or "")
        if "delhi" in k:
            return known.get("delhi")
        close = get_close_matches(k, list(known), 1, 0.8)
        return known[close[0]] if close else None

    districts = {st: {h["district"].lower(): h["district"] for h in hs if h.get("district")} for st, hs in states.items()}
    index = defaultdict(list)
    for st, hs in states.items():
        for h in hs:
            k = name_key(h.get("name", ""), h.get("district", ""), st)
            if h.get("pin"):
                index[st, "p", h["pin"]].append((k, h))
            if h.get("district"):
                index[st, "d", h["district"].lower()].append((k, h))
    c = Counter()
    for i, r in enumerate(rows, 1):
        pin = r.get("pin", "")
        place = pins.get(pin)
        state = state_for(r["state"]) or (state_for(place[3]) if place else None)
        if not state or len(r["name"]) < 4:
            c["skipped"] += 1
            continue
        if place and state_for(place[3]) != state:  # PIN contradicts the state: do not trust the PIN
            pin, place = "", None
        opts = districts.get(state, {})
        district = ""
        for cand in (place[2] if place else "", r["city"]):
            close = get_close_matches(cand.lower(), list(opts), 1, 0.85) if cand else []
            if close:
                district = opts[close[0]]
                break
        k = name_key(r["name"], district, state, r["city"])
        best = None
        full = lambda n: "".join(w for w in re.findall(r"[a-z0-9]+", n.lower()) if w not in {"and", "pvt", "ltd", "private", "limited"})
        cands = [(x, 0.84) for x in index.get((state, "p", pin), [])] if pin else []
        cands += [(x, 0.93) for x in index.get((state, "d", district.lower()), [])] if district else []
        for (ck, h), need in cands:
            ck = name_key(h["name"], district, state, r["city"])
            if full(h["name"]) == full(r["name"]) or ck and k and (ck == k or SequenceMatcher(None, ck, k).ratio() >= need
                             or (need < 0.9 and len(min(ck, k, key=len)) >= 6 and (set(ck.split()) <= set(k.split()) or set(k.split()) <= set(ck.split())))):
                best = h
                break
        if best is not None:
            h = best
            c["matched"] += 1
            # Fill in contact details the existing entry lacks, only when the match is exact or shares the PIN.
            if identity(h) == identity({**h, "name": r["name"]}) or (pin and h.get("pin") == pin):
                street = ", ".join(x for x in (r["address"].strip(" ,"), r["city"]) if x)
                for kk, v in (("address", street), ("pin", pin), ("phone", r.get("phone", "")), ("email", r.get("email", ""))):
                    if v and not h.get(kk) and not (kk == "phone" and (h.get("mobile") or h.get("ayushmanPhone"))):
                        h[kk] = v
        else:
            h = {"id": f"{prefix}{i}", "name": r["name"], "state": state}
            addr = ", ".join(x for x in (r["address"].strip(" ,"), r["city"]) if x)
            for kk, v in (("district", district), ("pin", pin), ("address", addr), ("phone", r.get("phone", "")),
                          ("email", r.get("email", "")), ("specialties", r.get("specialties", ""))):
                if v:
                    h[kk] = v
            states[state].append(h)
            if pin:
                index[state, "p", pin].append((k, h))
            if district:
                index[state, "d", district.lower()].append((k, h))
            c["added"] += 1
        if r.get("scheme"):
            h["schemes"] = sorted(set(h.get("schemes", [])) | {r["scheme"]})
        elif label:
            h["cashless"] = sorted(set(h.get("cashless", [])) | {label})
        else:
            h["cghs"] = {kk: r[kk] for kk in ("nabh", "officer", "officerPhone", "list") if r.get(kk)} or {"nabh": ""}
        if r.get("ppn"):
            h["ppn"] = True
        if r.get("rohini") and not h.get("rohini"):
            h["rohini"] = r["rohini"]
    print(label, len(rows), dict(c))


# ---- one hospital, one entry -------------------------------------------------------------------------------------
FILLER = {"hospital", "hospitals", "hosp", "hospitel", "hospitl", "pvt", "private", "ltd", "limited", "p", "llp", "and", "the", "dr", "a", "an", "unit", "of",
          "research", "reserch", "res", "rc", "centre", "center", "cente", "institute", "multispeciality", "multispecialty", "multi",
          "speciality", "specialty", "specility", "super", "superspeciality", "superspecialty", "india", "co", "m", "s"}
RELIABILITY = "xhacdmbnjikso"  # hand-checked, data.gov.in, NHA, insurer lists, OpenStreetMap


def spelling(word):
    """Fold the usual Indian transliteration variants: Aashish/Ashish, Laxmi/Lakshmi, Shree/Shri."""
    if len(word) <= 3:  # initials such as SHM and SM are different hospitals
        return word
    w = word.replace("x", "ks").replace("ee", "i").replace("oo", "u").replace("w", "v").replace("ph", "f")
    w = re.sub(r"(?<=[bcdgjkpst])h", "", w)
    w = re.sub(r"(.)\1+", r"\1", w)
    return w[:-1] if len(w) > 4 and w.endswith(("a", "s")) else w


def identity(h):
    words = re.findall(r"[a-z0-9]+", h.get("name", "").lower().replace("'", ""))
    whole = [spelling(w) for w in words if w not in {"pvt", "private", "ltd", "limited", "and", "the", "hospitals", "hospital"}]
    core = [w for w in words if w not in FILLER]
    # A name that is only a place or a common word ("Rewa Hospital", "Care Hospital") must match in full.
    places = {w for p in (h.get("district", ""), h["state"]) for w in re.findall(r"[a-z0-9]+", p.lower())}
    common = {"care", "city", "life", "eye", "nursing", "home", "clinic", "general", "civil", "government", "govt", "district", "new"}
    telling = [w for w in core if w not in places and w not in common]
    key = "".join(sorted(map(spelling, core))) if telling else "=" + "".join(whole)
    return key, "".join(re.findall(r"\d+", h.get("name", "")))


def first_word(h):
    for w in re.findall(r"[a-z0-9]+", h.get("name", "").lower().replace("'", "")):
        if w not in FILLER and w not in {"shri", "shree", "sri", "new"}:
            return spelling(w)
    return ""


# Pairs checked by hand (same building, different name in different lists): (entry kept, entry folded into it).
SAME_HOSPITAL = [("aHOSP23P01404", "h15322"), ("aHOSP23P01576", "j2985"), ("n6", "on3259633886")]


# Entries listed under a company name, shown under the name people know. The listed name is kept in "aka".
BETTER_NAMES = {"aHOSP23P25272773": "Apollo JBP Hospital, Jabalpur", "n6": "CARE Hospital, Nagpur", "n7": "Wockhardt Hospital, Nagpur", "j3708": "KIMS-Kingsway Hospitals, Nagpur"}


def merge_checked_pairs(states):
    for hs in states.values():
        for h in hs:
            new = BETTER_NAMES.get(h["id"])
            if new and h["name"] != new:
                h["aka"] = sorted(set(h.get("aka", [])) | {h["name"]})
                h["name"] = new
    for hs in states.values():
        by_id = {h["id"]: h for h in hs}
        for keep, gone in SAME_HOSPITAL:
            best, h = by_id.get(keep), by_id.get(gone)
            if not best or not h:
                continue
            for field, v in h.items():
                if field in ("id", "name", "state", "source", "aka"):
                    continue
                if field in ("departments", "cashless", "schemes"):
                    best[field] = sorted(set(best.get(field, [])) | set(v))
                elif not best.get(field):
                    best[field] = v
            best["aka"] = sorted(set(best.get("aka", [])) | set(h.get("aka", [])) | {h["name"]})
            hs.remove(h)


def merge_duplicates(states):
    """Keep one entry per hospital per town. Two entries are the same when they are in the same district, their names
    agree after folding spelling variants, and their PIN codes do not contradict each other. Looser spelling
    differences are accepted only when both entries have the same PIN code. The most reliable source's name is kept."""
    rank = lambda h: (RELIABILITY.index(h["id"][0]), h.get("name", "").isupper(), -len(h))
    merge_checked_pairs(states)
    removed, log = 0, []
    for state, hs in states.items():
        groups = defaultdict(list)
        for h in hs:
            if h.get("district") or h.get("pin"):
                groups[h.get("district", "").lower() or "pin" + h["pin"]].append(h)
        drop = set()
        for members in groups.values():
            members.sort(key=rank)
            kept, by_key, by_pin = [], defaultdict(list), defaultdict(list)
            for h in members:
                key, digits = identity(h)
                pin, best = h.get("pin", ""), None
                for k in by_key.get((key, digits), []):
                    if pin and k.get("pin") and pin != k["pin"]:
                        continue
                    if h.get("type") and k.get("type") and h["type"] != k["type"]:
                        continue
                    best = k
                    break
                if best is None and pin and len(key) >= 9 and not key.startswith("="):
                    for k in by_pin.get(pin, []):
                        ok, od = identity(k)
                        if od == digits and first_word(k) == first_word(h) and not re.search(HEALTH_CENTRE, h["name"], re.I) \
                                and SequenceMatcher(None, ok, key).ratio() >= 0.92:
                            best = k
                            break
                if best is None:
                    kept.append(h)
                    by_key[key, digits].append(h)
                    if pin:
                        by_pin[pin].append(h)
                    continue
                for field, v in h.items():
                    if field in ("id", "name", "state", "source"):
                        continue
                    if field in ("departments", "cashless", "schemes"):
                        best[field] = sorted(set(best.get(field, [])) | set(v))
                    elif field == "pin" and not best.get("pin"):
                        best["pin"] = v
                        by_pin[v].append(best)
                    elif not best.get(field):
                        best[field] = v
                if h["name"].lower() != best["name"].lower():
                    best["aka"] = sorted(set(best.get("aka", [])) | {h["name"]})
                    log.append(f"{state} | {best.get('district', '')} | {best['name']}  <=  {h['name']}")
                drop.add(id(h))
        states[state] = [h for h in hs if id(h) not in drop]
        removed += len(drop)
    Path("/tmp/osmwork/merged.txt").parent.mkdir(exist_ok=True)
    Path("/tmp/osmwork/merged.txt").write_text("\n".join(log), encoding="utf-8")
    print(f"duplicates merged: {removed}")


def main(src, nha_dir=None, pin_file=None, osm_file=None):
    out = Path(__file__).resolve().parent.parent / "frontend" / "public" / "hdata"
    shutil.rmtree(out, ignore_errors=True)
    (out / "states").mkdir(parents=True)
    with open(src, encoding="utf-8-sig", newline="") as f:
        rows = list(csv.DictReader(f))
    states = defaultdict(list)
    seen, dupes = set(), 0
    for r in rows:
        key = tuple(clean(v).lower() for k, v in r.items() if k != "Sr_No")
        if key in seen:  # identical in every column except the serial number
            dupes += 1
            continue
        seen.add(key)
        state = clean(r["State"])
        state = STATE_FIX.get(state, state)
        pin = re.sub(r"\D", "", r["Pincode"] or "")
        g = lambda k: clean(r.get(k))
        h = {
            "id": "h" + r["Sr_No"].strip(), "name": g("Hospital_Name"), "state": state, "district": g("District"),
            "pin": pin if re.fullmatch(r"[1-9]\d{5}", pin) else "",
            "address": g("Address_Original_First_Line") or g("Location"),
            "type": category(r["Hospital_Category"]), "care": g("Hospital_Care_Type"),
            "system": g("Discipline_Systems_of_Medicine") or g("Ayush"),
            "phone": g("Telephone"), "mobile": g("Mobile_Number"), "emergency": g("Emergency_Num"),
            "ambulance": g("Ambulance_Phone_No"), "bloodbank": g("Bloodbank_Phone_No"),
            "tollfree": g("Tollfree"), "helpline": g("Helpline"),
            "email": g("Hospital_Primary_Email_Id"), "website": website(r["Website"]),
            "specialties": g("Specialties"), "facilities": g("Facilities"),
            "beds": g("Total_Num_Beds"), "established": g("Establised_Year"),
        }
        states[state].append({k: v for k, v in h.items() if v})
    snapshot = add_pmjay(states, nha_dir, pin_file) if nha_dir else ""
    add_extras(states)
    if pin_file:
        for spec in INSURER_LISTS:
            add_insurer(states, pin_file, *spec)
    if osm_file:
        add_osm(states, osm_file, pin_file)
    merge_duplicates(states)
    deps = sorted(set(DEPARTMENTS.values()))
    for hs in states.values():
        for h in hs:
            found = set(h.pop("departments", []))
            if re.search(HEALTH_CENTRE, h.get("name", ""), re.I):
                found = set()
            text = (h.get("name", "") + " " + h.get("specialties", "")).lower()
            found |= {d for d, pat in TEXT_DEPARTMENTS.items() if re.search(pat, text)}
            if found:
                h["departments"] = sorted(found)
    index = {"states": [], "departments": deps, "pmjaySnapshot": snapshot, "rows": []}
    for si, state in enumerate(sorted(states)):
        slug = re.sub(r"[^a-z]+", "-", state.lower()).strip("-")
        hs = states[state]
        index["states"].append({"name": state, "slug": slug, "count": len(hs)})
        (out / "states" / f"{slug}.json").write_text(json.dumps(hs, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
        for h in hs:
            index["rows"].append([h["id"], h.get("name", ""), si, h.get("district", ""), h.get("pin", ""),
                                  h.get("type", ""), h.get("system", ""), " ".join([h.get("specialties", "")[:220], *h.get("aka", [])]).strip(),
                                  1 if h.get("ayushman") else 0, [deps.index(d) for d in h.get("departments", [])], 1 if h.get("cashless") else 0, 1 if "cghs" in h else 0])
    (out / "index.json").write_text(json.dumps(index, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"{len(rows)} rows read, {dupes} exact duplicates removed, {len(index['rows'])} hospitals written, {len(states)} states/UTs")
    mp = Counter(h.get("district", "") for h in states.get("Madhya Pradesh", []))
    print("Madhya Pradesh:", sum(mp.values()), mp.most_common(12))
    for s in index["states"]:
        print(f"  {s['name']}: {s['count']}")


if __name__ == "__main__":
    main(*sys.argv[1:5])
