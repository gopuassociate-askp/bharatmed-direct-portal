#!/usr/bin/env python3
"""Rewrite the counts table inside _source/city-progress.md from the real data files.
Run from the repo root:  python3 _source/city-progress.py
It only replaces the text between the two COUNTS markers; everything else in the file is kept."""
import json, collections, re, sys

norm = lambda c: 'Delhi' if c == 'New Delhi' else c
q = json.load(open('_source/city-queue.json'))
docs = json.load(open('india/doctors.json'))['hospitals']
ch = json.load(open('india/city-hospitals.json'))
ch = ch.get('cities', ch)

cnt = collections.defaultdict(lambda: [0, 0])
for h in docs:
    k = norm(h['city'])
    cnt[k][0] += 1
    cnt[k][1] += len(h['doctors'])

order = [x['city'] for x in q['done']] + q['todo']
extra = [c for c in cnt if c not in order]
rows = ['| City | Doctor lists: hospitals | Doctors | Facility card (city-hospitals.json) |', '|---|---|---|---|']
for c in order + extra:
    n, t = cnt.get(c, [0, 0])
    rows.append(f"| {c} | {n or '-'} | {t or '-'} | {'yes' if c in ch else 'no'} |")
tot_h = sum(v[0] for v in cnt.values())
tot_d = sum(v[1] for v in cnt.values())
block = (f"Totals: {len(cnt)} cities, {tot_h} hospitals with doctor lists, {tot_d} doctors.\n\n" + '\n'.join(rows))

p = '_source/city-progress.md'
s = open(p, encoding='utf-8').read()
new = re.sub(r'(<!-- COUNTS-START -->\n).*?(\n<!-- COUNTS-END -->)', lambda m: m.group(1) + block + m.group(2), s, flags=re.S)
if new == s and block not in s:
    sys.exit('markers not found')
open(p, 'w', encoding='utf-8').write(new)
print(block.split('\n')[0])
