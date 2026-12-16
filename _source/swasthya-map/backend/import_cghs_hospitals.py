"""Read the CGHS Delhi & NCR empanelled hospital list (scanned PDF, Lok Sabha order MAR-540/2026) by OCR
into data/cghs_delhi_ncr_hospitals.json.

    python import_cghs_hospitals.py list.pdf [first_page last_page]

Needs poppler-utils, tesseract and opencv. Only hospital rows (HOSP codes) are kept, with the nodal officer
and email that the list publishes for CGHS beneficiaries to contact.
"""
import json
import re
import subprocess
import sys
import tempfile
from multiprocessing import Pool
from pathlib import Path

import cv2
import numpy as np

PDF = sys.argv[1]
sq = lambda t: re.sub(r"\s+", " ", t).strip(" ,.-|_")


def ocr(img):
    ok, png = cv2.imencode(".png", cv2.copyMakeBorder(img, 15, 15, 15, 15, cv2.BORDER_CONSTANT, value=255))
    return subprocess.run(["tesseract", "stdin", "stdout", "--psm", "6"], input=png.tobytes(), capture_output=True,
                          env={"OMP_THREAD_LIMIT": "1", "PATH": "/usr/local/bin:/usr/bin:/bin"}).stdout.decode()


def lines(mask, axis, need):
    prof = (mask > 0).sum(axis=axis)
    idx = np.where(prof > need)[0]
    out = []
    for i in idx:
        if out and i - out[-1][-1] <= 4:
            out[-1].append(i)
        else:
            out.append([i])
    return [int(np.mean(g)) for g in out]


def page(n):
    with tempfile.TemporaryDirectory() as d:
        subprocess.run(["pdftoppm", "-f", str(n), "-l", str(n), "-r", "200", "-gray", "-png", "-singlefile", PDF, d + "/p"], check=True)
        g = cv2.imread(d + "/p.png", 0)
    b = cv2.threshold(g, 180, 255, cv2.THRESH_BINARY_INV)[1]
    H, W = g.shape
    hm = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((1, W // 5), np.uint8))
    vm = cv2.morphologyEx(b, cv2.MORPH_OPEN, np.ones((H // 30, 1), np.uint8))
    ys, xs = lines(hm, 1, W // 3), lines(vm, 0, H // 15)
    out = []
    if len(xs) < 5 or len(ys) < 2:
        return out
    for top, bot in zip(ys, ys[1:]):
        if bot - top < 50:
            continue
        cell = lambda i: ocr(g[top + 5:bot - 4, xs[i] + 5:xs[i + 1] - 4])
        c2 = cell(1)
        m = re.search(r"H[O0]SP\s?[\dA-Z]{5,}", c2)
        if not m:
            continue
        name = c2[:m.start()] + " " + c2[m.end():]
        name = re.split(r"\(?\s*(Empanel|Name change|w\.?e\.?f|Address change|Changed)", name, flags=re.I)[0]
        addr = cell(2)
        head = re.split(r"Nodal|Mob|Contact\s*Person|Liais|E-?mail|\S+@", addr, flags=re.I)[0]
        tel = re.search(r"\b0\s?1[1-9]\d?\s?-?\s?\d{6,8}\b", re.sub(r"\s*-\s*", "-", sq(head)))
        place = re.split(r"\bTel|\bPhone|\bPh\b|\bLandline", head, flags=re.I)[0]
        pin = re.findall(r"(?<!\d)([1-9]\d{2}\s?\d{3})(?!\d)", place)
        nabh = sq(cell(3))
        officer = re.search(r"Nodal\s*Officer\s*[:;.]?\s*(.*?)\s*(?:Mob|Tel|Ph|\d{5}|\S+@|$)", addr, re.I | re.S)
        mobile = re.search(r"(?<!\d)[6-9]\d{9}(?!\d)", addr)
        tail = re.split(r"(?:\b\d{10}\b)", addr)[-1]
        mail = re.search(r"[A-Za-z0-9._-]+@[A-Za-z0-9.-]+\.(?:com|co\.in|in|org|net)\b", re.sub(r"\s+", "", tail), re.I)
        if re.search(r"diagnos|imaging|\blab|path ?lab|\bscan|x-?ray|patholog", name, re.I) or len(sq(name)) < 4:
            continue
        h = {"name": sq(name), "address": sq(place), "page": n, "state": "", "city": "",
             "nabh": "Non-NABH" if re.search(r"non", nabh, re.I) else "NABH accredited" if re.search(r"accredit", nabh, re.I) else ""}
        if pin:
            h["pin"] = pin[-1].replace(" ", "")
        who = sq(officer.group(1)) if officer else ""
        if re.fullmatch(r"(?:Dr|Mr|Mrs|Ms|Col|Lt|Brig|Maj)?\.?\s?[A-Za-z][A-Za-z .()]{2,45}", who):
            h["officer"] = who
        if mobile:
            h["officerPhone"] = mobile.group(0)
        if mail:
            h["email"] = mail.group(0).lower()
        if tel:
            h["phone"] = tel.group(0).replace(" ", "")
        spec = sq(cell(4)) if len(xs) > 5 else ""
        if spec:
            h["specialties"] = spec[:400]
        out.append(h)
    return out


if __name__ == "__main__":
    a, z = (int(sys.argv[2]), int(sys.argv[3])) if len(sys.argv) > 3 else (1, 270)
    with Pool(2) as pool:
        rows = [h for r in pool.imap(page, range(a, z + 1)) for h in r]
    print(len(rows), "hospital rows")
    if len(sys.argv) > 3:
        for h in rows:
            print(h)
    else:
        path = Path(__file__).parent / "data" / "cghs_delhi_ncr_hospitals.json"
        path.write_text(json.dumps(rows, ensure_ascii=False, indent=0), encoding="utf-8")
