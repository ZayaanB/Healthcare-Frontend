# Live Monitoring + CV

Live monitoring and computer vision components for the healthcare app.

## Components

| Component | Description | Location |
|-----------|-------------|----------|
| **Voice Chatbot** | Real-time microphone check-in (daily, physician, fall). Uses ElevenLabs STT/TTS + Gemini/OpenRouter for care notes. | `../backend/voice_chatbot.py` |
| **Fall Detection** | MediaPipe Pose camera feed. Detects falls and triggers post-fall check-in. | `../backend/fall_detection.py` |

## Run Voice Chatbot (with fall detection)

```bash
cd ../backend
python -m venv .venv && .venv/bin/pip install -r requirements.txt
.venv/bin/python voice_chatbot.py
```

Requires: `ELEVENLABS_API_KEY` and `GEMINI_API_KEY` (or `OPENROUTER_API_KEY`) in `../backend/.env`.

## Run Fall Detection Only

Fall detection is integrated into the voice chatbot. Run `voice_chatbot.py` to enable fall detection (camera feed + optional mic).

## Run Backend API (with optional voice chatbot)

```bash
cd ../backend
ENABLE_LOCAL_VOICE_CHATBOT=1 .venv/bin/uvicorn main:app --host 0.0.0.0 --port 8000
```
