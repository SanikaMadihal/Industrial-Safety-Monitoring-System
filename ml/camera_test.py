import cv2
import requests

# 🔐 Replace with your PRIVATE API key (xh...)
API_KEY = "YOUR_PRIVATE_API_KEY"

# 🎯 Your model
MODEL_ID = "helmet-detection-ligfk/4"

cap = cv2.VideoCapture(0)

while True:
    ret, frame = cap.read()

    if not ret:
        print("Camera not working")
        break

    # Save frame temporarily
    cv2.imwrite("temp.jpg", frame)

    # Send to Roboflow API
    with open("temp.jpg", "rb") as f:
        response = requests.post(
            f"https://serverless.roboflow.com/{MODEL_ID}",
            params={"api_key": API_KEY},
            files={"file": f}
        )

    result = response.json()

    alert = False
    detected = False

    # 🧠 Process predictions
    if "predictions" in result and len(result["predictions"]) > 0:
        detected = True

        for pred in result["predictions"]:
            label = pred["class"]

            x = int(pred["x"])
            y = int(pred["y"])
            w = int(pred["width"])
            h = int(pred["height"])

            # Draw bounding box
            cv2.rectangle(frame, (x - w//2, y - h//2),
                          (x + w//2, y + h//2), (0, 255, 0), 2)

            # Label
            cv2.putText(frame, label, (x, y),
                        cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)

            print("Detected:", label)

            # 🚨 ALERT CONDITION
            if label.lower() in ["nohelmet", "no_helmet", "no-helmet"]:
                alert = True

    # 🔴 If helmet violation detected
    if alert:
        cv2.putText(frame, "ALERT: NO HELMET!",
                    (50, 50), cv2.FONT_HERSHEY_SIMPLEX,
                    1, (0, 0, 255), 3)

    # ⚠️ If nothing detected
    elif not detected:
        cv2.putText(frame, "NO OBJECT DETECTED",
                    (50, 50), cv2.FONT_HERSHEY_SIMPLEX,
                    1, (0, 255, 255), 2)

    # Show output
    cv2.imshow("Helmet Detection", frame)

    # Press ESC to exit
    if cv2.waitKey(1) & 0xFF == 27:
        break

cap.release()
cv2.destroyAllWindows()