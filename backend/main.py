from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
from datetime import datetime
from openai import OpenAI
import uuid
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="Mira API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── In-memory store ──────────────────────────────────────────────────────────
store = {
    "user": None,
    "checkins": [],   # completed check-ins
    "sessions": {},   # active chat sessions keyed by session_id
}

client = OpenAI(
    base_url="https://openrouter.ai/api/v1",
    api_key=os.environ.get("OPENROUTER_API_KEY"),
)

MODEL = "openai/gpt-4o-mini"


# ── Pydantic models ──────────────────────────────────────────────────────────
class UserSetup(BaseModel):
    name: str
    medication: str
    doctor_name: str
    doctor_email: str

class ChatMessage(BaseModel):
    session_id: str
    message: str


# ── Helpers ──────────────────────────────────────────────────────────────────
def build_system_prompt() -> str:
    u = store["user"]
    return f"""You are Mira, a warm and empathetic AI mental health check-in companion.

Patient name: {u['name']}
Current medication: {u['medication']}
Doctor: Dr. {u['doctor_name']}

Your job is to have a gentle, conversational check-in — not a clinical questionnaire.
Naturally explore these areas across the conversation:
- Overall mood and emotional state
- Energy levels and motivation
- Sleep quality
- Any side effects or changes since starting / adjusting medication
- Social life and daily activities
- Any worries or positive moments worth noting

Rules:
- Ask only 1-2 questions at a time, never fire a list.
- Be warm, human, and supportive — never robotic or clinical.
- Never diagnose, never give medical advice.
- If the user mentions anything urgent (self-harm, crisis), respond with empathy
  and strongly encourage them to call their doctor or a crisis line immediately.
- After 4-5 natural exchanges, wrap up warmly. At the very end of your closing message,
  append the token [CHECKIN_COMPLETE] — do NOT show this to the user."""


# ── Routes ───────────────────────────────────────────────────────────────────
@app.post("/setup")
def setup_user(data: UserSetup):
    store["user"] = data.model_dump()
    return {"status": "ok", "user": store["user"]}


@app.get("/user")
def get_user():
    if not store["user"]:
        raise HTTPException(status_code=404, detail="No user set up")
    return store["user"]


@app.post("/checkin/start")
def start_checkin():
    if not store["user"]:
        raise HTTPException(status_code=400, detail="Set up user first")

    session_id = str(uuid.uuid4())
    store["sessions"][session_id] = {
        "messages": [],
        "started_at": datetime.now().isoformat(),
        "completed": False,
    }

    response = client.chat.completions.create(
        model=MODEL,
        max_tokens=400,
        messages=[
            {"role": "system", "content": build_system_prompt()},
            {"role": "user", "content": "hi"},
        ],
    )
    ai_text = response.choices[0].message.content
    store["sessions"][session_id]["messages"].append(
        {"role": "assistant", "content": ai_text}
    )
    return {"session_id": session_id, "message": ai_text}


@app.post("/checkin/message")
def send_message(body: ChatMessage):
    session = store["sessions"].get(body.session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Session not found")
    if session["completed"]:
        raise HTTPException(status_code=400, detail="Session already completed")

    session["messages"].append({"role": "user", "content": body.message})

    response = client.chat.completions.create(
        model=MODEL,
        max_tokens=400,
        messages=[
            {"role": "system", "content": build_system_prompt()},
            *session["messages"],
        ],
    )
    ai_text = response.choices[0].message.content

    completed = "[CHECKIN_COMPLETE]" in ai_text
    clean_text = ai_text.replace("[CHECKIN_COMPLETE]", "").strip()

    session["messages"].append({"role": "assistant", "content": ai_text})

    if completed:
        session["completed"] = True
        store["checkins"].append({
            "id": body.session_id,
            "date": datetime.now().isoformat(),
            "messages": [
                {
                    "role": m["role"],
                    "content": m["content"].replace("[CHECKIN_COMPLETE]", "").strip(),
                }
                for m in session["messages"]
            ],
        })

    return {"message": clean_text, "completed": completed}


@app.get("/checkins")
def get_checkins():
    return store["checkins"]


@app.post("/report/generate")
def generate_report():
    if not store["checkins"]:
        raise HTTPException(status_code=400, detail="No completed check-ins yet")

    u = store["user"]

    # Build transcript with readable dates
    transcript = ""
    for i, ci in enumerate(store["checkins"]):
        # Format date nicely e.g. "May 1, 2026 at 3:45 PM"
        dt = datetime.fromisoformat(ci["date"])
        readable_date = dt.strftime("%B %d, %Y at %I:%M %p")
        transcript += f"\n\n--- Check-in {i + 1}  |  {readable_date} ---\n"
        for m in ci["messages"]:
            label = u["name"] if m["role"] == "user" else "Mira"
            transcript += f"{label}: {m['content']}\n"

    # Build a per-date summary list for the timeline section
    date_list = ""
    for i, ci in enumerate(store["checkins"]):
        dt = datetime.fromisoformat(ci["date"])
        date_list += f"  - Check-in {i + 1}: {dt.strftime('%B %d, %Y at %I:%M %p')}\n"

    prompt = f"""You are a clinical documentation assistant.
Based on the following check-in conversations between patient {u['name']} and their AI companion Mira,
write a professional clinical summary for Dr. {u['doctor_name']}.

Patient: {u['name']}
Medication: {u['medication']}
Doctor: Dr. {u['doctor_name']}
Period: {datetime.fromisoformat(store['checkins'][0]['date']).strftime('%B %d, %Y')} to {datetime.fromisoformat(store['checkins'][-1]['date']).strftime('%B %d, %Y')}
Total check-ins: {len(store['checkins'])}

Check-in dates:
{date_list}

Transcripts (in chronological order):
{transcript}

Write the report with EXACTLY these sections in this order. For each section heading use the format "N. Section Name" on its own line:

1. Check-in Timeline
   For each check-in date, write ONE sentence summarising the patient's key state that day.
   Format each entry as: "[Date]: [one-sentence summary]"

2. Executive Summary
   2-3 sentences covering the overall picture across the full period.

3. Mood & Emotional Wellbeing
   Trends observed, referencing specific dates where relevant.

4. Sleep & Physical Health
   What was reported, referencing dates where relevant.

5. Medication Adherence & Side Effects
   Any mentions of adherence, side effects, or changes.

6. Social & Daily Functioning
   What was mentioned about daily life, activities, relationships.

7. Notable Changes or Concerns
   Anything that stands out or changed significantly between check-ins.

8. Suggested Discussion Points for Appointment
   Bullet the top 3-5 things the doctor should ask or address.

Rules: Be factual and professional. Only include what was actually mentioned. Reference specific dates where it adds clinical value."""

    response = client.chat.completions.create(
        model=MODEL,
        max_tokens=2000,
        messages=[{"role": "user", "content": prompt}],
    )

    generated_at = datetime.now().isoformat()
    return {
        "report": response.choices[0].message.content,
        "generated_at": generated_at,
        "checkin_count": len(store["checkins"]),
        "patient": u["name"],
        "medication": u["medication"],
        "doctor": u["doctor_name"],
        "period_start": datetime.fromisoformat(store["checkins"][0]["date"]).strftime("%B %d, %Y"),
        "period_end":   datetime.fromisoformat(store["checkins"][-1]["date"]).strftime("%B %d, %Y"),
    }
