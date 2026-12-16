"""Shared Mongo handle — import `client`/`db` from here (server.py, routers, seed.py)."""

import logging
import os
from pathlib import Path

from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from pymongo import ASCENDING, DESCENDING, IndexModel

load_dotenv(Path(__file__).parent.parent / ".env")

mongo_url = os.environ.get("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ.get("DB_NAME", "swasthya_map")]

logger = logging.getLogger(__name__)

INDEXES: dict[str, list[IndexModel]] = {
    "hospitals": [IndexModel([("id", ASCENDING)], name="id", unique=True),
                  IndexModel([("state", ASCENDING), ("city", ASCENDING), ("rating", DESCENDING)], name="state_city_rating"),
                  IndexModel([("procedure_rates.procedure_id", ASCENDING)], name="procedure"),
                  IndexModel([("pincode", ASCENDING)], name="pincode")],
    "doctors": [IndexModel([("id", ASCENDING)], name="id", unique=True),
                IndexModel([("hospital_id", ASCENDING)], name="hospital"),
                IndexModel([("state", ASCENDING), ("city", ASCENDING), ("specialty", ASCENDING)], name="loc_spec")],
    "chat_messages": [IndexModel([("session_id", ASCENDING), ("created_at", ASCENDING)], name="session_created")],
    "health_records": [IndexModel([("owner_id", ASCENDING), ("is_deleted", ASCENDING), ("created_at", DESCENDING)], name="owner_created"),
                       IndexModel([("id", ASCENDING)], name="id", unique=True)],
    "appointments": [IndexModel([("id", ASCENDING)], name="id", unique=True),
                     IndexModel([("owner_id", ASCENDING), ("date", ASCENDING)], name="owner_date"),
                     IndexModel([("date", ASCENDING), ("status", ASCENDING), ("reminder_sent", ASCENDING)], name="due")],
    "cron_runs": [IndexModel([("run_id", ASCENDING)], name="run_id", unique=True)],
    "reminder_requests": [IndexModel([("owner_id", ASCENDING), ("at", DESCENDING)], name="owner_at")],
    "health_analyses": [IndexModel([("owner_id", ASCENDING), ("created_at", DESCENDING)], name="owner_created")],
}


async def ensure_indexes() -> None:
    for collection, models in INDEXES.items():
        for model in models:
            try:
                await db[collection].create_indexes([model])
            except Exception as exc:
                logger.error("ensure_indexes(%s.%s): %s", collection, model.document["name"], exc)
