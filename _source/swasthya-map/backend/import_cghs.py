"""Build frontend/public/rates/cghs.json from the official CGHS rate list PDF (O.M. dated 03.10.2025).

    python import_cghs.py "CGHS rate list 2025.pdf"

Needs pdfplumber. Stops without writing anything if the three city tiers do not line up.
"""
import json
import re
import sys
from pathlib import Path

import pdfplumber

TIERS = [("X", "Tier I (X"), ("Y", "Tier II (Y"), ("Z", "Tier III (Z")]
CODE = re.compile(r"^[A-Z]{2,4}\s?\d{2,4}[A-Za-z]?$")


def clean(s):
    return " ".join((s or "").split())


def money(s):
    s = clean(s).replace(",", "").replace(" ", "")
    return int(s) if s.isdigit() else (clean(s) or None)


def main(src, out):
    rows, odd, tier = {"X": [], "Y": [], "Z": []}, [], None
    with pdfplumber.open(src) as pdf:
        for no, page in enumerate(pdf.pages, 1):
            text = " ".join((page.extract_text() or "").split())
            for key, label in TIERS:
                if f"CGHS rates for {label}" in text:
                    tier = key
            for table in page.extract_tables():
                for r in table:
                    cells = [c for c in r if c is not None]
                    if len(cells) == 7 and clean(cells[0]).rstrip(".").isdigit() and tier:
                        sr, code, name, a, b, c, spec = cells
                        rows[tier].append({"sr": int(clean(sr).rstrip(".")), "code": clean(code), "name": clean(name),
                                           "r": [money(a), money(b), money(c)], "spec": clean(spec), "page": no})
                    elif any(CODE.match(clean(x)) for x in cells):
                        odd.append((no, cells))
            page.flush_cache()
    x, y, z = rows["X"], rows["Y"], rows["Z"]
    if odd or not x or not len(x) == len(y) == len(z):
        sys.exit(f"Tables did not read cleanly: {[len(x), len(y), len(z)]} rows, {len(odd)} odd rows")
    data = []
    for a, b, c in zip(x, y, z):
        if not a["code"] == b["code"] == c["code"]:
            sys.exit(f"Codes differ between tiers: {a} / {b} / {c}")
        if not all(isinstance(v, int) for t in (a, b, c) for v in t["r"]):
            sys.exit(f"A rate is not a number: {a['code']}")
        for hi, t2, t3 in zip(a["r"], b["r"], c["r"]):
            for low, f in ((t2, 0.9), (t3, 0.8)):
                if hi != low and abs(low / hi - f) > 0.02:
                    sys.exit(f"Tier ratio is wrong for {a['code']}")
        data.append([a["code"], b["name"] or a["name"], a["spec"], a["r"], b["r"], c["r"]])
    Path(out).parent.mkdir(parents=True, exist_ok=True)
    Path(out).write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(len(data), "rates written to", out)


if __name__ == "__main__":
    main(sys.argv[1], Path(__file__).resolve().parent.parent / "frontend" / "public" / "rates" / "cghs.json")
