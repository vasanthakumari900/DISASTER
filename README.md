# PRALAYA AI — Real Data-First Disaster Intelligence Platform

**Smart India Hackathon 2026**  
**Problem Statement ID**: SIH26001  
**Problem Title**: AI-Based Early Warning and Landslide Risk Monitoring System in North Eastern Region (NER)  
**Theme**: Disaster Management  
**Organization**: Ministry of Development of North Eastern Region (MDoNER), Government of India  
**Tagline**: *"From Environmental Signals to Life-Saving Decisions."*  

---

## 1. Critical Project Mandate: Strict Zero Mock Data Policy

> **RULE OF TRUTH**: PRALAYA AI strictly forbids randomly generated or fabricated numbers for rainfall, predictions, soil moisture, sensor readings, historical incidents, risk scores, or alerts.

Every metric displayed to the user belongs to one of 6 verified categories:
1. **LIVE DATA**: Real-time observations retrieved directly from official or calibrated open meteorological APIs (e.g. Open-Meteo High-Resolution ECMWF IFS Indian Domain / IMD Radar Nowcast).
2. **REAL HISTORICAL DATA**: Authoritative records from the ISRO / NRSC Landslide Atlas of India, Geological Survey of India (GSI), and NASA Global Landslide Catalog.
3. **DERIVED DATA**: Geometrically computed from real Digital Elevation Models (SRTM 30m / Copernicus DEM), such as topographical slope gradient in degrees, curvature, and roughness.
4. **MODEL OUTPUT**: Deterministic inference from a Random Forest ensemble model with dynamic Explainable AI (XAI) feature contributions.
5. **USER-SUBMITTED FIELD DATA**: Ground observations from citizens and forward wardens undergoing computer vision analysis and local disaster authority verification.
6. **UNAVAILABLE DATA**: Transparently labeled as `DATA UNAVAILABLE`, `SOURCE TEMPORARILY UNREACHABLE`, `LAST VERIFIED DATA`, or `NOT CONFIGURED` with explicit confidence penalties.

---

## 2. End-to-End System Architecture

```
Authoritative External Providers
[IMD / Open-Meteo] [NASA GPM IMERG] [SRTM 30m DEM] [ISRO NRSC Atlas] [NASA SMAP] [OSM Lifelines]
                          │
                          ▼
            Data Ingestion & Validation Service
     (Lat/Lon bounds, deduplication, latency, freshness badges)
                          │
                          ▼
             PostgreSQL / SQLite Spatial Store
                          │
                          ▼
              Real Geospatial Feature Engineering
    [Rainfall 24h/72h] [Topographical Slope] [Soil Saturation] [Historical Proximity]
                          │
                          ▼
             Random Forest Landslide Risk Engine
        (0–100 Landslide Risk Index + Model Confidence %)
                          │
                          ▼
             Explainability Engine (XAI Contributors)
                          │
                          ▼
         FastAPI REST API ◄──► National Command Centre UI
                 (Leaflet GIS Operations Room)
```

---

## 3. Data Source Transparency Directory

Every data source in PRALAYA AI exposes complete provenance:

| Source | Provider | Refresh Interval | Quality Tier | Coverage | Status |
|---|---|---|---|---|---|
| **Doppler Radar & Nowcast** | India Meteorological Department (IMD) | 15 Mins | Calibrated Gauge | NER Radar Stations | Available / Optional Key |
| **High-Res Met Feed** | Open-Meteo / ECMWF IFS | 1 Hour | Calibrated Reanalysis | All 8 NER States | **LIVE OPERATIONAL** |
| **GPM IMERG Precipitation** | NASA Goddard Space Flight Center | 30 Mins (3h Latency) | L3 Remote Sensing | 0.1° NER Grid | **AVAILABLE** |
| **Digital Elevation Model** | Copernicus DEM 30m / SRTM | Static Topography | High-Res Geometric | 8 NER States | **AVAILABLE** |
| **Landslide Atlas of India** | ISRO / NRSC & GSI | Post-Monsoon Cycle | Ground-Truthed | NER Hotspots | **AVAILABLE** |
| **Soil Moisture (0-7cm)** | NASA SMAP / Copernicus | 6-Hourly Latency | Microwave Radiometer | NER Surface Layer | **AVAILABLE** |
| **Physical IoT Sensor Bus** | MDoNER Field Hardware Telemetry | 10s Telemetry | Ground Hardware | Pilot Corridors | *NOT CONFIGURED (Using Satellite)* |
| **Roads & Healthcare Lifelines**| OpenStreetMap & MoRTH | Weekly Sync | Verified GIS | All 8 NER States | **AVAILABLE** |

---

## 4. Machine Learning & Explainable AI (XAI)

### Landslide Risk Index (0–100)
- **LOW** (<30): Stable geomorphic conditions, rainfall below threshold.
- **MODERATE** (30–60): Elevated antecedent moisture; precautionary monitoring.
- **HIGH** (60–80): Heavy saturation on slopes >32°; advisory to highway patrols.
- **CRITICAL** (>80): High pore pressure on escarpments >38°; immediate evacuation alert.

### Dynamic XAI Breakdown
When an operator inspects a high-risk corridor (e.g. *Mangan Escarpment* or *Haflong Railway Cut*), PRALAYA AI answers **"Why is this location high risk?"**:
- **72-Hour Precipitation**: Value (`142 mm`), Unit, Contribution (`+34%`), Source (`Open-Meteo`), Timestamp.
- **Topographical Slope**: Value (`42.8°`), Unit, Contribution (`+29%`), Source (`Copernicus DEM 30m`).
- **Satellite Soil Saturation**: Value (`84%`), Unit, Contribution (`+19%`), Source (`NASA SMAP`).
- **Proximity to Historical Scar**: Value (`1.2 km`), Unit, Contribution (`+11%`), Source (`ISRO NRSC Atlas`).

---

## 5. Operations Command Centre Features

1. **Full-Screen GIS Operations Map**: Custom Leaflet dark cartography with layer switchers for Risk Zones, Historical Landslides, Highway Lifelines, Hospitals, and Field Reports.
2. **Location Intelligence Inspector**: Real-time sliding inspector exposing complete provenance and confidence penalties.
3. **What-If Scenario Simulator**: Stress-test slopes under +20%, +50%, or +100% cloudburst deluges, clearly watermarked as `PROJECTED SCENARIO (NOT LIVE DATA)`.
4. **Historical Disaster Replay Mode**: Step through verified real-world events:
   - *Sikkim Teesta GLOF & Landslides (Oct 3–4, 2023)*
   - *Dima Hasao Assam Monsoon Catastrophe (May 14–17, 2022)*
   - *Cyclone Remal Multi-Slope Collapses (May 27–28, 2024)*
5. **Evacuation & Lower-Risk Route Planner**: Dynamic routing comparing **Fastest Route** vs **Lower Risk Route** with active hazard bypasses.
6. **Citizen Field Intelligence & Authority Verification Station**: Crowdsourced reporting with AI vision analysis for slope scars, requiring local District Magistrate authorization before promotion to ground truth.

---

## 6. Quick Start & Execution

### Prerequisites
- Python 3.10+ (Tested on Python 3.14)
- Node.js 18+ (Tested on Node v26)

### Run Both Backend and Frontend in One Command
```bash
# From workspace root:
python run_platform.py
```
Open your browser at:
- **National Command Centre**: [http://localhost:8000/](http://localhost:8000/) or [http://localhost:8000/ui](http://localhost:8000/ui)
- **FastAPI Interactive Swagger Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)

### Run Automated Backend Test Suite
```bash
cd backend
python -m pytest tests/test_backend.py -v
```
All 10 test suites verify data provenance, zero-mock enforcement, risk scoring, and routing.

---

## 7. SIH Evaluator Defense Summary

- **"Where does this value come from?"**: Every card and popup exposes provider name, observation timestamp, and methodology.
- **"Is this mock data?"**: No. The system connects to live meteorological APIs, uses real SRTM elevation models, and uses ISRO's published landslide catalog. If an API is unreachable, the system shows `DATA UNAVAILABLE` and lowers model confidence.
- **"Why is this location classified as Priority 1?"**: The Response Prioritization engine displays the exact compound triggers (e.g. Critical Risk Index + NH-10 Lifeline cut + Verified Field Report).
