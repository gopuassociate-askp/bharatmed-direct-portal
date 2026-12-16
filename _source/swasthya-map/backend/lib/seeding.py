"""Deterministic builder for the sample hospital/doctor directory (see data/catalog.py)."""

import hashlib
import random
import re

from pymongo import ReplaceOne

from data.catalog import (CITIES, EQUIPMENT, FACILITIES, FIRST_NAMES, FOCUS, FOCUS_EQUIPMENT, HOSPITALS, LAST_NAMES,
                          PROCEDURES, QUALIFICATIONS, QUALIFICATIONS_BY_SPECIALTY, SUPER_SPECIALTIES)
from lib.db import db

TYPE_FACTOR = {"Government": (0.08, 0.3), "Trust": (0.55, 0.8), "Private": (0.9, 1.45)}
METRO = {"New Delhi", "Gurugram", "Mumbai", "Bengaluru", "Chennai", "Hyderabad", "Kolkata", "Pune"}


def _slug(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")


def _rng(key: str) -> random.Random:
    return random.Random(int(hashlib.md5(key.encode()).hexdigest()[:8], 16))


def _phone(r: random.Random, std: str) -> str:
    digits = 10 - len(std.lstrip("0"))
    return f"+91 {std.lstrip('0')}-{r.randint(10 ** (digits - 1), 10 ** digits - 1)}"


def build() -> tuple[list[dict], list[dict]]:
    hospitals, doctors = [], []
    for name, htype, city, pincode, area, website, focus, extras in HOSPITALS:
        state, std = CITIES[city]
        r = _rng(name)
        hid = _slug(f"{name}-{city}")[:60]
        general, supers = FOCUS[focus]
        supers = sorted(set(supers) | set(extras))
        all_specs = set(general) | set(supers)
        if focus == "apex" or "Organ Transplant" in supers:
            all_specs.add("Organ Transplant")
        is_apex = focus == "apex"
        lo, hi = TYPE_FACTOR[htype]
        factor = r.uniform(lo, hi) * (1.1 if city in METRO and htype != "Government" else 1.0)
        rates = []
        for pid, pname, cat, base, spec in PROCEDURES:
            if spec not in all_specs:
                continue
            price = int(round(base * factor * r.uniform(0.9, 1.1), -2))
            price = max(price, 100 if htype == "Government" else 500)
            rates.append({
                "procedure_id": pid, "procedure": pname, "category": cat, "price": price,
                "price_min": int(round(price * 0.85, -2)), "price_max": int(round(price * 1.25, -2)),
                "pmjay_covered": htype == "Government" or r.random() < 0.4,
            })
        ayushman = htype == "Government" or r.random() < 0.55
        facilities = [f for f in FACILITIES if r.random() < (0.85 if is_apex else 0.6)]
        for must in ("24x7 Emergency", "ICU", "Pharmacy"):
            if must not in facilities:
                facilities.insert(0, must)
        if ayushman and "Ayushman Bharat PM-JAY" not in facilities:
            facilities.append("Ayushman Bharat PM-JAY")
        if "Organ Transplant" in all_specs and "Organ Retrieval Centre" not in facilities:
            facilities.append("Organ Retrieval Centre")
        eq_pool = EQUIPMENT[:] if is_apex else EQUIPMENT[1:13]
        equipment = sorted(e for e in eq_pool if r.random() < (0.6 if is_apex else 0.4))
        if focus == "onco":
            equipment = sorted(set(equipment) | {"PET-CT", "TrueBeam / Halcyon LINAC", "CyberKnife"})
        if focus == "neuro":
            equipment = sorted(set(equipment) | {"Gamma Knife", "Intraoperative MRI", "3 Tesla MRI"})
        if focus == "cardio":
            equipment = sorted(set(equipment) | {"Cath Lab (Bi-plane)", "ECMO", "Hybrid Operating Theatre"})
        if focus in FOCUS_EQUIPMENT:
            equipment = sorted(set(FOCUS_EQUIPMENT[focus]) | ({"3 Tesla MRI"} if focus == "mental" else set()))
        if name.startswith(("Apollo Hospitals, Greams", "Apollo Proton", "Tata Memorial ACTREC")):
            equipment = sorted(set(equipment) | {"Proton Beam Therapy"})
        accreditations = []
        if htype != "Government" and r.random() < 0.85:
            accreditations.append("NABH")
        if htype == "Private" and is_apex and r.random() < 0.6:
            accreditations.append("JCI")
        if r.random() < 0.7:
            accreditations.append("NABL")
        domain = website.split("//")[-1].replace("www.", "") if website else f"{_slug(name)[:20]}.in"
        h = {
            "id": hid, "name": name, "type": htype, "city": city, "state": state, "pincode": pincode,
            "address": f"{area}, {city}, {state} - {pincode}",
            "phone": _phone(r, std), "helpdesk": _phone(r, std), "emergency": _phone(r, std),
            "email": f"helpdesk@{domain}", "website": website,
            "rating": round(r.uniform(3.8, 4.7) if htype == "Government" else r.uniform(4.0, 4.9), 1),
            "reviews_count": r.randint(400, 9000),
            "beds": r.randint(1200, 3000) if (is_apex and htype == "Government") else r.randint(200, 1200),
            "icu_beds": r.randint(40, 300), "established": r.randint(1890, 2018),
            "accreditations": accreditations, "ayushman": ayushman,
            "specialties": sorted(s for s in all_specs if s not in SUPER_SPECIALTIES),
            "super_specialties": sorted(s for s in all_specs if s in SUPER_SPECIALTIES),
            "facilities": facilities, "equipment": equipment, "procedure_rates": rates,
            "transplant_authorized": "Organ Transplant" in all_specs,
            "doctor_count": 0,
        }
        n_docs = r.randint(9, 12) if is_apex else r.randint(5, 8)
        spec_pool = h["super_specialties"] + h["specialties"]
        for i in range(n_docs):
            spec = spec_pool[i % len(spec_pool)] if i < len(spec_pool) else r.choice(spec_pool)
            is_super = spec in SUPER_SPECIALTIES
            dname = f"Dr. {r.choice(FIRST_NAMES)} {r.choice(LAST_NAMES)}"
            is_govt = htype == "Government"
            clinic = None
            if is_govt:
                clinic = {
                    "name": f"{dname.replace('Dr. ', '')} {spec.split(' ')[0]} Clinic",
                    "address": f"{r.randint(1, 250)}, {r.choice(['Main Road', 'Civil Lines', 'Model Town', 'MG Road', 'Station Road', 'Sector ' + str(r.randint(2, 60))])}, {city}",
                    "phone": _phone(r, std),
                    "timings": f"Mon-Sat {r.choice(['5:00', '5:30', '6:00', '6:30'])} PM - {r.choice(['8:00', '8:30', '9:00'])} PM",
                }
            doctors.append({
                "id": f"{hid[:40]}-dr-{i + 1}", "name": dname, "hospital_id": hid, "hospital_name": name,
                "hospital_type": htype, "city": city, "state": state, "specialty": spec,
                "is_super_specialist": is_super,
                "qualification": r.choice(QUALIFICATIONS_BY_SPECIALTY.get(spec) or QUALIFICATIONS["super" if is_super else "general"]),
                "experience_years": r.randint(6, 35),
                "phone": f"{h['phone']} (Ext. {r.randint(1000, 9999)})",
                "opd_timings": f"{r.choice(['Mon, Wed, Fri', 'Tue, Thu, Sat', 'Mon-Fri', 'Mon-Sat'])} {r.choice(['9:00 AM - 1:00 PM', '10:00 AM - 2:00 PM', '2:00 PM - 5:00 PM'])}",
                "consultation_fee": 0 if is_govt else r.choice([800, 1000, 1200, 1500, 2000]),
                "is_government": is_govt, "private_clinic": clinic,
                "rating": round(r.uniform(4.0, 4.9), 1),
            })
        h["doctor_count"] = n_docs
        # Never publish generated numbers against real hospitals: someone might dial one in an emergency.
        h["phone"] = h["helpdesk"] = "see official website"
        h["emergency"] = "112 / 108"
        h["email"] = ""
        for d in doctors[-n_docs:]:
            d["phone"] = "not verified"
            if d["private_clinic"]:
                d["private_clinic"]["phone"] = "not verified"
        hospitals.append(h)
    return hospitals, doctors


async def seed(force: bool = False) -> int:
    """Idempotent upsert of the sample directory by id (never deletes). Runs at every startup."""
    hospitals, doctors = build()
    await db.hospitals.bulk_write([ReplaceOne({"id": h["id"]}, h, upsert=True) for h in hospitals])
    await db.doctors.bulk_write([ReplaceOne({"id": d["id"]}, d, upsert=True) for d in doctors])
    if force:
        await db.doctors.delete_many({"id": {"$nin": [d["id"] for d in doctors]},
                                      "hospital_id": {"$in": [h["id"] for h in hospitals]}})
    return len(hospitals)
