#!/usr/bin/env python3
"""Builds india/cghs/* from the official CGHS directory CSV (cghs.mohfw.gov.in, Empanelled Hospitals, CSV button).
Usage: python3 _source/build-cghs.py _source/cghs-source/<file>.csv "28 December 2026"
Writes india/cghs/index.json, india/cghs/<state-slug>.json, india/cghs/names.json. Nothing is added that the list does not say."""
import csv, json, re, sys, os, collections, shutil
src, asof = sys.argv[1], sys.argv[2]
rows = [r for r in list(csv.reader(open(src, encoding='utf-8-sig')))[1:] if len(r) == 10 and r[8].strip().lower() in ('empanelled', 're-empanelled')]
slug = lambda s: re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')
def specs(s):
    s = re.sub(r'ENT(?=[A-Z][a-z])', 'ENT|', s.strip())
    s = re.sub(r'(?<=[a-z])(?=[A-Z])', '|', s)
    out, seen = [], set()
    for t in s.split('|'):
        if t in ('And', 'and') and out: out[-1] += ' and'; continue
        if out and out[-1].endswith(' and'): out[-1] += ' ' + t; continue
        out.append(t)
    return [x for x in out if not (x in seen or seen.add(x))]
def kind(name, sp):
    n = name.lower()
    if re.search(r'\b(eye|netralaya|ophthal|retina|vision|optic|lasik)', n): return 'eye'
    if re.search(r'dental|dentist|\bdent[a-z]*\b|orthodon|implant', n): return 'dental'
    if re.search(r'diagnos|imaging|scan|patholog|laborator|\blab\b|radiolog|mri|\bct\b|x-?ray|path lab|pet', n) and not re.search(r'hospital|nursing|medical college|institute of', n): return 'diagnostic'
    if sp and set(sp) <= {'Radiology', 'Laboratory Medicine', 'Pathology', 'Nuclear Medicine'}: return 'diagnostic'
    if sp and set(sp) <= {'Dentistry', 'Implants', 'Consultation', 'Radiology', 'Orthodontics'} : return 'dental'
    if sp and set(sp) <= {'Ophthalmology', 'Consultation', 'Radiology', 'Laboratory Medicine'}: return 'eye'
    return 'hospital'
def date(s):
    m = re.findall(r'(\d{1,2} \w{3} \d{4})', s); return (m + ['', ''])[:2]
out = collections.defaultdict(lambda: collections.defaultdict(list)); names = []
for r in rows:
    hid, name, acc, addr, cs, ph, sp, val, st, mp = [x.strip() for x in r]
    district, state = [x.strip() for x in cs.rsplit(',', 1)] if ',' in cs else ('', cs.strip())
    district = district or 'District not stated'
    m = re.search(r'q=([\d.\-]+),([\d.\-]+)', mp); lat, lng = (round(float(m.group(1)), 4), round(float(m.group(2)), 4)) if m else (0, 0)
    sps = specs(sp); k = kind(name, sps); f, t = date(val)
    out[state][district].append([hid, re.sub(r'\s+', ' ', name), k, 1 if acc.upper().startswith('NABH') else 0, re.sub(r'\s+', ' ', addr).strip(' ,'), re.sub(r'\D', '', ph)[:12], sps, f, t, lat, lng])
    names.append([re.sub(r'\s+', ' ', name), slug(state), district, hid])
d = 'india/cghs'; shutil.rmtree(d, ignore_errors=True); os.makedirs(d)
idx = {'checked': asof, 'source': 'Official CGHS directory, cghs.mohfw.gov.in (Empanelled Hospitals, status Empanelled), copied ' + asof, 'total': len(rows), 'states': {}}
for state, ds in sorted(out.items()):
    for v in ds.values(): v.sort(key=lambda x: (x[2] != 'hospital', x[1].lower()))
    json.dump(ds, open(f'{d}/{slug(state)}.json', 'w'), separators=(',', ':'), ensure_ascii=False)
    idx['states'][slug(state)] = {'name': state, 'n': sum(len(v) for v in ds.values()), 'districts': {k: len(v) for k, v in sorted(ds.items())}}
json.dump(idx, open(f'{d}/index.json', 'w'), separators=(',', ':'), ensure_ascii=False)
json.dump(names, open(f'{d}/names.json', 'w'), separators=(',', ':'), ensure_ascii=False)
print(len(rows), 'facilities', len(idx['states']), 'states', sum(len(s['districts']) for s in idx['states'].values()), 'districts')
print(collections.Counter(x[2] for s in out.values() for v in s.values() for x in v))
