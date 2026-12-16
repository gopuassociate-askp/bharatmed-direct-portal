"""Read two Madhya Pradesh empanelment lists (PDF tables) into JSON under data/.

    python import_mp_lists.py cghs_jabalpur_2024-08-05.pdf phps_bhopal_2025-02-21.pdf

Hospital names are given here by hand, in list order, because the PDFs print them broken or run into the address.
Addresses, phones, nodal officers, NABH status and dates are read from the tables. Needs pdfplumber.
"""
import json
import re
import sys
from pathlib import Path

import pdfplumber

sq = lambda t: re.sub(r"\s+", " ", t or "").strip(" ,.-")


def tables(path):
    with pdfplumber.open(path) as pdf:
        return [[sq(c) for c in row] for p in pdf.pages for t in p.extract_tables() for row in t]


def landline(text):
    m = re.search(r"0761\s*-?\s*(\d{7})|(?<!\d)([24]\d{6})(?!\d)", text)
    if m:
        return "0761-" + (m.group(1) or m.group(2))
    m = re.search(r"(?<!\d)0?([6-9]\d{9})(?!\d)", text)
    return m.group(1) if m else ""


# Rows that the PDF splits across a page break, completed by hand from the same PDF.
SPLIT_ROWS = {
    "Chhavi Eye Hospital": {"address": "2567, Near Telecom Factory Gate No.2, Madan Mahal Station Road, Wright Town, Jabalpur", "phone": "0761-2414227", "officer": "Shri Maninde Yadav", "officerPhone": "7024711411"},
    "Metrocity Multispeciality Hospital": {"address": "C-21, Padmanabh Nagar, Near Prabhat Square, Bhopal, Madhya Pradesh 462023", "pin": "462023", "phone": "0755-3511234"},
    "Cancer Hospital and Research Institute": {"address": "Cancer Hill, Mandre Ki Mata, Near Aamkho Bus Stand, Lashkar, Gwalior (M.P.) 474001", "pin": "474001", "phone": "0751-2336502"},
}


def save(name, rows):
    for h in rows:
        h.update(SPLIT_ROWS.get(h["name"], {}))
    (Path(__file__).parent / "data" / name).write_text(json.dumps(rows, ensure_ascii=False, indent=0), encoding="utf-8")
    print(name, len(rows), {k: sum(bool(h.get(k)) for h in rows) for k in ("address", "phone", "pin", "officer", "officerPhone", "nabh")})


J = """Aditya Superspeciality Hospital and Trauma Centre|Ajay Bhandari Associates LLP|Anant Nursing Home Pvt Ltd|Aashish Hospital|Baderia Metroprime multispeciality hospital|Best Super Speciality Hospital|Bombay Hospital and Research Center|City Hospital and Research Centre|Dr. C.R. Bhandari Memorial Hospital|Dube Surgical And Dental Hospital - Jabalpur|ER. H N NEMA MEMORIAL SUPER SPECIALITY HEART AND CRITICAL CARE HOSPITAL|GALAXY SUPER SPECIALITY HOSPITAL JABALPUR|Infinity Heart Institute A Unit Of IHRC Jabalpur|Jabalpur Hospital Research Centre|Kothari Hospital|Laxmi Narayan Hospital|LIFE MEDICITY HOSPITAL|Mahakoshal Hospital|Marble City Hospital And Research Centre|National Hospital|NAIK MULTISPECIALITY HOSPITAL A UNIT OF NAIK NURSING HOME|Pandey Hospital Pvt Ltd|Sanjeevan Hospital and Research Centre|Seth Mannulal Jagannathdas Trust Hospital|SHALBY HOSPITAL|Swastik Multispeciality Hospital And Research Centre|Triveni health care|ASG Eye Hospital|Batalia Eye Hospital|Chhavi Eye Hospital|CHITRAKOOT NETRA CHIKITSALAYA AND LASER EYE SURGERY|Hussain Eye Care Centre|JANJYOTI SUPER SPECIALITY EYE HOSPITAL|Sai shiva Netralaya|Vimal Eye Hospital|Vision Eye Care Hospital|#|#|#|Adhunik Dental Clinic|Aditya Dental Clinic|Dental House|Dental Square|Deshmukh Dental Clinic|Healthy Smile Dental Clinic and Orthodontic Centre|Sanil Multispeciality Dental Clinic|Shubham Dental Clinic|Trivedi Dental Clinic|Vaishali Dental Care""".split("|")
rows = [r for r in tables(sys.argv[1]) if len(r) >= 5 and re.fullmatch(r"\d{1,2}[ .]*", r[0])]
if len(rows) != len(J):
    sys.exit(f"Jabalpur: expected {len(J)} rows, found {len(rows)}: {[r[:2] for r in rows]}")
out = []
for name, r in zip(J, rows):
    if name == "#":  # MRI / CT scan centres, not hospitals
        continue
    addr = sq(re.split(r"\bTel(?!e)|\bContact|(?<!\d)0761|(?<!\d)\d{7,}", re.sub(r"^Address\s*-\s*", "", r[2]))[0])
    h = {"name": name, "address": addr, "city": "Jabalpur", "state": "Madhya Pradesh", "list": "Jabalpur list of 5 August 2024"}
    pin = re.search(r"(?<!\d)48\d{4}(?!\d)", r[2])
    if pin:
        h["pin"] = pin.group(0)
    if landline(r[2]):
        h["phone"] = landline(r[2])
    mob = re.search(r"(?<!\d)0?([6-9]\d{9})(?!\d)", r[3])
    if mob:
        h["officerPhone"] = mob.group(1)
        who = re.split(r"\d{6,}", r[3][:mob.start()])[-1]
        who = sq(re.sub(r"^\s*(?:1\.|I\s*-|2)\s*|\bMob\b.*", "", who)).strip(" –-")
        if 3 < len(who) < 50:
            h["officer"] = who
    nabh = r[4].replace("Recommende d", "Recommended").replace("recommend ed", "recommended").replace("Recommend ed", "Recommended").replace("recomme nded", "recommended").replace("RECOMMEND ED", "recommended")
    if nabh:
        h["nabh"] = "Status in the list: " + sq(nabh)
    if len(r) > 5 and r[5]:
        h["specialties"] = r[5][:400]
    out.append(h)
save("cghs_jabalpur_hospitals.json", out)

B = """Chirayu Medical College and Hospital|Hajela Hospital|Prakash Eye Care and Laser Centre|L.N. Medical College and J K Hospital|Divya Advanced ENT Clinic|Gut GI and Liver Hospital|Bansal Hospital|Silver Line Hospital|Vision Care and Research Centre|Chirayu Health and Medicare|Jawaharlal Nehru Cancer Hospital and Research Centre|Sewa Sadan Eye Hospital|Rainbow Children Hospital|Siddhanta Red Cross Superspeciality Hospital|ASG Eye Hospital|Miracles Hospital|Matashree Netralaya|Ajwani Eye Hospital|Shalya Joint Care|Metrocity Multispeciality Hospital|Apollo Sage Hospitals|LBS Hospital|Narmada Trauma Centre|Noble Multispeciality Hospital|Apex Research Centre and Hospital|Jainam Shree Multispeciality Hospital|Smart City Hospital|Gayatri Multispeciality Hospital|Shri Sai Hospital Maternity Trauma and Critical Care|Krishna Cancer Hospital|Parul Hospital|Gastrocare Liver and Digestive Disease Centre|Green City Hospital|Tripti Hospital Multispeciality and Trauma Centre|People's Hospital|Sagar Multispeciality Hospital|Jaanki Hospital|Sri Aurobindo Institute of Medical Sciences Hospital|Eminent Hospital|Sahaj Hospital|Bombay Hospital|Shalby Hospitals|Care CHL Hospitals|Chitrakoot Netra Chikitsalaya and Laser Eye Surgery|Swastik Multispeciality Hospital and Research Centre|Jabalpur Hospital Research Centre|Laxmi Narayan Multispeciality Hospital|Shalby Hospital|Baderia Metroprime multispeciality hospital|Anant Nursing Home Pvt Ltd|Aarogya Healthcare Multispeciality Hospital|Kamla Bai Premnarayan Malvi Hospital|New Pandey Hospital|Narmada Apna Hospital|Ratan Jyoti Netralaya|Cancer Hospital and Research Institute|Global Speciality Hospital|Amrita Multispeciality Hospital|Tejankar Healthcare and Medicare Research Institute|Amaltas Institute of Medical Sciences|Anuyog Hospital and Research Centre|Dr. Rai Hospital|Bansal Hospital (Sagarshree)|Shri Krishna Hrudayalaya and Critical Care Centre|Hope Hospitals|Meditrina Institute of Medical Science|Newera Hospital and Research Institute|Spandan Heart Institute and Research Centre|HCG NCHRI Cancer Centre|American Oncology Institute|Crescent Hospital and Heart Centre|Radiance Hospital""".split("|")
rows = [r for r in tables(sys.argv[2]) if len(r) >= 5 and re.fullmatch(r"\d{2}\.?", r[0])]
if len(rows) != len(B) or [int(r[0].strip(".")) for r in rows] != list(range(1, len(B) + 1)):
    sys.exit(f"Bhopal: expected {len(B)} rows, found {len(rows)}: {[r[0] for r in rows]}")
out = []
for name, r in zip(B, rows):
    text = r[1] or r[2]
    head = sq(re.split(r"\bP\.?\s?h\b|\bPhone|\bCONTACT|\bMob", text, flags=re.I)[0])
    city = sq(re.sub(r"M\s?\.?\s?P\.?$|MAHARASTRA$", "", r[-2]))
    if re.fullmatch(r"(?:[A-Z] )+[A-Z]+", city):
        city = city.replace(" ", "")
    city = city.replace(" ", "").title()
    state = "Maharashtra" if city == "Nagpur" else "Madhya Pradesh"
    date = r[-1].replace("-", ".")
    h = {"name": name, "address": head, "city": city, "state": state,
         "scheme": "MP PHPS list of hospitals with cashless treatment at CGHS rates (list of 21 February 2025" + (f"; recognition shown until {date}" if re.fullmatch(r"\d\d\.\d\d\.\d{4}", date) else "") + ")"}
    pin = re.search(r"(?<!\d)[4]\d{5}(?!\d)", text)
    if pin:
        h["pin"] = pin.group(0)
    tel = re.search(r"(0\d{2,4})\)?\s*[-–]?\s*(\d{6,7})(?!\d)", text)
    mob = re.search(r"(?<!\d)([6-9]\d{9})(?!\d)", text)
    if tel:
        h["phone"] = f"{tel.group(1)}-{tel.group(2)}"
    elif mob:
        h["phone"] = mob.group(1)
    spec = r[2] if r[1] else r[3]
    if spec:
        h["specialties"] = spec[:400]
    out.append(h)
save("phps_mp_hospitals.json", out)
