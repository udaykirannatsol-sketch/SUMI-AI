import os
import secrets
from datetime import datetime, timedelta, timezone
from typing import Optional

import httpx
import jwt
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, File, Form, HTTPException, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from google import genai
from passlib.context import CryptContext
from pydantic import BaseModel, Field

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
SARVAM_API_KEY = os.getenv("SARVAM_API_KEY", "")
JWT_SECRET = os.getenv("JWT_SECRET") or secrets.token_hex(32)
JWT_ALGORITHM = "HS256"

app = FastAPI(title="SUMI AI Backend API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=os.getenv("ALLOWED_ORIGINS", "http://localhost:3000").split(","),
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
bearer = HTTPBearer(auto_error=False)
gemini_client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=12000)
    language: str = Field(default="auto")  # "auto" | "en" | "te"


class TTSRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=1500)
    language_code: str = Field(default="te-IN")
    speaker: str = Field(default="anushka")


class TranslateRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)
    source_language_code: str = Field(default="en-IN")
    target_language_code: str = Field(default="te-IN")


def create_access_token(user_id: str, email: str) -> str:
    payload = {
        "sub": user_id,
        "email": email,
        "exp": datetime.now(timezone.utc) + timedelta(hours=24),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def verify_token(credentials: Optional[HTTPAuthorizationCredentials] = Depends(bearer)):
    if not credentials:
        raise HTTPException(status_code=401, detail="Authentication required")
    try:
        return jwt.decode(credentials.credentials, JWT_SECRET, algorithms=[JWT_ALGORITHM])
    except jwt.PyJWTError as exc:
        raise HTTPException(status_code=401, detail="Invalid or expired token") from exc


@app.get("/api/health")
async def health():
    return {
        "ok": True,
        "gemini_configured": bool(GEMINI_API_KEY),
        "sarvam_configured": bool(SARVAM_API_KEY),
    }


@app.post("/api/chat")
async def chat(req: ChatRequest):
    if not gemini_client:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY not configured")
    lang_hint = (
        "Respond clearly in Telugu (తెలుగు script)."
        if req.language == "te"
        else "Respond in English."
        if req.language == "en"
        else "Detect the user's language automatically and respond in Telugu if written in Telugu/Tenglish, otherwise English."
    )
    interaction = gemini_client.interactions.create(
        model="gemini-helium",
        input=req.message,
        system_instruction=f"You are SUMI AI, a warm, intelligent bilingual personal assistant. {lang_hint}",
        store=False,
    )
    return {"reply": interaction.output_text or ""}


@app.post("/api/sarvam/stt")
async def sarvam_stt(
    file: UploadFile = File(...),
    language_code: str = Form("te-IN"),
):
    if not SARVAM_API_KEY:
        raise HTTPException(status_code=503, detail="SARVAM_API_KEY not configured")
    audio_bytes = await file.read()
    async with httpx.AsyncClient(timeout=45.0) as client:
        resp = await client.post(
            "https://api.sarvam.ai/speech-to-text",
            headers={"api-subscription-key": SARVAM_API_KEY},
            data={"model": "saarika:v2.5", "language_code": language_code},
            files={"file": (file.filename or "audio.wav", audio_bytes, file.content_type or "audio/wav")},
        )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text)
    return resp.json()


@app.post("/api/sarvam/tts")
async def sarvam_tts(req: TTSRequest):
    if not SARVAM_API_KEY:
        raise HTTPException(status_code=503, detail="SARVAM_API_KEY not configured")
    async with httpx.AsyncClient(timeout=45.0) as client:
        resp = await client.post(
            "https://api.sarvam.ai/text-to-speech",
            headers={
                "api-subscription-key": SARVAM_API_KEY,
                "Content-Type": "application/json",
            },
            json={
                "inputs": [req.text],
                "target_language_code": req.language_code,
                "speaker": req.speaker,
                "model": "bulbul:v2",
                "enable_preprocessing": True,
            },
        )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text)
    return resp.json()


@app.post("/api/sarvam/translate")
async def sarvam_translate(req: TranslateRequest):
    if not SARVAM_API_KEY:
        raise HTTPException(status_code=503, detail="SARVAM_API_KEY not configured")
    async with httpx.AsyncClient(timeout=30.0) as client:
        resp = await client.post(
            "https://api.sarvam.ai/translate",
            headers={
                "api-subscription-key": SARVAM_API_KEY,
                "Content-Type": "application/json",
            },
            json={
                "input": req.text,
                "source_language_code": req.source_language_code,
                "target_language_code": req.target_language_code,
                "model": "mayura:v1",
            },
        )
    if resp.status_code >= 400:
        raise HTTPException(status_code=resp.status_code, detail=resp.text)
    return resp.json()


@app.websocket("/ws/chat")
async def websocket_chat(ws: WebSocket):
    await ws.accept()
    try:
        while True:
            prompt = await ws.receive_text()
            if not gemini_client:
                await ws.send_json({"error": "GEMINI_API_KEY not configured"})
                continue
            interaction = gemini_client.interactions.create(
                model="gemini-helium",
                input=prompt,
                system_instruction="You are SUMI AI, a bilingual Telugu and English personal assistant.",
                store=False,
            )
            await ws.send_json({"reply": interaction.output_text or ""})
    except WebSocketDisconnect:
        pass
