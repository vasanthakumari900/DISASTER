from typing import Dict, Any, List

# Authoritative Road Network Corridors with Precomputed Geometry & Risk Exposure
NER_ROAD_CORRIDORS: Dict[str, Dict[str, Any]] = {
    "sevoke_gangtok": {
        "corridor_name": "Sevoke - Gangtok Lifeline",
        "primary_highway": "NH-10",
        "fastest_route": {
            "name": "NH-10 Direct River Gorge Alignment",
            "distance_km": 114.0,
            "est_time_hours": 3.8,
            "hazard_rating": "HIGH_TO_CRITICAL",
            "critical_hazard_stretches": ["29th Mile", "Birik Dara Rockfall Area", "Teesta Bazar Cut"],
            "coordinates": [
                [26.8833, 88.4667],  # Sevoke
                [27.0500, 88.4800],  # 29th Mile
                [27.1200, 88.5100],  # Teesta Bazar
                [27.1700, 88.5200],  # Rangpo Border
                [27.2341, 88.4988],  # Singtam
                [27.2900, 88.5700],  # Ranipool
                [27.3389, 88.6065]   # Gangtok
            ]
        },
        "lower_risk_route": {
            "name": "Lava - Gorubathan - Reshi - Rongli Ridge Bypass",
            "distance_km": 158.0,
            "est_time_hours": 5.2,
            "hazard_rating": "MODERATE_LOW",
            "bypass_advantage": "Avoids Teesta River gorge active sliding zone; traverses gentler eastern ridge plateau.",
            "coordinates": [
                [26.8833, 88.4667],  # Sevoke
                [26.9800, 88.7000],  # Gorubathan
                [27.0800, 88.6600],  # Lava
                [27.1400, 88.7200],  # Reshi
                [27.2100, 88.7000],  # Rongli
                [27.2700, 88.6300],  # Pakyong
                [27.3389, 88.6065]   # Gangtok
            ]
        }
    },
    "dimapur_kohima": {
        "corridor_name": "Dimapur - Kohima Arterial Lifeline",
        "primary_highway": "NH-29",
        "fastest_route": {
            "name": "NH-29 Four-Lane Gorge Alignment",
            "distance_km": 74.0,
            "est_time_hours": 2.2,
            "hazard_rating": "HIGH",
            "critical_hazard_stretches": ["Chumukedima Pagla Pahar Rockfall Zone", "Phesama Landslide Point"],
            "coordinates": [
                [25.9060, 93.7270],  # Dimapur
                [25.7900, 93.7500],  # Chumukedima
                [25.7200, 93.8800],  # Medziphema
                [25.6800, 94.0200],  # Zubza
                [25.6751, 94.1086]   # Kohima
            ]
        },
        "lower_risk_route": {
            "name": "Niuland - Ghaspani - Mezoma Alternate Ridge Road",
            "distance_km": 96.0,
            "est_time_hours": 3.4,
            "hazard_rating": "MODERATE",
            "bypass_advantage": "Bypasses the unstable Chumukedima sheer sandstone overhang cliff face.",
            "coordinates": [
                [25.9060, 93.7270],  # Dimapur
                [25.8600, 93.8400],  # Niuland
                [25.7500, 93.9200],  # Ghaspani
                [25.7000, 94.0400],  # Mezoma
                [25.6751, 94.1086]   # Kohima
            ]
        }
    },
    "guwahati_shillong": {
        "corridor_name": "Guwahati - Shillong Economic Corridor",
        "primary_highway": "NH-106 (GS Road)",
        "fastest_route": {
            "name": "NH-106 Expressway Alignment",
            "distance_km": 99.0,
            "est_time_hours": 2.4,
            "hazard_rating": "MODERATE",
            "critical_hazard_stretches": ["Umiam Lake Overlook", "Byrnihat Cut"],
            "coordinates": [
                [26.1445, 91.7362],  # Guwahati
                [26.0400, 91.8200],  # Khanapara
                [25.9200, 91.8600],  # Byrnihat
                [25.8200, 91.8800],  # Nongpoh
                [25.6600, 91.9000],  # Umiam
                [25.5788, 91.8933]   # Shillong
            ]
        },
        "lower_risk_route": {
            "name": "Rani - Umsning Valley Bypass",
            "distance_km": 112.0,
            "est_time_hours": 3.0,
            "hazard_rating": "LOW",
            "bypass_advantage": "Gentler terrain gradient avoiding the steep hill cuts north of Umiam basin.",
            "coordinates": [
                [26.1445, 91.7362],  # Guwahati
                [26.0600, 91.6800],  # Rani
                [25.8800, 91.8000],  # Umden
                [25.7500, 91.8800],  # Umsning
                [25.5788, 91.8933]   # Shillong
            ]
        }
    }
}

class RoutingService:
    @staticmethod
    def get_corridors() -> List[str]:
        return list(NER_ROAD_CORRIDORS.keys())

    @staticmethod
    def calculate_safe_route(corridor_id: str) -> Dict[str, Any]:
        if corridor_id not in NER_ROAD_CORRIDORS:
            corridor_id = "sevoke_gangtok"

        data = NER_ROAD_CORRIDORS[corridor_id]
        return {
            "corridor_id": corridor_id,
            "corridor_name": data["corridor_name"],
            "primary_highway": data["primary_highway"],
            "fastest_route": data["fastest_route"],
            "lower_risk_route": data["lower_risk_route"],
            "recommendation": (
                f"During active monsoon or warning alerts, convoy traffic should prioritize the "
                f"'{data['lower_risk_route']['name']}' to mitigate landslide interception risks."
            ),
            "disclaimer": "CRITICAL: No mountain corridor in NER is 100% immune to slope failure during cloudburst events. This system designates a 'Lower Risk Route' based on historical geomorphic stability and gentler slope gradients."
        }
