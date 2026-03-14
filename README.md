# Elderly Care Visualization

Next.js App Router prototype for elderly-care floor-plan visualization and patient-condition inspection.

## What it does

- Keeps one persistent React Three Fiber canvas for both overview and patient modes.
- Boots into a mock hospital overview inspired by the provided reference floor plan.
- Accepts PNG/JPG uploads and attempts rich analysis through a local Python/OpenCV sidecar.
- Falls back to a lightweight browser-worker heuristic reconstruction when the sidecar is unavailable.
- Loads the provided GLTF human model, normalizes it into a usable upright body space, and places condition markers from a centralized anchor map.

## Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Three.js with `@react-three/fiber` and `@react-three/drei`
- Zustand
- Optional Gemini cleanup via server-side API key
- Optional Python FastAPI + OpenCV sidecar for richer analysis

## Run the web app

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Optional rich analysis sidecar

```bash
cd analysis_service
python -m venv .venv
.venv\\Scripts\\activate
pip install -r requirements.txt
uvicorn app:app --reload --port 8787
```

Set `ANALYSIS_SERVICE_URL=http://127.0.0.1:8787` in `.env`.

## Environment

Copy `.env.example` to `.env` and fill in only what you need:

- `ANALYSIS_SERVICE_URL` enables the Python/OpenCV path.
- `GEMINI_API_KEY` enables Gemini cleanup when the upload toggle is on.
- `NEXT_PUBLIC_UPLOAD_MAX_MB` controls client-side size validation.
- `NEXT_PUBLIC_ANALYSIS_MAX_SIDE_PX` caps fallback worker processing size.

## Validation

```bash
npm run typecheck
npm run build
npm test
```

## Model credit

The bundled human model credit is preserved in [public/credits/human-model.txt](/d:/Repositories/Hackathons/Healthcare-Frontend/public/credits/human-model.txt).
