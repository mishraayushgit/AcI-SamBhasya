# ACI-SAMBHASYA — Ambient Clinical Intelligence & Automated SOAP Scribe

**ACI-SAMBHASYA** is a full-stack ambient clinical documentation platform built with React 19, TypeScript, FastAPI, Deepgram Nova-3 Medical streaming ASR, Google Gemini Flash, and HL7 FHIR R4 export capabilities.

It streamlines clinical encounters into a focused 4-step workflow:
**Start Consultation $\rightarrow$ Ambient Recording $\rightarrow$ Review & Edit SOAP Note $\rightarrow$ Sign & Export**.

---

## Key Features

- **Real-Time Audio Capture & Diarization:** Browser 16 kHz linear PCM microphone capture (`AudioCaptureService`) streamed over WebSockets (`TranscribeStreamClient`) to Deepgram Nova-3 Medical with speaker attribution (`Doctor` / `Patient`).
- **Zero-Hallucination SOAP Synthesis (M1–M12 Pipeline):** Structured Subjective, Objective, Assessment, and Plan extraction using Google Gemini (`temperature: 0.1`) with explicit negation tracking and ICD-10-CM / CPT / SNOMED-CT / LOINC coding.
- **Clinician Access Protocol (`MED-M-XXXX` / `MED-F-XXXX`):** Gender-aware clinician access verification gate, Firebase Auth integration, and SHA-256 electronic signature digests (`computeClinicalSignatureHash`).
- **Full-Screen Clinical Print & FHIR R4 Export:** Dedicated A4 letterhead print/PDF review modal (`SoapFullScreenReview`), Word (`.doc`) export, HL7 FHIR R4 Document Bundle serialization, and plain-language bilingual (`English` / `Hindi`) patient instructions modal.
- **Clinical White Workspace & Keyboard Shortcuts:** Pure white UI (`#FFFFFF`), `#0B5E6B` clinical teal accent, `Ctrl+K`/`Cmd+K` patient search, `N` new consultation, `R` review next note, `Space` pause/resume recording, and IndexedDB local recording backup.

---

## Tech Stack

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS v4, Lucide Icons, Recharts
- **AI & Speech:** Google GenAI SDK (`@google/genai`), Deepgram Nova-3 Medical WebSocket API, Web Audio API
- **Backend:** Python FastAPI, Pydantic, Uvicorn, WebSockets
- **Persistence & Auth:** Firebase Authentication & Cloud Firestore

---

## Local Setup

### 1. Frontend
```bash
npm install
npm run dev
```
Runs at `http://localhost:3000`.

### 2. Backend (Optional FastAPI Proxy & Processing Server)
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Configure environment variables from `.env.example` and `backend/.env.example` (never commit `.env` files).
