from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session
from sqlalchemy import desc
from database import get_db
from models import PPELog
import threading
import time

router = APIRouter()

# Global PPE status
ppe_status = {
    "violation":       False,
    "person_detected": False,
    "helmet":          True,
    "vest":            True,
    "gloves":          True,
    "confidence":      0.0
}

# Global latest frame bytes for streaming
latest_frame_bytes = None
frame_lock = threading.Lock()

def store_frame(jpeg_bytes: bytes):
    global latest_frame_bytes
    with frame_lock:
        latest_frame_bytes = jpeg_bytes

def generate_frames():
    while True:
        with frame_lock:
            fb = latest_frame_bytes
        if fb:
            yield (
                b"--frame\r\n"
                b"Content-Type: image/jpeg\r\n\r\n"
                + fb + b"\r\n"
            )
        time.sleep(0.05)

@router.get("/stream")
def video_stream():
    return StreamingResponse(
        generate_frames(),
        media_type="multipart/x-mixed-replace;boundary=frame"
    )

@router.get("/status")
def get_ppe_status():
    return ppe_status

@router.post("/status")
def update_status(data: dict):
    global ppe_status
    ppe_status = {
        "violation":       data.get("violation", False),
        "person_detected": data.get("person_detected", False),
        "helmet":          data.get("helmet_detected", True),
        "vest":            data.get("vest_detected", True),
        "gloves":          data.get("gloves_detected", True),
        "confidence":      data.get("confidence", 0.0)
    }
    return {"message": "Status updated"}

@router.get("/logs")
def get_ppe_logs(limit: int = 20, db: Session = Depends(get_db)):
    logs = db.query(PPELog)\
             .order_by(desc(PPELog.id))\
             .limit(limit).all()
    return [
        {
            "id":              l.id,
            "timestamp":       str(l.timestamp),
            "helmet_detected": l.helmet_detected,
            "vest_detected":   l.vest_detected,
            "gloves_detected": l.gloves_detected,
            "violation":       l.violation,
            "confidence":      l.confidence
        }
        for l in logs
    ]

@router.post("/log")
def create_ppe_log(data: dict, db: Session = Depends(get_db)):
    log = PPELog(
        helmet_detected = data.get("helmet_detected", True),
        vest_detected   = data.get("vest_detected", True),
        gloves_detected = data.get("gloves_detected", True),
        violation       = data.get("violation", False),
        confidence      = data.get("confidence", 0.0)
    )
    db.add(log)
    db.commit()
    return {"message": "PPE log saved"}