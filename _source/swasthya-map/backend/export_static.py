"""Write the sample directory to the frontend for the GitHub Pages build: python export_static.py"""
import json
from pathlib import Path

from data.catalog import EQUIPMENT, FACILITIES, PROCEDURES, SPECIALTIES, SUPER_SPECIALTIES
from lib.seeding import build
from routers.assistant import ALIASES

hs, ds = build()
hs = list({h["id"]: h for h in hs}.values())
ds = list({d["id"]: d for d in ds}.values())
states = {}
for h in hs:
    states.setdefault(h["state"], set()).add(h["city"])
meta = {
    "states": [{"state": s, "cities": sorted(c)} for s, c in sorted(states.items())],
    "specialties": SPECIALTIES, "super_specialties": SUPER_SPECIALTIES,
    "procedures": [{"id": p[0], "name": p[1], "category": p[2], "base_price": p[3], "specialty": p[4]} for p in PROCEDURES],
    "facilities": FACILITIES, "equipment": EQUIPMENT,
    "stats": {"hospitals": len(hs), "doctors": len(ds), "cities": len({h["city"] for h in hs}), "states": len(states),
              "government": sum(h["type"] == "Government" for h in hs), "private": sum(h["type"] != "Government" for h in hs)},
}
out = Path(__file__).parent.parent / "frontend" / "src" / "data" / "directory.json"
out.parent.mkdir(exist_ok=True)
out.write_text(json.dumps({"meta": meta, "hospitals": hs, "doctors": ds, "aliases": ALIASES}, ensure_ascii=False, separators=(",", ":")))
print(f"{len(hs)} hospitals, {len(ds)} doctors -> {out}")
