from typing import List, Dict, Optional, Any
from pydantic import BaseModel, Field

class DataSourceDTO(BaseModel):
    source_key: str
    source_name: str
    source_type: str
    provider: str
    endpoint: str
    last_updated: str
    data_timestamp: str
    refresh_interval: str
    geographic_coverage: str
    data_quality: str
    availability_status: str  # AVAILABLE, STATIC_DATASET, DATA_UNAVAILABLE, NOT_CONFIGURED
    integration_type: Optional[str] = None  # LIVE_API, STATIC_DATASET, NOT_CONFIGURED
    integration_note: Optional[str] = None
    license_or_attribution: str
    attribution_url: Optional[str] = None

class HistoricalLandslideDTO(BaseModel):
    event_id: str
    event_name: str
    state: str
    district: str
    lat: float
    lon: float
    event_date: str
    event_type: str
    trigger: str
    fatalities: int
    source: str
    confidence: str
    notes: Optional[str] = None

class FeatureContributorDTO(BaseModel):
    feature_name: str
    display_name: str
    contribution_pct: float
    value: float
    unit: str
    source: str
    timestamp: str

class LocationIntelligenceDTO(BaseModel):
    location_name: str
    coordinates: Dict[str, float]
    state: str
    district: str
    overall_risk_score: float
    # LOW: <30, MODERATE: 30-<60, HIGH: 60-80, CRITICAL: >80
    risk_category: str
    engine_type: Optional[str] = None  # RULE_BASED_DETERMINISTIC
    model_confidence: float  # Dynamically penalized when sources unavailable
    data_completeness: float
    data_freshness: str  # e.g. "UPDATED 4 MINUTES AGO", "DATA DELAY DETECTED"
    model_version: str
    prediction_timestamp: str

    # Component Breakdowns with explicit Provenance
    rain_trigger: Dict[str, Any]
    soil_condition: Dict[str, Any]
    terrain_susceptibility: Dict[str, Any]
    historical_susceptibility: Dict[str, Any]
    visual_change_signal: Dict[str, Any]

    # Explainable AI Contributors
    primary_contributors: List[FeatureContributorDTO]
    available_sources: Dict[str, str]

class InfrastructureDTO(BaseModel):
    asset_id: str
    name: str
    asset_type: str  # ROAD_SEGMENT, HOSPITAL, EMERGENCY_CENTER, SHELTER
    state: str
    district: str
    lat: float
    lon: float
    status: str
    capacity: Optional[str] = None
    highway_code: Optional[str] = None
    source: str
    last_updated: str

class FieldReportCreateDTO(BaseModel):
    reporter_name: Optional[str] = "Citizen Observer"
    state: str
    district: str
    lat: float
    lon: float
    location_description: str
    incident_category: str
    description: str
    image_base64: Optional[str] = None

class FieldReportDTO(BaseModel):
    report_id: str
    reporter_name: str
    state: str
    district: str
    lat: float
    lon: float
    location_description: str
    incident_category: str
    description: str
    image_url: Optional[str] = None
    submission_timestamp: str
    status: str  # UNVERIFIED, UNDER_REVIEW, VERIFIED, REJECTED
    ai_vision_analysis: Optional[Dict[str, Any]] = None
    verified_by: Optional[str] = None
    verification_notes: Optional[str] = None

class AlertDTO(BaseModel):
    alert_id: str
    state: str
    district: str
    lat: float
    lon: float
    alert_type: str  # WATCH, HIGH_RISK, CRITICAL_RISK, FIELD_INCIDENT, ROAD_ACCESSIBILITY_WARNING
    risk_score: float
    trigger: str
    timestamp: str
    source: str
    risk_context: str
    recommended_response: str
    status: str
    priority_level: int

class SafeRouteRequestDTO(BaseModel):
    origin_name: str
    origin_coords: List[float]  # [lat, lon]
    destination_name: str
    destination_coords: List[float]  # [lat, lon]
    avoid_critical_risk: bool = True

class RouteSegmentDTO(BaseModel):
    name: str
    coordinates: List[List[float]]
    length_km: float
    risk_level: str
    status: str

class SafeRouteResponseDTO(BaseModel):
    origin: str
    destination: str
    fastest_route: Dict[str, Any]
    lower_risk_route: Dict[str, Any]
    recommendation: str
    disclaimer: str

class ScenarioRequestDTO(BaseModel):
    rainfall_increase_pct: float = Field(ge=0, le=200, default=25.0)
    duration_hours: int = Field(ge=1, le=72, default=6)
    soil_saturation_override_pct: Optional[float] = None
    state_filter: Optional[str] = None

class ScenarioResponseDTO(BaseModel):
    mode: str = "PROJECTED SCENARIO (NOT LIVE OBSERVATION)"
    scenario_id: str
    baseline_timestamp: str
    parameters: Dict[str, Any]
    impacted_nodes_count: int
    critical_risk_zones: List[Dict[str, Any]]
    exposed_road_segments: List[Dict[str, Any]]
    newly_threatened_hospitals: List[Dict[str, Any]]
    methodology: str
