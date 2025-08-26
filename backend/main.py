
from fastapi import FastAPI, UploadFile, File, HTTPException, Body, Header, Depends
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Dict, Optional
from io import StringIO
import csv, time, uuid
from bson import ObjectId
from db import db

app = FastAPI(title="Assessment Tool API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class QuestionIn(BaseModel):
    text: str = Field(..., min_length=1)
    options: List[str] = Field(..., min_items=2)
    answer: str = Field(..., min_length=1)

class StartAttemptIn(BaseModel):
    examId: str = "default"
    durationSeconds: Optional[int] = 1800

class AutosaveIn(BaseModel):
    answers: Dict[str, str]

class SubmitIn(BaseModel):
    answers: Dict[str, str]

async def get_session(token: Optional[str] = Header(None)):
    if not token:
        raise HTTPException(status_code=401, detail="Missing token")
    session = await db.sessions.find_one({"token": token})
    if not session:
        raise HTTPException(status_code=401, detail="Invalid token")
    if session.get("expiresAt", 0) < time.time():
        raise HTTPException(status_code=401, detail="Session expired")
    return session

@app.post("/auth/request-otp")
async def request_otp(contact: str = Body(..., embed=True)):
    otp = str(uuid.uuid4().int)[-6:]
    expires = time.time() + 300
    await db.otps.insert_one({"contact": contact, "otp": otp, "expiresAt": expires, "used": False, "createdAt": time.time()})
    return {"status": "sent", "otp": otp}

@app.post("/auth/verify-otp")
async def verify_otp(contact: str = Body(...), otp: str = Body(...)):
    now = time.time()
    record = await db.otps.find_one({"contact": contact, "otp": otp, "used": False, "expiresAt": {"$gte": now}})
    if not record:
        raise HTTPException(status_code=400, detail="Invalid or expired OTP")
    user = await db.users.find_one({"contact": contact})
    if not user:
        res = await db.users.insert_one({"contact": contact, "createdAt": now})
        user_id = str(res.inserted_id)
    else:
        user_id = str(user["_id"])
    await db.otps.update_one({"_id": record["_id"]}, {"$set": {"used": True}})
    token = str(uuid.uuid4())
    await db.sessions.insert_one({"token": token, "contact": contact, "userId": user_id, "createdAt": now, "expiresAt": now + 3600})
    return {"token": token, "userId": user_id, "expiresIn": 3600}

@app.post("/questions/upload-csv")
async def upload_csv(file: UploadFile = File(...), session=Depends(get_session)):
    data = (await file.read()).decode("utf-8")
    reader = csv.DictReader(StringIO(data))
    batchId = str(uuid.uuid4())
    staged = []
    for row in reader:
        text = (row.get("question") or "").strip()
        options = [ (row.get(f"option{i}") or "").strip() for i in range(1, 11) if (row.get(f"option{i}") or "").strip() ]
        answer = (row.get("answer") or "").strip()
        errors = []
        if not text: errors.append("question is required")
        if len(options) < 2: errors.append("at least 2 options")
        if not answer: errors.append("answer required")
        staged.append({"batchId": batchId, "text": text, "options": options, "answer": answer, "errors": errors})
    if not staged:
        raise HTTPException(status_code=400, detail="No rows found")
    await db.staging.insert_many(staged)
    return {"batchId": batchId, "count": len(staged)}

@app.get("/questions/staging/{batchId}")
async def get_staging(batchId: str, session=Depends(get_session)):
    docs = await db.staging.find({"batchId": batchId}).to_list(2000)
    for d in docs:
        d["_id"] = str(d["_id"])
    return {"rows": docs}

@app.post("/questions/staging/{batchId}/confirm")
async def confirm_batch(batchId: str, session=Depends(get_session)):
    rows = await db.staging.find({"batchId": batchId}).to_list(2000)
    if not rows:
        raise HTTPException(status_code=404, detail="Batch not found")
    valid = [ {"text": r["text"], "options": r["options"], "answer": r["answer"], "createdAt": time.time()} for r in rows if not r.get("errors") ]
    if valid:
        await db.questions.insert_many(valid)
    await db.staging.delete_many({"batchId": batchId})
    return {"inserted": len(valid)}

@app.get("/questions")
async def list_questions(session=Depends(get_session)):
    docs = await db.questions.find().to_list(5000)
    for d in docs:
        d["_id"] = str(d["_id"])
    return {"questions": docs}

@app.post("/questions")
async def add_question(q: QuestionIn, session=Depends(get_session)):
    res = await db.questions.insert_one(q.dict() | {"createdAt": time.time()})
    return {"id": str(res.inserted_id)}

@app.post("/attempts/start")
async def start_attempt(payload: StartAttemptIn, session=Depends(get_session)):
    qs = await db.questions.find().to_list(10000)
    if not qs:
        raise HTTPException(status_code=400, detail="No questions available")
    public_qs = [ {"id": str(q["_id"]), "text": q["text"], "options": q["options"]} for q in qs ]
    secret = { str(q["_id"]): q["answer"] for q in qs }
    now = time.time()
    duration = payload.durationSeconds or 1800
    att = {
        "examId": payload.examId,
        "userId": session["userId"],
        "contact": session["contact"],
        "startedAt": now,
        "endsAt": now + duration,
        "durationSeconds": duration,
        "questions": public_qs,
        "answers": {},
        "status": "in_progress",
        "score": None,
        "secret": secret
    }
    res = await db.attempts.insert_one(att)
    return {"attemptId": str(res.inserted_id), "endsAt": att["endsAt"]}

@app.get("/attempts/{attemptId}/questions")
async def get_attempt_questions(attemptId: str, session=Depends(get_session)):
    att = await db.attempts.find_one({"_id": ObjectId(attemptId), "userId": session["userId"]})
    if not att: raise HTTPException(status_code=404, detail="Attempt not found")
    if time.time() >= att["endsAt"] and att["status"] == "in_progress":
        await db.attempts.update_one({"_id": att["_id"]}, {"$set": {"status": "time_up"}})
        att["status"] = "time_up"
    return {"questions": att["questions"], "endsAt": att["endsAt"], "status": att["status"]}

@app.post("/attempts/{attemptId}/autosave")
async def autosave_attempt(attemptId: str, payload: AutosaveIn, session=Depends(get_session)):
    att = await db.attempts.find_one({"_id": ObjectId(attemptId), "userId": session["userId"]})
    if not att: raise HTTPException(status_code=404, detail="Attempt not found")
    await db.attempts.update_one({"_id": att["_id"]}, {"$set": {"answers": payload.answers, "lastSavedAt": time.time()}})
    return {"status": "saved"}

@app.post("/attempts/{attemptId}/submit")
async def submit_attempt(attemptId: str, payload: SubmitIn, session=Depends(get_session)):
    att = await db.attempts.find_one({"_id": ObjectId(attemptId), "userId": session["userId"]})
    if not att: raise HTTPException(status_code=404, detail="Attempt not found")
    secret = att.get("secret", {})
    correct = 0
    total = len(att.get("questions", []))
    for qid, ans in payload.answers.items():
        if secret.get(qid) == ans:
            correct += 1
    score = correct
    await db.attempts.update_one({"_id": att["_id"]}, {"$set": {"answers": payload.answers, "status": "completed", "endedAt": time.time(), "score": score}})
    return {"status": "submitted", "score": score, "total": total}
