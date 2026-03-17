# Healthcare App

Senior care visualization and monitoring platform.

## Structure

```
App/
├── backend/           # FastAPI backend (patients, Twilio, care notes)
├── frontend/          # Next.js app (3D hospital, Doctor dashboard)
├── livemonitoring-cv/ # Voice chatbot + fall detection launchers
└── scripts/           # Deploy and ops scripts (Vultr, MongoDB)
```

## Quick Start

**Backend** (API + Twilio):
```bash
cd backend
python -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
```

**Frontend**:
```bash
cd frontend
npm install && npm run dev
```

**Live monitoring + CV** (voice chatbot with fall detection):
```bash
cd livemonitoring-cv
./run_voice_chatbot.sh
```

## Environment

- `backend/.env` — Backend (MongoDB, Twilio, ElevenLabs, Gemini)
- `frontend/.env` — Frontend (DOCTOR_API_BASE_URL, GEMINI_API_KEY)
