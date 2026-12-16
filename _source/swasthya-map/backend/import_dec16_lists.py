"""Read three hospital lists (PDF) into JSON under data/.

    python import_dec16_lists.py star_health_2020.pdf cghs_nagpur_2021-01-15.pdf cghs_mumbai_2025-02-13.pdf

The Star Health PDF is a spreadsheet printed in three runs of pages (names, addresses, city/state/PIN/phone),
so a row is put back together from the same page position in each run. Needs pdfplumber.
"""
import json
import re
import sys
from collections import defaultdict
from pathlib import Path

import pdfplumber

sq = lambda t: re.sub(r"\s+", " ", t or "").strip(" ,.-")
NOT_HOSPITAL = re.compile(r"diagnos|\blabs?\b|laborator|\bscans?\b|\bMRI\b|imaging|patholog|pharma|medicals?$|blood bank|thyrocare|metropolis health|micro care diag|meesha healthcare|amrish mehta|plus care|ashok dhoble clinic", re.I)


def save(name, rows):
    (Path(__file__).parent / "data" / name).write_text(json.dumps(rows, ensure_ascii=False, indent=0), encoding="utf-8")
    print(name, len(rows), {k: sum(bool(h.get(k)) for h in rows) for k in ("address", "city", "phone", "pin", "officer", "officerPhone", "nabh")})


def star(path):
    out = []
    with pdfplumber.open(path) as pdf:
        n = len(pdf.pages) // 3
        assert n * 3 == len(pdf.pages)

        def rows(i):
            r = defaultdict(list)
            for w in pdf.pages[i].extract_words(keep_blank_chars=True, x_tolerance=1.5):
                if w["top"] > 56 or (w["top"] > 50 and w["text"] not in ("Hospital Name", "Address", "City", "State", "Pincode", "STD", "Contact No", "Locate")):
                    r[round((w["top"] - 56.9) / 15)].append(w)
            pdf.pages[i].flush_cache()
            return r

        for p in range(n):
            names, addrs, rest = rows(p), rows(p + n), rows(p + 2 * n)
            for k, ws in sorted(names.items()):
                c = {"city": "", "state": "", "pin": "", "std": "", "tel": ""}
                for w in rest.get(k, []):
                    x = w["x0"]
                    key = "city" if x < 165 else "state" if x < 265 else "pin" if x < 315 else "std" if w["x1"] <= 358.5 else "tel"
                    c[key] += w["text"]
                name = sq(" ".join(w["text"] for w in ws))
                if len(name) < 4 or NOT_HOSPITAL.search(name):
                    continue
                h = {"name": name, "address": sq(" ".join(w["text"] for w in addrs.get(k, []))), "city": sq(c["city"]),
                     "state": "" if c["state"].strip() == "Andhra Pradesh" else sq(c["state"])}
                if re.fullmatch(r"[1-8]\d{5}", c["pin"].strip()):
                    h["pin"] = c["pin"].strip()
                std = c["std"].strip()
                num = re.match(r"\s*(\d{6,8})(?!\d)", c["tel"].replace("Locate", " "))
                if std.isdigit() and num and len(std + num.group(1)) == 10:
                    h["phone"] = f"0{std}-{num.group(1)}"
                out.append(h)
    save("star_health_hospitals.json", out)


def table_rows(path):
    with pdfplumber.open(path) as pdf:
        for p in pdf.pages:
            for t in p.extract_tables():
                for row in t:
                    if row and re.fullmatch(r"\d{1,3}", sq(row[0])):
                        yield [c or "" for c in row]


def phone_in(text):
    m = re.search(r"(?<!\d)(0\d{2,4})\)?\s*[-–]?\s*(\d{6,8})(?!\d)", text)
    if m and len(m.group(1) + m.group(2)) == 11:
        return f"{m.group(1)}-{m.group(2)}"
    m = re.search(r"(?<!\d)0?([6-9]\d{9})(?!\d)", text)
    return m.group(1) if m else ""


def nagpur(path):
    out, seen = [], set()
    for r in table_rows(path):
        if len(r) < 7:
            continue
        if "\n" in r[1] and len(r[2].strip()) < 5:
            continue
        name, addr = sq(r[1]), sq(r[2])
        for split in ("Opp Ramakrishna", "Plot No 123", "5, Abhyankar", "218,North", "Central Bazar Road, Ramdaspeth, Nagpur-440010. Phone"):
            if split in name:
                name, addr = sq(name.split(split)[0]), sq(split + name.split(split, 1)[1] + " " + addr)
        blob = name + " " + " ".join(r)
        if not name or NOT_HOSPITAL.search(name) or re.search(r"suspended|de ?empanel|NABL Accredited", name, re.I):
            continue
        name = sq(re.sub(r"\(Eye Unit\)|info@\S+|, Nagpur$", "", name))
        key = re.sub(r"[^a-z]", "", name.lower())[:22]
        if key in seen:
            continue
        seen.add(key)
        raipur = "Raipur" in addr
        h = {"name": name, "address": sq(re.split(r"\bTel(?!e)|\bPh\b|\bPh[.-]|\bPhone|\bContact|\bEmail|(?<!\d)0712|(?<!\d)0771|\S+@", addr, flags=re.I)[0]),
             "city": "Raipur" if raipur else "Nagpur", "state": "Chhattisgarh" if raipur else "Maharashtra", "list": "Nagpur list of 15 January 2021"}
        pin = re.search(r"(?<!\d)4[49]\d{4}(?!\d)", addr)
        if pin:
            h["pin"] = pin.group(0)
        if phone_in(addr):
            h["phone"] = phone_in(addr)
        mail = re.search(r"[\w.]+@[\w.]+\.\w+", addr)
        if mail:
            h["email"] = mail.group(0)
        off = sq(r[3])
        mob = re.search(r"(?<!\d)0?([6-9]\d{9})(?!\d)", off)
        if mob:
            h["officerPhone"] = mob.group(1)
            who = sq(re.sub(r"^.*?Name.*?(?:Officers?|PRO|Relations):-|\b0712[-\d ,]*|\bMobile.*", "", off[:mob.start()], flags=re.I)).strip(" –-:&")
            if 3 < len(who) < 50:
                h["officer"] = who
        if r[4].strip():
            h["nabh"] = "Status in the list: " + sq(r[4])[:120]
        if r[5].strip():
            h["specialties"] = sq(r[5])[:400]
        out.append(h)
    save("cghs_nagpur_hospitals.json", out)


def mumbai(path):
    out = []
    cities = ["Navi Mumbai", "Nashik", "Thane", "Kalyan", "Dombivali", "Dombivli", "Ulhasnagar", "Ambernath", "Badlapur", "Panvel", "Bhayandar", "Bhayander", "Virar", "Nalasopara", "Panjim", "Margao", "Mumbai"]
    for r in table_rows(path):
        if len(r) < 4:
            continue
        name, addr = sq(r[1]), sq(r[2].replace("â��", "-"))
        fac = sq(r[4]) if len(r) > 4 else ""
        if len(name) < 4 or NOT_HOSPITAL.search(name) or re.search(r"^lab|diagnos", fac, re.I) or "NABL" in r[3].upper():
            continue
        if name.isupper():
            name = name.title()
        goa = re.search(r"\bGoa\b", addr, re.I)
        found = [(m.start(), c) for c in cities for m in re.finditer(c, addr, re.I)]
        city = max(found)[1] if found else "Mumbai"
        h = {"name": name, "address": sq(re.split(r"(?<!\d)0\d{2,3}\s*-\s*\d{6}|\bMob|\bcontact|\bemail|(?<!\d)[6-9]\d{9}(?!\d)", addr, flags=re.I)[0]),
             "city": city, "state": "Goa" if goa else "Maharashtra", "list": "Mumbai list of 13 February 2025"}
        pin = re.search(r"(?<!\d)4[0-2]\d\s?\d{3}(?!\d)", addr)
        if pin:
            h["pin"] = pin.group(0).replace(" ", "")
        if phone_in(addr):
            h["phone"] = phone_in(addr)
        if r[3].strip():
            h["nabh"] = "Status in the list: " + sq(r[3])
        if fac:
            h["specialties"] = fac[:400]
        out.append(h)
    save("cghs_mumbai_hospitals.json", out)


if __name__ == "__main__":
    star(sys.argv[1])
    nagpur(sys.argv[2])
    mumbai(sys.argv[3])
