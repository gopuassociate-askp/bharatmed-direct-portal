import json,glob
from collections import defaultdict
pin3=json.load(open('india/hdata/pin3.json'))
rec={}
for f in glob.glob('india/hdata/states/*.json'):
    for r in json.load(open(f)): rec[r['id']]=r
byp=defaultdict(lambda:{'hospitals':0,'doctors':0,'doctor_hospitals':0,'cities':set()})
for r in rec.values():
    p=r.get('pin','')
    if len(p)==6 and p.isdigit(): byp[p[:3]]['hospitals']+=1
for h in json.load(open('india/doctors.json'))['hospitals']:
    seen=set()
    for i in h['ids']:
        r=rec.get(i);p=(r or {}).get('pin','')
        if len(p)==6 and p[:3] not in seen:
            seen.add(p[:3]);b=byp[p[:3]];b['doctors']+=len(h['doctors']);b['doctor_hospitals']+=1;b['cities'].add(h['city'])
# District mapping (30 Dec 2026): a prefix with no doctor hospital by register PIN still gets the doctors
# of hospitals in the same district, found by the register district of the hospital's ids or, failing that,
# by its city name (same name rules as the India page: words in brackets and 'district', 'city' ignored).
import re
def nm(x): return re.sub(r'[^a-z]','',re.sub(r'\b(district|city|division|urban|rural)\b','',re.sub(r'\(.*?\)','',str(x).lower())))
def nmb(x): return re.sub(r'[^a-z]','',str(x).lower())
bydist=defaultdict(lambda:{'doctors':0,'doctor_hospitals':0,'cities':set()})
DH=json.load(open('india/doctors.json'))['hospitals']
for h in DH:
    keys=set()
    for i in h['ids']:
        r=rec.get(i)
        if r and r.get('district'): keys.add((h['state'].lower(),nmb(r['district'])))
    keys.add((h['state'].lower(),'city:'+nm(h['city'])))
    for k in keys:
        b=bydist[k];b['doctors']+=len(h['doctors']);b['doctor_hospitals']+=1;b['cities'].add(h['city'])
# Old or other names for a district that the doctors file uses as a city name (checked by hand, 30 Dec 2026).
ALIAS={('karnataka','gulbarga'):['kalaburagi'],('telangana','medak'):['siddipet','sangareddy']}
def district_doctors(state,dist):
    st=state.lower();dn=nmb(dist);dc=nm(dist)
    m=bydist.get((st,dn))
    if m: return m
    for a in ALIAS.get((st,dist.lower()),[]):
        m=bydist.get((st,'city:'+a))
        if m: return m
    best=None
    for (s2,k),v in bydist.items():
        if s2!=st or not k.startswith('city:'): continue
        c=k[5:]
        if c==dc or (len(dc)>=4 and len(c)>=4 and (dc in c or c in dc)): best=v;break
    return best
out={}
for k,(state,dist) in sorted(pin3.items()):
    b=byp[k]
    rowd=dict(state=state,district=dist,hospitals=b['hospitals'],doctor_hospitals=b['doctor_hospitals'],doctors=b['doctors'],doctor_cities=sorted(b['cities']))
    if not b['doctors']:
        m=district_doctors(state,dist)
        if m: rowd.update(doctor_hospitals=m['doctor_hospitals'],doctors=m['doctors'],doctor_cities=sorted(m['cities']),by_district=True)
    out[k]=rowd
json.dump(out,open('postal/india-pin-prefix.json','w'),ensure_ascii=False,indent=1)
nod=[k for k,v in out.items() if v['doctors']==0]
nohos=[k for k,v in out.items() if v['hospitals']==0]
print(len(out),'prefixes; no hospitals',len(nohos),'; no doctors',len(nod))
full=set(r['pin'] for r in rec.values() if len(r.get('pin',''))==6)
print('full pins with a hospital',len(full))
import sys
if '--india-only' in sys.argv: sys.exit(0)
# abroad
L=json.load(open('hospitals-abroad.json'));A=defaultdict(lambda:defaultdict(list))
for x in L: A[x['country']][x['city']].append(x.get('postal') or '')
ab={c:{city:{'hospitals':len(v),'postal_codes':sorted({p for p in v if p})} for city,v in cs.items()} for c,cs in A.items()}
json.dump(ab,open('postal/abroad-city.json','w'),ensure_ascii=False,indent=1)
print('abroad cities',sum(len(v) for v in ab.values()),'with a code',sum(1 for c in ab.values() for v in c.values() if v['postal_codes']))
