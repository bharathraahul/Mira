# Mira — AI Mental Health Check-in Companion

Mira is an AI companion that checks in on patients between doctor visits, tracks how they're feeling over time, and auto-generates a clinical report for the doctor before each appointment.

## Stack
- **Backend** — FastAPI + Python + Claude API (in-memory storage)
- **Frontend** — React + Vite + Tailwind CSS

---

## Setup

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

Add your Anthropic API key to `backend/.env`:
```
ANTHROPIC_API_KEY=sk-ant-...
```

Start the server:
```bash
uvicorn main:app --reload
```
Runs on http://localhost:8000

---

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```
Runs on http://localhost:5173

---

## How it works

1. **Setup** — Enter your name, medication, and doctor details
2. **Check-in** — Mira pops up and has a warm, conversational chat with you
3. **History** — Every completed check-in is saved and viewable on the dashboard
4. **Report** — Before your appointment, click "Generate Report" — Mira summarises all your check-ins into a professional clinical summary ready to send to your doctor

---

## Project structure

```
Mira/
├── backend/
│   ├── main.py          # FastAPI app, Claude integration, in-memory store
│   ├── requirements.txt
│   └── .env             # ANTHROPIC_API_KEY goes here
└── frontend/
    ├── src/
    │   ├── App.jsx
    │   ├── api.js
    │   └── components/
    │       ├── Setup.jsx      # Onboarding form
    │       ├── Dashboard.jsx  # Main screen
    │       ├── CheckIn.jsx    # Chat modal
    │       └── Report.jsx     # Report generator
    ├── index.html
    ├── package.json
    └── vite.config.js
```
