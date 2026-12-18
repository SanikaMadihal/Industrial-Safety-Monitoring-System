import os
import paho.mqtt.client as mqtt
import json
import time
import random

MQTT_BROKER = os.getenv("MQTT_BROKER", "localhost")
MQTT_PORT = int(os.getenv("MQTT_PORT", 1883))
MQTT_TOPIC = "factory/sensors"
GAS_THRESHOLD = 200
WATER_THRESHOLD = 60
WATER_CONFIRM_READINGS = 3

client = mqtt.Client(mqtt.CallbackAPIVersion.VERSION2)

while True:
    try:
        client.connect(MQTT_BROKER, MQTT_PORT, 60)
        break
    except Exception as exc:
        print(f"Unable to connect to MQTT broker {MQTT_BROKER}:{MQTT_PORT} - {exc}")
        print("Make sure your MQTT broker is running and reachable, then retry.")
        time.sleep(5)

client.loop_start()

print("Sensor simulator running...")
print("Publishes fake sensor data every 2 seconds")
print("Press Ctrl+C to stop\n")

step = 0
water_alert_counter = 0

while True:
    try:
        # Simulate occasional hazards
        gas   = random.randint(70, 100)
        flame = False
        water = random.randint(5, 15)

        # Every 20 steps simulate a gas hazard
        if step % 20 == 10:
            gas = random.randint(250, 400)

        # Every 30 steps simulate flame
        if step % 30 == 25:
            flame = True

        gas_alert = gas > GAS_THRESHOLD
        water_high = water > WATER_THRESHOLD

        if water_high and not gas_alert:
            water_alert_counter += 1
        else:
            water_alert_counter = 0

        water_alert = water_alert_counter >= WATER_CONFIRM_READINGS
        hazard      = gas_alert or flame or water_alert
        hazard_type = ""

        if flame:
            hazard_type = "FIRE DETECTED"
        elif gas_alert:
            hazard_type = "GAS LEVEL HIGH"
        elif water_alert:
            hazard_type = "WATER LEAKAGE"

        data = {
            "temperature": round(random.uniform(26, 35), 1),
            "humidity":    round(random.uniform(55, 75), 1),
            "gas_level":   gas,
            "flame":       flame,
            "water_level": water,
            "gas_alert":   gas_alert,
            "water_alert": water_alert,
            "hazard":      hazard,
            "hazard_type": hazard_type
        }

        payload = json.dumps(data)
        client.publish(MQTT_TOPIC, payload, qos=1)
        print(f"Step {step:03d} | {payload}")
        step += 1
        time.sleep(2)

    except KeyboardInterrupt:
        print("\nSimulator stopped.")
        client.loop_stop()
        break