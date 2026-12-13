# 🌌 Exoplanet Explorer — NASA Space Apps 2025

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Backend-Flask-000000?logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Three.js](https://img.shields.io/badge/3D%20Visualization-Three.js%20r128-000000?logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Chart.js](https://img.shields.io/badge/Charts-Chart.js-FF6384?logo=chartdotjs&logoColor=white)](https://www.chartjs.org/)
[![Demo](https://img.shields.io/badge/🎥%20Demo%20Video-Google%20Drive-4285F4?logo=googledrive&logoColor=white)](https://drive.google.com/file/d/1EdNm9fL-9ZyEpZcWD5t1U4vNToPv-cdH/view?usp=sharing)

> **An interactive 3D web platform and AI-assisted exoplanet discovery suite built with real NASA Kepler & TESS data, Three.js Milky Way visualization, educational mini-games, and a Flask ML classification API.**

🎥 **Watch the Demo Video:** [Exoplanet Explorer Demo (Google Drive)](https://drive.google.com/file/d/1EdNm9fL-9ZyEpZcWD5t1U4vNToPv-cdH/view?usp=sharing)

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [3D Milky Way Simulation](#-3d-milky-way-simulation)
- [AI Exoplanet Classifier](#-ai-exoplanet-classifier)
- [System Architecture](#-system-architecture)
- [Project Structure](#-project-structure)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [API Overview](#-api-overview)
- [Configuration Notes](#-configuration-notes)

---

## 📌 Overview

**Exoplanet Explorer** combines public education, interactive astronomy tools, machine learning classification, and large-scale 3D galactic visualization into one web application created for **NASA Space Apps 2025**:

- **Main Portal (`index.html`)**: Explore curated exoplanets (e.g., *TRAPPIST-1e*, *Kepler-442b*, *Proxima Centauri b*, *K2-18b*, *WASP-121b*, *TOI-715b*), learn exoplanet detection methods, play discovery mini-games, simulate/analyze transit light curves, and classify candidate CSV tables via the Flask ML backend.
- **3D Milky Way Explorer (`simulation/Simulation.html`)**: Step inside a 3D Three.js galaxy map centered on our Solar System showing **8,722 host stars** and **10,086 exoplanets** from **Kepler** and **TESS** missions.

---

## ✨ Key Features

- **🔭 Explore**: Search and filter exoplanets by habitability score (`0–10`), discovery method (`Transit` / `Radial Velocity`), and size category (`Earth-like`, `Super-Earth`, `Gas Giant`), with interactive orbital previews and detail modals.
- **🧠 Learn (Discovery Methods Hub)**: Visual explanations and Chart.js plots for *Transit Method*, *Radial Velocity*, *Direct Imaging*, and *Gravitational Microlensing*, alongside a discovery timeline (`1992–2025`).
- **🎮 Play**:
  - **Exoplanet Hunter**: Scan a virtual star field to discover hidden planetary systems and unlock achievements.
  - **Guess the Planet**: Identify planet classes (*Earth-like*, *Super-Earth*, *Hot Jupiter*) from mystery transit light curves.
- **🛠️ Light Curve & AI Tools**:
  - **Simulation Mode**: Adjust planet radius, orbital distance, and inclination to generate synthetic transit curves and compute transit depth, duration, and orbital period.
  - **Analysis Mode**: Drag-and-drop CSV light curves (`Time, Flux`) or load sample data to inspect flux dips.
  - **ML Batch Classifier**: Upload a tabular CSV to classify rows as `Confirmed`, `Candidate`, or `False Positive` via `POST /predict`.
- **🌟 Community & Citizen Science**: Latest discovery feed, interactive light-curve tagging (*Planet Transit*, *Binary Star*, *Noise/Other*), and discussion threads.

---

## 🌌 3D Milky Way Simulation

Located in `simulation/Simulation.html` and powered by **Three.js (`r128`)** with `OrbitControls`:

- **Scale & Data**: Visualizes **8,722 host stars** and **10,086 exoplanets** (**3,611 Kepler** + **5,111 TESS**) plus **15,000 background galaxy stars**, spiral arms (*Perseus*, *Sagittarius*, *Orion Spur*, *Outer Arm*), dust lanes, HII nebulae, and the **Sagittarius A\*** galactic center (~27,000 ly from the Solar System).
- **Interactive Filtering**: Filter live in 3D by **Telescope Source** (`All`, `Kepler`, `TESS`) and **Confirmation Status** (`All`, `CONFIRMED`, `CANDIDATE`).
- **Star Inspection Tooltips**: Hover over any host star to view its Telescope source, Status, Planet count, Average Planet Radius, Distance from Earth, and Galaxy Arm.
- **Ambient Audio**: Includes toggleable background space audio (`simulation/audio/bgmusic.ogg`).

---

## 🤖 AI Exoplanet Classifier

The Python backend (`app.py`) serves static frontend files and exposes a machine learning prediction endpoint (`POST /predict`):

- Accepts a `.csv` upload containing exoplanet candidate features.
- Runs inference using the serialized model (`final_model.pkl`) via `joblib`.
- Maps predicted class indices to human-readable labels:
  - `0` → **False Positive**
  - `1` → **Candidate**
  - `2` → **Confirmed**
- Returns structured JSON results rendered directly into the UI results table.

---

## 🏗️ System Architecture

```mermaid
flowchart LR
    User["User Browser"] --> Portal["Exoplanet Explorer UI<br/>(index.html + app.js + Chart.js)"]
    User --> Sim["3D Milky Way Explorer<br/>(simulation/Simulation.html + Three.js r128)"]
    Portal -->|POST /predict<br/>CSV upload| API["Flask Backend<br/>(app.py :5000)"]
    API --> ML["Trained Classifier<br/>(final_model.pkl via joblib)"]
    Sim --> Data[("NASA Kepler & TESS Datasets<br/>simulation/data/*.json")]
```

---

## 📂 Project Structure

```text
exoplanet/
├── index.html                          # Main Explorer portal (Explore, Learn, Play, Tools, Community)
├── style.css                           # Cosmic UI theme & responsive layout
├── app.js                              # Interactive UI logic, Chart.js plots, games & /predict fetch
├── app.py                              # Flask server & POST /predict ML classification endpoint
├── final_model.pkl                     # Trained exoplanet classification model
├── exoplanet_data.json                 # Curated exoplanet metadata
│
└── simulation/
    ├── Simulation.html                 # 3D Milky Way Exoplanet Visualization
    ├── app.js                          # Three.js galaxy scene, starfield, filters & raycasting tooltips
    ├── style.css                       # 3D simulation HUD, legend & controls styling
    ├── assets/                         # UI icons & imagery
    ├── audio/                          # Background ambient soundtrack (bgmusic.ogg / bgmusic.mp3)
    └── data/
        ├── host_stars.json             # Host star coordinates & metadata
        ├── enhanced_host_stars.json    # Enriched host star catalog
        ├── real_exoplanet_data.json    # Kepler & TESS exoplanet dataset
        └── complete_galaxy_data.json   # Combined galactic dataset
```

---

## 🛠️ Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript, **Three.js (`r128`)**, **Chart.js**
- **Backend & ML**: Python, **Flask**, **Flask-CORS**, **pandas**, **joblib**, **scikit-learn**
- **Datasets**: NASA Exoplanet Archive (Kepler & TESS discoveries)

---

## ⚙️ Getting Started

### Prerequisites
- Python 3.10+
- A modern WebGL-capable browser

### 1. Clone the Repository
```bash
git clone https://github.com/ayasabry36/Exoplanet-NasaSpaceApps-2025.git
cd Exoplanet-NasaSpaceApps-2025
```

### 2. Install Python Dependencies
```bash
python -m venv venv
# Windows:
venv\Scripts\activate
# Linux/macOS:
# source venv/bin/activate

pip install flask flask-cors pandas joblib scikit-learn
```

### 3. Verify the Model Path in `app.py`
In `app.py`, `MODEL_PATH` is set to `"model.pkl"` while the trained artifact in the repository root is named `final_model.pkl`. Update line 12 of `app.py` (or rename/copy the file) before starting the server:
```python
MODEL_PATH = "final_model.pkl"
```

### 4. Run the Application
```bash
python app.py
```
Then open **`http://127.0.0.1:5000`** in your browser. Click **"Take a journey to Exoplanets World"** on the home page (or visit `/simulation/Simulation.html`) to launch the 3D Milky Way simulation.

---

## 🌐 API Overview

| Method | Endpoint | Input | Output |
|---|---|---|---|
| `GET` | `/` | — | Serves `index.html` |
| `POST` | `/predict` | `file` (`multipart/form-data` CSV) | JSON `{ "results": [ { ..., "Prediction": "Confirmed \| Candidate \| False Positive" } ] }` |

---

## 📝 Configuration Notes

- **Local vs. Remote Galaxy JSON**: `simulation/app.js` currently fetches galaxy data from an external URL with local copies stored under `simulation/data/`. If running offline, point `loadExoplanetData()` to `./data/host_stars.json` (or `./data/complete_galaxy_data.json`).
- **Training Dependencies**: Ensure your local `scikit-learn` / model library version matches the environment used to serialize `final_model.pkl` so `joblib.load()` deserializes cleanly.
