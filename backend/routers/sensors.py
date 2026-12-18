from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from database import get_db
from models import SensorReading

router = APIRouter()

@router.get("/latest")
def get_latest(db: Session = Depends(get_db)):
    reading = db.query(SensorReading)\
                .order_by(desc(SensorReading.id))\
                .first()
    if not reading:
        return {"message": "No data yet"}
    return {
        "id":          reading.id,
        "timestamp":   str(reading.timestamp),
        "temperature": reading.temperature,
        "humidity":    reading.humidity,
        "gas_level":   reading.gas_level,
        "flame":       reading.flame,
        "water_level": reading.water_level,
        "gas_alert":   reading.gas_alert,
        "water_alert": reading.water_alert,
        "hazard":      reading.hazard,
        "hazard_type": reading.hazard_type
    }

@router.get("/history")
def get_history(limit: int = 50, db: Session = Depends(get_db)):
    readings = db.query(SensorReading)\
                 .order_by(desc(SensorReading.id))\
                 .limit(limit).all()
    return [
        {
            "id":          r.id,
            "timestamp":   str(r.timestamp),
            "temperature": r.temperature,
            "humidity":    r.humidity,
            "gas_level":   r.gas_level,
            "flame":       r.flame,
            "water_level": r.water_level,
            "hazard":      r.hazard,
            "hazard_type": r.hazard_type
        }
        for r in readings
    ]