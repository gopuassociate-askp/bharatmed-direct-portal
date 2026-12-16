"""Turn two more insurer network hospital lists (PDF) into JSON under data/.

    python import_insurers.py oriental.pdf list2025.pdf

oriental.pdf: MDIndia TPA "PAN India Empanelled Hospital List - OIC", 01-07-2023. A spreadsheet printed in
three column groups of equal page count, so page k of each group holds the same rows.
list2025.pdf: a cashless hospital list from 2025 (no insurer named), printed as comma-separated text.
Needs pdfplumber.
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

import pdfplumber

sq = lambda t: re.sub(r"\s+", " ", t or "").strip(" ,")
out_dir = Path(__file__).parent / "data"


def save(name, rows):
    (out_dir / name).write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(name, len(rows), {k: sum(bool(h.get(k)) for h in rows) for k in ("state", "city", "pin", "phone", "ppn")})


out = []
with pdfplumber.open(sys.argv[1]) as pdf:
    third = len(pdf.pages) // 3

    def rows(i):
        page = pdf.pages[i]
        r = [[sq(c) for c in row] for t in page.extract_tables() for row in t]
        page.flush_cache()
        return [x for x in r if x[0] not in ("Sr. No.", "State", "PPNCITY")]

    for k in range(third):
        a, b, c = rows(k), rows(k + third), rows(k + 2 * third)
        if not len(a) == len(b) == len(c):
            sys.exit(f"row counts differ on page {k + 1}: {len(a)} {len(b)} {len(c)}")
        for x, y in zip(a, b):
            if int(x[0]) != len(out) + 1:
                sys.exit(f"serial numbers break at {x}")
            h = {"name": x[1], "address": y[1] or x[2], "city": x[3], "state": y[0], "status": y[2]}
            if y[3].lower() == "in ppn":
                h["ppn"] = True
            out.append(h)
print("Oriental status values:", Counter(h["status"] for h in out).most_common(8))
save("oriental_hospitals.json", [{k: v for k, v in h.items() if k != "status"} for h in out if re.search(r"(?<!de)(?<!de-)(?<!de )empanelled$", h["status"], re.I)])

with pdfplumber.open(sys.argv[2]) as pdf:
    lines = [l for p in pdf.pages for l in (p.extract_text() or "").split("\n")]
done = lambda r: "@" in r and re.search(r",\s*[1-9]\d{5}\s*,", r)
recs, cur = [], ""
for line in lines[1:]:
    if done(cur) and "," in line:
        recs.append(cur)
        cur = line
    else:
        cur = (cur + " " + line).strip()
recs.append(cur)
out, bad = [], 0
for r in recs:
    r = re.sub(r"^\s*\d+\s*,", "", r)
    pins = list(re.finditer(r",\s*([1-9]\d{5})\s*,", r))
    f = r[:pins[-1].start()].split(",") if pins else []
    if len(f) < 4 or r.count("@") > 1:
        bad += 1
        continue
    h = {"name": sq(f[0]), "address": sq(", ".join(f[1:-2])), "state": sq(f[-2]), "city": sq(f[-1]), "pin": pins[-1].group(1)}
    rest = r[pins[-1].end():]
    mail = re.search(r"[A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.(?:com|co\.in|in|org|net)\b", re.sub(r"\s+", "", rest.split(",")[-1]), re.I)
    if mail:
        h["email"] = mail.group(0).lower()
    tel = re.split(r"[,/]", rest)[0].replace(" ", "")
    if re.fullmatch(r"[6-9]\d{9}", tel) and len(set(tel)) > 2:
        h["phone"] = tel
    elif re.fullmatch(r"0\d{2,4}-?\d{6,8}", tel):
        h["phone"] = tel
    out.append(h)
print("2025 list: unreadable rows skipped:", bad)
save("cashless_2025_hospitals.json", out)
