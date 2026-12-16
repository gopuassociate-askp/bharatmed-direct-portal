from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from pydantic import BaseModel

router = APIRouter()


class TranscribeResult(BaseModel):
    text: str
    reason: str | None = None


class TTSRequest(BaseModel):
    text: str


class TTSResult(BaseModel):
    url: str


@router.post("/voice/transcribe", response_model=TranscribeResult)
async def transcribe(audio: UploadFile = File(...), language: str | None = Form(None)):
    return TranscribeResult(text="", reason="local_browser_stt_preferred")


@router.post("/voice/tts", response_model=TTSResult)
async def tts(req: TTSRequest):
    raise HTTPException(501, "Use browser speechSynthesis in local mode")
