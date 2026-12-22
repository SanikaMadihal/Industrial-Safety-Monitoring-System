# EdgeGuard : Smart Factory Safety & PPE Monitoring System

An **IoT-Edge-AI** industrial safety platform that combines multi-sensor environmental hazard detection (gas, flame, and water leakage) with real-time computer vision PPE compliance monitoring, local MQTT messaging, a FastAPI backend, and a React monitoring dashboard running locally at the edge with zero cloud dependency.

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
- [Architecture](#architecture)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation and Setup](#installation-and-setup)
- [Environment Configuration](#environment-configuration)
- [Execution Instructions](#execution-instructions)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Implementation Details](#implementation-details)
- [Hardware Setup & Wiring](#hardware-setup--wiring)
- [Dataset & ML Assets](#dataset--ml-assets)
- [Results and Performance](#results-and-performance)
- [Testing & Validation](#testing--validation)
- [Known Limitations & Notes](#known-limitations--notes)
- [Future Improvements](#future-improvements)
- [Documentation & Reports](#documentation--reports)
- [License](#license)
- [Acknowledgements](#acknowledgements)

---

## Project Overview

Traditional factory safety systems rely on isolated threshold buzzers and periodic manual checks with no historical logging, no cross-hazard prioritization, and no automated Personal Protective Equipment (PPE) compliance verification.

**EdgeGuard** unifies:
- **Sensing & Local Actuation**: An Arduino Uno reads MQ-2 gas, IR flame, and water-level sensors and drives a local relay cutoff and status LEDs. (A built-in MQTT sensor simulator is included so the software stack can be run and tested without hardware.)
- **Edge Messaging**: Readings are forwarded over USB serial (`pyserial`) to a local **Eclipse Mosquitto** MQTT broker (`factory/sensors`).
- **Backend & Persistence**: A **FastAPI** server subscribes to MQTT topics in a background thread, stores telemetry and alerts via **SQLAlchemy 2.0** (SQLite by default, PostgreSQL-compatible), and exposes REST endpoints plus a WebSocket endpoint.
- **Real-Time PPE Vision**: A **YOLOv8-nano** OpenCV script processes webcam frames, logs PPE compliance events to the API, and serves an annotated MJPEG stream on port `8001`.
- **Operator Dashboard**: A **React** single-page application visualizes live sensor gauges, historical charts, zone risk cards, live PPE camera feed, analytics KPIs, and centralized alert/event logs.

---

## Key Features

- **Multi-hazard telemetry ingestion** over MQTT (`factory/sensors`) with QoS 1 publishing from both the Arduino serial bridge (`backend/serial_bridge.py`) and the software simulator (`backend/simulator.py`).
- **Automated hazard alert generation** in the FastAPI MQTT subscriber whenever `hazard` is `true`, creating `CRITICAL` alert records.
- **RESTful API** for latest sensor readings, historical readings, alert listing/resolution, PPE status updates, and PPE compliance logs.
- **Real-time webcam PPE detection** using OpenCV and YOLOv8-nano, with live annotated video served over MJPEG (`http://localhost:8001/video`).
- **Interactive multi-page React dashboard**:
  - **Live Telemetry** (`/`) - real-time gauges and 30-reading history line chart (gas, water, humidity).
  - **PPE Monitor** (`/ppe`) - live camera feed, compliance KPIs, and helmet/vest/gloves status badges.
  - **Analytics** (`/analytics`) - average temperature, peak gas level, alert counts, PPE compliance rate, and alert-type breakdown bar chart.
  - **Zones** (`/zones`) - color-coded factory zone risk cards across gas/fire, thermal, water/humidity, restricted area, PPE compliance, and composite risk.
  - **Alert Centre** (`/alerts`) - combined alert log and PPE event history table.
- **Hardware-optional development**: Run the full stack immediately using `backend/simulator.py`.
- **Portable Windows launcher**: `start_all.bat` launches FastAPI, the simulator, PPE detection, and the React dashboard in separate windows using relative paths (`%~dp0`).

---

## Architecture

### System Flow

```mermaid
flowchart LR
    subgraph Sensing["1. Sensing Layer (Hardware or Simulator)"]
        ARD["Arduino Uno<br/>MQ-2 Gas | IR Flame | Water"]
        SIM["simulator.py<br/>Synthetic MQTT Telemetry"]
    end

    subgraph Comm["2. Communication Layer"]
        SB["serial_bridge.py<br/>USB Serial (9600 baud)"]
        MQ["Eclipse Mosquitto<br/>MQTT Broker (:1883)"]
    end

    subgraph Backend["3. Processing & Storage Layer"]
        API["FastAPI Backend (:8000)<br/>paho-mqtt subscriber"]
        DB[("SQLAlchemy 2.0 DB<br/>SQLite default / PostgreSQL")]
    end

    subgraph Vision["4. Edge AI Vision"]
        PPE["ppe_detection.py<br/>YOLOv8n + OpenCV"]
        STR["MJPEG Stream (:8001/video)"]
    end

    subgraph UI["5. Presentation Layer"]
        WEB["React Dashboard (:3000)<br/>REST Polling (2s–5s)"]
    end

    ARD -->|"DATA:{json}"| SB
    SB -->|"MQTT pub: factory/sensors"| MQ
    SIM -->|"MQTT pub: factory/sensors"| MQ
    MQ -->|"MQTT sub"| API
    API <--> DB
    PPE -->|"POST /api/ppe/log & /status"| API
    PPE --> STR
    WEB <-->|"HTTP GET /api/*"| API
    STR -->|"<img> MJPEG feed"| WEB
```

### Architecture & Signal Flow Diagrams

> **Note:** The research-paper diagrams below depict the target deployment using PostgreSQL 16. The current repository code defaults to SQLite (`DATABASE_URL=sqlite:///./factory_safety.db`) and supports switching to PostgreSQL via `.env` (`psycopg2-binary` is included in `backend/requirements.txt`).

![EdgeGuard four-layer architecture](docs/images/architecture.png)

![Hardware firmware, bridge, and backend signal flow](docs/images/signal_flow.png)

---

## Technology Stack

| Layer | Technologies Used |
| --- | --- |
| **Backend API** | Python 3.13, FastAPI `0.136.3`, Uvicorn `0.48.0`, python-dotenv `1.2.2` |
| **Database / ORM** | SQLAlchemy `2.0.50`, SQLite (default), PostgreSQL via `psycopg2-binary 2.9.12` (optional) |
| **IoT & Messaging** | Eclipse Mosquitto (MQTT broker), `paho-mqtt 2.1.0`, `pyserial 3.5` |
| **Computer Vision / AI** | `ultralytics 8.4.50` (YOLOv8), `opencv-python 4.13.0.92`, `requests 2.34.0`, Roboflow dataset (`helmet-detection-ligfk`) |
| **Frontend Dashboard** | React `19.2.6`, Create React App (`react-scripts 5.0.1`), React Router `6.30.4`, Axios `1.16.1`, Recharts `3.8.1` |
| **Hardware (Prototype)** | Arduino Uno (ATmega328P), MQ-2 gas sensor, IR flame sensor, water-level sensor, relay module, red/green status LEDs |

---

## Project Structure

```text
Project/
├── backend/                          # FastAPI backend, MQTT, serial bridge, simulator & PPE vision
│   ├── routers/
│   │   ├── __init__.py
│   │   ├── alerts.py                 # GET /api/alerts/, PUT /api/alerts/{id}/resolve
│   │   ├── ppe.py                    # GET/POST /api/ppe/status, /logs, /log, /stream
│   │   └── sensors.py                # GET /api/sensors/latest, /history
│   ├── .env.example                  # Environment variable template
│   ├── database.py                   # SQLAlchemy engine, session & Base setup
│   ├── main.py                       # FastAPI app, CORS, router mounting, WebSocket & MQTT thread
│   ├── models.py                     # SensorReading, Alert, and PPELog ORM models
│   ├── mqtt_client.py                # paho-mqtt subscriber and hazard alert persistence
│   ├── ppe_detection.py              # YOLOv8n webcam detection + MJPEG HTTP server (:8001)
│   ├── requirements.txt              # Direct Python dependencies (pinned)
│   ├── serial_bridge.py              # Arduino USB serial -> MQTT publisher bridge
│   ├── simulator.py                  # Synthetic MQTT sensor publisher (no hardware needed)
│   └── yolov8n.pt                    # Pretrained YOLOv8-nano weights (~6.25 MB)
├── frontend/                         # React dashboard (Create React App)
│   ├── public/                       # Static assets (index.html, icons, manifest, alarm.mp3 placeholder)
│   ├── src/
│   │   ├── components/
│   │   │   ├── AlertPanel.js         # Alert log card list
│   │   │   ├── EmergencyOverlay.js   # Full-screen emergency modal (present, not currently mounted)
│   │   │   ├── HistoryChart.js       # Recharts line chart (gas, water, humidity)
│   │   │   ├── Navbar.js             # Collapsible sidebar navigation + status indicator
│   │   │   ├── PPEPanel.js           # Live MJPEG viewer, PPE status badges & recent logs
│   │   │   ├── SensorGauges.js       # Live sensor gauge cards
│   │   │   ├── SoundAlert.js         # Alarm audio toggle button (present, not currently mounted)
│   │   │   └── StatusBar.js          # Top status bar component (present, not currently mounted)
│   │   ├── pages/
│   │   │   ├── Analytics.js          # KPI cards and alert breakdown bar chart
│   │   │   ├── Dashboard.js          # Live telemetry landing page
│   │   │   ├── Logs.js               # Combined alert log and PPE event history table
│   │   │   ├── PPEMonitor.js         # PPE compliance KPIs + live camera monitor
│   │   │   ├── Vision.js             # Minimal wrapper around PPEPanel
│   │   │   └── Zones.js              # Factory zone risk map (Zones A–F)
│   │   ├── App.css
│   │   ├── App.js                    # Router and 2-second REST polling loop
│   │   ├── App.test.js               # Default CRA test stub
│   │   ├── index.css
│   │   └── index.js
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── README.md                     # Default Create React App README
├── ml/                               # Computer vision experiments, custom weights & dataset
│   ├── datasets/
│   │   └── helmet_model/             # Roboflow YOLOv8 helmet dataset (144 images, CC BY 4.0)
│   │       ├── train/                # 126 images & labels
│   │       ├── valid/                # 12 images & labels
│   │       ├── test/                 # 6 images & labels
│   │       ├── data.yaml
│   │       ├── README.dataset.txt
│   │       └── README.roboflow.txt
│   ├── models/
│   │   └── helmet_detection.pt       # Custom-trained YOLOv8 helmet detection weights (~6.23 MB)
│   └── camera_test.py                # Standalone Roboflow serverless API webcam test script
├── docs/                             # Documentation, plots, papers, reports & presentation
│   ├── images/                       # Diagrams and evaluation plots
│   │   ├── architecture.png
│   │   ├── circuit_diagram.jpeg
│   │   ├── lit_comparison.png
│   │   ├── ppe_accuracy.png
│   │   ├── sensor_response.png
│   │   └── signal_flow.png
│   ├── media/                        # Local demo video (gitignored; exceeds GitHub 100 MB limit)
│   ├── paper/                        # IEEE LaTeX source & compiled paper PDFs
│   │   ├── main.tex
│   │   ├── 02_Research_Paper.pdf
│   │   └── EIOT_paper.pdf
│   ├── references/                   # Reference research papers (7 PDFs)
│   └── reports/                      # Project reports, write-up script & slide deck
│       ├── 01_Project_Report.pdf
│       ├── 03_Writeup_Script.pdf
│       ├── course_project.docx
│       ├── EIOT_report.pdf
│       └── Safety_Management_System.pptx
├── .gitignore
├── README.md
└── start_all.bat                     # Portable Windows launcher script
```

---

## Prerequisites

- **Python** 3.10+ (environment verified with Python `3.13.12`)
- **Node.js** 18+ and **npm**
- **Eclipse Mosquitto** (or another MQTT broker listening on `localhost:1883`)
- **Webcam** (required for `backend/ppe_detection.py` and `ml/camera_test.py`)
- **Optional hardware**: Arduino Uno connected via USB serial (default `COM13` at `9600` baud) for `backend/serial_bridge.py`
- **Optional database**: PostgreSQL 16+ if switching away from the default SQLite database

---

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/SanikaMadihal/Industrial_Safety_Monitoring_System
cd <repo-folder>
```

### 2. Set Up the Python Backend Environment

From the project root:

```powershell
# Windows (PowerShell)
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend\requirements.txt
```

```bash
# macOS / Linux
python3 -m venv .venv
source .venv/bin/activate
pip install -r backend/requirements.txt
```

### 3. Configure Environment Variables

Copy the example environment file and adjust values as needed:

```powershell
# Windows (PowerShell)
Copy-Item backend\.env.example backend\.env
```

```bash
# macOS / Linux
cp backend/.env.example backend/.env
```

### 4. Install Frontend Dependencies

```bash
cd frontend
npm install
cd ..
```

### 5. Start an MQTT Broker

Ensure **Eclipse Mosquitto** (or compatible broker) is running locally on port `1883`:

```bash
# Example (Windows / Linux if Mosquitto is on PATH)
mosquitto -v
```

> On Windows, Mosquitto is commonly installed as a background Windows Service (`net start mosquitto`).

---

## Environment Configuration

`backend/database.py`, `backend/mqtt_client.py`, and `backend/serial_bridge.py` load variables from `backend/.env` via `python-dotenv`.

| Variable | Default | Used By | Description |
| --- | --- | --- | --- |
| `DATABASE_URL` | `sqlite:///./factory_safety.db` | `backend/database.py` | SQLAlchemy connection string (supports SQLite or PostgreSQL) |
| `MQTT_BROKER` | `localhost` | `backend/mqtt_client.py`, `backend/serial_bridge.py`, `backend/simulator.py` | Hostname/IP of the MQTT broker |
| `MQTT_PORT` | `1883` | `backend/mqtt_client.py`, `backend/serial_bridge.py`, `backend/simulator.py` | MQTT broker TCP port |
| `SERIAL_PORT` | `COM13` | `backend/serial_bridge.py` | USB serial port for the Arduino Uno |
| `SERIAL_BAUD` | `9600` | `backend/serial_bridge.py` | Serial baud rate matching the Arduino firmware |

> **Note:** `backend/simulator.py` reads `MQTT_BROKER` and `MQTT_PORT` from process environment variables directly (it does not call `load_dotenv()`). Set them in your shell if overriding the defaults.

For `ml/camera_test.py`, replace the placeholder `API_KEY = "YOUR_PRIVATE_API_KEY"` with your own Roboflow private API key before running. Never commit real API keys.

---

## Execution Instructions

### Option A: One-Click Launch (Windows)

With Mosquitto running and `.venv` + `frontend/node_modules` installed, run from the project root:

```cmd
start_all.bat
```

This opens four windows: FastAPI backend (`:8000`), sensor simulator, PPE detection (`:8001`), and the React dashboard (`:3000`).

### Option B: Run Services Manually

Run each command in its own terminal (activate `.venv` in Python terminals first).

1. **FastAPI backend** (`http://localhost:8000`, Swagger docs at `/docs`):
   ```bash
   cd backend
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

2. **Sensor data source** - choose **one**:
   - **Simulator (no hardware required)**:
     ```bash
     cd backend
     python simulator.py
     ```
   - **Arduino USB serial bridge**:
     ```bash
     cd backend
     python serial_bridge.py
     ```

3. **PPE detection service** (requires webcam; serves MJPEG at `http://localhost:8001/video`; press `Q` to quit):
   ```bash
   cd backend
   python ppe_detection.py
   ```

4. **React dashboard** (`http://localhost:3000`):
   ```bash
   cd frontend
   npm start
   ```

---

## Usage

Once services are running, open **`http://localhost:3000`** in your browser:

- **Live Telemetry (`/`)**: View real-time Gas, Flame, Water, Humidity, and Restricted Area gauge cards along with the last 30 readings plotted in a Recharts line chart.
- **PPE Monitor (`/ppe`)**: Inspect the live annotated camera feed from `http://localhost:8001/video`, compliance rate KPIs, and individual Helmet/Vest/Gloves badges.
- **Analytics (`/analytics`)**: Track average temperature, peak gas level, total/critical alert counts, PPE compliance percentage, and an alert-type breakdown bar chart.
- **Zones (`/zones`)**: Monitor color-coded risk levels across Zones A–F (`Normal`, `Moderate`, `High Risk`).
- **Alert Centre (`/alerts`)**: Review chronological hazard alerts alongside the PPE event history table.

### MQTT Payload Format

`backend/mqtt_client.py` subscribes to `factory/sensors` (and `factory/ppe`) and expects JSON payloads matching:

```json
{
  "temperature": 29.4,
  "humidity": 63.2,
  "gas_level": 84,
  "flame": false,
  "water_level": 11,
  "gas_alert": false,
  "water_alert": false,
  "hazard": false,
  "hazard_type": ""
}
```

When using `backend/serial_bridge.py`, each Arduino serial line containing sensor data must be prefixed with `DATA:`:

```text
DATA:{"temperature":29.4,"humidity":63.2,"gas_level":84,"flame":false,"water_level":11,"gas_alert":false,"water_alert":false,"hazard":false,"hazard_type":""}
```

---

## API Documentation

Base URL: `http://localhost:8000` (interactive OpenAPI docs available at `http://localhost:8000/docs`).

### Health / Root

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/` | Returns API status and Swagger docs URL |

### Sensors (`/api/sensors`)

| Method | Endpoint | Query Params | Description |
| --- | --- | --- | --- |
| `GET` | `/api/sensors/latest` | - | Returns the most recent `SensorReading` record (or `{"message": "No data yet"}`) |
| `GET` | `/api/sensors/history` | `limit` (default `50`) | Returns the most recent `limit` readings ordered newest first |

### Alerts (`/api/alerts`)

| Method | Endpoint | Query / Path Params | Description |
| --- | --- | --- | --- |
| `GET` | `/api/alerts/` | `limit` (default `20`) | Returns recent `Alert` records ordered newest first |
| `PUT` | `/api/alerts/{alert_id}/resolve` | `alert_id` (int) | Marks the specified alert as `resolved: true` |

### PPE (`/api/ppe`)

| Method | Endpoint | Query Params / Body | Description |
| --- | --- | --- | --- |
| `GET` | `/api/ppe/status` | - | Returns the latest in-memory PPE detection status |
| `POST` | `/api/ppe/status` | JSON body (`violation`, `person_detected`, `helmet_detected`, `vest_detected`, `gloves_detected`, `confidence`) | Updates the latest in-memory PPE status |
| `GET` | `/api/ppe/logs` | `limit` (default `20`) | Returns recent `PPELog` rows ordered newest first |
| `POST` | `/api/ppe/log` | JSON body (`helmet_detected`, `vest_detected`, `gloves_detected`, `violation`, `confidence`) | Persists a new `PPELog` record to the database |
| `GET` | `/api/ppe/stream` | - | MJPEG endpoint backed by `store_frame()` in `routers/ppe.py` (see [Known Limitations](#known-limitations--notes)) |

### WebSocket & Video Stream

| Protocol / Endpoint | Service | Description |
| --- | --- | --- |
| `WS /ws` | FastAPI (`:8000`) | WebSocket endpoint defined in `backend/main.py` (see [Known Limitations](#known-limitations--notes)) |
| `GET /video` | `ppe_detection.py` (`:8001`) | Live MJPEG stream consumed by `PPEPanel.js` |

---

## Implementation Details

### Database Schema (`backend/models.py`)

Tables are created automatically at startup via `Base.metadata.create_all(bind=engine)`:

- **`sensor_readings`**: `id`, `timestamp`, `temperature`, `humidity`, `gas_level`, `flame`, `water_level`, `gas_alert`, `water_alert`, `hazard`, `hazard_type`.
- **`alerts`**: `id`, `timestamp`, `alert_type`, `severity`, `message`, `resolved`.
- **`ppe_logs`**: `id`, `timestamp`, `helmet_detected`, `vest_detected`, `gloves_detected`, `violation`, `confidence`.

### Simulator Behavior (`backend/simulator.py`)

Publishes a reading every 2 seconds on `factory/sensors` (QoS 1):
- Normal ranges: gas `70–100`, water `5–15`, temperature `26–35°C`, humidity `55–75%`.
- Every 20 steps (`step % 20 == 10`): simulates a gas hazard (`250–400`, threshold `> 200`).
- Every 30 steps (`step % 30 == 25`): simulates a flame hazard (`flame = true`).
- Water alert requires 3 consecutive readings above `60` (`WATER_CONFIRM_READINGS = 3`) when `gas_alert` is false.

### PPE Detection Logic (`backend/ppe_detection.py`)

- Captures frames from webcam index `0` using OpenCV (`cv2.CAP_DSHOW`).
- Runs inference with `YOLO("yolov8n.pt")` at confidence threshold `0.5`.
- Checks whether `person` is detected, then checks detected class names for `"helmet"`/`"hardhat"`, `"vest"`/`"safety"`, and `"glove"`.
- Posts payloads to `/api/ppe/log` and `/api/ppe/status` every 5 frames and broadcasts annotated JPEG frames on `http://localhost:8001/video`.

---

## Hardware Setup & Wiring

Pin mappings documented in the project paper (`docs/paper/main.tex`) and circuit diagram:

| Module | Arduino Uno Pin | Interface | Threshold / Behavior |
| --- | --- | --- | --- |
| MQ-2 Gas Sensor | `A0`, `D7` | ADC + Digital | `ADC > 200` triggers gas alert |
| IR Flame Sensor | `D8` | Digital | Active `LOW` triggers fire alert |
| Water Sensor | `A1` | ADC | `ADC > 60` triggers water alert |
| Relay Module | `D6` | Digital OUT | Energized on hazard (machine power cutoff) |
| Red LED | `D3` | Digital OUT | On when hazard active |
| Green LED | `D2` | Digital OUT | On during normal operation |

![Hardware circuit diagram](docs/images/circuit_diagram.jpeg)

> **Note:** The Arduino `.ino` firmware sketch is not currently included in this repository. Only the host-side `backend/serial_bridge.py` script is present.

---

## Dataset & ML Assets

- **`backend/yolov8n.pt`**: Pretrained YOLOv8-nano COCO weights used by `backend/ppe_detection.py`.
- **`ml/models/helmet_detection.pt`**: Custom-trained YOLOv8 helmet detection weights (~6.23 MB).
- **`ml/datasets/helmet_model/`**: Roboflow YOLOv8 dataset (`helmet-detection-ligfk`, v1, **CC BY 4.0**), resized to 640×640 with 3× augmentation (horizontal flip, brightness ±16%, exposure ±15%):
  - **144 total images & labels** - `train`: 126, `valid`: 12, `test`: 6
  - Class: `Helmet` (`nc: 1`)
- **`ml/camera_test.py`**: Standalone script that captures webcam frames and sends them to Roboflow's serverless API (`helmet-detection-ligfk/4`).

---

## Results and Performance

The metrics and plots below are taken from the accompanying prototype evaluation reported in [`docs/paper/main.tex`](docs/paper/main.tex) and [`docs/images/`](docs/images/).

### Sensor Response & End-to-End Latency

- **MQ-2 gas sensor**: Baseline `73–95` ADC in clean air; reached `220–310` ADC within `4 s` of controlled aerosol exposure (15 cm distance), crossing the threshold of `200`. Recovery took `12–18 s`. No false positives during a 30-minute idle window.
- **IR flame sensor**: Detection latency `2 s` at 10 cm, `2–4 s` at 20 cm, `4–6 s` at 30 cm.
- **Water sensor**: Dry noise floor `40–55` ADC; damp cloth contact `85–120` ADC (threshold `60`).
- **End-to-end alert latency (50 trials, excluding fixed 2000 ms polling wait)**:
  - Mean E2E: **156 ms**
  - 95th percentile: **218 ms**
  - Maximum observed: **290 ms**
  - MQTT local LAN delay: **8–25 ms**
  - FastAPI + DB write: **15–40 ms**

![MQ-2 gas and water sensor ADC response](docs/images/sensor_response.png)

### YOLOv8-nano PPE Detection Accuracy (200 Test Frames, `conf = 0.5`)

Reported across three lighting conditions:
- **Person detection**: 98% (Bright), 97% (Normal), 94% (Dim) - **96.5% overall**
- **Helmet detection**: 91% (Bright), 88% (Normal), 79% (Dim)
- **Vest detection**: 93% (Bright), 91% (Normal), 82% (Dim)
- Side-view accuracy is ~10 percentage points lower than frontal views.

![YOLOv8 PPE detection accuracy across lighting conditions](docs/images/ppe_accuracy.png)

### Literature Comparison

![Comparison against prior factory safety systems](docs/images/lit_comparison.png)

---

## Testing & Validation

### Backend Syntax & Import Verification

```bash
cd backend
python -m py_compile main.py database.py models.py mqtt_client.py ppe_detection.py serial_bridge.py simulator.py routers\alerts.py routers\ppe.py routers\sensors.py
```

Verify the FastAPI application imports and mounts routes cleanly:

```bash
cd backend
python -c "import main; print([r.path for r in main.app.routes])"
```

### Frontend Production Build & Tests

```bash
cd frontend
npm run build
```

> **Note:** `frontend/src/App.test.js` still contains the default Create React App starter test (`renders learn react link`), which does not match the current dashboard UI and will fail until replaced with tests for the actual components.

---

## Known Limitations & Notes

1. **Base COCO model in `ppe_detection.py`**: `backend/ppe_detection.py` currently loads `yolov8n.pt` (general COCO classes), which detects `person` but does **not** include `helmet`, `vest`, or `glove` classes. As a result, whenever a person is detected, missing PPE items will trigger a violation flag until `ppe_detection.py` is switched to a domain-specific PPE model (e.g., `ml/models/helmet_detection.pt` or a multi-class PPE model).
2. **Database default vs. paper**: The research paper and architecture diagram reference PostgreSQL 16; the codebase currently defaults to SQLite (`backend/.env.example`), with PostgreSQL supported via `DATABASE_URL` and `psycopg2-binary`.
3. **Arduino sketch missing**: No `.ino` firmware file is stored in this repository.
4. **Streaming & WebSocket wiring**:
   - `frontend/src/components/PPEPanel.js` reads directly from `http://localhost:8001/video` (served by `ppe_detection.py`), while `backend/routers/ppe.py` also exposes `/api/ppe/stream` with a `store_frame()` helper that is not called by `ppe_detection.py`.
   - `backend/main.py` defines a `/ws` WebSocket endpoint and `mqtt_client.broadcast_fn`, but `broadcast_fn` is not assigned at startup; the React frontend polls REST endpoints every 2–5 seconds.
5. **Motion field in UI**: `SensorGauges.js` and `Zones.js` check `sensors.motion`, which is not currently a column on `SensorReading` in `backend/models.py` (falls back to checking `hazard_type` for `"RESTRICTED AREA"`).
6. **Unused frontend components & placeholder assets**: `EmergencyOverlay.js`, `SoundAlert.js`, and `StatusBar.js` are present in `frontend/src/components/` but not mounted in `App.js`. `frontend/public/alarm.mp3` is currently a 0-byte placeholder file.
7. **Large demo video excluded from Git**: `docs/media/demonstration.mp4` (~215 MB) is gitignored because it exceeds GitHub's 100 MB file-size limit; use Git LFS or GitHub Releases to distribute it.
8. **`ml/datasets/helmet_model/data.yaml` paths**: Exported Roboflow paths use `../train/images`, `../valid/images`, and `../test/images` — adjust to `./train/images`, `./valid/images`, and `./test/images` before retraining directly from `ml/datasets/helmet_model/`.
9. **LaTeX paper compilation**: `docs/paper/main.tex` references `fig_*.png` filenames and `references.bib`, which are not aligned/included in `docs/paper/`.

---

## Future Improvements

- Wire `backend/ppe_detection.py` to custom multi-class PPE weights (helmet, vest, gloves) and improve low-light/side-view performance.
- Commit the Arduino `.ino` sketch alongside `backend/serial_bridge.py` and add a DHT22 replacement and calibrated PIR sensor handling.
- Connect `mqtt_client.broadcast_fn` to FastAPI's WebSocket `ConnectionManager` so the React dashboard receives push updates instead of polling.
- Route the MJPEG stream through `/api/ppe/stream` or configurable environment variables (`REACT_APP_API_URL`, `REACT_APP_STREAM_URL`).
- Replace the placeholder `frontend/public/alarm.mp3` and `frontend/src/App.test.js` with a real audio asset and meaningful unit/integration tests.
- Add multi-zone ESP32 node support, external notifications (SMS/email), and role-based dashboard authentication.

---

## Documentation & Reports

- **Research Paper**: [`docs/paper/EIOT_paper.pdf`](docs/paper/EIOT_paper.pdf), [`docs/paper/02_Research_Paper.pdf`](docs/paper/02_Research_Paper.pdf), LaTeX source [`docs/paper/main.tex`](docs/paper/main.tex)
- **Reports & Slides**: [`docs/reports/EIOT_report.pdf`](docs/reports/EIOT_report.pdf), [`docs/reports/01_Project_Report.pdf`](docs/reports/01_Project_Report.pdf), [`docs/reports/03_Writeup_Script.pdf`](docs/reports/03_Writeup_Script.pdf), [`docs/reports/course_project.docx`](docs/reports/course_project.docx), [`docs/reports/Safety_Management_System.pptx`](docs/reports/Safety_Management_System.pptx)
- **Reference Literature**: 7 research PDFs in [`docs/references/`](docs/references/)

---

## License

No repository-level license file has been added yet. The included helmet detection dataset under [`ml/datasets/helmet_model/`](ml/datasets/helmet_model/) is licensed separately under **CC BY 4.0** by its Roboflow author.

---

## Acknowledgements

- [Ultralytics YOLOv8](https://github.com/ultralytics/ultralytics) for real-time object detection
- [Roboflow Universe — `helmet-detection-ligfk`](https://universe.roboflow.com/yolo-project-0sfck/helmet-detection-ligfk) for the helmet detection dataset (CC BY 4.0)
- [FastAPI](https://fastapi.tiangolo.com/), [SQLAlchemy](https://www.sqlalchemy.org/), [Eclipse Mosquitto](https://mosquitto.org/), [React](https://react.dev/), and [Recharts](https://recharts.org/)
- Background literature collected in [`docs/references/`](docs/references/)
