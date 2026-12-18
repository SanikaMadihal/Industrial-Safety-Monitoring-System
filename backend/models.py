from sqlalchemy import Column, Integer, Float, Boolean, String, Text, DateTime
from sqlalchemy.sql import func
from database import Base

class SensorReading(Base):
    __tablename__ = "sensor_readings"
    id          = Column(Integer, primary_key=True, index=True)
    timestamp   = Column(DateTime, server_default=func.now())
    temperature = Column(Float)
    humidity    = Column(Float)
    gas_level   = Column(Integer)
    flame       = Column(Boolean)
    water_level = Column(Integer)
    gas_alert   = Column(Boolean)
    water_alert = Column(Boolean)
    hazard      = Column(Boolean)
    hazard_type = Column(String(50))

class Alert(Base):
    __tablename__ = "alerts"
    id         = Column(Integer, primary_key=True, index=True)
    timestamp  = Column(DateTime, server_default=func.now())
    alert_type = Column(String(50))
    severity   = Column(String(20))
    message    = Column(Text)
    resolved   = Column(Boolean, default=False)

class PPELog(Base):
    __tablename__ = "ppe_logs"
    id              = Column(Integer, primary_key=True, index=True)
    timestamp       = Column(DateTime, server_default=func.now())
    helmet_detected = Column(Boolean)
    vest_detected   = Column(Boolean)
    gloves_detected = Column(Boolean)
    violation       = Column(Boolean)
    confidence      = Column(Float)