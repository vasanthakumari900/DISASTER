from sqlalchemy import Column, Integer, Float, String, Text, DateTime, Boolean
from datetime import datetime, timezone
from app.database import Base

class DataSourceModel(Base):
    __tablename__ = "data_sources"

    id = Column(Integer, primary_key=True, index=True)
    source_key = Column(String(50), unique=True, index=True)
    source_name = Column(String(150), nullable=False)
    source_type = Column(String(50), nullable=False)  # METEOROLOGICAL, SATELLITE_PRECIPITATION, TERRAIN, etc.
    provider = Column(String(100), nullable=False)
    endpoint = Column(String(255), nullable=False)
    last_updated = Column(String(50), nullable=False)
    data_timestamp = Column(String(50), nullable=False)
    refresh_interval = Column(String(50), nullable=False)
    geographic_coverage = Column(String(100), nullable=False)
    data_quality = Column(String(50), nullable=False)
    availability_status = Column(String(50), nullable=False)  # AVAILABLE, DATA_UNAVAILABLE, SOURCE_TEMPORARILY_UNREACHABLE, etc.
    license_or_attribution = Column(String(200), nullable=False)
    attribution_url = Column(String(255), nullable=True)

class HistoricalLandslideModel(Base):
    __tablename__ = "historical_landslides"

    id = Column(Integer, primary_key=True, index=True)
    event_id = Column(String(50), unique=True, index=True)
    event_name = Column(String(150), nullable=False)
    state = Column(String(50), nullable=False, index=True)
    district = Column(String(100), nullable=False)
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    event_date = Column(String(30), nullable=False)
    event_type = Column(String(80), nullable=False)
    trigger = Column(String(150), nullable=False)
    fatalities = Column(Integer, default=0)
    source = Column(String(120), nullable=False)
    confidence = Column(String(50), default="HIGH")
    geometry_type = Column(String(30), default="Point")
    notes = Column(Text, nullable=True)

class TerrainGridModel(Base):
    __tablename__ = "terrain_grid"

    id = Column(Integer, primary_key=True, index=True)
    node_id = Column(String(50), unique=True, index=True)
    location_name = Column(String(120), nullable=False)
    state = Column(String(50), nullable=False, index=True)
    district = Column(String(80), nullable=False)
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    elevation_m = Column(Float, nullable=False)
    slope_deg = Column(Float, nullable=False)
    aspect_deg = Column(Float, nullable=False)
    roughness_index = Column(Float, nullable=False)
    curvature = Column(Float, default=0.0)
    corridor_id = Column(String(50), nullable=True)

class InfrastructureModel(Base):
    __tablename__ = "infrastructure_assets"

    id = Column(Integer, primary_key=True, index=True)
    asset_id = Column(String(50), unique=True, index=True)
    name = Column(String(150), nullable=False)
    asset_type = Column(String(50), nullable=False)  # ROAD_SEGMENT, HOSPITAL, EMERGENCY_CENTER, SHELTER
    state = Column(String(50), nullable=False)
    district = Column(String(80), nullable=False)
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    status = Column(String(50), default="OPERATIONAL")  # OPERATIONAL, AT_RISK, BLOCKED
    capacity = Column(String(50), nullable=True)
    highway_code = Column(String(30), nullable=True)  # NH-10, NH-29, etc.
    source = Column(String(120), nullable=False)
    last_updated = Column(String(50), nullable=False)

class FieldReportModel(Base):
    __tablename__ = "field_reports"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(String(50), unique=True, index=True)
    reporter_name = Column(String(100), default="Citizen Observer")
    state = Column(String(50), nullable=False)
    district = Column(String(80), nullable=False)
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    location_description = Column(String(200), nullable=False)
    incident_category = Column(String(80), nullable=False)
    description = Column(Text, nullable=False)
    image_url = Column(String(255), nullable=True)
    submission_timestamp = Column(String(50), nullable=False)
    status = Column(String(30), default="UNVERIFIED")  # UNVERIFIED, UNDER_REVIEW, VERIFIED, REJECTED
    ai_vision_analysis = Column(Text, nullable=True)
    verified_by = Column(String(100), nullable=True)
    verification_notes = Column(Text, nullable=True)

class AlertModel(Base):
    __tablename__ = "alerts"

    id = Column(Integer, primary_key=True, index=True)
    alert_id = Column(String(50), unique=True, index=True)
    state = Column(String(50), nullable=False)
    district = Column(String(80), nullable=False)
    lat = Column(Float, nullable=False)
    lon = Column(Float, nullable=False)
    alert_type = Column(String(50), nullable=False)  # WATCH, HIGH_RISK, CRITICAL_RISK, FIELD_INCIDENT, ROAD_ACCESSIBILITY_WARNING
    risk_score = Column(Float, nullable=False)
    trigger = Column(String(255), nullable=False)
    timestamp = Column(String(50), nullable=False)
    source = Column(String(120), nullable=False)
    risk_context = Column(Text, nullable=False)
    recommended_response = Column(Text, nullable=False)
    status = Column(String(30), default="ACTIVE")
    priority_level = Column(Integer, default=2)  # 1 (Urgent/Critical) to 4 (Informational)
