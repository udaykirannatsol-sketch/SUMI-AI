export interface BlueprintFile {
  path: string;
  title: string;
  language: string;
  summary: string;
  content: string;
}

export const BLUEPRINT_FILES: BlueprintFile[] = [
  {
    path: 'capacitor.config.json',
    title: 'Android APK (Capacitor)',
    language: 'json',
    summary: 'Ready-to-use Capacitor config to wrap SUMI AI into a real Android APK file and install it on any Android phone.',
    content: `{
  "appId": "com.sumiai.assistant",
  "appName": "SUMI AI",
  "webDir": "dist",
  "bundledWebRuntime": false,
  "server": {
    "androidScheme": "https",
    "cleartext": false
  },
  "android": {
    "backgroundColor": "#07060b",
    "allowMixedContent": false
  }
}
`,
  },
  {
    path: '.github/workflows/build-android-apk.yml',
    title: 'Auto Build APK (GitHub Actions)',
    language: 'yaml',
    summary: 'Push this project to GitHub and automatically download a compiled app-debug.apk without installing Android Studio.',
    content: `name: Build SUMI AI Android APK

on:
  workflow_dispatch:
  push:
    branches: [ main, master ]

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Setup Java 21
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21

      - name: Install dependencies & build web app
        run: |
          npm install
          npm run build

      - name: Add Capacitor Android project & sync
        run: |
          npm install @capacitor/core @capacitor/cli @capacitor/android
          if [ ! -d "android" ]; then
            npx cap add android
          fi
          npx cap sync android

      - name: Build Debug APK
        working-directory: android
        run: ./gradlew assembleDebug

      - name: Upload APK artifact
        uses: actions/upload-artifact@v4
        with:
          name: sumi-ai-android-apk
          path: android/app/build/outputs/apk/debug/app-debug.apk
`,
  },
  {
    path: 'mobile-blueprint/ANDROID_APK_GUIDE.md',
    title: 'Build Android APK Guide',
    language: 'markdown',
    summary: 'Exact steps to install SUMI AI on Android via Chrome PWA, build a cloud APK via GitHub Actions, or fix APK install errors.',
    content: `# Install SUMI AI on Android

## Easiest Option: Install Directly on Phone (No APK Needed)
1. Open the deployed SUMI AI web link directly in **Google Chrome** on your Android phone (not inside the AI Studio preview frame).
2. Tap Chrome menu (**⋮**) → **Install app** (or **Add to Home screen**).
3. SUMI AI installs onto your home screen with its purple icon and opens full-screen like a native app.

## Build a Real \`.apk\` File (Without Android Studio)
1. Download the ZIP from SUMI AI and push the files to a **GitHub** repository.
2. In GitHub, open the **Actions** tab → **Build SUMI AI Android APK** → **Run workflow**.
3. When finished, download \`sumi-ai-android-apk\` and extract \`app-debug.apk\`.
4. Copy \`app-debug.apk\` to your Android phone and tap it to install.

## Build a Real \`.apk\` File (With Android Studio)
\`\`\`bash
npm install
npm run build
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync android
npx cap open android
\`\`\`
Then click **Build → Build Bundle(s) / APK(s) → Build APK(s)**.

## Common "APK Not Installed" Fixes
- **Downloaded a \`.zip\` instead of \`.apk\`**: Android cannot install \`.zip\` files directly — extract and build the \`.apk\` using GitHub Actions or Android Studio above.
- **Install from unknown sources blocked**: Open **Settings → Apps → Install unknown apps → Files/Chrome → Allow from this source**.
- **Signature conflict**: Uninstall any older test copy of SUMI AI before installing a newly built APK.
- **Google Play Protect warning**: Tap **More details → Install anyway** for your own debug APK.
- **Backend URL Note**: In \`capacitor.config.json\`, add \`"url": "https://YOUR_DEPLOYED_URL"\` inside \`server\` so \`/api/chat\` and \`/api/sarvam/*\` connect securely over HTTPS.
`,
  },
  {
    path: 'mobile-blueprint/README.md',
    title: 'Setup & Architecture Guide',
    language: 'markdown',
    summary: 'Complete setup instructions for the SUMI AI web app, Sarvam AI Telugu voice, Flutter Android app, and FastAPI + PostgreSQL backend.',
    content: `# SUMI AI — Full-Stack Setup Guide

## 1. Environment Variables
Set the following environment variables in your server environment (never commit real keys):

\`\`\`env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
SARVAM_API_KEY="YOUR_SARVAM_API_KEY"
DATABASE_URL="postgresql+asyncpg://postgres:password@localhost:5432/sumi_ai"
JWT_SECRET="REPLACE_WITH_RANDOM_64_CHAR_HEX"
\`\`\`

> **Important Security Note**: If an API key was ever pasted into chat or logs, rotate it immediately in the Sarvam AI / Google AI Studio console and add the fresh key as an environment secret.

## 2. Running the Web Application (React + Express + Vite)
\`\`\`bash
npm install
npm run dev
\`\`\`
Open \`http://localhost:3000\`. All Gemini and Sarvam AI calls run securely through the Express backend (\`/api/chat\`, \`/api/sarvam/stt\`, \`/api/sarvam/tts\`, \`/api/sarvam/translate\`, \`/api/media/image\`, \`/api/media/video\`).

## 3. Running the Optional FastAPI + PostgreSQL Backend
\`\`\`bash
cd mobile-blueprint/backend
python -m venv .venv
source .venv/bin/activate
pip install fastapi uvicorn httpx python-dotenv sqlalchemy asyncpg pydantic passlib[bcrypt] pyjwt google-genai
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
\`\`\`

## 4. Running the Optional Flutter Android App
\`\`\`bash
cd mobile-blueprint/flutter_app
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000
\`\`\`

## Included Blueprint Modules
- \`backend/main.py\`: FastAPI REST + WebSocket chat, Sarvam AI Telugu STT/TTS/Translate, Gemini AI, JWT Auth
- \`backend/models.py\`: SQLAlchemy PostgreSQL models (Users, Conversations, Messages, VoicePreferences)
- \`flutter_app/lib/main.dart\`: Material 3 obsidian & purple Flutter UI starter with voice orb and chat screen
`,
  },
  {
    path: 'mobile-blueprint/backend/main.py',
    title: 'FastAPI Backend (Sarvam + Gemini)',
    language: 'python',
    summary: 'Python FastAPI server with Sarvam AI Telugu STT/TTS/Translate, Gemini chat, JWT password hashing, and WebSocket streaming.',
    content: `import os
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
`,
  },
  {
    path: 'mobile-blueprint/backend/models.py',
    title: 'PostgreSQL SQLAlchemy Models',
    language: 'python',
    summary: 'Relational schema for users, auth providers, conversations, messages, and Telugu voice preferences.',
    content: `import uuid
from datetime import datetime, timezone
from sqlalchemy import Boolean, DateTime, ForeignKey, String, Text
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column, relationship


class Base(DeclarativeBase):
    pass


class User(Base):
    __tablename__ = "users"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True, nullable=False)
    display_name: Mapped[str] = mapped_column(String(120), nullable=False)
    password_hash: Mapped[str | None] = mapped_column(String(255), nullable=True)
    google_sub: Mapped[str | None] = mapped_column(String(255), unique=True, nullable=True)
    preferred_language: Mapped[str] = mapped_column(String(8), default="auto")
    preferred_voice: Mapped[str] = mapped_column(String(32), default="anushka")
    auto_speak: Mapped[bool] = mapped_column(Boolean, default=False)
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    conversations: Mapped[list["Conversation"]] = relationship(back_populates="user", cascade="all, delete-orphan")


class Conversation(Base):
    __tablename__ = "conversations"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id: Mapped[str] = mapped_column(ForeignKey("users.id", ondelete="CASCADE"), index=True)
    title: Mapped[str] = mapped_column(String(160), default="New Chat")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))
    updated_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    user: Mapped["User"] = relationship(back_populates="conversations")
    messages: Mapped[list["Message"]] = relationship(back_populates="conversation", cascade="all, delete-orphan")


class Message(Base):
    __tablename__ = "messages"

    id: Mapped[str] = mapped_column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    conversation_id: Mapped[str] = mapped_column(ForeignKey("conversations.id", ondelete="CASCADE"), index=True)
    role: Mapped[str] = mapped_column(String(16), nullable=False)  # "user" | "assistant"
    content: Mapped[str] = mapped_column(Text, nullable=False)
    detected_language: Mapped[str] = mapped_column(String(8), default="en")
    created_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), default=lambda: datetime.now(timezone.utc))

    conversation: Mapped["Conversation"] = relationship(back_populates="messages")
`,
  },
  {
    path: 'mobile-blueprint/flutter_app/lib/main.dart',
    title: 'Flutter Android App Starter',
    language: 'dart',
    summary: 'Material Design 3 Flutter screen styled in obsidian black & purple with animated orb and backend API connection.',
    content: `import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;

const apiBaseUrl = String.fromEnvironment(
  'API_BASE_URL',
  defaultValue: 'http://10.0.2.2:8000',
);

void main() => runApp(const SumiAiApp());

class SumiAiApp extends StatefulWidget {
  const SumiAiApp({super.key});

  @override
  State<SumiAiApp> createState() => _SumiAiAppState();
}

class _SumiAiAppState extends State<SumiAiApp> {
  bool isDark = true;
  bool isTelugu = false;

  @override
  Widget build(BuildContext context) {
    final colorScheme = ColorScheme.fromSeed(
      seedColor: const Color(0xFF8B5CF6),
      brightness: isDark ? Brightness.dark : Brightness.light,
    );
    return MaterialApp(
      title: 'SUMI AI',
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
        colorScheme: colorScheme,
        scaffoldBackgroundColor: isDark ? const Color(0xFF07060B) : const Color(0xFFF7F6FA),
      ),
      home: SumiChatScreen(
        isDark: isDark,
        isTelugu: isTelugu,
        onToggleTheme: () => setState(() => isDark = !isDark),
        onToggleLang: () => setState(() => isTelugu = !isTelugu),
      ),
    );
  }
}

class SumiChatScreen extends StatefulWidget {
  const SumiChatScreen({
    super.key,
    required this.isDark,
    required this.isTelugu,
    required this.onToggleTheme,
    required this.onToggleLang,
  });

  final bool isDark;
  final bool isTelugu;
  final VoidCallback onToggleTheme;
  final VoidCallback onToggleLang;

  @override
  State<SumiChatScreen> createState() => _SumiChatScreenState();
}

class _SumiChatScreenState extends State<SumiChatScreen> {
  final TextEditingController _controller = TextEditingController();
  final List<Map<String, String>> _messages = [];
  bool _loading = false;

  Future<void> _sendMessage() async {
    final text = _controller.text.trim();
    if (text.isEmpty || _loading) return;
    setState(() {
      _messages.add({'role': 'user', 'content': text});
      _loading = true;
      _controller.clear();
    });
    try {
      final resp = await http.post(
        Uri.parse('\$apiBaseUrl/api/chat'),
        headers: {'Content-Type': 'application/json'},
        body: jsonEncode({
          'message': text,
          'language': widget.isTelugu ? 'te' : 'auto',
        }),
      );
      final data = jsonDecode(resp.body) as Map<String, dynamic>;
      setState(() {
        _messages.add({
          'role': 'assistant',
          'content': (data['reply'] ?? 'No response').toString(),
        });
      });
    } catch (e) {
      setState(() {
        _messages.add({'role': 'assistant', 'content': 'Connection error: \$e'});
      });
    } finally {
      setState(() => _loading = false);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        title: const Text('SUMI AI', style: TextStyle(fontWeight: FontWeight.w600)),
        actions: [
          TextButton(
            onPressed: widget.onToggleLang,
            child: Text(widget.isTelugu ? 'EN' : 'తెలుగు'),
          ),
          IconButton(
            onPressed: widget.onToggleTheme,
            icon: Icon(widget.isDark ? Icons.light_mode : Icons.dark_mode),
          ),
        ],
      ),
      body: Column(
        children: [
          Expanded(
            child: _messages.isEmpty
                ? Center(
                    child: Column(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Container(
                          width: 112,
                          height: 112,
                          decoration: const BoxDecoration(
                            shape: BoxShape.circle,
                            gradient: RadialGradient(
                              colors: [Color(0xFFC4B5FD), Color(0xFF7C3AED), Color(0xFF2E1065)],
                            ),
                          ),
                        ),
                        const SizedBox(height: 20),
                        Text(
                          widget.isTelugu ? 'నమస్కారం! నేను SUMI AI' : 'Hello, I am SUMI AI',
                          style: Theme.of(context).textTheme.headlineSmall,
                        ),
                      ],
                    ),
                  )
                : ListView.builder(
                    padding: const EdgeInsets.all(16),
                    itemCount: _messages.length,
                    itemBuilder: (context, index) {
                      final msg = _messages[index];
                      final isUser = msg['role'] == 'user';
                      return Align(
                        alignment: isUser ? Alignment.centerRight : Alignment.centerLeft,
                        child: Container(
                          margin: const EdgeInsets.only(bottom: 12),
                          padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
                          decoration: BoxDecoration(
                            color: isUser ? const Color(0xFF6D28D9) : Theme.of(context).colorScheme.surfaceContainerHighest,
                            borderRadius: BorderRadius.circular(14),
                          ),
                          child: Text(
                            msg['content'] ?? '',
                            style: TextStyle(color: isUser ? Colors.white : null),
                          ),
                        ),
                      );
                    },
                  ),
          ),
          SafeArea(
            child: Padding(
              padding: const EdgeInsets.all(12),
              child: Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _controller,
                      onSubmitted: (_) => _sendMessage(),
                      decoration: InputDecoration(
                        hintText: widget.isTelugu ? 'సందేశం టైప్ చేయండి...' : 'Ask SUMI AI anything...',
                        border: OutlineInputBorder(borderRadius: BorderRadius.circular(24)),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  IconButton.filled(
                    onPressed: _loading ? null : _sendMessage,
                    icon: const Icon(Icons.arrow_upward),
                  ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}
`,
  },
];
