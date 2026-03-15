# Hospital Care Visualization

Next.js App Router prototype for hospital floor-plan visualization and patient-condition inspection.

## What it does

- Keeps one persistent React Three Fiber canvas for both overview and patient modes.
- Boots into a default hospital layout inspired by the provided reference floor plan.
- Accepts PNG/JPG uploads and attempts rich analysis through a local Python/OpenCV sidecar.
- Falls back to a lightweight browser-worker heuristic reconstruction when the sidecar is unavailable.
- Loads the provided GLTF human model, normalizes it into a usable upright body space, and places condition markers from a centralized anchor map.
- Leaves rooms grey and non-clickable until live room JSON is applied.

## Stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Three.js with `@react-three/fiber` and `@react-three/drei`
- Zustand
- Optional Gemini cleanup via server-side API key
- Optional Python FastAPI + OpenCV sidecar for richer analysis

## Default behavior

- The app can still reconstruct a floor plan from an upload or restore the built-in default layout.
- Reconstructing a layout only creates the room geometry and labels.
- Rooms do not become active patient rooms until live JSON data is posted to the live room-data route.
- If only 2 room JSON records are sent, only 2 rooms will be clickable. All other care rooms stay grey and inactive.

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

## Live room-data backend integration

The frontend is now prepared for a backend to send room and patient JSON separately from floor-plan analysis.

### Routes

- `GET /api/live-room-data`
  - Returns the full example template and all allowed enum options.
- `POST /api/live-room-data`
  - Accepts live room/patient JSON and maps it onto available room slots in the supplied `baseFloorplan`.
  - If `baseFloorplan` is omitted, the route falls back to the built-in default layout.

### Request shape

Send JSON with this shape:

```json
{
  "rooms": [
    {
      "roomExternalId": "WARD-A-101",
      "roomName": "Room A-101",
      "roomLabel": "A-101",
      "parsedLabel": "Room A-101",
      "roomType": "care",
      "priority": "high",
      "occupancyStatus": "occupied",
      "confidence": 1,
      "displayColor": "#e79653",
      "patient": {
        "id": "PT-2048",
        "displayId": "PT-2048",
        "age": 82,
        "summary": "High-support patient record with two active monitored issues.",
        "conditions": [
          {
            "id": "PT-2048-heart-1",
            "label": "Cardiac rhythm review",
            "bodyArea": "heart",
            "severity": "high",
            "color": "#e79653",
            "shortDescription": "Short irregular rhythm episodes noted during transfer windows.",
            "detailedNotes": "Keep transfer strain low and document symptom timing with any rhythm irregularity reports.",
            "monitoring": "Telemetry review every 30 to 60 minutes.",
            "recommendedSupport": "Head-elevated rest and assisted low-exertion transfers."
          }
        ]
      }
    }
  ]
}
```

If you are applying live data against the currently loaded analyzed layout, also include:

```json
{
  "baseFloorplan": { "...current parsed floorplan object..." }
}
```

### Field defaults

If a field is omitted, the app normalizes it like this:

- Missing strings become `""`
- Missing room priority becomes `'none'`
- Missing room color becomes grey: `#c9d3da`
- Missing room type becomes `'care'`
- Missing occupancy becomes `'unknown'`
- Missing condition severity becomes `'low'`
- Missing condition color becomes grey: `#c9d3da`
- Missing condition body area becomes `'abdomen'`

### Allowed values

- `priority`: `none`, `low`, `medium`, `high`, `critical`
- `roomType`: `care`, `nonCare`, `unknown`
- `occupancyStatus`: `occupied`, `vacant`, `observation`, `unknown`
- `severity`: `low`, `medium`, `high`, `critical`
- `bodyArea`: `head`, `chest`, `heart`, `lungs`, `liver`, `abdomen`, `leftArm`, `rightArm`, `leftLeg`, `rightLeg`

### Important room-click behavior

- Only rooms that receive a patient record from the live JSON feed become clickable.
- All care rooms without a live JSON assignment are forced to:
  - grey priority
  - `priority: "none"`
  - `occupancyStatus: "unknown"`
  - no `patientId`
- Non-clickable rooms remain visible but cannot open patient detail mode.

### Backend usage example

From your backend, post JSON to the frontend:

```bash
curl -X POST http://localhost:3000/api/live-room-data \
  -H "Content-Type: application/json" \
  -d @public/examples/live-room-data.template.json
```

You can also fetch the latest template directly:

```bash
curl http://localhost:3000/api/live-room-data
```

### Frontend helper

If you want to apply live data from client code, use:

- `syncLiveRoomFeedToStore(...)` from [src/lib/live-data/client.ts](/d:/Repositories/Hackathons/Healthcare-Frontend/src/lib/live-data/client.ts)

That helper automatically includes the currently loaded floorplan, posts the payload, and updates the Zustand store in one step.

### Example template file

The full example payload is available here:

- [public/examples/live-room-data.template.json](/d:/Repositories/Hackathons/Healthcare-Frontend/public/examples/live-room-data.template.json)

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
