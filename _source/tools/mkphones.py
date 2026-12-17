# Build small per-state call lists (hospitals with a phone number, grouped by district) for the guide's finder.
import json, os, re, sys
root = sys.argv[1]
src, out = f'{root}/india/hdata/states', f'{root}/india/phones'
os.makedirs(out, exist_ok=True)
skip = {'ow804204808', 'aHOSP29P211456'}
norm = lambda s: re.sub(r'[^a-z]', '', (s or '').lower())
index = {}
def num(s):
    for p in re.split(r'[,/;]', str(s or '')):
        d = re.sub(r'\D', '', p)
        if 8 <= len(d) <= 13 and len(set(d)) > 2: return p.strip()
    return ''
for f in sorted(os.listdir(src)):
    slug = f[:-5]; dist = {}
    for h in json.load(open(f'{src}/{f}')):
        if h['id'] in skip or not norm(h.get('district')): continue
        p, k = num(h.get('phone')) or num(h.get('emergency')) or num(h.get('mobile')), 0
        if not p: p, k = num(h.get('ayushmanPhone')), 1
        if not p: continue
        n = h['name']; t = h.get('type') or ''
        gov = t.lower().startswith('gov') or t.lower().startswith('public')
        big = bool(re.search(r'district|medical college|aiims|civil hospital|general hospital', n, re.I)) and gov
        deps = h.get('departments') or []
        dist.setdefault(norm(h['district']), []).append([n, 1 if gov else 0, p, k, deps[:20], 1 if big else 0])
    for d, rows in dist.items():
        rows.sort(key=lambda r: (-r[5], -len(r[4]), r[0].lower()))
        dist[d] = [r[:5] for r in rows[:40]]
        index.setdefault(d, []).append(slug)
    json.dump(dist, open(f'{out}/{f}', 'w'), ensure_ascii=False, separators=(',', ':'))
json.dump(index, open(f'{out}/index.json', 'w'), separators=(',', ':'))
print(len(index), 'districts')
