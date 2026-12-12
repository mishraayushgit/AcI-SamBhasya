# ACI-SAMBHASYA Clinical AI Backend (FastAPI)

Production-ready backend for ACI-SAMBHASYA clinical ambient documentation.

## Features
- **Deepgram Nova-3 Medical ASR**: Live WebSocket audio streaming proxy at `/api/transcribe/stream`.
- **Google Gemini Model M10 SOAP Generator**: Zero-hallucination medical scribe at `/api/samvad/process`.
- **M11 Invariant Gate**: Mandatory physician digital sign-off at `/api/samvad/validate`.
- **FHIR R4 Exports**: US Core compliant export bundle at `/api/export/{id}/fhir`.

## Quickstart

1. **Install dependencies:**
```bash
cd backend
pip install -r requirements.txt
```

2. **Configure Environment:**
Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```
Fill in your `DEEPGRAM_API_KEY` (from https://console.deepgram.com) and `GEMINI_API_KEY`.

3. **Run Server:**
```bash
python main.py
# Or with uvicorn:
uvicorn main:app --port 8000 --reload
```

Interactive API documentation will be available at:
`http://localhost:8000/docs`
