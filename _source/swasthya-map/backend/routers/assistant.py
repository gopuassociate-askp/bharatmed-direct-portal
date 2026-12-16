import json
import os
import re
import uuid
from datetime import datetime, timezone
import httpx
from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from data.catalog import PROCEDURES
from lib.db import db
from models.schemas import ChatRequest
from routers.directory import hospital_filter, pincode, ranking_rows

router = APIRouter()

ALIASES = {
    "knee_replacement": ["knee", "tkr"], "hip_replacement": ["hip"], "spine_surgery": ["spine", "spinal"],
    "cabg": ["bypass", "cabg", "heart surgery"], "angioplasty": ["angioplasty", "stent"],
    "kidney_transplant": ["kidney transplant"], "liver_transplant": ["liver transplant"],
    "cataract": ["cataract"], "normal_delivery": ["normal delivery", "delivery"],
    "c_section": ["c-section", "caesarean"], "mri_brain": ["mri"], "ct_scan": ["ct scan"],
    "pet_ct": ["pet"], "chemo_cycle": ["chemo"], "dialysis": ["dialysis"], "ivf_cycle": ["ivf"],
    "panchakarma": ["panchakarma", "ayurved"], "lasik": ["lasik"], "dental_implant": ["dental implant"],
    "root_canal": ["root canal"], "bariatric": ["bariatric", "weight loss"], "kidney_stone": ["stone"],
}


def _match_procedure(text: str) -> str | None:
    t = (text or "").lower()
    for pid, name, *_ in PROCEDURES:
        if pid in t or name.lower() in t:
            return pid
    for pid, words in ALIASES.items():
        if any(re.search(rf"\b{re.escape(w)}" + (r"\b" if len(w) <= 4 else ""), t) for w in words):
            return pid
    return None


async def _build_directory_answer(query: str) -> tuple[str, str]:
    q = query.strip()
    pin_match = re.search(r"\b([1-9]\d{5})\b", q)
    states = {h["state"].lower(): h["state"] for h in await db.hospitals.find({}, {"state": 1}).to_list(500)}
    cities = {h["city"].lower(): h["city"] for h in await db.hospitals.find({}, {"city": 1}).to_list(500)}
    matched_state = next((v for k, v in states.items() if k in q.lower()), None)
    matched_city = next((v for k, v in cities.items() if k in q.lower()), None)
    htype = "Government" if "govt" in q.lower() or "government" in q.lower() else (
        "Private" if "private" in q.lower() else None
    )

    if pin_match:
        res = await pincode(pin_match.group(1))
        lines = [f"### PIN Code {res.pincode} ({res.district or 'India'}, {res.state or ''})\n"]
        if res.nearby_hospitals:
            lines.append("| Hospital | Type | City | Rating | Helpdesk |")
            lines.append("| :--- | :--- | :--- | :--- | :--- |")
            for h in res.nearby_hospitals[:8]:
                lines.append(f"| [{h.name}](/hospitals/{h.id}) | {h.type} | {h.city} | {h.rating}★ | {h.helpdesk} |")
        return "Looking up PIN code", "\n".join(lines)

    pid = _match_procedure(q)
    if pid:
        rows = await ranking_rows(pid, state=matched_state, city=matched_city, type=htype)
        proc_name = next(p[1] for p in PROCEDURES if p[0] == pid)
        scope = matched_city or matched_state or "All India"
        lines = [f"### Cost Comparison: {proc_name} ({scope})\n"]
        if rows:
            lines.append("| Rank | Hospital | Type | City | Est. Cost | Rating | PM-JAY |")
            lines.append("| :--- | :--- | :--- | :--- | :--- | :--- | :--- |")
            for r in rows[:10]:
                pm = "Yes" if r.pmjay_covered else "No"
                lines.append(
                    f"| #{r.rank} | [{r.hospital_name}](/hospitals/{r.hospital_id}) | {r.type} | {r.city} | ₹{r.price:,} | {r.rating}★ | {pm} |"
                )
            lines.append(f"\n**Best Value Verdict:** [{rows[0].hospital_name}](/hospitals/{rows[0].hospital_id}) offers the lowest estimated rate at **₹{rows[0].price:,}**.")
        else:
            lines.append("No hospitals matched that exact filter in the directory.")
        return "Ranking hospitals by cost", "\n".join(lines)

    f = hospital_filter(state=matched_state, city=matched_city, type=htype)
    hs = await db.hospitals.find(f, {"_id": 0}).sort([("rating", -1)]).to_list(10)
    lines = [f"### Top Hospitals ({matched_city or matched_state or 'All India'})\n"]
    lines.append("| Hospital | Type | City | Rating | Ayushman | Helpdesk |")
    lines.append("| :--- | :--- | :--- | :--- | :--- | :--- |")
    for h in hs:
        lines.append(
            f"| [{h['name']}](/hospitals/{h['id']}) | {h['type']} | {h['city']} | {h['rating']}★ | {'Yes' if h['ayushman'] else 'No'} | {h['helpdesk']} |"
        )
    lines.append("\n*Note: Indicative directory figures. Please confirm current package rates with the hospital help desk.*")
    return "Searching hospitals", "\n".join(lines)


@router.post("/assistant/chat")
async def chat(req: ChatRequest):
    session_id = req.session_id or str(uuid.uuid4())
    await db.chat_messages.insert_one({
        "session_id": session_id, "role": "user", "content": req.message,
        "created_at": datetime.now(timezone.utc)
    })

    async def events():
        tool_label, dir_md = await _build_directory_answer(req.message)
        yield f"data: {json.dumps({'tool': tool_label})}\n\n"

        final_text = dir_md
        openai_key = os.environ.get("OPENAI_API_KEY", "").strip()
        if openai_key:
            try:
                async with httpx.AsyncClient(timeout=45) as client:
                    resp = await client.post(
                        "https://api.openai.com/v1/chat/completions",
                        headers={"Authorization": f"Bearer {openai_key}"},
                        json={
                            "model": "gpt-4o-mini",
                            "messages": [
                                {"role": "system", "content": "You are Swasthya AI, an Indian healthcare guide. Enhance or summarize the directory data below clearly in markdown."},
                                {"role": "user", "content": f"User question: {req.message}\n\nDirectory data:\n{dir_md}"},
                            ],
                        },
                    )
                    if resp.status_code == 200:
                        final_text = resp.json()["choices"][0]["message"]["content"]
            except Exception:
                pass

        for chunk in [final_text[i:i + 80] for i in range(0, len(final_text), 80)]:
            yield f"data: {json.dumps({'delta': chunk})}\n\n"

        await db.chat_messages.insert_one({
            "session_id": session_id, "role": "assistant", "content": final_text,
            "created_at": datetime.now(timezone.utc)
        })
        yield f"data: {json.dumps({'done': True, 'session_id': session_id})}\n\n"

    return StreamingResponse(events(), media_type="text/event-stream",
                             headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"})
