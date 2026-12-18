import serial
import paho.mqtt.client as mqtt
import json
import time
import os
from dotenv import load_dotenv

load_dotenv()

SERIAL_PORT = os.getenv("SERIAL_PORT", "COM13")
SERIAL_BAUD = int(os.getenv("SERIAL_BAUD", 9600))
MQTT_BROKER = os.getenv("MQTT_BROKER", "localhost")
MQTT_PORT   = int(os.getenv("MQTT_PORT", 1883))
MQTT_TOPIC  = "factory/sensors"

def on_connect(client, userdata, flags, rc, properties=None):
    if rc == 0:
        print("Connected to MQTT broker")
    else:
        print(f"MQTT connection failed: {rc}")


def on_publish(client, userdata, mid, rc=None, properties=None):
    pass

mqttc = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)
mqttc.on_connect = on_connect
mqttc.on_publish = on_publish
mqttc.connect(MQTT_BROKER, MQTT_PORT, 60)
mqttc.loop_start()

print(f"Connecting to Arduino on {SERIAL_PORT} at {SERIAL_BAUD} baud...")

while True:
    try:
        ser = serial.Serial(SERIAL_PORT, SERIAL_BAUD, timeout=2)
        print(f"Serial connected on {SERIAL_PORT}")
        break
    except serial.SerialException as e:
        print(f"Serial error: {e}")
        print("Retrying in 3 seconds...")
        time.sleep(3)

print("Bridge running. Forwarding Arduino data to MQTT...")
print("Press Ctrl+C to stop\n")

while True:
    try:
        raw = ser.readline().decode("utf-8", errors="ignore").strip()

        if not raw:
            continue

        print(f"RAW: {raw}")  # 👈 DEBUG

        # ✅ HANDLE ARDUINO FORMAT
        if raw.startswith("DATA:"):
            try:
                json_str = raw.replace("DATA:", "").strip()
                data = json.loads(json_str)

                payload = json.dumps(data)
                mqttc.publish(MQTT_TOPIC, payload, qos=1)

                print(f"✅ Published: {payload}")

            except json.JSONDecodeError:
                print(f"❌ Bad JSON skipped: {raw}")

        else:
            print(f"Arduino: {raw}")

    except serial.SerialException as e:
        print(f"Serial disconnected: {e}")
        print("Reconnecting...")
        time.sleep(3)
        try:
            ser = serial.Serial(SERIAL_PORT, SERIAL_BAUD, timeout=2)
            print("Reconnected")
        except Exception:
            pass

    except KeyboardInterrupt:
        print("\nBridge stopped.")
        ser.close()
        mqttc.loop_stop()
        break
