"""Turn IFFCO Tokio's network hospital list (PDF, March 2022) into data/iffco_tokio_hospitals.json.

    python import_iffco.py list.pdf

The PDF is a spreadsheet printed in three column groups of equal page count (names, addresses, phones),
so page k of each group holds the same rows. Needs pdfplumber.
"""
import json
import re
import sys
from pathlib import Path

import pdfplumber

out = []
with pdfplumber.open(sys.argv[1]) as pdf:
    third = len(pdf.pages) // 3

    def rows(i):
        page = pdf.pages[i]
        r = [[re.sub(r"\s+", " ", c or "").strip() for c in row] for t in page.extract_tables() for row in t]
        page.flush_cache()
        return r[1:] if i % third == 0 and i // third < 3 and i in (0, third, 2 * third) else r

    for k in range(third):
        a, b, c = rows(k), rows(k + third), rows(k + 2 * third)
        if not len(a) == len(b) == len(c):
            sys.exit(f"row counts differ on page {k + 1}: {len(a)} {len(b)} {len(c)}")
        for x, y, z in zip(a, b, c):
            if int(x[0]) != len(out) + 1:
                sys.exit(f"serial numbers break at {x}")
            h = {"name": x[1].replace("*", "").strip(), "address": y[0], "city": y[1], "state": y[3]}
            if re.fullmatch(r"\d{13}", x[3]):
                h["rohini"] = x[3]
            if re.fullmatch(r"[1-9]\d{5}", y[2]):
                h["pin"] = y[2]
            tel, std = z[0], y[5]
            first = re.split(r"[,/&]", tel)[0].replace(" ", "").replace("-", "")
            if re.fullmatch(r"[6-9]\d{9}", first):
                h["phone"] = first
            elif re.fullmatch(r"0?\d{2,5}", std) and re.fullmatch(r"[2-8]\d{5,7}", first) and 9 <= len(std.lstrip("0") + first) <= 11:
                h["phone"] = "0" + std.lstrip("0") + "-" + first
            out.append(h)
path = Path(__file__).parent / "data" / "iffco_tokio_hospitals.json"
path.write_text(json.dumps(out, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
print(len(out), "hospitals;", {k: sum(k in h for h in out) for k in ("rohini", "pin", "phone")})
