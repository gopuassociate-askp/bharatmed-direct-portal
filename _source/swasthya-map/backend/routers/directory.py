"""Public directory routes: meta, hospitals, doctors, compare, rankings, PIN code lookup."""

import re
from collections import defaultdict
from typing import Optional

import httpx
from fastapi import APIRouter, HTTPException, Query

from data.catalog import EQUIPMENT, FACILITIES, PROCEDURES, SPECIALTIES, SUPER_SPECIALTIES
from lib.db import db
from models.schemas import (Doctor, DoctorCount, Hospital, HospitalDetail, Meta, PincodeResult, PostOffice,
                            ProcedureMeta, RankingResponse, RankingRow, RegionAgg, StateCities, Stats)

router = APIRouter()
PROC_BY_ID = {p[0]: p for p in PROCEDURES}
NO_ID = {"_id": 0}


def hospital_filter(state: Optional[str] = None, city: Optional[str] = None, type: Optional[str] = None,
                    specialty: Optional[str] = None, q: Optional[str] = None) -> dict:
    f: dict = {}
    if state:
        f["state"] = state
    if city:
        f["city"] = city
    if type:
        f["type"] = type
    if specialty:
        f["$or"] = [{"specialties": specialty}, {"super_specialties": specialty}]
    if q:
        rx = {"$regex": re.escape(q), "$options": "i"}
        f.setdefault("$and", []).append({"$or": [{"name": rx}, {"city": rx}, {"state": rx}, {"pincode": rx},
                                                  {"super_specialties": rx}, {"specialties": rx}, {"equipment": rx},
                                                  {"procedure_rates.procedure": rx}]})
    return f


@router.get("/meta", response_model=Meta)
async def meta():
    hospitals = await db.hospitals.find({}, {"_id": 0, "state": 1, "city": 1, "type": 1}).to_list(5000)
    by_state: dict[str, set] = defaultdict(set)
    for h in hospitals:
        by_state[h["state"]].add(h["city"])
    return Meta(
        states=[StateCities(state=s, cities=sorted(c)) for s, c in sorted(by_state.items())],
        specialties=SPECIALTIES, super_specialties=SUPER_SPECIALTIES,
        procedures=[ProcedureMeta(id=p[0], name=p[1], category=p[2], base_price=p[3], specialty=p[4]) for p in PROCEDURES],
        facilities=FACILITIES, equipment=EQUIPMENT,
        stats=Stats(hospitals=len(hospitals), doctors=await db.doctors.count_documents({}),
                    cities=len({h["city"] for h in hospitals}), states=len(by_state),
                    government=sum(1 for h in hospitals if h["type"] == "Government"),
                    private=sum(1 for h in hospitals if h["type"] != "Government")),
    )


@router.get("/hospitals", response_model=list[Hospital])
async def list_hospitals(state: Optional[str] = None, city: Optional[str] = None, type: Optional[str] = None,
                         specialty: Optional[str] = None, q: Optional[str] = None, ayushman: Optional[bool] = None,
                         sort: str = "rating"):
    f = hospital_filter(state, city, type, specialty, q)
    if ayushman is not None:
        f["ayushman"] = ayushman
    order = {"rating": [("rating", -1)], "name": [("name", 1)], "beds": [("beds", -1)]}.get(sort, [("rating", -1)])
    return await db.hospitals.find(f, NO_ID).sort(order).to_list(1000)


@router.get("/hospitals/{id}", response_model=HospitalDetail)
async def get_hospital(id: str):
    h = await db.hospitals.find_one({"id": id}, NO_ID)
    if not h:
        raise HTTPException(404, "Hospital not found")
    h["doctors"] = await db.doctors.find({"hospital_id": id}, NO_ID).to_list(200)
    return h


@router.get("/compare", response_model=list[HospitalDetail])
async def compare(ids: str = Query(..., description="comma separated hospital ids")):
    id_list = [i for i in ids.split(",") if i][:6]
    if not id_list:
        raise HTTPException(400, "Provide at least one hospital id")
    docs = {h["id"]: h for h in await db.hospitals.find({"id": {"$in": id_list}}, NO_ID).to_list(10)}
    out = []
    for i in id_list:
        if i in docs:
            docs[i]["doctors"] = await db.doctors.find({"hospital_id": i}, NO_ID).to_list(200)
            out.append(docs[i])
    return out


def doctor_filter(state: Optional[str], city: Optional[str], specialty: Optional[str], q: Optional[str],
                  government: Optional[bool]) -> dict:
    f: dict = {}
    if state:
        f["state"] = state
    if city:
        f["city"] = city
    if specialty:
        f["specialty"] = specialty
    if government is not None:
        f["is_government"] = government
    if q:
        rx = {"$regex": re.escape(q), "$options": "i"}
        f["$or"] = [{"name": rx}, {"hospital_name": rx}, {"specialty": rx}, {"city": rx}]
    return f


@router.get("/doctors", response_model=list[Doctor])
async def list_doctors(state: Optional[str] = None, city: Optional[str] = None, specialty: Optional[str] = None,
                       q: Optional[str] = None, government: Optional[bool] = None, limit: int = 1500):
    f = doctor_filter(state, city, specialty, q, government)
    return await db.doctors.find(f, NO_ID).sort([("rating", -1)]).to_list(min(limit, 2000))


@router.get("/doctors/count", response_model=DoctorCount)
async def count_doctors(state: Optional[str] = None, city: Optional[str] = None, specialty: Optional[str] = None,
                        q: Optional[str] = None, government: Optional[bool] = None):
    return DoctorCount(total=await db.doctors.count_documents(doctor_filter(state, city, specialty, q, government)))


async def ranking_rows(procedure_id: str, state: Optional[str] = None, city: Optional[str] = None,
                       type: Optional[str] = None) -> list[RankingRow]:
    f = hospital_filter(state, city, type)
    f["procedure_rates.procedure_id"] = procedure_id
    rows = []
    for h in await db.hospitals.find(f, NO_ID).to_list(1000):
        rate = next(r for r in h["procedure_rates"] if r["procedure_id"] == procedure_id)
        rows.append((h, rate))
    if not rows:
        return []
    cheapest = min(r["price"] for _, r in rows)
    out = []
    for h, r in rows:
        value = round(h["rating"] / ((r["price"] / cheapest) ** 0.35) * 20, 1)
        out.append(RankingRow(rank=0, hospital_id=h["id"], hospital_name=h["name"], type=h["type"], city=h["city"],
                              state=h["state"], rating=h["rating"], price=r["price"], price_min=r["price_min"],
                              price_max=r["price_max"], value_score=value, ayushman=h["ayushman"],
                              pmjay_covered=r["pmjay_covered"], phone=h["phone"]))
    out.sort(key=lambda x: x.price)
    for i, row in enumerate(out):
        row.rank = i + 1
    return out


@router.get("/rankings", response_model=RankingResponse)
async def rankings(procedure: str, state: Optional[str] = None, city: Optional[str] = None, type: Optional[str] = None):
    if procedure not in PROC_BY_ID:
        raise HTTPException(404, "Unknown procedure")
    rows = await ranking_rows(procedure, state, city, type)
    scope = city or state or "All India"
    return RankingResponse(
        procedure_id=procedure, procedure=PROC_BY_ID[procedure][1], scope=scope, rows=rows,
        cheapest=rows[0] if rows else None,
        best_rated=max(rows, key=lambda r: (r.rating, -r.price)) if rows else None,
        best_value=max(rows, key=lambda r: r.value_score) if rows else None,
    )


@router.get("/rankings/regions", response_model=list[RegionAgg])
async def region_rankings(procedure: str, level: str = "state", state: Optional[str] = None):
    if procedure not in PROC_BY_ID:
        raise HTTPException(404, "Unknown procedure")
    if level not in ("state", "city"):
        raise HTTPException(400, "level must be state or city")
    rows = await ranking_rows(procedure, state=state)
    groups: dict[str, list[RankingRow]] = defaultdict(list)
    for r in rows:
        groups[r.state if level == "state" else r.city].append(r)
    doc_counts: dict[str, int] = defaultdict(int)
    for d in await db.doctors.find({"state": state} if state else {}, {"_id": 0, "state": 1, "city": 1}).to_list(10000):
        doc_counts[d[level]] += 1
    out = []
    for region, rs in groups.items():
        c = min(rs, key=lambda r: r.price)
        out.append(RegionAgg(region=region, state=rs[0].state, hospitals=len(rs), doctors=doc_counts[region],
                             min_price=c.price, avg_price=int(sum(r.price for r in rs) / len(rs)),
                             avg_rating=round(sum(r.rating for r in rs) / len(rs), 2),
                             cheapest_hospital=c.hospital_name, cheapest_hospital_id=c.hospital_id))
    out.sort(key=lambda a: a.avg_price)
    return out


@router.get("/pincode/{pin}", response_model=PincodeResult)
async def pincode(pin: str):
    if not re.fullmatch(r"[1-9]\d{5}", pin):
        raise HTTPException(400, "Enter a valid 6-digit Indian PIN code")
    offices: list[PostOffice] = []
    message = ""
    try:
        async with httpx.AsyncClient(timeout=12) as client:
            res = await client.get(f"https://api.postalpincode.in/pincode/{pin}")
            payload = res.json()[0]
        message = payload.get("Message", "")
        for o in payload.get("PostOffice") or []:
            offices.append(PostOffice(name=o.get("Name", ""), branch_type=o.get("BranchType", ""),
                                      delivery_status=o.get("DeliveryStatus", ""), district=o.get("District", ""),
                                      division=o.get("Division", ""), region=o.get("Region", ""),
                                      circle=o.get("Circle", ""), state=o.get("State", ""), pincode=pin))
    except Exception:
        message = "India Post directory is temporarily unreachable; showing nearby hospitals from our directory."
    district = offices[0].district if offices else None
    state = offices[0].state if offices else None
    nearby, scope = [], ""
    for prefix, label in ((pin[:3], "same postal sorting district"), (pin[:2], "same postal region")):
        nearby = await db.hospitals.find({"pincode": {"$regex": f"^{prefix}"}}, NO_ID).sort([("rating", -1)]).to_list(20)
        if nearby:
            scope = label
            break
    if not nearby and state:
        nearby = await db.hospitals.find({"state": {"$regex": f"^{re.escape(state)}$", "$options": "i"}}, NO_ID).sort([("rating", -1)]).to_list(20)
        scope = f"state of {state}" if nearby else ""
    return PincodeResult(pincode=pin, found=bool(offices), message=message, district=district, state=state,
                         post_offices=offices, nearby_hospitals=nearby, nearby_scope=scope)
