"""Appointment tracker + day-before reminder emails."""

import asyncio
import hmac
import logging
import os
import re
import uuid
from datetime import date, datetime, timedelta, timezone
from html import escape
from typing import Optional
from zoneinfo import ZoneInfo

import requests
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Request
from pydantic import BaseModel
from starlette.concurrency import run_in_threadpool

from clerk_auth import CLERK_BACKEND_API, require_user
from emailer import EMAIL_FROM_NAME, send_email
from lib.db import db

router = APIRouter()
logger = logging.getLogger(__name__)
IST = ZoneInfo("Asia/Kolkata")
NO_ID = {"_id": 0}


class AppointmentCreate(BaseModel):
    hospital_id: str
    doctor_id: Optional[str] = None
    date: str
    time: str
    purpose: str = ""
    notes: str = ""


class AppointmentUpdate(BaseModel):
    status: str


class Appointment(BaseModel):
    id: str
    hospital_id: str
    hospital_name: str
    hospital_city: str
    hospital_helpdesk: str
    doctor_id: Optional[str] = None
    doctor_name: Optional[str] = None
    date: str
    time: str
    purpose: str
    notes: str
    status: str
    reminder_sent: bool
    created_at: str


def _today_ist() -> date:
    return datetime.now(IST).date()


def _user_email(user_id: str) -> Optional[str]:
    sk = os.environ.get("CLERK_SECRET_KEY", "")
    if not sk:
        return "patient@localhost"
    resp = requests.get(f"{CLERK_BACKEND_API}/users/{user_id}", timeout=10,
                        headers={"Authorization": f"Bearer {sk}", "User-Agent": "swasthya-map"})
    if resp.status_code != 200:
        return None
    u = resp.json()
    primary = u.get("primary_email_address_id")
    for e in u.get("email_addresses", []):
        if e.get("id") == primary:
            return e.get("email_address")
    return (u.get("email_addresses") or [{}])[0].get("email_address")


def _origin(request: Request) -> str:
    host = (request.headers.get("x-forwarded-host") or request.headers.get("host") or "").split(",")[0].strip()
    return f"https://{host}" if re.fullmatch(r"[a-z0-9.-]+\.[a-z]{2,}", host) else ""


@router.post("/appointments", response_model=Appointment)
async def create_appointment(body: AppointmentCreate, request: Request, user: dict = Depends(require_user)):
    try:
        d = date.fromisoformat(body.date)
    except ValueError:
        raise HTTPException(400, "Date must be YYYY-MM-DD")
    if not re.fullmatch(r"([01]\d|2[0-3]):[0-5]\d", body.time):
        raise HTTPException(400, "Time must be HH:MM")
    if d < _today_ist():
        raise HTTPException(400, "Appointment date cannot be in the past")
    h = await db.hospitals.find_one({"id": body.hospital_id}, NO_ID)
    if not h:
        raise HTTPException(404, "Hospital not found")
    doc_name = None
    if body.doctor_id:
        doc = await db.doctors.find_one({"id": body.doctor_id, "hospital_id": body.hospital_id}, NO_ID)
        if not doc:
            raise HTTPException(404, "Doctor not found at this hospital")
        doc_name = f"{doc['name']} ({doc['specialty']})"
    appt = {
        "id": str(uuid.uuid4()), "owner_id": user["user_id"], "hospital_id": h["id"], "hospital_name": h["name"],
        "hospital_city": h["city"], "hospital_helpdesk": h["helpdesk"], "doctor_id": body.doctor_id, "doctor_name": doc_name,
        "date": body.date, "time": body.time, "purpose": body.purpose[:200], "notes": body.notes[:500],
        "status": "upcoming", "reminder_sent": False, "app_origin": _origin(request),
        "created_at": datetime.now(timezone.utc).isoformat(),
    }
    await db.appointments.insert_one(appt.copy())
    return appt


@router.get("/appointments", response_model=list[Appointment])
async def list_appointments(user: dict = Depends(require_user)):
    return await db.appointments.find({"owner_id": user["user_id"]}, NO_ID).sort([("date", 1), ("time", 1)]).to_list(200)


@router.patch("/appointments/{id}", response_model=Appointment)
async def update_appointment(id: str, body: AppointmentUpdate, user: dict = Depends(require_user)):
    if body.status not in ("upcoming", "completed", "cancelled"):
        raise HTTPException(400, "Invalid status")
    res = await db.appointments.find_one_and_update({"id": id, "owner_id": user["user_id"]},
                                                    {"$set": {"status": body.status}}, projection=NO_ID, return_document=True)
    if not res:
        raise HTTPException(404, "Appointment not found")
    return res


def _reminder_html(a: dict) -> str:
    origin = a.get("app_origin") or ""
    link = (f'<p><a href="{escape(origin)}/hospitals/{escape(a["hospital_id"])}" style="color:#0D9488">View hospital details & directions</a></p>'
            if origin.startswith("https://") else "")
    doctor = f"<tr><td style='padding:4px 0;color:#475569'>Doctor</td><td><strong>{escape(a['doctor_name'])}</strong></td></tr>" if a.get("doctor_name") else ""
    purpose = f"<tr><td style='padding:4px 0;color:#475569'>Purpose</td><td>{escape(a['purpose'])}</td></tr>" if a.get("purpose") else ""
    return (
        '<table role="presentation" width="100%" style="background:#F8FAFC"><tr><td style="padding:24px;font-family:Arial,sans-serif;color:#0F172A">'
        f'<h2 style="margin:0 0 12px;color:#042F2E">Reminder: your appointment is on {escape(a["date"])}</h2>'
        '<table role="presentation" style="font-size:14px">'
        f"<tr><td style='padding:4px 12px 4px 0;color:#475569'>Hospital</td><td><strong>{escape(a['hospital_name'])}</strong>, {escape(a['hospital_city'])}</td></tr>"
        f"{doctor}<tr><td style='padding:4px 0;color:#475569'>Time</td><td><strong>{escape(a['time'])}</strong> (IST)</td></tr>{purpose}"
        f"<tr><td style='padding:4px 0;color:#475569'>Help desk</td><td>{escape(a['hospital_helpdesk'])}</td></tr></table>"
        '<p style="font-size:14px">Carry a photo ID, your previous reports and prescriptions, and your Ayushman / insurance card if applicable.</p>'
        f"{link}"
        f'<p style="font-size:12px;color:#888">Sent by {escape(EMAIL_FROM_NAME)} because you saved this appointment.</p></td></tr></table>'
    )


async def send_reminder(a: dict) -> bool:
    email = await run_in_threadpool(_user_email, a["owner_id"])
    if not email:
        return False
    await send_email(to=[email], subject=f"Reminder: appointment at {a['hospital_name']} on {a['date']}",
                     html=_reminder_html(a), idempotency_key=f"appt-reminder-{a['id']}")
    return True


async def run_reminders(run_id: str) -> None:
    if await db.cron_runs.find_one({"run_id": run_id}):
        return
    await db.cron_runs.insert_one({"run_id": run_id, "at": datetime.now(timezone.utc)})
    tomorrow = (_today_ist() + timedelta(days=1)).isoformat()
    due = await db.appointments.find({"date": tomorrow, "status": "upcoming", "reminder_sent": False}, NO_ID).to_list(200)
    for a in due:
        claimed = await db.appointments.update_one({"id": a["id"], "reminder_sent": False}, {"$set": {"reminder_sent": True}})
        if not claimed.modified_count:
            continue
        try:
            if not await send_reminder(a):
                await db.appointments.update_one({"id": a["id"]}, {"$set": {"reminder_sent": False}})
        except Exception as exc:
            logger.error("reminder failed for %s: %s", a["id"], exc)
            await db.appointments.update_one({"id": a["id"]}, {"$set": {"reminder_sent": False}})
        await asyncio.sleep(1)


@router.post("/cron/appointment-reminders", status_code=202)
async def cron_reminders(request: Request, background: BackgroundTasks):
    secret = os.environ.get("WEBHOOK_CRON_SECRET", "")
    auth = request.headers.get("authorization", "")
    token = auth[7:] if auth.lower().startswith("bearer ") else ""
    if not secret or not token or not hmac.compare_digest(token, secret):
        raise HTTPException(401, "Unauthorized")
    run_id = request.headers.get("x-webhook-id") or str(uuid.uuid4())
    background.add_task(run_reminders, run_id)
    return {"accepted": True, "run_id": run_id}


@router.post("/appointments/{id}/send-reminder")
async def send_reminder_now(id: str, user: dict = Depends(require_user)):
    a = await db.appointments.find_one({"id": id, "owner_id": user["user_id"]}, NO_ID)
    if not a:
        raise HTTPException(404, "Appointment not found")
    email = await run_in_threadpool(_user_email, user["user_id"])
    if not email:
        raise HTTPException(400, "No email address on your account")
    now = datetime.now(timezone.utc)
    await send_email(to=[email], subject=f"Reminder: appointment at {a['hospital_name']} on {a['date']}",
                     html=_reminder_html(a), idempotency_key=f"appt-manual-{a['id']}-{int(now.timestamp() // 60)}")
    return {"status": "sent", "to": email}
