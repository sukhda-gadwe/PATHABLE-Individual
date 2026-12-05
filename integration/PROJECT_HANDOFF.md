# PATHABLE — Project Continuity & Engineering Handoff

**Last Updated:** 2026-12-05
**Maintained by:** Integration Lead (Sukhda)
**Repository:** https://github.com/sukhda-gadwe/PATHABLE-Individual.git (`main`)

---

## 1. Project Overview & Hackathon Problem Statement

**PATHABLE** is an accessibility-focused pedestrian navigation and civic barrier reporting web application built for a hackathon.

**Problem Statement:**
Pedestrians with mobility aids, visual impairments, strollers, or temporary mobility needs frequently encounter unmapped physical barriers—broken footpaths, construction blockages, missing or damaged curb ramps, stairs without step-free alternatives, narrow walkways, and open drains. At the same time, municipal officials receive fragmented duplicate complaints without automated categorization or objective triage scoring. PATHABLE connects pedestrian accessibility reporting and route checking with AI-assisted complaint classification, geographic duplicate consolidation, and weighted priority scoring.

---

## 2. Project Objectives & Major Features

- **Pedestrian Portal (UI prototyped, mock-backed):**
  - Pedestrian login and guest access mode.
  - Summary dashboard with session complaint counts and accessibility notices.
  - Continuous route accessibility checker across mobility profiles (wheelchair/mobility aid, low vision/tactile, step-free/stroller, general pedestrian).
  - Accessibility barrier reporting form with location, category, severity, affected groups, and photo attachment metadata.
  - Complaint tracking by reference ID and stage filter (`Submitted`, `Under Review`, `Assigned to Field Team`, `Resolved`).
- **Official Dashboard (developed separately; pending handover):**
  - Municipal triage view for reviewing prioritized consolidated issues, updating resolution stages, and tracking route impacts.
- **Backend Intelligence & Routing:**
  - AI-assisted barrier classification (Gemini API + deterministic keyword fallback) — **implemented**.
  - Geographic & category-based duplicate detection (`<= 20 m` Haversine) — **implemented**.
  - Weighted priority calculation (`P = 0.10A + 0.15S + 0.20R + 0.25D + 0.30N`) — **implemented**.
  - SQLite/SQLAlchemy persistence and accessibility-aware pedestrian routing — **pending teammate handover**.

---

## 3. Complete Technology Stack

| Layer | Technologies | Notes |
| --- | --- | --- |
| **Backend Runtime & API** | Python (`3.14.4` local), FastAPI, Uvicorn (`uvicorn[standard]`) | Configured with `/api/v1` prefix |
| **Config & Validation** | Pydantic, `pydantic-settings`, `python-dotenv` | Reads `.env` / environment variables |
| **Database (Planned)** | SQLite, SQLAlchemy (`sqlalchemy` in `requirements.txt`) | `DATABASE_URL=sqlite:///./pathable.db`; models pending Srushti's handover |
| **AI Classification** | Gemini REST API (`gemini-2.5-flash` via `urllib.request`) + regex fallback | Zero extra pip dependencies required |
| **Frontend** | React (`^19.0.0`), React DOM (`^19.0.0`), Vite (`^6.2.0` / `6.4.6` installed), `@vitejs/plugin-react` (`^4.3.4`), JavaScript (ESM) | Plain CSS only (no Bootstrap or Tailwind) |
| **Maps (Planned)** | Leaflet / OpenStreetMap | Currently a schematic placeholder in `RouteMap.jsx`; `leaflet` not installed yet |
| **Version Control** | Git, GitHub | Remote `origin`: `PATHABLE-Individual.git` |

---

## 4. Current Folder Structure

```text
PathAble/
├── .gitignore
├── PedestrianPortal-src/                  # Untracked duplicate copy at root (cleanup candidate)
├── PedestrianPortal-src.zip               # Untracked handover archive at root (cleanup candidate)
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   ├── .ven/                              # Local virtual environment directory
│   ├── .venv/                             # Local virtual environment directory
│   └── app/
│       ├── __init__.py
│       ├── main.py
│       ├── core/
│       │   ├── __init__.py
│       │   └── config.py
│       ├── routers/
│       │   ├── __init__.py
│       │   ├── auth.py                    # Placeholder APIRouter
│       │   ├── official.py                # Placeholder APIRouter
│       │   ├── routes.py                  # Placeholder APIRouter
│       │   └── submissions.py             # Placeholder APIRouter
│       ├── schemas/
│       │   └── __init__.py                # Package marker only
│       ├── services/
│       │   ├── __init__.py
│       │   ├── ai_classifier.py           # Implemented
│       │   ├── duplicate_detector.py      # Implemented
│       │   └── priority_calculator.py     # Implemented
│       └── utils/
│           └── __init__.py                # Package marker only
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   ├── node_modules/                      # Installed locally (gitignored)
│   ├── dist/                              # Production build output (gitignored)
│   ├── public/
│   │   └── favicon.svg
│   └── src/
│       ├── App.css                        # Legacy placeholder landing styles (unused by App.jsx)
│       ├── App.jsx                        # Mounts <PedestrianPortal initialPage={PORTAL_PAGES.LOGIN} />
│       ├── index.css
│       ├── main.jsx
│       ├── components/pedestrian/         # 6 integrated components from Shilpa
│       ├── data/
│       │   └── pedestrianMockData.js      # Mock routes, complaints, lookups
│       ├── pages/pedestrian/              # 6 JSX pages + index.js barrel export
│       └── styles/
│           └── pedestrian.css             # Scoped under .pedestrian-portal and .ped-*
└── integration/
    ├── INTEGRATION_CHECKLIST.md
    ├── PROJECT_HANDOFF.md                 # This document
    └── shilpa_handover/
        └── PedestrianPortal-src/          # Original unmodified handover copy (15 files)
```

---

## 5. Team Members & Responsibilities

| Team Member | Ownership | Current Status |
| --- | --- | --- |
| **Sukhda** | Integration Lead, FastAPI architecture, AI classification, duplicate detection, priority calculation, central frontend shell | Backend foundation, 3 core services, central Vite app, and Shilpa portal integration complete |
| **Shilpa** | Pedestrian Portal Frontend | Handed over (`integration/shilpa_handover/PedestrianPortal-src/`) and integrated into `frontend/src/` |
| **Vibha** | Official Dashboard Frontend | Maintained separately; handover to `integration/` pending |
| **Srushti** | SQLite/SQLAlchemy database models, DB operations, and pedestrian accessibility routing | Maintained separately; handover to `integration/` pending |

---

## 6. Backend Implementation & Completed Services

All three backend domain services in `backend/app/services/` are **implemented, stateless, database-independent, and tested standalone**:

### A. AI Complaint Classification (`backend/app/services/ai_classifier.py`)
- **Entrypoint:** `classify_complaint(description, image=None)`
- **Categories (8):** `DAMAGED_FOOTPATH`, `BLOCKED_FOOTPATH`, `MISSING_RAMP`, `BROKEN_RAMP`, `STAIRS_OR_STEP`, `INSUFFICIENT_WIDTH`, `OPEN_DRAIN`, `OTHER`.
- **Behavior:**
  - Uses Gemini REST API (`https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent`, default `gemini-2.5-flash`, configurable via `GEMINI_MODEL`) when `GEMINI_API_KEY` is configured in the environment. Supports optional `image` inputs (`bytes`, `bytearray`, file paths, base64 data URIs, or file-like objects).
  - Deterministically falls back to weighted regex pattern matching (`_classify_with_keywords`) if `GEMINI_API_KEY` is unset/empty or if Gemini fails/errors. Patterns are ordered from specific barrier types (`MISSING_RAMP`, `BROKEN_RAMP`, `OPEN_DRAIN`, etc.) to general surface damage (`DAMAGED_FOOTPATH`).
  - Returns `{"category": str, "confidence": float, "method": "gemini" | "keyword_fallback"}`.
  - Explicitly does not claim whether a complaint is genuine or resolved.

### B. Duplicate Complaint Detection (`backend/app/services/duplicate_detector.py`)
- **Entrypoint:** `detect_duplicate(new_submission, existing_issues, max_distance_meters=20.0)`
- **Behavior:**
  - Calculates great-circle distance using the Haversine formula (`EARTH_RADIUS_METERS = 6_371_000.0`) with a maximum matching radius of `20.0` metres.
  - Matches normalized categories via modular `categories_match(...)` (currently exact match, with `RELATED_CATEGORIES` mapping hook for future expansion).
  - Selects the nearest matching consolidated issue when multiple qualify; returns `is_duplicate=False` and `None` fields if none match.
  - Rejects missing, boolean, non-numeric, non-finite, or out-of-range coordinates (`lat` outside `[-90, 90]`, `lon` outside `[-180, 180]`) without crashing or false-matching.
  - Read-only: preserves individual submissions and returns `matched_issue_id` so the future DB layer can associate multiple Track IDs with one consolidated issue.

### C. Weighted Priority Calculation (`backend/app/services/priority_calculator.py`)
- **Entrypoint:** `calculate_priority(alternative_available, severity, route_importance, duration_days, report_count)`
- **Formula:** `P = 0.10A + 0.15S + 0.20R + 0.25D + 0.30N` (computed in integer hundredths to avoid binary float boundary drift).
- **Normalization & Validation:**
  - `A`: `alternative_available` (`bool` required) → `True = 1`, `False = 5`.
  - `S`: `severity` (`int` `1–5`) — used directly without random regeneration.
  - `R`: `route_importance` (`int` `1–5`) — used directly without random regeneration.
  - `D`: `duration_days` (finite number `>= 0`) → `0–1 = 1`, `2–3 = 2`, `4–7 = 3`, `8–14 = 4`, `>14 = 5`.
  - `N`: `report_count` (`int >= 1`) → `1 = 1`, `2–3 = 2`, `4–6 = 3`, `7–10 = 4`, `>10 = 5`.
- **Priority Bands:** `HIGH` (`>= 3.5`), `MEDIUM` (`>= 2.5` and `< 3.5`), `LOW` (`< 2.5`).
- **Return:** `{"priority_score": float, "priority_level": str, "normalized_inputs": {"A", "S", "R", "D", "N"}}`.

---

## 7. Backend Implementation Status & Pending Work

| Component | Status | Details |
| --- | --- | --- |
| `app/main.py` | **Implemented (minimal)** | Initializes `FastAPI`, defines `GET /` and `GET /api/v1/health`, mounts `api_v1_router` |
| `app/core/config.py` | **Implemented** | Loads `app_name`, `app_version`, `environment`, `debug`, `api_v1_prefix`, `database_url` via `BaseSettings` |
| `app/services/*.py` | **Implemented (standalone)** | Ready to be imported by routers; not yet wired to HTTP endpoints |
| `app/routers/*.py` | **Placeholder only** | `auth.py`, `submissions.py`, `official.py`, `routes.py` define empty `APIRouter`s with prefixes `/auth`, `/submissions`, `/official`, `/routes` |
| `app/schemas/` & `app/utils/` | **Empty** | Only `__init__.py` package markers exist |
| CORS & `.env` | **Pending** | No CORS middleware configured in `main.py`; no active `backend/.env` file created yet (only `.env.example` exists) |

---

## 8. Frontend Implementation Status

- **Central React + Vite Application (`frontend/`):**
  - Configured with React 19, Vite 6, plain CSS (`index.css`), and `App.jsx`.
  - `App.jsx` was updated to render `<PedestrianPortal initialPage={PORTAL_PAGES.LOGIN} />` directly (replacing the initial `.landing` placeholder page).
- **Shilpa's Pedestrian Portal (`frontend/src/`):**
  - All 15 handover files copied verbatim into `components/pedestrian/`, `data/`, `pages/pedestrian/`, and `styles/`.
  - **Implemented UI (Mock-backed):**
    - `PedestrianLogin.jsx`: Email/username & password validation + simulated login + "Continue as Guest Pedestrian".
    - `PedestrianDashboard.jsx`: Metrics cards, quick actions, and mock notices.
    - `ContinuousAccessibility.jsx`: Route search via `RouteSelector`, schematic `RouteMap` placeholder, and `AccessibilityResult` using `lookupMockRoute`.
    - `ReportConcern.jsx`: `ReportForm` validation + client-side `PATH-2026-2001+` ID generation stored in React state.
    - `TrackComplaint.jsx`: Search by complaint ID, stage filtering, and `ComplaintStatus` timeline view.
  - **Pending:** Live backend API integration, Leaflet/OSM interactive map in `RouteMap.jsx`, and URL routing (`react-router-dom` is not used; navigation uses React state in `PedestrianPortal.jsx`).
- **Vibha's Official Dashboard:**
  - Currently maintained separately by Vibha. Not yet present in `integration/` or `frontend/`.

---

## 9. Integration Progress & Verification Results

| Check | Status | Observed Result |
| --- | --- | --- |
| `ai_classifier.py` fallback & mocked Gemini | **Tested** | All 8 categories classified accurately (`keyword_fallback`); mocked `gemini` success and timeout fallback passed |
| `duplicate_detector.py` built-in tests | **Tested** | All 5 scenarios passed (`<=20m`, `>20m`, different category, nearest multi-match, missing/invalid coords) |
| `priority_calculator.py` built-in tests | **Tested** | Minimum/maximum scores, `2.50`/`3.50` boundaries, bucket edges, recalculation determinism, and 15 invalid-input assertions passed |
| `frontend/` `npm install` | **Completed** | Installed 65 packages (`react`, `react-dom`, `vite`, `@vitejs/plugin-react`); required `NODE_OPTIONS=--use-system-ca` on this network |
| Initial `npm run dev` verification | **Tested** | `VITE v6.4.6` served `HTTP 200` on `http://localhost:5173/` and `/src/App.jsx` |
| Pedestrian Portal integration copy | **Verified** | All 15 files match source SHA-256 byte-for-byte; 46 relative imports verified |
| Production build (`npm run build`) | **Tested (after mounting `PedestrianPortal`)** | Succeeded in `1.83s` (`44 modules transformed`, generated `dist/`) |
| Browser render check | **Verified via user screenshot** | `PedestrianLogin` screen rendered cleanly on `localhost:5174` |
| Live Gemini API / End-to-end API / Official UI | **Not yet tested** | Awaiting `.env` key, DB/routing handover, and Official Dashboard handover |

---

## 10. Database & Routing Implementation Status

- **Database (Srushti):** **Not yet implemented in this repo.** No SQLAlchemy models, database engine/session setup, SQLite `.db` file, or CRUD repositories exist in `backend/`. Only `sqlalchemy` in `requirements.txt` and `DATABASE_URL=sqlite:///./pathable.db` in `config.py` / `.env.example` are prepared.
- **Pedestrian Routing (Srushti):** **Not yet implemented in this repo.** No routing graph, sidewalk network data, or accessible pathfinding code exists in `backend/`. On the frontend, `pedestrianMockData.js` (`MOCK_ROUTES`, `lookupMockRoute`) provides mock corridor segments and `RouteMap.jsx` displays a schematic placeholder awaiting Leaflet + OpenStreetMap + backend routing.

---

## 11. API Endpoints Currently Implemented & Expected by Frontend

### Implemented Backend Endpoints
- `GET /` — Returns basic service metadata (`message`, `version`, `api_prefix`).
- `GET /api/v1/health` — Returns health status (`status`, `app`, `environment`).

### Frontend API Expectations
- **Current HTTP calls in `frontend/src/`:** **None.** Zero `fetch` or `axios` calls exist in `frontend/src/` today; all actions are simulated via `setTimeout` and `pedestrianMockData.js`.
- **Capabilities required from backend (aligned to existing `/api/v1` placeholder routers):**
  - **`/api/v1/auth`:** Pedestrian and official authentication (plus guest session handling if needed).
  - **`/api/v1/submissions`:** Submit barrier report (`title`, `category`, `severity`, `location`/coordinates, `description`, `impacts`, optional photo attachment), run AI classification + duplicate consolidation (`track_id` ↔ `consolidated_issue_id`), and look up/filter complaints and timelines by Track ID.
  - **`/api/v1/routes`:** Evaluate route accessibility and return segments/alternatives given `origin`, `destination`, and `profile` (`wheelchair`, `visual`, `stroller`, `general`).
  - **`/api/v1/official`:** Fetch prioritized consolidated issues (`priority_score`, `priority_level`, `report_count`, etc.) and update complaint status/timeline notes.

---

## 12. GitHub Repository & Git Workflow

- **Remote (`origin`):** `https://github.com/sukhda-gadwe/PATHABLE-Individual.git`
- **Active Branch:** `main` (tracking `origin/main`)
- **Commit History:**
  1. `eb568af` — *Initial commit: PATHABLE backend foundation* (`.gitignore`, `backend/`, `integration/INTEGRATION_CHECKLIST.md`)
  2. `e51bd0f` — *Add central React frontend setup* (`frontend/` Vite scaffold)
- **Current Uncommitted Changes (Working Tree):**
  - Modified: `frontend/src/App.jsx` (mounts `PedestrianPortal`)
  - Untracked: `frontend/src/components/`, `frontend/src/data/`, `frontend/src/pages/`, `frontend/src/styles/`, `integration/shilpa_handover/`, `integration/PROJECT_HANDOFF.md`, plus root-level `PedestrianPortal-src/` and `PedestrianPortal-src.zip`

---

## 13. Exact Commands to Run Frontend & Backend

### Backend (FastAPI)
From `PathAble/backend/`:
```powershell
.\.venv\Scripts\Activate.ps1
# Optional: Copy-Item .env.example .env   (then set GEMINI_API_KEY if using Gemini)
uvicorn app.main:app --reload
```
- Root: `http://127.0.0.1:8000/`
- Health: `http://127.0.0.1:8000/api/v1/health`
- Swagger UI: `http://127.0.0.1:8000/docs`

Run standalone service self-tests from `PathAble/backend/`:
```powershell
python -B app/services/duplicate_detector.py
python -B app/services/priority_calculator.py
```

### Frontend (React + Vite)
From `PathAble/frontend/`:
```powershell
# If installing dependencies on a fresh clone:
# (Add $env:NODE_OPTIONS="--use-system-ca" first if behind an HTTPS-inspecting proxy/AV CA)
npm install

# Start development server:
npm run dev

# Production build:
npm run build
```

---

## 14. Important Technical Decisions & Constraints

- **Team ownership boundaries:** Do not independently recreate Srushti's SQLAlchemy models, DB CRUD, or pedestrian routing algorithms.
- **Submission preservation:** Individual complaints and their Track IDs must not be overwritten or deleted during duplicate consolidation.
- **Priority calculation integrity:** `severity` (`S`) and `route_importance` (`R`) are assigned once on consolidated issue creation and never randomly regenerated during recalculation.
- **Classifier neutrality & resilience:** `ai_classifier.py` must not claim complaints are genuine or resolved, uses stdlib `urllib.request` (no extra pip dependencies), and always falls back to deterministic keyword matching when Gemini is unavailable.
- **Plain CSS & scoping:** Frontend uses plain CSS only (no Bootstrap/Tailwind). Pedestrian styles are scoped under `.pedestrian-portal` / `.ped-*` and must not be wrapped inside `.landing` (`App.css`).
- **Workspace hygiene & secrets:** Never commit `.env`, API keys, `.venv/`, `node_modules/`, `dist/`, or `*.db` files (enforced by `.gitignore`).

---

## 15. Remaining Tasks (Ordered by Urgency)

1. **[P0] Collect remaining team handovers:** Obtain Srushti's database models/operations + routing module and Vibha's Official Dashboard source into `integration/`.
2. **[P0] Reconcile schema & enum contracts:** Align category labels, severity scales, and complaint payload shapes across frontend forms, backend Pydantic schemas, and AI/priority services (see Section 16).
3. **[P0] Clean up & commit current integration state:** Remove redundant root-level `PedestrianPortal-src/` and `PedestrianPortal-src.zip` (keeping `integration/shilpa_handover/`), and commit the integrated Pedestrian Portal + handoff docs on `main`.
4. **[P1] Implement Pydantic schemas & FastAPI routers:** Populate `backend/app/schemas/` and implement endpoints in `auth.py`, `submissions.py`, `official.py`, and `routes.py` wired to Srushti's DB/routing modules and Sukhda's 3 services.
5. **[P1] Configure CORS & environment:** Add `CORSMiddleware` in `backend/app/main.py` for Vite dev origins (`localhost:5173`/`5174`) and create local `backend/.env` from `.env.example`.
6. **[P1] Connect frontend to live backend APIs:** Replace `pedestrianMockData.js` lookups/timers with API client calls to `/api/v1/*`.
7. **[P2] Integrate Official Dashboard into `frontend/`:** Add top-level portal switching/routing in `App.jsx` alongside `PedestrianPortal`.
8. **[P2] Map & end-to-end testing:** Integrate `leaflet` / `react-leaflet` in `RouteMap.jsx` (if in hackathon scope) and execute all items in `integration/INTEGRATION_CHECKLIST.md`.

---

## 16. Known Limitations & Issues

- **Category & severity contract mismatch:**
  - `pedestrianMockData.js` uses 8 descriptive category strings (e.g., `"Missing or Damaged Curb Ramp"`, `"Blocked Sidewalk / Construction Obstruction"`) and severity strings (`"low"`, `"medium"`, `"high"`).
  - `ai_classifier.py` outputs 8 uppercase enum codes (`DAMAGED_FOOTPATH`, `BLOCKED_FOOTPATH`, `MISSING_RAMP`, `BROKEN_RAMP`, `STAIRS_OR_STEP`, `INSUFFICIENT_WIDTH`, `OPEN_DRAIN`, `OTHER`), and `priority_calculator.py` requires integer `severity` (`1–5`). A mapping layer or unified enum contract is needed during router/schema integration.
- **Missing handover README:** `integration/shilpa_handover/INTEGRATION_README.md` was not included in Shilpa's handover package.
- **Duplicate handover copies at root:** Untracked `PedestrianPortal-src/` and `PedestrianPortal-src.zip` currently exist in `PathAble/` alongside `integration/shilpa_handover/PedestrianPortal-src/`.
- **Duplicate local Python venv folder:** Both `backend/.venv/` and `backend/.ven/` exist locally.
- **Windows TLS / Certificate issue on `npm install`:** On this machine, `npm install` failed with `UNABLE_TO_VERIFY_LEAF_SIGNATURE` until `NODE_OPTIONS=--use-system-ca` was set.
- **Mock-only frontend persistence:** Reloading the browser clears submitted complaints and resets login state until connected to FastAPI + SQLite.
- **Unverified areas (could not be verified from the workspace):**
  - Implementation details of Vibha's Official Dashboard and Srushti's database/routing modules (not yet present in the repo).
  - Live Gemini API classification accuracy/latency with a real `GEMINI_API_KEY` (only mocked Gemini responses and `keyword_fallback` were tested).
  - Interactive runtime behavior of all Pedestrian Portal pages beyond the rendered `PedestrianLogin` view and `vite build`.
