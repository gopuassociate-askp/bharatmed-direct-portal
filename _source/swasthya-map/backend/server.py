import asyncio
from contextlib import asynccontextmanager, suppress
from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from lib.db import client, db, ensure_indexes
from lib.seeding import seed
from clerk_auth import clerk_router
from routers import directory, assistant, health, appointments, voice

logger = logging.getLogger(__name__)


async def _startup():
    await ensure_indexes()
    try:
        n = await seed()
        if n:
            logger.info("seeded %s hospitals", n)
    except Exception as exc:
        logger.error("seed failed: %s", exc)


@asynccontextmanager
async def lifespan(app: FastAPI):
    app.state.index_task = asyncio.create_task(_startup())
    yield
    app.state.index_task.cancel()
    with suppress(asyncio.CancelledError):
        await app.state.index_task
    client.close()


app = FastAPI(lifespan=lifespan)
api_router = APIRouter(prefix="/api")


@api_router.get("/")
async def root():
    return {"message": "Swasthya Map API"}


api_router.include_router(directory.router)
api_router.include_router(assistant.router)
api_router.include_router(health.router)
api_router.include_router(appointments.router)
api_router.include_router(voice.router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)

app.include_router(clerk_router)
app.include_router(api_router)
