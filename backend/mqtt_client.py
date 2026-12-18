import paho.mqtt.client as mqtt
import json
import os
from dotenv import load_dotenv

load_dotenv()

MQTT_BROKER = os.getenv("MQTT_BROKER", "localhost")
MQTT_PORT   = int(os.getenv("MQTT_PORT", 1883))

# Thresholds
GAS_THRESHOLD   = 200
WATER_THRESHOLD = 60
TEMP_THRESHOLD  = 40.0

# Will be set from main.py
db_session_factory = None
broadcast_fn       = None

def process_sensor_data(data: dict):
    from models import SensorReading, Alert
    if db_session_factory is None:
        return
    db = db_session_factory()
    try:
        reading = SensorReading(
            temperature = data.get("temperature", 0),
            humidity    = data.get("humidity", 0),
            gas_level   = data.get("gas_level", 0),
            flame       = data.get("flame", False),
            water_level = data.get("water_level", 0),
            gas_alert   = data.get("gas_alert", False),
            water_alert = data.get("water_alert", False),
            hazard      = data.get("hazard", False),
            hazard_type = data.get("hazard_type", "")
        )
        db.add(reading)
        db.commit()

        # Create alert if hazard
        if data.get("hazard"):
            alert = Alert(
                alert_type = data.get("hazard_type", "UNKNOWN"),
                severity   = "CRITICAL",
                message    = f"Hazard detected: {data.get('hazard_type')}",
                resolved   = False
            )
            db.add(alert)
            db.commit()
            print(f"Alert created: {data.get('hazard_type')}")

    except Exception as e:
        print(f"DB error: {e}")
        db.rollback()
    finally:
        db.close()

def on_connect(client, userdata, flags, rc, properties=None):
    if rc == 0:
        print("MQTT subscriber connected")
        client.subscribe("factory/sensors")
        client.subscribe("factory/ppe")
    else:
        print(f"MQTT connect failed: {rc}")

def on_message(client, userdata, msg):
    try:
        data = json.loads(msg.payload.decode())
        print(f"MQTT received on {msg.topic}: {data}")
        if msg.topic == "factory/sensors":
            process_sensor_data(data)
        if broadcast_fn:
            import asyncio
            asyncio.run(broadcast_fn(json.dumps(data)))
    except Exception as e:
        print(f"MQTT message error: {e}")

def start_mqtt():
    client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
    client.on_connect = on_connect
    client.on_message = on_message
    client.connect(MQTT_BROKER, MQTT_PORT, 60)
    client.loop_forever()