import io
import re
import uuid
from datetime import datetime, timezone
from fastapi import APIRouter, Depends, File, Form, HTTPException, Response, UploadFile
from pypdf import PdfReader
from starlette.concurrency import run_in_threadpool
from clerk_auth import require_user
from lib.db import db
from models.schemas import AnalyzeRequest, Analysis, HealthRecord, MatchedHospital
from storage import APP_NAME, get_object, put_object

router = APIRouter(prefix="/health")
MAX_BYTES = 10 * 1024 * 1024
MIME_TYPES = {"jpg": "image/jpeg", "jpeg": "image/jpeg", "png": "image/png", "webp": "image/webp",
              "pdf": "application/pdf", "txt": "text/plain"}
NO_ID = {"_id": 0}

KEYWORD_SPECS = {
    "cardiac": ("Cardiology", "angioplasty"), "chest pain": ("Cardiology", "angioplasty"),
    "heart": ("Cardiology", "cabg"), "bypass": ("Cardiothoracic Surgery", "cabg"),
    "knee": ("Orthopaedics", "knee_replacement"), "fracture": ("Orthopaedics", "knee_replacement"),
    "kidney": ("Nephrology", "dialysis"), "creatinine": ("Nephrology", "dialysis"),
    "liver": ("Hepatology & Liver Transplant", "liver_transplant"),
    "cancer": ("Medical Oncology", "chemo_cycle"), "tumor": ("Surgical Oncology", "chemo_cycle"),
    "brain": ("Neurology", "mri_brain"), "stroke": ("Neurology", "stroke_rehab"),
    "eye": ("Ophthalmology", "cataract"), "cataract": ("Ophthalmology", "cataract"),
    "ivf": ("Reproductive Medicine (IVF)", "ivf_cycle"), "pregnancy": ("Obstetrics & Gynaecology", "normal_delivery"),
    "ayurveda": ("Ayurveda", "panchakarma"),
}


@router.post("/records", response_model=HealthRecord)
async def upload_record(file: UploadFile = File(...), note: str = Form(""), user: dict = Depends(require_user)):
    data = await file.read()
    if len(data) > MAX_BYTES:
        raise HTTPException(413, "File is too large (max 10 MB)")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in (file.filename or "") else ""
    if ext not in MIME_TYPES:
        raise HTTPException(400, "Upload a PDF, JPG, PNG, WEBP or TXT file")
    path = f"{APP_NAME}/uploads/{user['user_id']}/{uuid.uuid4()}.{ext}"
    result = await run_in_threadpool(put_object, path, data, MIME_TYPES[ext])
    record = {
        "id": str(uuid.uuid4()), "owner_id": user["user_id"], "storage_path": result["path"],
        "original_filename": file.filename, "content_type": MIME_TYPES[ext], "size": result["size"],
        "note": note[:500], "is_deleted": False, "created_at": datetime.now(timezone.utc).isoformat()
    }
    await db.health_records.insert_one(record.copy())
    return record


@router.get("/records", response_model=list[HealthRecord])
async def list_records(user: dict = Depends(require_user)):
    return await db.health_records.find({"owner_id": user["user_id"], "is_deleted": False}, NO_ID).sort([("created_at", -1)]).to_list(200)


@router.get("/records/{id}/file")
async def download_record(id: str, user: dict = Depends(require_user)):
    rec = await db.health_records.find_one({"id": id, "owner_id": user["user_id"], "is_deleted": False})
    if not rec:
        raise HTTPException(404, "Record not found")
    data, ctype = await run_in_threadpool(get_object, rec["storage_path"])
    return Response(content=data, media_type=rec.get("content_type", ctype))


@router.delete("/records/{id}")
async def delete_record(id: str, user: dict = Depends(require_user)):
    res = await db.health_records.update_one({"id": id, "owner_id": user["user_id"]}, {"$set": {"is_deleted": True}})
    if not res.matched_count:
        raise HTTPException(404, "Record not found")
    return {"ok": True}


@router.post("/analyze", response_model=Analysis)
async def analyze(req: AnalyzeRequest, user: dict = Depends(require_user)):
    if not req.record_ids and not req.history.strip():
        raise HTTPException(400, "Select at least one document or describe your medical history")
    recs = await db.health_records.find({"id": {"$in": req.record_ids[:5]}, "owner_id": user["user_id"], "is_deleted": False}, NO_ID).to_list(5)
    corpus = [req.history.lower()]
    for r in recs:
        try:
            data, _ = await run_in_threadpool(get_object, r["storage_path"])
            if r["content_type"] == "application/pdf":
                reader = PdfReader(io.BytesIO(data))
                corpus.append("\n".join((p.extract_text() or "") for p in reader.pages[:10]).lower())
            elif r["content_type"] == "text/plain":
                corpus.append(data.decode(errors="ignore").lower())
        except Exception:
            pass
    joined = " ".join(corpus)
    specs, procs = [], []
    for kw, (sp, pr) in KEYWORD_SPECS.items():
        if re.search(rf"\b{re.escape(kw)}", joined):
            if sp not in specs:
                specs.append(sp)
            if pr not in procs:
                procs.append(pr)
    if not specs:
        specs = ["General Medicine"]

    f: dict = {"$or": [{"specialties": {"$in": specs}}, {"super_specialties": {"$in": specs}}]}
    if req.city:
        f["city"] = req.city
    elif req.state:
        f["state"] = req.state
    hs = await db.hospitals.find(f, NO_ID).sort([("rating", -1)]).to_list(10)
    target_proc = procs[0] if procs else None
    matched = []
    for h in hs:
        m_specs = [s for s in specs if s in h["specialties"] or s in h["super_specialties"]]
        rate = next((r for r in h["procedure_rates"] if r["procedure_id"] == target_proc), None) if target_proc else None
        matched.append(MatchedHospital(
            hospital_id=h["id"], name=h["name"], type=h["type"], city=h["city"], state=h["state"],
            rating=h["rating"], phone=h["phone"], matched_specialties=m_specs,
            est_cost=rate["price"] if rate else None, est_procedure=rate["procedure"] if rate else None
        ))

    urgency = "urgent" if any(w in joined for w in ("chest pain", "shortness of breath", "bleeding", "stroke")) else "soon"
    analysis = Analysis(
        id=str(uuid.uuid4()), created_at=datetime.now(timezone.utc).isoformat(),
        scope=req.city or req.state or "All India",
        summary=f"Extracted clinical indicators pointing toward {', '.join(specs)} evaluation based on your notes and uploaded documents.",
        conditions=[s for s in specs],
        recommended_specialties=specs,
        recommended_procedures=procs,
        urgency=urgency,
        advice="Consult a qualified specialist with your original reports. Call 112/108 immediately if acute emergency symptoms occur.",
        matched_hospitals=matched,
    )
    await db.health_analyses.insert_one({**analysis.model_dump(), "owner_id": user["user_id"]})
    return analysis


@router.get("/analyses", response_model=list[Analysis])
async def list_analyses(user: dict = Depends(require_user)):
    return await db.health_analyses.find({"owner_id": user["user_id"]}, NO_ID).sort([("created_at", -1)]).to_list(20)
