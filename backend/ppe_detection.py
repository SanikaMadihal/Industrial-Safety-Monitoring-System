import cv2
import requests
import time
import os
import ssl
ssl._create_default_https_context = ssl._create_unverified_context

from ultralytics import YOLO

API_URL        = "http://localhost:8000/api/ppe/log"
STATUS_URL     = "http://localhost:8000/api/ppe/status"
CONF_THRESHOLD = 0.5

print("Loading YOLOv8 model...")
model = YOLO("yolov8n.pt")
print("Model loaded!")

print("Opening webcam...")
cap = cv2.VideoCapture(0, cv2.CAP_DSHOW)
time.sleep(2)

if not cap.isOpened():
    print("ERROR: Cannot open webcam")
    exit()

print("PPE Detection running — press Q to quit\n")

frame_count = 0

# Simple MJPEG server using OpenCV + requests
import threading
from http.server import BaseHTTPRequestHandler, HTTPServer

latest_frame_bytes = None
frame_bytes_lock   = threading.Lock()

class StreamHandler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass  # suppress HTTP logs

    def do_GET(self):
        if self.path == "/video":
            self.send_response(200)
            self.send_header(
                "Content-Type",
                "multipart/x-mixed-replace; boundary=frame"
            )
            self.end_headers()
            while True:
                with frame_bytes_lock:
                    fb = latest_frame_bytes
                if fb:
                    try:
                        self.wfile.write(
                            b"--frame\r\n"
                            b"Content-Type: image/jpeg\r\n\r\n"
                            + fb + b"\r\n"
                        )
                    except:
                        break
                time.sleep(0.05)
        else:
            self.send_response(404)
            self.end_headers()

def start_stream_server():
    server = HTTPServer(("0.0.0.0", 8001), StreamHandler)
    server.serve_forever()

stream_thread = threading.Thread(
    target=start_stream_server, daemon=True
)
stream_thread.start()
print("Camera stream available at http://localhost:8001/video")

while True:
    ret, frame = cap.read()
    if not ret:
        print("Failed to grab frame")
        break

    results  = model(frame, verbose=False, conf=CONF_THRESHOLD)
    annotated = results[0].plot()

    detected_classes = []
    for box in results[0].boxes:
        cls_id   = int(box.cls)
        cls_name = model.names[cls_id]
        conf     = float(box.conf)
        detected_classes.append({
            "class": cls_name,
            "confidence": round(conf, 2)
        })

    persons_detected = any(
        d["class"] == "person"
        for d in detected_classes
    )

    no_helmet = False
    no_vest   = False
    no_gloves = False

    if persons_detected:
        names      = [d["class"] for d in detected_classes]
        has_helmet = any(
            "helmet" in n or "hardhat" in n
            for n in names
        )
        has_vest   = any(
            "vest" in n or "safety" in n
            for n in names
        )
        has_gloves = any(
            "glove" in n
            for n in names
        )
        no_helmet = not has_helmet
        no_vest   = not has_vest
        no_gloves = not has_gloves

    violation = persons_detected and (no_helmet or no_vest or no_gloves)
    max_conf  = max(
        [d["confidence"] for d in detected_classes],
        default=0.0
    )

    # Log every 5 frames
    if frame_count % 5 == 0:
        try:
            payload = {
                "helmet_detected":  not no_helmet,
                "vest_detected":    not no_vest,
                "gloves_detected":  not no_gloves,
                "violation":        violation,
                "confidence":       max_conf,
                "person_detected":  persons_detected
            }
            requests.post(API_URL,    json=payload, timeout=1)
            requests.post(STATUS_URL, json=payload, timeout=1)
        except:
            pass

    # Overlay on frame
    status_text  = "VIOLATION!" if violation else "Compliant"
    status_color = (0, 0, 255)  if violation else (0, 255, 0)

    cv2.rectangle(annotated, (0, 0), (320, 90), (13, 27, 42), -1)
    cv2.putText(annotated, "PPE Monitor",
                (10, 22), cv2.FONT_HERSHEY_SIMPLEX,
                0.6, (245, 166, 35), 2)
    cv2.putText(annotated, f"Person: {'YES' if persons_detected else 'No'}",
                (10, 46), cv2.FONT_HERSHEY_SIMPLEX,
                0.55, (142, 175, 193), 1)
    cv2.putText(annotated, f"Status: {status_text}",
                (10, 70), cv2.FONT_HERSHEY_SIMPLEX,
                0.6, status_color, 2)

    if violation:
        cv2.rectangle(
            annotated, (0, 0),
            (annotated.shape[1], annotated.shape[0]),
            (0, 0, 255), 4
        )

    # Encode for stream
    ret2, buffer = cv2.imencode(".jpg", annotated)
    if ret2:
        with frame_bytes_lock:
            latest_frame_bytes = buffer.tobytes()

    cv2.imshow("Smart Factory PPE Detection", annotated)
    frame_count += 1

    if cv2.waitKey(1) & 0xFF == ord("q"):
        break

cap.release()
cv2.destroyAllWindows()
print("PPE Detection stopped.")