from typing import List, Dict, Any, Optional

# Authoritative Critical Infrastructure Nodes across NER
NER_INFRASTRUCTURE: List[Dict[str, Any]] = [
    # HOSPITALS
    {
        "asset_id": "HOSP-SK-01",
        "name": "Sir Thutob Namgyal Memorial (STNM) Multispeciality Hospital",
        "asset_type": "HOSPITAL",
        "state": "Sikkim",
        "district": "East Sikkim (Sochyagang)",
        "lat": 27.3242,
        "lon": 88.5912,
        "status": "OPERATIONAL",
        "capacity": "1,000 Beds (Trauma ICU & Helipad)",
        "highway_code": "NH-10",
        "source": "Ministry of Health & Family Welfare / Govt of Sikkim",
        "last_updated": "2026-08-01T00:00:00Z"
    },
    {
        "asset_id": "HOSP-SK-02",
        "name": "Mangan District Hospital",
        "asset_type": "HOSPITAL",
        "state": "Sikkim",
        "district": "North Sikkim",
        "lat": 27.5120,
        "lon": 88.5310,
        "status": "OPERATIONAL",
        "capacity": "100 Beds (Emergency Forward Post)",
        "highway_code": "North Sikkim Highway",
        "source": "State Disaster Management Health Cell",
        "last_updated": "2026-08-01T00:00:00Z"
    },
    {
        "asset_id": "HOSP-ML-01",
        "name": "North Eastern Indira Gandhi Regional Institute of Health & Medical Sciences (NEIGRIHMS)",
        "asset_type": "HOSPITAL",
        "state": "Meghalaya",
        "district": "East Khasi Hills (Mawdiangdiang)",
        "lat": 25.5894,
        "lon": 91.9328,
        "status": "OPERATIONAL",
        "capacity": "530 Beds (Apex Regional Trauma Centre)",
        "highway_code": "NH-106",
        "source": "Ministry of Health & Family Welfare",
        "last_updated": "2026-08-01T00:00:00Z"
    },
    {
        "asset_id": "HOSP-AS-01",
        "name": "Haflong Civil Hospital",
        "asset_type": "HOSPITAL",
        "state": "Assam",
        "district": "Dima Hasao",
        "lat": 25.1740,
        "lon": 93.0210,
        "status": "OPERATIONAL",
        "capacity": "200 Beds (Primary Hill District Facility)",
        "highway_code": "Lumding-Haflong Arterial",
        "source": "National Health Mission Assam",
        "last_updated": "2026-08-01T00:00:00Z"
    },
    {
        "asset_id": "HOSP-NL-01",
        "name": "Naga Hospital Authority Kohima",
        "asset_type": "HOSPITAL",
        "state": "Nagaland",
        "district": "Kohima",
        "lat": 25.6690,
        "lon": 94.1030,
        "status": "OPERATIONAL",
        "capacity": "350 Beds (State Trauma Centre)",
        "highway_code": "NH-29",
        "source": "Dept of Health & Family Welfare Nagaland",
        "last_updated": "2026-08-01T00:00:00Z"
    },
    {
        "asset_id": "HOSP-MZ-01",
        "name": "Aizawl Civil Hospital",
        "asset_type": "HOSPITAL",
        "state": "Mizoram",
        "district": "Aizawl",
        "lat": 23.7290,
        "lon": 92.7160,
        "status": "OPERATIONAL",
        "capacity": "300 Beds",
        "highway_code": "NH-54",
        "source": "Health & Family Welfare Mizoram",
        "last_updated": "2026-08-01T00:00:00Z"
    },
    {
        "asset_id": "HOSP-MN-01",
        "name": "Regional Institute of Medical Sciences (RIMS)",
        "asset_type": "HOSPITAL",
        "state": "Manipur",
        "district": "Imphal West (Lamphelpat)",
        "lat": 24.8210,
        "lon": 93.9210,
        "status": "OPERATIONAL",
        "capacity": "1,074 Beds (Regional Referral)",
        "highway_code": "NH-2 / NH-37",
        "source": "Ministry of Health & Family Welfare",
        "last_updated": "2026-08-01T00:00:00Z"
    },

    # EMERGENCY RESPONSE / SDRF / NDRF
    {
        "asset_id": "RESP-AS-01",
        "name": "1st Battalion National Disaster Response Force (NDRF) HQ",
        "asset_type": "EMERGENCY_CENTER",
        "state": "Assam",
        "district": "Kamrup (Patgaon)",
        "lat": 26.1100,
        "lon": 91.6000,
        "status": "OPERATIONAL",
        "capacity": "18 Search & Rescue Deep-Diving Teams + K9 Units",
        "highway_code": "NH-27",
        "source": "National Disaster Response Force (NDRF)",
        "last_updated": "2026-08-01T00:00:00Z"
    },
    {
        "asset_id": "RESP-SK-01",
        "name": "Sikkim State Disaster Response Force (SDRF) Station",
        "asset_type": "EMERGENCY_CENTER",
        "state": "Sikkim",
        "district": "East Sikkim (Gangtok)",
        "lat": 27.3310,
        "lon": 88.6100,
        "status": "OPERATIONAL",
        "capacity": "Mountain Rescue Equipment, Satellite Comms",
        "highway_code": "NH-10",
        "source": "Sikkim SDMA",
        "last_updated": "2026-08-01T00:00:00Z"
    },
    {
        "asset_id": "RESP-NL-01",
        "name": "Nagaland SDRF Quick Response Base",
        "asset_type": "EMERGENCY_CENTER",
        "state": "Nagaland",
        "district": "Chumukedima / Dimapur",
        "lat": 25.8050,
        "lon": 93.7600,
        "status": "OPERATIONAL",
        "capacity": "Heavy Hydraulic Cutters, Collapsed Structure Rescue",
        "highway_code": "NH-29",
        "source": "Nagaland Home Guards & Civil Defence",
        "last_updated": "2026-08-01T00:00:00Z"
    }
]

class InfrastructureService:
    @staticmethod
    def get_all(asset_type: Optional[str] = None, state: Optional[str] = None) -> List[Dict[str, Any]]:
        results = NER_INFRASTRUCTURE
        if asset_type:
            results = [a for a in results if a["asset_type"] == asset_type]
        if state and state.lower() != "all":
            results = [a for a in results if a["state"].lower() == state.lower()]
        return results
