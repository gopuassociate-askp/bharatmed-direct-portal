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
out={}
for k,(state,dist) in sorted(pin3.items()):
    b=byp[k]
    out[k]=dict(state=state,district=dist,hospitals=b['hospitals'],doctor_hospitals=b['doctor_hospitals'],doctors=b['doctors'],doctor_cities=sorted(b['cities']))
json.dump(out,open('postal/india-pin-prefix.json','w'),ensure_ascii=False,indent=1)
nod=[k for k,v in out.items() if v['doctors']==0]
nohos=[k for k,v in out.items() if v['hospitals']==0]
print(len(out),'prefixes; no hospitals',len(nohos),'; no doctors',len(nod))
full=set(r['pin'] for r in rec.values() if len(r.get('pin',''))==6)
print('full pins with a hospital',len(full))
# abroad
L=json.load(open('hospitals-abroad.json'));A=defaultdict(lambda:defaultdict(list))
for x in L: A[x['country']][x['city']].append(x.get('postal') or '')
ab={c:{city:{'hospitals':len(v),'postal_codes':sorted({p for p in v if p})} for city,v in cs.items()} for c,cs in A.items()}
json.dump(ab,open('postal/abroad-city.json','w'),ensure_ascii=False,indent=1)
print('abroad cities',sum(len(v) for v in ab.values()),'with a code',sum(1 for c in ab.values() for v in c.values() if v['postal_codes']))
