from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import desc
from database import get_db
from models import Alert

router = APIRouter()

@router.get("/")
def get_alerts(limit: int = 20, db: Session = Depends(get_db)):
    alerts = db.query(Alert)\
               .order_by(desc(Alert.id))\
               .limit(limit).all()
    return [
        {
            "id":         a.id,
            "timestamp":  str(a.timestamp),
            "alert_type": a.alert_type,
            "severity":   a.severity,
            "message":    a.message,
            "resolved":   a.resolved
        }
        for a in alerts
    ]

@router.put("/{alert_id}/resolve")
def resolve_alert(alert_id: int, db: Session = Depends(get_db)):
    alert = db.query(Alert).filter(Alert.id == alert_id).first()
    if not alert:
        return {"error": "Alert not found"}
    alert.resolved = True
    db.commit()
    return {"message": "Alert resolved"}