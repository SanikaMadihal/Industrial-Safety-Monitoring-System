from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
import threading
import json
from typing import List

from database import engine, Base, SessionLocal
from routers import sensors, alerts, ppe
import mqtt_client

Base.metadata.create_all(bind=engine)

app = FastAPI(title="Smart Factory Safety API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(sensors.router, prefix="/api/sensors", tags=["sensors"])
app.include_router(alerts.router,  prefix="/api/alerts",  tags=["alerts"])
app.include_router(ppe.router,     prefix="/api/ppe",     tags=["ppe"])

# WebSocket manager
class ConnectionManager:
    def __init__(self):
        self.active: List[WebSocket] = []

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.append(ws)

    def disconnect(self, ws: WebSocket):
        if ws in self.active:
            self.active.remove(ws)

    async def broadcast(self, message: str):
        for ws in self.active:
            try:
                await ws.send_text(message)
            except:
                self.disconnect(ws)

manager = ConnectionManager()

@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await manager.connect(ws)
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(ws)

@app.get("/")
def root():
    return {
        "status": "Smart Factory Safety API running",
        "docs":   "http://localhost:8000/docs"
    }

@app.on_event("startup")
def startup():
    mqtt_client.db_session_factory = SessionLocal
    thread = threading.Thread(
        target=mqtt_client.start_mqtt,
        daemon=True
    )
    thread.start()
    print("MQTT subscriber thread started")