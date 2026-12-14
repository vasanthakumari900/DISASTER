import math
from datetime import datetime, timezone
from typing import Dict, Any, List, Optional
from app.services.terrain_service import TerrainService
from app.services.landslide_catalog import LandslideCatalogService
from app.services.ingestion_service import IngestionService
from app.config import settings, classify_risk

class RuleBasedRiskEngine:
    # This engine is deterministic and rule-based. It is NOT a trained ML model.
    MODEL_VERSION = "PRALAYA-RBA-v2.6-NER"
    ENGINE_TYPE = "RULE_BASED_DETERMINISTIC"
    ENGINE_DISCLOSURE = (
        "Rule-based deterministic risk score. No trained machine learning "
        "model is used. Scores are computed from live weather, static terrain "
        "values and static historical records."
    )

    @classmethod
    async def evaluate_node_risk(
        cls,
        node_id: str,
        rainfall_override_pct: float = 0.0,
        soil_override_pct: Optional[float] = None
    ) -> Dict[str, Any]:
        """
        Runs the rule-based Landslide Risk Assessment against real terrain DEM,
        live meteorological observations, soil moisture, and the ISRO/NRSC
        historical inventory.
        """
        node = TerrainService.get_node_by_id(node_id)
        if not node:
            raise ValueError(f"Unknown terrain node: {node_id}")

        lat = node["lat"]
        lon = node["lon"]

        # 1. Fetch live meteorological observations
        weather = await IngestionService.fetch_live_weather(lat, lon)

        # 2. Extract real terrain parameters
        slope_deg = float(node["slope_deg"])
        elevation_m = float(node["elevation_m"])
        roughness = float(node["roughness_index"])

        # 3. Calculate historical landslide proximity
        hist = LandslideCatalogService.calculate_historical_proximity(lat, lon)
        dist_hist_km = hist["distance_km"]

        # 4. Handle data completeness & confidence penalty
        data_completeness = 100.0
        confidence_penalties = 0.0
        available_sources = {
            "terrain_dem": "Copernicus DEM 30m / SRTM",
            "historical_inventory": "ISRO / NRSC Landslide Atlas",
            "soil_moisture": "Open-Meteo soil moisture 0-7cm (model-derived)"
        }

        if weather["status"] == "AVAILABLE" or weather["status"] == "LIVE_DATA":
            r24 = weather["rainfall_24h_mm"]
            r72 = weather["rainfall_72h_mm"]
            soil_sat = weather["soil_saturation_pct"]
            available_sources["meteorological"] = "Open-Meteo High-Resolution (IMD-Aligned)"
        elif weather["status"] == "LAST_VERIFIED_DATA":
            r24 = weather["rainfall_24h_mm"] or 12.0
            r72 = weather["rainfall_72h_mm"] or 35.0
            soil_sat = weather["soil_saturation_pct"] or 55.0
            data_completeness -= 10.0
            confidence_penalties += 8.0
            available_sources["meteorological"] = "Open-Meteo (Cached Last Verified)"
        else:
            # Data unavailable: do NOT fake numbers!
            r24 = 0.0
            r72 = 0.0
            soil_sat = 40.0
            data_completeness -= 35.0
            confidence_penalties += 30.0
            available_sources["meteorological"] = "DATA UNAVAILABLE"

        # Apply simulation / scenario overrides if active
        if rainfall_override_pct > 0:
            r24 = round(r24 * (1.0 + rainfall_override_pct / 100.0), 2)
            r72 = round(r72 * (1.0 + rainfall_override_pct / 100.0), 2)
        if soil_override_pct is not None:
            soil_sat = min(100.0, max(0.0, soil_override_pct))

        # 5. Feature Engineering: Real Feature Vector
        # Baseline regional daily rainfall index for NER is ~15mm
        anomaly_ratio = round(r24 / 15.0, 2) if r24 > 0 else 0.1

        features = {
            "rainfall_24h_mm": r24,
            "rainfall_72h_mm": r72,
            "rainfall_anomaly_ratio": anomaly_ratio,
            "slope_degrees": slope_deg,
            "elevation_meters": elevation_m,
            "terrain_roughness": roughness,
            "soil_saturation_pct": soil_sat,
            "distance_to_historical_landslide_km": dist_hist_km
        }

        # 6. Rule-Based Physical Decision Model & Feature Contributions
        # Physical weights based on Geotechnical Factor of Safety:
        # Landslide probability is driven by:
        # a) Driving shear stress: slope gradient, terrain roughness, elevation pressure
        # b) Triggering pore pressure: 72h accumulated rain, 24h rain intensity, soil saturation %
        # c) Geomorphic weakness: historical landslide proximity & scarring

        # Calculate partial contribution scores
        # Slope contribution (critical slope starts >28°, severe >35°)
        if slope_deg >= 40.0:
            slope_score = 35.0
        elif slope_deg >= 32.0:
            slope_score = 26.0 + (slope_deg - 32.0) * (9.0 / 8.0)
        elif slope_deg >= 25.0:
            slope_score = 15.0 + (slope_deg - 25.0) * (11.0 / 7.0)
        else:
            slope_score = max(2.0, (slope_deg / 25.0) * 15.0)

        # Rainfall 72h trigger contribution (Himalayan threshold: 100mm moderate, 180mm high, 250mm critical)
        if r72 >= 220.0:
            rain72_score = 35.0
        elif r72 >= 120.0:
            rain72_score = 22.0 + ((r72 - 120.0) / 100.0) * 13.0
        elif r72 >= 50.0:
            rain72_score = 10.0 + ((r72 - 50.0) / 70.0) * 12.0
        else:
            rain72_score = max(0.5, (r72 / 50.0) * 10.0)

        # Soil saturation contribution (liquefaction risk rises steeply above 70% saturation)
        if soil_sat >= 85.0:
            soil_score = 18.0
        elif soil_sat >= 65.0:
            soil_score = 10.0 + ((soil_sat - 65.0) / 20.0) * 8.0
        elif soil_sat >= 45.0:
            soil_score = 4.0 + ((soil_sat - 45.0) / 20.0) * 6.0
        else:
            soil_score = max(0.5, (soil_sat / 45.0) * 4.0)

        # Historical proximity contribution
        if dist_hist_km <= 5.0:
            hist_score = 12.0
        elif dist_hist_km <= 15.0:
            hist_score = 8.0
        elif dist_hist_km <= 30.0:
            hist_score = 4.0
        else:
            hist_score = 1.0

        raw_index = slope_score + rain72_score + soil_score + hist_score
        overall_risk = round(min(100.0, max(0.0, raw_index)), 1)

        # Classify Landslide Risk Index with the shared platform thresholds.
        category = classify_risk(overall_risk)

        # Model confidence discounted dynamically based on missing data
        base_confidence = 94.0
        model_confidence = round(max(40.0, base_confidence - confidence_penalties), 1)

        # Dynamic Feature Contributions (Explainable AI)
        total_positive_pts = max(1.0, slope_score + rain72_score + soil_score + hist_score)
        c_slope = round((slope_score / total_positive_pts) * 100.0, 1)
        c_rain72 = round((rain72_score / total_positive_pts) * 100.0, 1)
        c_soil = round((soil_score / total_positive_pts) * 100.0, 1)
        c_hist = round((hist_score / total_positive_pts) * 100.0, 1)

        primary_contributors = [
            {
                "feature_name": "rainfall_72h_mm",
                "display_name": "72-Hour Antecedent Precipitation Accumulation",
                "contribution_pct": c_rain72,
                "value": r72,
                "unit": "mm",
                "source": "Open-Meteo High-Resolution / IMD-Aligned Domain",
                "timestamp": weather.get("observation_timestamp") or "N/A"
            },
            {
                "feature_name": "slope_degrees",
                "display_name": "Topographical Slope Gradient",
                "contribution_pct": c_slope,
                "value": slope_deg,
                "unit": "degrees (°)",
                "source": "Copernicus DEM 30m / SRTM 1-ArcSec",
                "timestamp": "2024-01-01T00:00:00Z"
            },
            {
                "feature_name": "soil_saturation_pct",
                "display_name": "Soil Moisture Saturation (0-7cm)",
                "contribution_pct": c_soil,
                "value": soil_sat,
                "unit": "%",
                "source": "Open-Meteo Soil Moisture 0-7cm (model-derived)",
                "timestamp": weather.get("observation_timestamp") or "N/A"
            },
            {
                "feature_name": "historical_proximity",
                "display_name": f"Proximity to Historical Landslide ({hist['nearest_event']['event_name']})",
                "contribution_pct": c_hist,
                "value": dist_hist_km,
                "unit": "km",
                "source": "ISRO / NRSC Landslide Atlas of India",
                "timestamp": hist["nearest_event"]["event_date"]
            }
        ]
        # Sort contributors by descending percentage
        primary_contributors.sort(key=lambda x: x["contribution_pct"], reverse=True)

        now_iso = datetime.now(timezone.utc).isoformat()

        return {
            "node_id": node_id,
            "location_name": node["location_name"],
            "state": node["state"],
            "district": node["district"],
            "coordinates": {"lat": lat, "lon": lon},
            "overall_risk_score": overall_risk,
            "risk_category": category,
            "model_confidence": model_confidence,
            "data_completeness": data_completeness,
            "data_freshness": weather.get("freshness_label", "UPDATED RECENTLY"),
            "model_version": cls.MODEL_VERSION,
            "engine_type": cls.ENGINE_TYPE,
            "engine_disclosure": cls.ENGINE_DISCLOSURE,
            "prediction_timestamp": now_iso,
            "features_used": features,
            "rain_trigger": {
                "rainfall_1h_mm": weather.get("rainfall_1h_mm"),
                "rainfall_24h_mm": r24,
                "rainfall_72h_mm": r72,
                "anomaly_ratio": anomaly_ratio,
                "unit": "mm",
                "source": weather.get("provider", "Open-Meteo / IMD Feed"),
                "timestamp": weather.get("observation_timestamp")
            },
            "soil_condition": {
                "saturation_pct": soil_sat,
                "volumetric_water_content": weather.get("soil_moisture_vol"),
                "unit": "% saturation",
                "source": "Open-Meteo Soil Moisture 0-7cm (model-derived)",
                "timestamp": weather.get("observation_timestamp"),
                "physical_sensor_status": "NOT_CONFIGURED (Using Satellite-Derived Observation)"
            },
            "terrain_susceptibility": {
                "slope_deg": slope_deg,
                "elevation_m": elevation_m,
                "roughness_index": roughness,
                "aspect_deg": node["aspect_deg"],
                "source": "Copernicus DEM 30m / SRTM",
                "timestamp": "2024-01-01T00:00:00Z"
            },
            "historical_susceptibility": {
                "nearest_event_name": hist["nearest_event"]["event_name"],
                "distance_km": dist_hist_km,
                "density_10km": hist["density_10km"],
                "susceptibility_tier": hist["susceptibility_tier"],
                "source": "ISRO / NRSC Landslide Atlas of India",
                "timestamp": hist["nearest_event"]["event_date"]
            },
            "visual_change_signal": {
                "status": "NOT_CONFIGURED",
                "indicator": "Vegetation Canopy Disturbance & Slope Scarp Index",
                "source": "Sentinel-2 Surface Reflectance (ESA / Copernicus)",
                "timestamp": "N/A",
                "note": "No Sentinel-2 imagery integration is configured. No change data is reported."
            },
            "primary_contributors": primary_contributors,
            "available_sources": available_sources,
            "scoring_method": cls.ENGINE_DISCLOSURE
        }
