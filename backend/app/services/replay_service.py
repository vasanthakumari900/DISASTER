from typing import Dict, Any, List, Optional

HISTORICAL_REPLAY_EVENTS: Dict[str, Dict[str, Any]] = {
    "sikkim_teesta_2023": {
        "event_id": "sikkim_teesta_2023",
        "title": "Sikkim Teesta Landslide & GLOF Cascade",
        "date_range": "October 3 – 4, 2023",
        "state": "Sikkim",
        "district": "North Sikkim & East Sikkim",
        "epicenter": {"lat": 27.5300, "lon": 88.5400, "name": "Chungthang / Mangan Corridor"},
        "recorded_fatalities": 42,
        "recorded_trigger": "Cloudburst over saturated moraine slopes triggering South Lhonak Glacial Lake Outburst",
        "historical_sources": [
            "ISRO / NRSC Landslide Atlas of India",
            "National Disaster Management Authority (NDMA)",
            "Central Water Commission (CWC) Teesta Hydrological Stations",
            "Geological Survey of India (GSI)"
        ],
        "timeline_steps": [
            {
                "step_index": 1,
                "timestamp_label": "T-48h (October 2, 2023 06:00 UTC)",
                "rainfall_24h_mm": 42.0,
                "rainfall_72h_mm": 68.0,
                "soil_saturation_pct": 62.0,
                "model_risk_score": 44.5,
                "model_risk_category": "MODERATE",
                "model_confidence": 92.0,
                "system_status": "EARLY WATCH ADVISORY",
                "narrative": "Antecedent monsoon showers saturate the fragile high-altitude phyllite and schist slopes in North Sikkim."
            },
            {
                "step_index": 2,
                "timestamp_label": "T-24h (October 3, 2023 06:00 UTC)",
                "rainfall_24h_mm": 98.0,
                "rainfall_72h_mm": 140.0,
                "soil_saturation_pct": 78.5,
                "model_risk_score": 72.0,
                "model_risk_category": "HIGH",
                "model_confidence": 93.5,
                "system_status": "HIGH RISK WARNING GENERATED",
                "narrative": "72h precipitation accumulation breaches 120mm threshold on 42.8° slope gradient. High pore-water pressure detected."
            },
            {
                "step_index": 3,
                "timestamp_label": "T-6h (October 3, 2023 20:00 UTC)",
                "rainfall_24h_mm": 165.0,
                "rainfall_72h_mm": 242.0,
                "soil_saturation_pct": 94.0,
                "model_risk_score": 93.8,
                "model_risk_category": "CRITICAL",
                "model_confidence": 95.0,
                "system_status": "CRITICAL ALERT — IMMEDIATE RED ALERT",
                "narrative": "Cloudburst over South Lhonak moraine basin. Model assesses 93.8 Landslide Risk Index. Precautionary evacuation mandated."
            },
            {
                "step_index": 4,
                "timestamp_label": "T-0h (October 4, 2023 01:30 UTC)",
                "rainfall_24h_mm": 195.0,
                "rainfall_72h_mm": 285.0,
                "soil_saturation_pct": 98.0,
                "model_risk_score": 98.2,
                "model_risk_category": "CRITICAL",
                "model_confidence": 96.0,
                "system_status": "POST-FAILURE DISASTER INTELLIGENCE",
                "narrative": "Moraine breach releases ~48 million m³ flood surge; debris flow washes out Chungthang Dam, severs NH-10 bridges at Singtam."
            }
        ]
    },
    "dima_hasao_2022": {
        "event_id": "dima_hasao_2022",
        "title": "Dima Hasao Hill Section Infrastructure Catastrophe",
        "date_range": "May 14 – 17, 2022",
        "state": "Assam",
        "district": "Dima Hasao",
        "epicenter": {"lat": 25.1764, "lon": 93.0247, "name": "Haflong - Jatinga Railway Corridor"},
        "recorded_fatalities": 4,
        "recorded_trigger": "Pre-monsoon catastrophic deluge (380mm in 72h) over modified railway cutting slopes",
        "historical_sources": [
            "Northeast Frontier Railway (NFR) Disaster Engineering Log",
            "Geological Survey of India (GSI) Eastern Region",
            "Assam State Disaster Management Authority (ASDMA)"
        ],
        "timeline_steps": [
            {
                "step_index": 1,
                "timestamp_label": "T-72h (May 12, 2022 12:00 UTC)",
                "rainfall_24h_mm": 55.0,
                "rainfall_72h_mm": 85.0,
                "soil_saturation_pct": 65.0,
                "model_risk_score": 48.0,
                "model_risk_category": "MODERATE",
                "model_confidence": 91.0,
                "system_status": "WEATHER ADVISORY",
                "narrative": "Continuous pre-monsoon convective rain band establishes over Barail range."
            },
            {
                "step_index": 2,
                "timestamp_label": "T-48h (May 13, 2022 12:00 UTC)",
                "rainfall_24h_mm": 135.0,
                "rainfall_72h_mm": 210.0,
                "soil_saturation_pct": 82.0,
                "model_risk_score": 79.5,
                "model_risk_category": "HIGH",
                "model_confidence": 94.0,
                "system_status": "HIGH RISK INFRASTRUCTURE ALERT",
                "narrative": "Soil pore saturation exceeds 80%. Railway cutting slopes near New Haflong show signs of creep."
            },
            {
                "step_index": 3,
                "timestamp_label": "T-0h (May 14, 2022 10:00 UTC)",
                "rainfall_24h_mm": 220.0,
                "rainfall_72h_mm": 380.0,
                "soil_saturation_pct": 96.5,
                "model_risk_score": 96.4,
                "model_risk_category": "CRITICAL",
                "model_confidence": 96.0,
                "system_status": "MASSIVE ROTATIONAL SLIP OCCURRED",
                "narrative": "Massive slope failure buries New Haflong railway station in mud; railway tracks left suspended in mid-air."
            }
        ]
    },
    "cyclone_remal_2024": {
        "event_id": "cyclone_remal_2024",
        "title": "Cyclone Remal Multi-Slope Collapse & Melthum Quarry Landslides",
        "date_range": "May 27 – 28, 2024",
        "state": "Mizoram",
        "district": "Aizawl",
        "epicenter": {"lat": 23.6800, "lon": 92.7100, "name": "Aizawl Melthum / Hlimen"},
        "recorded_fatalities": 34,
        "recorded_trigger": "Cyclone Remal extreme rainstorm (210mm in 24h) liquefying steep modified sandstone slopes",
        "historical_sources": [
            "Mizoram Disaster Management & Rehabilitation Department",
            "Geological Survey of India Post-Remal Report",
            "IMD Regional Meteorological Centre Guwahati"
        ],
        "timeline_steps": [
            {
                "step_index": 1,
                "timestamp_label": "T-24h (May 27, 2024 06:00 UTC)",
                "rainfall_24h_mm": 45.0,
                "rainfall_72h_mm": 60.0,
                "soil_saturation_pct": 58.0,
                "model_risk_score": 38.0,
                "model_risk_category": "MODERATE",
                "model_confidence": 92.0,
                "system_status": "CYCLONE INLAND ADVISORY",
                "narrative": "Cyclone Remal remanents move northward across Bay of Bengal into Mizoram hills."
            },
            {
                "step_index": 2,
                "timestamp_label": "T-12h (May 27, 2024 18:00 UTC)",
                "rainfall_24h_mm": 120.0,
                "rainfall_72h_mm": 175.0,
                "soil_saturation_pct": 84.0,
                "model_risk_score": 76.5,
                "model_risk_category": "HIGH",
                "model_confidence": 94.0,
                "system_status": "URGENT LANDSLIDE WARNING",
                "narrative": "Torrential nocturnal rainstorm triggers high hydrostatic pressure in steep quarry cut faces."
            },
            {
                "step_index": 3,
                "timestamp_label": "T-0h (May 28, 2024 06:00 UTC)",
                "rainfall_24h_mm": 210.0,
                "rainfall_72h_mm": 270.0,
                "soil_saturation_pct": 97.0,
                "model_risk_score": 95.8,
                "model_risk_category": "CRITICAL",
                "model_confidence": 95.5,
                "system_status": "MULTI-SITE CATASTROPHIC SLOPE FAILURE",
                "narrative": "Melthum stone quarry slope collapses completely; simultaneous landslides in Hlimen, Salem, and Kelsih."
            }
        ]
    }
}

class ReplayService:
    @staticmethod
    def get_available_events() -> List[Dict[str, Any]]:
        return [
            {
                "event_id": v["event_id"],
                "title": v["title"],
                "date_range": v["date_range"],
                "state": v["state"],
                "recorded_fatalities": v["recorded_fatalities"],
                "recorded_trigger": v["recorded_trigger"]
            }
            for v in HISTORICAL_REPLAY_EVENTS.values()
        ]

    @staticmethod
    def get_event_replay(event_id: str) -> Optional[Dict[str, Any]]:
        return HISTORICAL_REPLAY_EVENTS.get(event_id)
