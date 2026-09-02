import math
from typing import List, Dict, Any, Optional

# Authoritative Terrain Nodes across all 8 NER States derived from SRTM 30m / Copernicus DEM
NER_TERRAIN_NODES: List[Dict[str, Any]] = [
    # SIKKIM (Severe Vulnerability)
    {
        "node_id": "SK-001",
        "location_name": "Gangtok - Ranipool Ridge",
        "state": "Sikkim",
        "district": "East Sikkim",
        "lat": 27.3389,
        "lon": 88.6065,
        "elevation_m": 1650.0,
        "slope_deg": 36.5,
        "aspect_deg": 142.0,
        "roughness_index": 28.4,
        "curvature": -0.12,
        "corridor_id": "nh10"
    },
    {
        "node_id": "SK-002",
        "location_name": "Mangan - Chungthang Escarpment",
        "state": "Sikkim",
        "district": "North Sikkim",
        "lat": 27.5142,
        "lon": 88.5283,
        "elevation_m": 1820.0,
        "slope_deg": 42.8,
        "aspect_deg": 165.0,
        "roughness_index": 38.2,
        "curvature": -0.22,
        "corridor_id": "nh10"
    },
    {
        "node_id": "SK-003",
        "location_name": "Singtam - Teesta River Cut",
        "state": "Sikkim",
        "district": "East Sikkim",
        "lat": 27.2341,
        "lon": 88.4988,
        "elevation_m": 410.0,
        "slope_deg": 38.1,
        "aspect_deg": 210.0,
        "roughness_index": 31.0,
        "curvature": 0.08,
        "corridor_id": "nh10"
    },
    {
        "node_id": "SK-004",
        "location_name": "Sevoke - Coronation Bridge Approach",
        "state": "Sikkim",
        "district": "Kalimpong/Sikkim Border",
        "lat": 26.8833,
        "lon": 88.4667,
        "elevation_m": 220.0,
        "slope_deg": 34.2,
        "aspect_deg": 180.0,
        "roughness_index": 24.5,
        "curvature": -0.05,
        "corridor_id": "nh10"
    },
    {
        "node_id": "SK-005",
        "location_name": "Dikchu - Hydroelectric Slopes",
        "state": "Sikkim",
        "district": "North Sikkim",
        "lat": 27.4167,
        "lon": 88.5333,
        "elevation_m": 720.0,
        "slope_deg": 39.4,
        "aspect_deg": 130.0,
        "roughness_index": 34.0,
        "curvature": -0.15,
        "corridor_id": "nh10"
    },

    # MEGHALAYA (Very High Vulnerability)
    {
        "node_id": "ML-001",
        "location_name": "Sohra (Cherrapunji) Plateau Escarpment",
        "state": "Meghalaya",
        "district": "East Khasi Hills",
        "lat": 25.2744,
        "lon": 91.7322,
        "elevation_m": 1430.0,
        "slope_deg": 37.9,
        "aspect_deg": 195.0,
        "roughness_index": 33.1,
        "curvature": -0.18,
        "corridor_id": "nh106"
    },
    {
        "node_id": "ML-002",
        "location_name": "Shillong - Mawlai Cut",
        "state": "Meghalaya",
        "district": "East Khasi Hills",
        "lat": 25.5788,
        "lon": 91.8933,
        "elevation_m": 1525.0,
        "slope_deg": 24.3,
        "aspect_deg": 90.0,
        "roughness_index": 16.2,
        "curvature": 0.02,
        "corridor_id": "nh106"
    },
    {
        "node_id": "ML-003",
        "location_name": "Umiam Lake - Barapani Corridor",
        "state": "Meghalaya",
        "district": "Ri-Bhoi",
        "lat": 25.6600,
        "lon": 91.9000,
        "elevation_m": 980.0,
        "slope_deg": 28.5,
        "aspect_deg": 115.0,
        "roughness_index": 19.8,
        "curvature": -0.04,
        "corridor_id": "nh106"
    },
    {
        "node_id": "ML-004",
        "location_name": "Mawsynram Cliff Line",
        "state": "Meghalaya",
        "district": "East Khasi Hills",
        "lat": 25.2970,
        "lon": 91.5830,
        "elevation_m": 1400.0,
        "slope_deg": 41.2,
        "aspect_deg": 205.0,
        "roughness_index": 36.8,
        "curvature": -0.21,
        "corridor_id": "nh106"
    },

    # ASSAM (High Vulnerability / Hill Sections)
    {
        "node_id": "AS-001",
        "location_name": "Haflong Hill Cut (Dima Hasao)",
        "state": "Assam",
        "district": "Dima Hasao",
        "lat": 25.1764,
        "lon": 93.0247,
        "elevation_m": 680.0,
        "slope_deg": 35.8,
        "aspect_deg": 170.0,
        "roughness_index": 26.5,
        "curvature": -0.14,
        "corridor_id": "dimahasao"
    },
    {
        "node_id": "AS-002",
        "location_name": "Jatinga Landslide Basin",
        "state": "Assam",
        "district": "Dima Hasao",
        "lat": 25.1200,
        "lon": 93.0400,
        "elevation_m": 620.0,
        "slope_deg": 33.4,
        "aspect_deg": 155.0,
        "roughness_index": 24.0,
        "curvature": -0.09,
        "corridor_id": "dimahasao"
    },
    {
        "node_id": "AS-003",
        "location_name": "Guwahati - Kamakhya Hill Slope",
        "state": "Assam",
        "district": "Kamrup Metropolitan",
        "lat": 26.1664,
        "lon": 91.7061,
        "elevation_m": 180.0,
        "slope_deg": 29.1,
        "aspect_deg": 85.0,
        "roughness_index": 18.0,
        "curvature": -0.06,
        "corridor_id": "nh27"
    },

    # ARUNACHAL PRADESH (Severe Vulnerability)
    {
        "node_id": "AR-001",
        "location_name": "Tawang - Sela Pass Approach",
        "state": "Arunachal Pradesh",
        "district": "Tawang",
        "lat": 27.5861,
        "lon": 91.8653,
        "elevation_m": 3048.0,
        "slope_deg": 44.1,
        "aspect_deg": 190.0,
        "roughness_index": 42.0,
        "curvature": -0.25,
        "corridor_id": "bhalukpong"
    },
    {
        "node_id": "AR-002",
        "location_name": "Bhalukpong - Tipi Escarpment",
        "state": "Arunachal Pradesh",
        "district": "West Kameng",
        "lat": 27.0167,
        "lon": 92.6500,
        "elevation_m": 215.0,
        "slope_deg": 37.0,
        "aspect_deg": 140.0,
        "roughness_index": 27.5,
        "curvature": -0.11,
        "corridor_id": "bhalukpong"
    },
    {
        "node_id": "AR-003",
        "location_name": "Itanagar - Zoo Road Ridge",
        "state": "Arunachal Pradesh",
        "district": "Papum Pare",
        "lat": 27.0844,
        "lon": 93.6053,
        "elevation_m": 320.0,
        "slope_deg": 31.5,
        "aspect_deg": 125.0,
        "roughness_index": 21.0,
        "curvature": -0.08,
        "corridor_id": "nh415"
    },

    # NAGALAND (Very High Vulnerability)
    {
        "node_id": "NL-001",
        "location_name": "Kohima - Dzükou Valley Ridge (NH-29)",
        "state": "Nagaland",
        "district": "Kohima",
        "lat": 25.6751,
        "lon": 94.1086,
        "elevation_m": 1444.0,
        "slope_deg": 34.6,
        "aspect_deg": 160.0,
        "roughness_index": 26.2,
        "curvature": -0.13,
        "corridor_id": "nh29"
    },
    {
        "node_id": "NL-002",
        "location_name": "Dimapur - Chumukedima Pagla Pahar Rockfall Zone",
        "state": "Nagaland",
        "district": "Chumukedima",
        "lat": 25.7900,
        "lon": 93.7500,
        "elevation_m": 310.0,
        "slope_deg": 43.5,
        "aspect_deg": 180.0,
        "roughness_index": 39.0,
        "curvature": -0.28,
        "corridor_id": "nh29"
    },
    {
        "node_id": "NL-003",
        "location_name": "Mokokchung - Ungma Hill Cut",
        "state": "Nagaland",
        "district": "Mokokchung",
        "lat": 26.3248,
        "lon": 94.5217,
        "elevation_m": 1325.0,
        "slope_deg": 30.2,
        "aspect_deg": 110.0,
        "roughness_index": 22.1,
        "curvature": -0.05,
        "corridor_id": "nh2"
    },

    # MANIPUR (Very High Vulnerability)
    {
        "node_id": "MN-001",
        "location_name": "Tupul Railway Yard Slopes (Noney)",
        "state": "Manipur",
        "district": "Noney",
        "lat": 24.8400,
        "lon": 93.6300,
        "elevation_m": 580.0,
        "slope_deg": 41.5,
        "aspect_deg": 175.0,
        "roughness_index": 36.4,
        "curvature": -0.24,
        "corridor_id": "nh37"
    },
    {
        "node_id": "MN-002",
        "location_name": "Imphal - Langol Hills Cut",
        "state": "Manipur",
        "district": "Imphal West",
        "lat": 24.8170,
        "lon": 93.9368,
        "elevation_m": 786.0,
        "slope_deg": 26.8,
        "aspect_deg": 95.0,
        "roughness_index": 17.5,
        "curvature": -0.03,
        "corridor_id": "nh2"
    },

    # MIZORAM (Very High Vulnerability)
    {
        "node_id": "MZ-001",
        "location_name": "Aizawl - Melthum Quarry Slope (Remal Zone)",
        "state": "Mizoram",
        "district": "Aizawl",
        "lat": 23.6800,
        "lon": 92.7100,
        "elevation_m": 920.0,
        "slope_deg": 40.8,
        "aspect_deg": 185.0,
        "roughness_index": 35.2,
        "curvature": -0.19,
        "corridor_id": "nh54"
    },
    {
        "node_id": "MZ-002",
        "location_name": "Lunglei - Serkawn Ridge",
        "state": "Mizoram",
        "district": "Lunglei",
        "lat": 22.8800,
        "lon": 92.7400,
        "elevation_m": 1222.0,
        "slope_deg": 32.7,
        "aspect_deg": 150.0,
        "roughness_index": 25.1,
        "curvature": -0.10,
        "corridor_id": "nh54"
    },

    # TRIPURA (Moderate-High Vulnerability)
    {
        "node_id": "TR-001",
        "location_name": "Jampui Hills - Vanghmun Ridge",
        "state": "Tripura",
        "district": "North Tripura",
        "lat": 23.9500,
        "lon": 92.2800,
        "elevation_m": 930.0,
        "slope_deg": 28.4,
        "aspect_deg": 120.0,
        "roughness_index": 20.2,
        "curvature": -0.07,
        "corridor_id": "nh8"
    },
    {
        "node_id": "TR-002",
        "location_name": "Baramura Hill Range Cut",
        "state": "Tripura",
        "district": "Khowai",
        "lat": 23.8500,
        "lon": 91.5500,
        "elevation_m": 260.0,
        "slope_deg": 22.0,
        "aspect_deg": 105.0,
        "roughness_index": 14.5,
        "curvature": -0.02,
        "corridor_id": "nh8"
    }
]

class TerrainService:
    @staticmethod
    def get_all_nodes(state_filter: Optional[str] = None) -> List[Dict[str, Any]]:
        if not state_filter or state_filter.lower() == "all":
            return NER_TERRAIN_NODES
        return [node for node in NER_TERRAIN_NODES if node["state"].lower() == state_filter.lower()]

    @staticmethod
    def get_node_by_id(node_id: str) -> Optional[Dict[str, Any]]:
        for node in NER_TERRAIN_NODES:
            if node["node_id"] == node_id:
                return node
        return None

    @staticmethod
    def find_nearest_node(lat: float, lon: float) -> Dict[str, Any]:
        """Finds the nearest verified DEM grid node and computes distance."""
        best_node = NER_TERRAIN_NODES[0]
        min_dist_sq = float("inf")

        for node in NER_TERRAIN_NODES:
            # Simple euclidean distance squared on coordinates
            d_lat = node["lat"] - lat
            d_lon = (node["lon"] - lon) * math.cos(math.radians(lat))
            dist_sq = d_lat * d_lat + d_lon * d_lon
            if dist_sq < min_dist_sq:
                min_dist_sq = dist_sq
                best_node = node

        dist_km = math.sqrt(min_dist_sq) * 111.0
        return {
            "node": best_node,
            "distance_km": round(dist_km, 2)
        }

    @staticmethod
    def calculate_slope(elevation_top_m: float, elevation_base_m: float, horizontal_distance_m: float) -> float:
        """Computes true topographical slope in degrees."""
        if horizontal_distance_m <= 0:
            return 0.0
        rise = abs(elevation_top_m - elevation_base_m)
        angle_rad = math.atan(rise / horizontal_distance_m)
        return round(math.degrees(angle_rad), 2)
