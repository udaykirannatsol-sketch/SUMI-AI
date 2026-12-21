# SUMI AI — Full-Stack Setup Guide

## 1. Environment Variables
Set the following environment variables in your server environment (never commit real keys):

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
SARVAM_API_KEY="YOUR_SARVAM_API_KEY"
DATABASE_URL="postgresql+asyncpg://postgres:password@localhost:5432/sumi_ai"
JWT_SECRET="REPLACE_WITH_RANDOM_64_CHAR_HEX"
```

> **Important Security Note**: If an API key was ever pasted into chat or logs, rotate it immediately in the Sarvam AI / Google AI Studio console and add the fresh key as an environment secret.

## 2. Running the Web Application (React + Express + Vite)
```bash
npm install
npm run dev
```
Open `http://localhost:3000`. All Gemini and Sarvam AI calls run securely through the Express backend (`/api/chat`, `/api/sarvam/stt`, `/api/sarvam/tts`, `/api/sarvam/translate`, `/api/media/image`, `/api/media/video`).

## 3. Running the Optional FastAPI + PostgreSQL Backend
```bash
cd mobile-blueprint/backend
python -m venv .venv
source .venv/bin/activate
pip install fastapi uvicorn httpx python-dotenv sqlalchemy asyncpg pydantic passlib[bcrypt] pyjwt google-genai
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

## 4. Running the Optional Flutter Android App
```bash
cd mobile-blueprint/flutter_app
flutter pub get
flutter run --dart-define=API_BASE_URL=http://10.0.2.2:8000
```

## Included Blueprint Modules
- `backend/main.py`: FastAPI REST + WebSocket chat, Sarvam AI Telugu STT/TTS/Translate, Gemini AI, JWT Auth
- `backend/models.py`: SQLAlchemy PostgreSQL models (Users, Conversations, Messages, VoicePreferences)
- `flutter_app/lib/main.dart`: Material 3 obsidian & purple Flutter UI starter with voice orb and chat screen
