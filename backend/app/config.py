import os
from typing import Dict, List, Tuple
from pydantic import BaseModel

class NERState(BaseModel):
    id: str
    name: str
    capital: str
    lat: float
    lon: float
    districts: List[str]
    vulnerability_tier: str  # High, Very High, Severe

class Settings:
    PROJECT_NAME: str = "PRALAYA AI"
    TAGLINE: str = "From Environmental Signals to Life-Saving Decisions."
    VERSION: str = "2.6.0"
    THEME: str = "Disaster Management — SIH 2026 (SIH26001)"
    PRIMARY_REGION: str = "North Eastern Region (NER) of India"
    MINISTRY: str = "Ministry of Development of North Eastern Region (MDoNER)"

    # Strict Zero-Mock Data Mandate
    DEVELOPMENT_DATA_MODE: bool = os.getenv("DEVELOPMENT_DATA_MODE", "false").lower() in ("true", "1", "yes")
    IMD_API_KEY: str = os.getenv("IMD_API_KEY", "")
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./pralaya_ner.db")

    # Comma-separated list of allowed browser origins for the API.
    # "*" allows every origin (no cookies/credentials are used).
    # In production set this to the exact frontend origin, for example:
    #   ALLOWED_ORIGINS=https://disaster-phi-two.vercel.app
    ALLOWED_ORIGINS: List[str] = [
        origin.strip()
        for origin in os.getenv("ALLOWED_ORIGINS", "*").split(",")
        if origin.strip()
    ]

    # Geographical Bounds for North Eastern Region (NER) of India
    NER_LAT_MIN: float = 21.5
    NER_LAT_MAX: float = 29.5
    NER_LON_MIN: float = 89.5
    NER_LON_MAX: float = 97.5

    # Center of NER Map view
    MAP_DEFAULT_CENTER: Tuple[float, float] = (25.8, 93.2)
    MAP_DEFAULT_ZOOM: int = 7

    # Risk Index ranges (0 - 100) for documentation only.
    # classify_risk() below is the single implementation used by the code.
    # LOW: < 30 | MODERATE: >= 30 and < 60 | HIGH: >= 60 and <= 80 | CRITICAL: > 80
    RISK_THRESHOLDS = {
        "LOW": "score < 30",
        "MODERATE": "30 <= score < 60",
        "HIGH": "60 <= score <= 80",
        "CRITICAL": "score > 80"
    }

    # Authoritative NER States
    STATES: Dict[str, NERState] = {
        "sikkim": NERState(
            id="sikkim",
            name="Sikkim",
            capital="Gangtok",
            lat=27.3389,
            lon=88.6065,
            districts=["East Sikkim", "West Sikkim", "North Sikkim (Mangan)", "South Sikkim (Namchi)", "Pakyong", "Soreng"],
            vulnerability_tier="Severe"
        ),
        "arunachal_pradesh": NERState(
            id="arunachal_pradesh",
            name="Arunachal Pradesh",
            capital="Itanagar",
            lat=27.0844,
            lon=93.6053,
            districts=["Papum Pare", "West Kameng", "Tawang", "Kurung Kumey", "Dibang Valley", "Changlang", "Lohit"],
            vulnerability_tier="Severe"
        ),
        "meghalaya": NERState(
            id="meghalaya",
            name="Meghalaya",
            capital="Shillong",
            lat=25.5788,
            lon=91.8933,
            districts=["East Khasi Hills", "West Khasi Hills", "Ri-Bhoi", "West Garo Hills", "East Jaintia Hills"],
            vulnerability_tier="Very High"
        ),
        "assam": NERState(
            id="assam",
            name="Assam",
            capital="Dispur (Guwahati)",
            lat=26.1445,
            lon=91.7362,
            districts=["Dima Hasao (Haflong)", "Karbi Anglong", "Kamrup Metropolitan", "Cachar", "Barpeta"],
            vulnerability_tier="High"
        ),
        "nagaland": NERState(
            id="nagaland",
            name="Nagaland",
            capital="Kohima",
            lat=25.6751,
            lon=94.1086,
            districts=["Kohima", "Dimapur", "Mokokchung", "Phek", "Wokha", "Tuensang", "Mon"],
            vulnerability_tier="Very High"
        ),
        "manipur": NERState(
            id="manipur",
            name="Manipur",
            capital="Imphal",
            lat=24.8170,
            lon=93.9368,
            districts=["Noney (Tupul)", "Churachandpur", "Tamenglong", "Senapati", "Ukhrul", "Imphal West"],
            vulnerability_tier="Very High"
        ),
        "mizoram": NERState(
            id="mizoram",
            name="Mizoram",
            capital="Aizawl",
            lat=23.7271,
            lon=92.7176,
            districts=["Aizawl", "Lunglei", "Champhai", "Kolasib", "Serchhip", "Mamit", "Lawngtlai"],
            vulnerability_tier="Very High"
        ),
        "tripura": NERState(
            id="tripura",
            name="Tripura",
            capital="Agartala",
            lat=23.8315,
            lon=91.2868,
            districts=["West Tripura", "Dhalai", "South Tripura", "North Tripura", "Gomati", "Khowai"],
            vulnerability_tier="High"
        ),
    }

    # Vulnerable Infrastructure Corridors (Critical Lifelines)
    CRITICAL_CORRIDORS = [
        {"id": "nh10", "name": "NH-10 (Sevoke - Teesta - Gangtok Lifeline)", "state": "Sikkim", "length_km": 114, "risk_level": "CRITICAL"},
        {"id": "nh29", "name": "NH-29 (Dimapur - Kohima - Imphal Corridor)", "state": "Nagaland / Manipur", "length_km": 216, "risk_level": "HIGH"},
        {"id": "nh106", "name": "NH-106 / GS Road (Guwahati - Shillong Corridor)", "state": "Meghalaya / Assam", "length_km": 102, "risk_level": "MODERATE"},
        {"id": "dimahasao", "name": "Lumding - Badarpur Hill Section (Dima Hasao Railway/Road)", "state": "Assam", "length_km": 170, "risk_level": "HIGH"},
        {"id": "nh54", "name": "NH-54 / NH-306 (Silchar - Aizawl Arterial Highway)", "state": "Mizoram", "length_km": 180, "risk_level": "HIGH"},
        {"id": "bhalukpong", "name": "Balipara - Charduar - Tawang (BCT Road NH-13)", "state": "Arunachal Pradesh", "length_km": 320, "risk_level": "HIGH"},
    ]

def classify_risk(score: float) -> str:
    """Return the risk category for a 0-100 score.

    Single source of truth. A score of exactly 80 is HIGH; only a score
    above 80 is CRITICAL.
    """
    if score > 80.0:
        return "CRITICAL"
    if score >= 60.0:
        return "HIGH"
    if score >= 30.0:
        return "MODERATE"
    return "LOW"


settings = Settings()
